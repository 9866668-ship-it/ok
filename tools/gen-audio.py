#!/usr/bin/env python3
"""
生成离线标准发音库：audio/<voice>/<hash>.mp3 + js/audio-lib.js
  - 英文 / 中文神经语音：Kokoro-82M (Apache-2.0)，ONNX 推理，CPU 即可
  - 儿童音色：在成人童音基础上做轻度升调（2~4 个半音，按实测基频 220~260Hz）
  - 质检：每条音频用离线语音识别（Whisper base.en / Paraformer-zh）回听，识别不一致的自动换语速重生成，仍不过的写入 tools/audio-qa.json
用法：python tools/gen-audio.py --models <模型目录>   （需 kokoro-onnx、misaki[zh]>=0.9、sherpa-onnx、librosa、soundfile、ffmpeg）
"""
import argparse, json, os, re, subprocess, sys, time
import numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# role: (模型, 声音, 升调半音, 语言, 语速)
VOICES = {
    # 角色音色按“单独读一个词是否干净”实测挑选（Whisper small.en 回听 19 个易错词：chin/sap/six/fish/cake…）：
    # 英式角色用美式训练音色 + 英式音素（en-gb），实测比 Kokoro 自带英式女声更干净（后者单词结尾常带出多余元音）
    "lily":   ("v10", "af_bella", 3, "en-us", 0.95),
    "max":    ("v10", "af_sky",   2, "en-us", 0.95),
    "emma":   ("v10", "af_kore",  4, "en-gb", 0.95),
    "oliver": ("v10", "af_nicole", 3, "en-gb", 0.95),
    "mia":    ("v10", "af_aoede", 3, "en-us", 0.95),
    "kai":    ("v10", "af_heart", 3, "en-gb", 0.95),
    "brown":  ("v10", "af_heart", 0, "en-us", 0.95),
    "momo":   ("v10", "af_heart", 4, "en-us", 1.0),
    "zh":     ("v11", "zf_032",   0, "zh",    1.0),
    "zhkid":  ("v11", "zf_072",   0, "zh",    1.0),
}
# 备用底音色：某个词在角色音色里始终念不清（如 af_kore 的 s 连缀 space / skirt 几乎无声）时，换同口音的另一个底音色、按角色升调后再试，留识别最准的一版
ALT = {"emma": "af_nicole", "oliver": "af_kore", "kai": "af_nicole", "mia": "af_bella", "max": "af_bella", "lily": "af_sky", "brown": "af_bella", "momo": "af_bella"}

def fnv(s):  # 与前端 Sound.key() 一致：FNV-1a 32bit，按 UTF-16 码元
    h = 0x811C9DC5
    b = s.encode("utf-16-le")
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return "%08x" % h

NUM = {"0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten",
       "11": "eleven", "12": "twelve", "20": "twenty", "100": "hundred", "1st": "first", "2nd": "second", "3rd": "third"}
HOMO = [{"i", "eye", "aye"}, {"two", "to", "too"}, {"four", "for"}, {"eight", "ate"}, {"one", "won"}, {"ok", "okay"},
        {"right", "write"}, {"see", "sea"}, {"hear", "here"}, {"know", "no"}, {"by", "bye", "buy"}, {"blue", "blew"},
        {"there", "their"}, {"wear", "where"}, {"son", "sun"}, {"pair", "pear"}, {"mr", "mister"}, {"mrs", "missus"}, {"ms", "miss"}]
ZH_NUM = dict(zip("〇一二三四五六七八九十", "0123456789"))

def en_words(z):
    z = z.lower().replace("’", "'").replace("-", " ")
    out = []
    for w in re.sub(r"[^a-z0-9' ]", " ", z).split():
        w = w.strip("'")
        if w in NUM: w = NUM[w]
        out.append(w)
    return out

def en_match(t, h):
    """目标文本中被识别出的词比例（容忍数字写法、同音词、复数 s）"""
    ref, hyp = en_words(t), en_words(h)
    if not ref: return 1.0
    hs = set(hyp) | {w.rstrip("s") for w in hyp} | {w.replace("'", "") for w in hyp}
    for g in HOMO:
        if hs & g: hs |= g
    return sum(1 for w in ref if w in hs or w.rstrip("s") in hs or w.replace("'", "") in hs) / len(ref)

