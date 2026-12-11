"""Record lesson narration with Kokoro (development tool, not part of the app).

Reads captions from src/data/narration.json, records one MP3 per scene into
public/narration/<lesson id>/NN-<fingerprint>.mp3, deletes clips that no longer
match a caption, and writes each clip's file name and length back to the JSON.
Only new or changed captions are recorded. See scripts/README.md for setup.
"""
import hashlib, json, os, subprocess, sys, tempfile
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro

VOICE, SPEED, LANG, BITRATE = "af_heart", 0.95, "en-us", "64k"
ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src/data/narration.json"
OUT = ROOT / "public/narration"
MODEL_DIR = Path(os.environ.get("KOKORO_DIR", Path.home() / "tts"))

data = json.loads(DATA.read_text())
only = set(sys.argv[1:])  # optional lesson ids
kokoro = None

for lesson, entry in data.items():
    if only and lesson not in only:
        continue
    folder = OUT / lesson
    folder.mkdir(parents=True, exist_ok=True)
    clips = []
    for n, caption in enumerate(entry["captions"], 1):
        # A caption is a string, or {"text", "say"} when the voice needs a spoken spelling.
        text = caption if isinstance(caption, str) else caption["say"]
        tag = hashlib.sha1(f"{VOICE}|{SPEED}|{text}".encode()).hexdigest()[:8]
        name = f"{n:02d}-{tag}.mp3"
        old = next((c for c in entry.get("clips", []) if c["file"] == name), None)
        if old and (folder / name).exists():
            clips.append(old)
            continue
        kokoro = kokoro or Kokoro(str(MODEL_DIR / "kokoro-v1.0.onnx"), str(MODEL_DIR / "voices-v1.0.bin"))
        samples, rate = kokoro.create(text, voice=VOICE, speed=SPEED, lang=LANG)
        with tempfile.NamedTemporaryFile(suffix=".wav") as wav:
            sf.write(wav.name, samples, rate)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav.name, "-ac", "1", "-b:a", BITRATE, str(folder / name)], check=True)
        clips.append({"file": name, "sec": round(len(samples) / rate, 2)})
        print(lesson, name, clips[-1]["sec"], "s")
    keep = {c["file"] for c in clips}
    for f in folder.glob("*.mp3"):
        if f.name not in keep:
            f.unlink()
    entry["clips"] = clips

DATA.write_text(json.dumps(data, indent=2) + "\n")
