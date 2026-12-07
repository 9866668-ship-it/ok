# 🐰 MoMo English Planet · 英语星球（Grade 1–9）

面向 **小学一年级到初中三年级** 的系统化英语学习智能体。9 颗年级星球 × 8 个单元 × 8 个关卡，
从 **单词 → 拼读 → 语法 → 口语 → 阅读 → 写作 → 单元测验** 一步步闯关；6 位来自美 / 英 / 加 / 澳的“外国小伙伴”
用标准母语口音陪孩子练对话；间隔复习帮孩子把单词真正记住。界面支持中文 / English，面向全球用户。

## 快速开始

```bash
npm install
npm start                 # → http://localhost:8787
npm run smoke             # 另开一个终端：一键自检 Claude / Azure 是否跑通
```

不配置任何密钥也能完整使用：朗读用**离线标准发音库**（`audio/`，见下文），对话 / 批改用内置引擎，发音打分用浏览器识别。也可以直接用任意静态服务器打开 `index.html`，或发布到 GitHub Pages：`bash tools/deploy-pages.sh`。

### 标准发音库（离线、无需密钥）

`audio/` 里预先生成了全部课程朗读（约 7,200 条）：

| 声音 | 用在哪里 | 模型 / 音色 |
| --- | --- | --- |
| 成人标准音（Ms. Brown） | 全部单词与短语、拼读课、阅读全文、写作范文 | Kokoro-82M `af_heart`（美式） |
| 6 位外国小伙伴童声 | 单词、句子、对话、表扬 | 美式：Lily `af_bella` · Max `af_sky` · Mia `af_aoede`；英式：Emma `af_kore` · Oliver `af_nicole` · Kai `af_heart`（英式音素 en-gb）；均轻度升调 2–4 个半音 |
| Momo | 吉祥物台词、游戏指令 | `af_heart` 升调 |
| 中文成人 / 中文童声 | 词义朗读、低年级题目指令 | Kokoro v1.1-zh `zf_032` / `zf_072` |

**单词怎么保证读准**：TTS 单独合成一个词时，常在词前或词尾带出多余的元音（听起来像 “a-shin”、“fish-y”）。因此所有短条目（英文 ≤2 词、中文 ≤3 字）都放进引导句里合成（“Listen... fish.” / “请听：八。”），再按模型给出的**音素时长**把目标词精确切出来；角色音色也按“单独读词是否干净”实测挑选（Kokoro 自带英式女声在这一项上不合格，英式角色改用干净音色 + 英式音素）。

**质检**：每条音频用离线语音识别回听比对：短词用 Whisper small.en、句子用 Whisper base.en、中文用 Paraformer-zh（按带声调拼音比对，声调读错会被拦下）；短词再前接一句同音色的 “The word is …” 给识别器上下文，数字写法、同音词不算错。不一致的自动换语速重生成，仍有疑问的列在 `tools/audio-qa.json` 供人工抽听。

重新生成：
```
python tools/patch-kokoro-timed.py <模型目录>      # 给 kokoro-v1.0.onnx 加音素时长输出（一次即可，需 pip install onnx）
node tools/collect-speech.cjs && python tools/gen-audio.py --models <模型目录>
```
模型来自 kokoro-onnx 与 sherpa-onnx 的 GitHub Releases（kokoro-v1.0 / v1.1-zh、whisper base.en / small.en、paraformer-zh-small）。
配置了 Azure 时，服务器会优先使用 Azure 的**真人童声**神经语音（en-US-AnaNeural、en-GB-MaisieNeural 等），离线库作为兜底。

### 接通 AI 能力（推荐）

复制 `.env.example` 为 `.env`：

| 能力 | 配置 | 没配置时 |
| --- | --- | --- |
| 外国小伙伴自由对话、纠错、回复提示；作文打分与逐句批改（Claude） | 本机运行 `ant auth login`，或在 `.env` 设置 `ANTHROPIC_API_KEY` | 内置对话引擎 + 规则批改 |
| 标准母语童声朗读：每位小伙伴有自己的口音（Azure 神经语音） | `AZURE_SPEECH_KEY` + `AZURE_SPEECH_REGION` | 浏览器语音 |
| 专业发音评测：准确度 / 流利度 / 完整度 / 逐词打分（Azure） | 同上 | 浏览器语音识别 + 相似度打分；无麦克风时自评 |