def zh_match(t, h):
    ref = re.sub(r"[^一-鿿]", "", t)
    if not ref: return 1.0
    try:  # 同音字（八 / 吧）算对、声调不同（八 / 把）算错
        from pypinyin import lazy_pinyin, Style
        rp, hp = lazy_pinyin(ref, style=Style.TONE3), lazy_pinyin(re.sub(r"[^一-鿿]", "", h), style=Style.TONE3)
        if rp and " ".join(rp) in " ".join(hp): return 1.0
    except ImportError: pass
    h2 = h + "".join(ZH_NUM.get(c, "") for c in h) + "".join(k for k, v in ZH_NUM.items() if v in h)
    return sum(1 for c in ref if c in h2) / len(ref)

def short(x, lang):
    return len(re.sub(r"[^一-鿿]", "", x["t"])) <= 3 if lang == "zh" else len(en_words(x["t"])) <= 2

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--models", required=True)
    ap.add_argument("--only", default="")
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--no-qa", action="store_true")
    ap.add_argument("--tag", default="", help="并行时各进程写自己的索引分片，最后 --merge 合并")
    ap.add_argument("--merge", action="store_true")
    ap.add_argument("--threads", type=int, default=0)
    ap.add_argument("--force", action="store_true", help="重新生成（配合 --only / --short-only），用于换音色或换合成方法后")
    ap.add_argument("--keys", default="", help="只处理这些条目：'voice|text' 用 ;; 分隔")
    ap.add_argument("--short-only", action="store_true", help="只处理短条目（英文 ≤2 词 / 中文 ≤3 字）")
    ap.add_argument("--requa", action="store_true", help="只用新质检回听 audio-qa.json 里已标记的现有音频，不重新合成")
    a = ap.parse_args()
    if a.merge: return merge()
    if a.threads:
        import onnxruntime as ort
        _orig = ort.InferenceSession
        def _sess(*args, **kw):
            so = kw.get("sess_options") or ort.SessionOptions(); so.intra_op_num_threads = a.threads; kw["sess_options"] = so
            return _orig(*args, **kw)
        ort.InferenceSession = _sess
    M = a.models
    timed = f"{M}/kokoro-v1.0.timed.onnx"  # tools/patch-kokoro-timed.py 生成：带音素时长输出，用于把单词从引导句里精确切出
    if not os.path.exists(timed): sys.exit("missing " + timed + " — run: python tools/patch-kokoro-timed.py " + M)
    k10 = Kokoro(timed, f"{M}/voices-v1.0.bin")
    k11 = Kokoro(f"{M}/kokoro-v1.1-zh.onnx", f"{M}/voices-v1.1-zh.bin")
    from misaki import zh as mzh
    g2p = mzh.ZHG2P(version="1.1")
    rec_en = rec_zh = rec_en_s = None
    if not a.no_qa:
        import sherpa_onnx
        W = f"{M}/sherpa-onnx-whisper-base.en/base.en-"
        rec_en = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W + "encoder.int8.onnx", decoder=W + "decoder.int8.onnx", tokens=W + "tokens.txt", language="en", num_threads=a.threads or 4)
        Ws = f"{M}/sherpa-onnx-whisper-small.en/small.en-"  # 短词回听用更准的 small.en（base 对孤立单词常“脑补”）
        rec_en_s = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=Ws + "encoder.int8.onnx", decoder=Ws + "decoder.int8.onnx", tokens=Ws + "tokens.txt", language="en", num_threads=a.threads or 4) if os.path.exists(Ws + "encoder.int8.onnx") else rec_en
        P = f"{M}/sherpa-onnx-paraformer-zh-small-2024-03-09/"
        rec_zh = sherpa_onnx.OfflineRecognizer.from_paraformer(paraformer=P + "model.int8.onnx", tokens=P + "tokens.txt", num_threads=a.threads or 4)

    items = json.load(open(os.path.join(ROOT, "tools/speech-list.json")))
    if a.only: items = [x for x in items if x["v"] in a.only.split(",")]
    if a.limit: items = items[: a.limit]
    if a.keys: ks = set(a.keys.split(";;")); items = [x for x in items if x["v"] + "|" + x["t"] in ks]
    libp = os.path.join(ROOT, "js/audio-lib.js" if not a.tag else "tools/.audio-lib." + a.tag + ".json")
    lib = load_lib(os.path.join(ROOT, "js/audio-lib.js"))
    if a.tag and os.path.exists(libp): lib.update({k: {**lib.get(k, {}), **v} for k, v in json.load(open(libp)).items()})
    qap = os.path.join(ROOT, "tools/audio-qa.json" if not a.tag else "tools/.audio-qa." + a.tag + ".json")
    qa = json.load(open(os.path.join(ROOT, "tools/audio-qa.json"))) if os.path.exists(os.path.join(ROOT, "tools/audio-qa.json")) else {}
    if a.tag and os.path.exists(qap): qa.update(json.load(open(qap)))
    seen = {}
    t0 = time.time(); n = 0
    tmp_in, tmp_out = f"/tmp/_ga_in_{os.getpid()}.wav", f"/tmp/_ga_out_{os.getpid()}.mp3"  # 每个进程独立临时文件，并行不串音

    def cut_word(aud, sr, tm, marks):
        """引导句（“Listen... 词” / “请听：词。”）里切出目标词：从引导语后第一个音素开始，到最后一个音素结束"""
        j = next(n for n, t in enumerate(tm) if t.phoneme in marks)  # 引导语后的第一个停顿标点
        while tm[j].phoneme in marks: j += 1  # 从词前的空格音素开始切：擦音（s、sh）实际起音早于其标注时间
        last = max(n for n, t in enumerate(tm) if t.phoneme not in " .…!?,，。ˈˌː")
        pre = min(0.09, max(0.02, (tm[j].start - tm[j - 1].start) * 0.5))  # 往前多留一点（落在引导语后的停顿里，只是静音）：英式发音的 s 连缀（space、skirt）起音更早
        st, en = max(0, int((tm[j].start - pre) * sr)), min(len(aud), int((tm[last].end + (0.05 if marks == "：:" else 0.04)) * sr))
        c = np.array(aud[st:en], dtype=np.float32); f = int(0.03 * sr)
        c[-f:] *= np.linspace(1, 0, f); c[: int(0.005 * sr)] *= np.linspace(0, 1, int(0.005 * sr))
        return c

    def enph(text, lang):
        # espeak 把双元音 /ɔɪ/ 拆成 ɔ + ɪ 两个符号，Kokoro v1.0 训练用的 misaki 音素里它是单个符号 Y；
        # 不转换时 boy 念得像 bye、toy 像 Thai（两个识别模型、多个音色一致）。其余双元音实测转换与否差别不大，保持不动
        return k10.tokenizer.phonemize(text, lang).replace("ɔɪ", "Y")

    def synth(x, speed, mode="listen", alt=False):
        model, voice, st, lang, _ = VOICES[x["v"]]
        if alt: voice = ALT.get(x["v"], voice)
        k = k10 if model == "v10" else k11
        if lang == "zh":
            if short(x, lang):  # 单独合成一两个字时声调 / 起音不稳，放进“请听：X。”再切出来
                ph, _ = g2p("请听：" + x["t"].rstrip("。！？!?.") + "。")
                aud, sr, tm = k.create_timed(ph, voice=voice, speed=speed, is_phonemes=True)
                if tm: return cut_word(aud, sr, tm, "：:"), sr, st
            ph, _ = g2p(x["t"]); aud, sr = k.create(ph, voice=voice, speed=speed, is_phonemes=True)
        else:
            t = re.sub(r"_{2,}", "...", re.sub(r"\s+/\s+", ", ", x["t"]))  # “A / B” 读成停顿；填空横线读成停顿，不念符号
            t = t if re.search(r"[.!?]$", t) else t + "."
            if short(x, lang) and mode != "plain":  # 单独合成一个词，模型常在词前 / 词后带出多余元音（a-shin、fish-y）；放进“Listen... 词.”再按音素时间切出
                lead = {"listen": "Listen... ", "say": "Now say... ", "word": "The next word is... "}[mode]  # 换引导语：个别词在某个引导语里会被弱读（an → n）
                aud, sr, tm = k.create_timed(enph(lead + t, lang), voice=voice, speed=speed * 0.92, is_phonemes=True)
                if tm: return cut_word(aud, sr, tm, ".…"), sr, st
            aud, sr = k.create(enph(t, lang), voice=voice, speed=speed * (0.92 if len(x["t"].split()) <= 2 else 1), is_phonemes=True)
        return aud, sr, st

    carriers = {}
    def carrier(v):  # 短词单独识别容易“脑补”（ten→10、cat→can't），前面拼一句同音色的引导语给识别器上下文
        if v not in carriers:
            lang = VOICES[v][3]
            a0, sr0, _ = synth({"v": v, "t": "这个词是" if lang == "zh" else "The word is"}, VOICES[v][4])
            carriers[v] = librosa.resample(np.asarray(a0, dtype=np.float32), orig_sr=sr0, target_sr=16000)
        return carriers[v]

    def asr(lang, b, sh=False):
        rec = rec_zh if lang == "zh" else (rec_en_s if sh else rec_en)
        s = rec.create_stream(); s.accept_waveform(16000, b[: 16000 * 29]); rec.decode_stream(s); return s.result.text

    def check16(x, b):
        lang = VOICES[x["v"]][3]
        match = zh_match if lang == "zh" else en_match
        sh = short(x, lang)
        h = asr(lang, b, sh); acc = match(x["t"], h)
        if acc < 1 and sh:
            gap = np.zeros(int(16000 * 0.25), dtype=np.float32)
            h2 = asr(lang, np.concatenate([carrier(x["v"]), gap, b]), True)
            h2c = re.sub(r"^.*?(这个词是|词是|word is|words is|word's)[\s,:.，。]*", "", h2, flags=re.I)
            acc2 = match(x["t"], h2c)
            if acc2 > acc: acc, h = acc2, h2c + "  [ctx]"
        return acc, h

    def check(x, aud, sr, st):
        if a.no_qa: return 1.0, ""
        return check16(x, librosa.resample(np.asarray(aud, dtype=np.float32), orig_sr=sr, target_sr=16000))

    def decode(path, st):  # 读回 mp3 并把童声升调还原，供回听
        r = 2 ** (st / 12)
        af = f"asetrate={round(24000 / r)},aresample=24000,atempo={r:.5f}," if st else ""
        raw = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", path, "-af", af + "aresample=16000", "-ac", "1", "-f", "f32le", "-"],
                             capture_output=True, check=True, timeout=30).stdout
        return np.frombuffer(raw, dtype=np.float32)

    if a.requa:
        n = 0
        for k in list(qa):
            v, t = k.split("|", 1)
            p = os.path.join(ROOT, "audio", v, fnv(k) + ".mp3")
            if v not in VOICES or not os.path.exists(p): continue
            try: acc, h = check16({"v": v, "t": t}, decode(p, VOICES[v][2]))
            except Exception as e: print("skip", k, e, flush=True); continue
            if acc >= 0.85: qa.pop(k)
            else: qa[k] = {"acc": round(acc, 2), "heard": h}
            n += 1
            if n % 100 == 0:
                print("requa", n, "flags left", len(qa), flush=True); json.dump(qa, open(qap, "w"), ensure_ascii=False, indent=0)
        json.dump(qa, open(qap, "w"), ensure_ascii=False, indent=0)
        print("requa done; flags", len(qa)); return

    for x in items:
        key = fnv(x["v"] + "|" + x["t"])
        if key in seen and seen[key] != x["t"]: sys.exit("hash collision: " + x["t"] + " / " + seen[key])
        seen[key] = x["t"]
        out = os.path.join(ROOT, "audio", x["v"], key + ".mp3")
        if a.short_only and not short(x, VOICES[x["v"]][3]): continue
        if not a.force and os.path.exists(out) and key in lib.get(x["v"], {}) and (x["v"] + "|" + x["t"]) not in qa: continue
        os.makedirs(os.path.dirname(out), exist_ok=True)
        base = VOICES[x["v"]][4]
        best = None
        sh_en = VOICES[x["v"]][3] != "zh" and short(x, VOICES[x["v"]][3])
        tries = [(base, "listen", 0), (base * 0.9, "listen", 0), (base, "say", 0), (base, "word", 0), (base * 0.9, "plain", 0), (base, "listen", 1), (base, "say", 1)] if sh_en else [(base, "listen", 0), (base * 0.9, "listen", 0), (base * 1.05, "listen", 0)]
        for sp, mode, alt in tries:  # 识别不一致时换语速 / 换引导语 / 最后换备用底音色再试，留识别最准的一版
            aud, sr, st = synth(x, sp, mode, alt)
            acc, hyp = check(x, aud, sr, st)
            if best is None or acc > best[0] + (0.15 if alt else 0): best = (acc, hyp, aud, sr, st)  # 备用音色要明显更准才用，尽量保持角色原声
            if acc >= (0.85 if sh_en else 0.6): break  # 长句 0.6 以上多为数字写法 / 同音词误报，不再重试
        acc, hyp, aud, sr, st = best
        if acc < 0.85: qa[x["v"] + "|" + x["t"]] = {"acc": round(acc, 2), "heard": hyp}
        else: qa.pop(x["v"] + "|" + x["t"], None)
        sf.write(tmp_in, aud, sr)
        r = 2 ** (st / 12)
        af = (f"asetrate={round(sr * r)},aresample={sr},atempo={1/r:.5f}," if st else "") + \
             "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse," + \
             "apad=pad_dur=0.08,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=24000"
        subprocess.run(["ffmpeg", "-y", "-nostdin", "-loglevel", "error", "-i", tmp_in, "-af", af, "-ac", "1", "-c:a", "libmp3lame", "-b:a", "48k", out], check=True)
        dur = len(aud) / sr / (r if st else 1)
        lib.setdefault(x["v"], {})[key] = round(dur, 2)
        n += 1
        if n % 100 == 0:
            el = time.time() - t0
            print(f"{n} clips  {el:.0f}s  qa-flags={len(qa)}", flush=True)
            save(libp, lib, a.tag); json.dump(qa, open(qap, "w"), ensure_ascii=False, indent=0)
    if not a.only and not a.limit and not a.keys:  # 清理已不在清单里的旧音频
        keep = {(x["v"], fnv(x["v"] + "|" + x["t"])) for x in items}
        for v in list(lib):
            for k in list(lib[v]):
                if (v, k) not in keep:
                    del lib[v][k]
                    try: os.remove(os.path.join(ROOT, "audio", v, k + ".mp3"))
                    except OSError: pass
        qa = {k: q for k, q in qa.items() if k.split("|", 1)[0] in lib and fnv(k) in lib[k.split("|", 1)[0]]}
    save(libp, lib, a.tag); json.dump(qa, open(qap, "w"), ensure_ascii=False, indent=0)
    print("done", n, "new clips;", sum(len(v) for v in lib.values()), "total; qa flags", len(qa))

