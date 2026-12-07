#!/usr/bin/env python3
"""
给 Kokoro ONNX 模型加一个 "duration" 输出（每个音素的帧数），kokoro-onnx 检测到后 create_timed() 就能返回音素时间。
gen-audio.py 用它把单词从“Listen... word.”这样的引导句里精确切出来，避免单独合成一个词时模型在词前 / 词后带出多余的元音。
用法：python tools/patch-kokoro-timed.py <模型目录>
  生成 kokoro-v1.0.timed.onnx（v1.1-zh 官方模型已自带 duration 输出，无需处理；需 pip install onnx）
"""
import sys, onnx

def patch(src, dst):
    m = onnx.load(src)
    g = m.graph
    if any(o.name == "duration" for o in g.output):  # v1.1-zh 官方导出已自带
        print("already has duration:", src); return
    rnd = [n for n in g.node if n.op_type == "Round"]
    assert len(rnd) == 1, "expected exactly one Round node (duration predictor)"
    clip = [n for n in g.node if rnd[0].output[0] in n.input and n.op_type == "Clip"]
    out = (clip[0] if clip else rnd[0]).output[0]
    g.node.append(onnx.helper.make_node("Cast", [out], ["duration"], to=onnx.TensorProto.FLOAT))  # 两个版本的张量类型不同，统一成 float
    g.output.append(onnx.helper.make_tensor_value_info("duration", onnx.TensorProto.FLOAT, None))
    onnx.save(m, dst)
    print("wrote", dst)

if __name__ == "__main__":
    d = sys.argv[1].rstrip("/")
    for name in ("kokoro-v1.0", "kokoro-v1.1-zh"):
        patch(f"{d}/{name}.onnx", f"{d}/{name}.timed.onnx")