- 默认模型 `claude-opus-5-5`，结构化输出（JSON schema），低推理强度以保证对话速度；可用 `CLAUDE_MODEL` 更换。
- 默认开启 **服务器端兜底**（`fallbacks: "default"`）：主模型拒答时 API 会在同一次调用里自动换兜底模型重试；不需要可设 `CLAUDE_FALLBACKS=off`。
- 所有 AI 提示词都内置儿童安全规则：不索取个人信息、不引导离开应用、遇到敏感话题温和地建议找家长 / 老师。
- 朗读音频在服务器磁盘缓存（`.cache/tts`），同一句话只合成一次。

## 学习体系

| 阶段 | 年级 | CEFR | 目标 |
| --- | --- | --- | --- |
| 启蒙 Starter | 1–2 | Pre-A1 | 字母发音、CVC 拼读、高频词与简单句 |
| 基础 Foundation | 3–4 | A1 | 自然拼读规则、核心句型、读懂小短文 |
| 发展 Developing | 5–6 | A1+–A2 | 时态体系、比较级、段落读写、话题对话 |
| 提升 Advanced | 初一–初三 | A2–B1 | 完整语法（完成时 / 被动 / 从句）、阅读策略、议论文与应用文写作 |

**每个单元的 8 关（逐关解锁）**

1. **单词 I / 2. 单词 II**：学词卡（3D 图 + 发音 + 例句）→ 听音选图、看图选词、词义、配对、拼写（低年级填空、高年级听写）、跟读
3. **拼读 / 构词**：1–4 年级自然拼读（字母音 → CVC → 连缀 → 魔法 e → 元音组合），5–9 年级重音、连读、语调、前后缀、词族、短语动词；含听音辨类、分类篮子
4. **语法**：知识卡 → 选词填空（带解析）→ 连词成句 → 听句选义
5. **口语**：和外国小伙伴演情景对话（孩子扮演 B，逐句发音评测）→ 跟读重点句 → 自由聊天（AI）
6. **阅读**：短文（点词即读即译、整篇朗读）→ 理解题（细节、推断、主旨）
7. **写作**：1–2 年级描红 + 连词成句；3 年级起句子框架 + 单元词库 + 自由写作 → AI 批改 / 规则检查 + 范文
8. **单元测验**：12 题综合，正确率 ≥ 70% 解锁下一单元

课中机制：答错的题在课末自动再出现一次、连对 combo、按正确率得 1–3 星；学过的单词进入 **间隔复习**（1 → 2 → 4 → 7 → 15 → 30 → 60 天，答错降级），首页和导航显示待复习数。

**内容规模**：72 个单元、720 个核心词、72 节拼读 / 构词课、288+ 道语法题、72 段情景对话、72 篇分级阅读、72 个写作任务。

## 自然拼读课（首页“自然拼读” / 导航 🔤）

独立于年级课程的系统拼读路线，**8 级 · 41 课**，按经典 synthetic phonics 顺序编排，每课只用已学过的字母组合（decodable words）：

| 级 | 内容 | 例 |
| --- | --- | --- |
| 1 | 字母音（s a t p i n …） | sat, pin |
| 2 | CVC 短元音单词 | cat, bed, zip |
| 3 | 辅音组合 sh ch th ng ck | ship, chin |
| 4 | 辅音连缀 bl / st / -nd … | frog, lamp |
| 5 | 魔法 e（a_e i_e o_e u_e） | cake, bike |
| 6 | 元音组合 ai ay ee ea oa ow … | rain, boat |
| 7 | R 控元音与双元音 ar or er ou oi … | car, coin |
| 8 | 进阶：软 c/g、-tion、-le、-ing/-ed | city, running |