def load_lib(p):
    if not os.path.exists(p): return {}
    m = re.search(r"window\.AUDIO_LIB=(\{.*\});", open(p, encoding="utf-8").read())
    return json.loads(m.group(1)) if m else {}

def merge():
    """合并各并行进程的索引分片，并按 speech-list.json 清理多余音频"""
    import glob
    libp = os.path.join(ROOT, "js/audio-lib.js"); lib = load_lib(libp)
    qap = os.path.join(ROOT, "tools/audio-qa.json"); qa = json.load(open(qap)) if os.path.exists(qap) else {}
    for f in glob.glob(os.path.join(ROOT, "tools/.audio-lib.*.json")):
        for k, v in json.load(open(f)).items(): lib.setdefault(k, {}).update(v)
        os.remove(f)
    for f in glob.glob(os.path.join(ROOT, "tools/.audio-qa.*.json")):
        qa.update(json.load(open(f))); os.remove(f)
    items = json.load(open(os.path.join(ROOT, "tools/speech-list.json")))
    keep = {(x["v"], fnv(x["v"] + "|" + x["t"])) for x in items}
    for v in list(lib):
        for k in list(lib[v]):
            if (v, k) not in keep or not os.path.exists(os.path.join(ROOT, "audio", v, k + ".mp3")):
                del lib[v][k]
                try: os.remove(os.path.join(ROOT, "audio", v, k + ".mp3"))
                except OSError: pass
    for d in glob.glob(os.path.join(ROOT, "audio", "*")):
        v = os.path.basename(d)
        for f in glob.glob(os.path.join(d, "*.mp3")):
            if os.path.basename(f)[:-4] not in lib.get(v, {}): os.remove(f)
    qa = {k: q for k, q in qa.items() if (k.split("|", 1)[0], fnv(k)) in keep and fnv(k) in lib.get(k.split("|", 1)[0], {})}
    save(libp, lib); json.dump(qa, open(qap, "w"), ensure_ascii=False, indent=0)
    missing = [x for x in items if fnv(x["v"] + "|" + x["t"]) not in lib.get(x["v"], {})]
    print("merged:", sum(len(v) for v in lib.values()), "clips; missing", len(missing), "; qa flags", len(qa))

def save(p, lib, tag=""):
    if tag:
        json.dump(lib, open(p, "w")); return
    with open(p, "w", encoding="utf-8") as f:
        f.write("/* 自动生成：tools/gen-audio.py。离线标准发音库索引 voice → {hash: 秒} */\nwindow.AUDIO_LIB=" + json.dumps(lib, separators=(",", ":")) + ";\n")

if __name__ == "__main__":
    main()
