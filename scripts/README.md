# Lesson narration

Narration is recorded once with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) and shipped as MP3 files. Nothing here runs in the app or in CI.

Setup (pinned versions):

```
python3 -m venv ~/tts/venv && ~/tts/venv/bin/pip install kokoro-onnx==0.6.1 soundfile
curl -L -o ~/tts/kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -L -o ~/tts/voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
```

ffmpeg must be installed.

Record: edit captions in `src/data/narration.json`, then run `~/tts/venv/bin/python scripts/narrate.py [lesson-id ...]`. Only new or changed lines are recorded. File names carry a fingerprint of the text, so updated audio is never served from an old cache.