每课流程：认识新的音（字母砖 + 关键词 + 口型提示 + 慢速拉长示范）→ 听音找词 → 拼读选图 → 拖字母拼词 → 自己读（麦克风评分）→ 高频“难词” → 可拼读句子跟读。
字母砖颜色固定：辅音蓝、元音红、魔法 e 紫，帮孩子建立“看到字母组合 → 发出对应音”的条件反射。

> **发音说明**：单词与句子示范均为神经语音整词朗读，并经离线语音识别逐条回听质检。机器合成的**孤立音素**（如单独的 /b/）我们实测不够稳定，因此课程用“关键词 + 慢速拉长”来示范每个音；
> 若有真人教师录音，把 `audio/ph/<音素id>.mp3` 放入并在 `window.PHON_LIB` 中登记，页面会自动显示“纯音”按钮。

## 情景小剧场（导航 🎬 / 首页横幅）

每个单元的情景对话就是一集动画小短剧（9 个年级 · 72 集），台词全部来自该单元，难度随年级递进：

- **看**：按话题自动配场景（学校、餐厅、商店、动物园、公园、家里……），外国小伙伴和 Tom 用标准发音对话，气泡逐词高亮；字幕可切换 英文 / 中英 / 无字幕，可慢速、单句重播、点任意一句跳转。
- **演**：“我来演 Tom”——轮到 Tom 时出现台词卡和麦克风，逐句发音打分，演完得星星和金币。
- **真人版（可选）**：在 `js/data/videos.js` 给单元登记一段 mp4 和逐句时间轴，该集就多出“真人版”标签，同样有逐句字幕、点句跳转和“我来演”。
  拍摄脚本已按课程生成：`docs/video-scripts.md`（演员年龄、口音、场景道具、逐句台词与中文；`node tools/video-scripts.cjs` 可重新生成）。
  只放自己拍摄或已获授权的内容；电影 / 动画片剪辑即使很短，在收费产品中使用也需要版权方授权。

## 语音输入（孩子开口说）

点击麦克风即可说话，按以下顺序自动选择识别方式：

1. **Azure 发音评测**（服务器配置了 `AZURE_SPEECH_KEY` 时）：准确度 / 流利度 / 完整度 / 逐词打分；
2. **浏览器内离线识别**（默认，免密钥）：Whisper tiny.en（int8 量化，约 43MB）+ onnxruntime-web，在 Web Worker 中运行；首次使用下载约 55MB 模型后缓存在浏览器，之后断网也能用。按目标句做强制对齐，给出逐词得分（0–100）；
3. 浏览器自带语音识别；都不可用时提供“我读好了”自评。

## 会员与家长反馈

- **会员方案**（家长中心 → 会员方案 / `#plans`）：三档（基础 / 进阶 / 全家），**暂不显示价格**，家长可“预约开通”留下联系方式；`js/config.js` 中 `paywall: false` 表示目前所有内容免费开放。
- **家长反馈**（我的 → 意见反馈 / `#feedback`）：类型、评分、文字、可选联系方式。
  - 部署 `server.js` 时提交到 `/api/feedback`，存入 `data/feedback.jsonl`；设置 `ADMIN_TOKEN`（≥8 位）后访问 `/api/admin/feedback?token=…` 查看全部反馈与会员预约。
  - 纯静态部署（GitHub Pages）时，在 `js/config.js` 填写 `feedbackUrl`（任何接收 JSON POST 的地址，如 Formspree）即可收集；未配置时先保存在本机，配置后自动补发。

## 外国小伙伴

| 角色 | 来自 | 口音（Azure 语音） |
| --- | --- | --- |
| Lily 👧🏼 | 美国 · 纽约 | en-US-AnaNeural（童声） |
| Max 👦🏻 | 美国 · 加州 | en-US-AndrewNeural（升调童声） |
| Emma 👧🏻 | 英国 · 伦敦 | en-GB-MaisieNeural（童声） |
| Oliver 👦🏼 | 英国 · 曼彻斯特 | en-GB-ThomasNeural（升调） |
| Mia 👧🏾 | 加拿大 · 多伦多 | en-US-AvaNeural（升调） |
| Kai 👦🏽 | 澳大利亚 · 悉尼 | en-AU-WilliamNeural（升调） |
| Ms. Brown 👩🏼‍🏫 | 英语老师 | en-US-JennyNeural |

## 3D 游戏乐园

用本年级学过的单词出题，4 款 Three.js 3D 小游戏，轻触即可、没有倒计时压力，答错两次自动给提示：
🎈 气球大作战（听音戳气球）· 🐹 地鼠乐园（看词敲地鼠）· 🧱 字母积木（看图听音拼单词）· 🃏 记忆翻翻乐（图片和单词配对）。

## 让孩子愿意天天来

3D 吉祥物 Momo（Three.js，会眨眼、跳舞、换装）· 全部图标使用 Microsoft Fluent 3D Emoji · 每日 XP 目标环 · 连续天数与连胜护盾 ·
金币装扮小屋 · 15 枚成就徽章 · 结算动画与彩带 · 首次引导 + 2 分钟自适应水平测试。

## 家长中心（首页“家长放心” / 我的 → 设置）

安全承诺（零广告、零外链、不和陌生人聊天、AI 儿童安全规则、数据只存本机）· 每日时长上限（到时锁屏，家长算术验证可延长）· 每 20 分钟护眼休息 · 会员方案预览（不在孩子端收款）。

## 学习报告（我的 → 学习报告 / 设置）

学习时长、已学 / 已掌握单词、六维能力雷达（认 / 听 / 说 / 读 / 写 / 语法）、近 7 天经验、各年级进度、学习建议、一键复制报告；
界面语言、美式 / 英式口音、语速、每日目标、音效；“解锁全部关卡”与“清除数据”需家长算术验证。学习数据只保存在本机浏览器。

## 目录结构

```
index.html              页面骨架
server.js               Node 服务：静态文件 + /api/status /api/chat /api/write /api/tts /api/assess
css/style.css, v2.css   黏土质感基础样式 + v2 组件样式（含深色模式、手机适配）
js/data/core.js         课程框架、阶段、外国小伙伴配置
js/data/g1.js … g9.js   各年级课程（紧凑格式，见 core.js 顶部注释）
js/core.js              存档、多语言、解锁规则、SRS、奖励、3D 图标
js/lesson.js            课程编排 + 播放器 + 19 种题型
js/games.js             3D 游戏乐园（4 款 Three.js 小游戏）
js/audio-lib.js         离线标准发音库索引（tools/gen-audio.py 生成）
audio/<声音>/<hash>.mp3 离线标准发音库
js/app.js               首页、地图、外教伙伴、复习、我的、引导与水平测试
js/audio.js             神经语音 / 浏览器语音、16k WAV 录音、发音评测、音效
js/mascot3d.js          3D 吉祥物 Momo
img/e, img/anim         Fluent Emoji 3D 图片（MIT，见 LICENSE-ASSETS.txt）；x-*.webp 为自制 3D 图
tools/build-emoji.cjs   扫描课程中的 emoji 并打包成图片
tools/smoke.js          API 自检
tools/collect-speech.cjs, gen-audio.py   发音库：收集文本 → 神经语音合成 + 语音识别质检
tools/render-3d/        自制 3D 图（课桌、黑板、裙子、数字 11–20、星期）渲染器
tools/deploy-pages.sh   发布到 GitHub Pages
```

## 扩展课程

编辑 `js/data/gN.js`（格式说明见 `js/data/core.js`；正确选项写在下标 0，运行时自动打乱），新增 emoji 后运行：

```bash
npm i --no-save @lobehub/fluent-emoji-3d && npm run emoji
```

## 说明

- 词汇释义、句子翻译目前提供中文；英文界面下会隐藏中文并改用图片出题。其他母语可在课程数据中扩展。
- 发音评测、AI 对话需要服务器；直接打开静态页面时自动使用浏览器能力。
