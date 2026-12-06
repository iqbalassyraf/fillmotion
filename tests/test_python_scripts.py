"""Unit tests for Fillmotion Python audio, render verification, and mastering scripts."""

import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
import wave

import imageio_ffmpeg
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPTS = os.path.join(ROOT, "skills", "fillmotion", "scripts")
FF = imageio_ffmpeg.get_ffmpeg_exe()


def write_wav(path: str, samples: np.ndarray, sr: int = 48000):
    pcm = (np.clip(samples, -1.0, 1.0) * 32767).astype(np.int16)
    channels = 1 if pcm.ndim == 1 else pcm.shape[1]
    with wave.open(path, "wb") as handle:
        handle.setnchannels(channels)
        handle.setsampwidth(2)
        handle.setframerate(sr)
        handle.writeframes(pcm.tobytes())


def make_solid_bt709_mp4(tmp_dir: str, path: str, width: int, height: int, duration: float, rgb=(23, 23, 21)):
    ppm = os.path.join(tmp_dir, f"bg_{width}x{height}.ppm")
    header = f"P6\n{width} {height}\n255\n".encode("ascii")
    payload = bytes(rgb) * (width * height)
    with open(ppm, "wb") as fh:
        fh.write(header + payload)

    subprocess.run(
        [
            FF,
            "-v",
            "error",
            "-y",
            "-loop",
            "1",
            "-r",
            "60",
            "-i",
            ppm,
            "-t",
            f"{duration:.3f}",
            "-vf",
            "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-x264-params",
            "colorprim=bt709:transfer=bt709:colormatrix=bt709",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-colorspace",
            "bt709",
            "-color_range",
            "tv",
            path,
        ],
        check=True,
    )


class TestFillmotionPythonScripts(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="fillmotion-py-")

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_beats_recovers_120_bpm_grid(self):
        sr = 22050
        dur = 20.0
        n = int(sr * dur)
        sig = np.zeros(n, dtype=np.float32)
        t_kick = np.arange(int(0.08 * sr)) / sr
        kick = np.sin(2 * np.pi * 60 * t_kick) * np.exp(-35 * t_kick) * 0.8
        for beat_idx in range(40):
            start = int(beat_idx * 0.5 * sr)
            if start + len(kick) < n:
                sig[start : start + len(kick)] += kick
        wav_path = os.path.join(self.tmp, "clicks.wav")
        out_json = os.path.join(self.tmp, "beats.json")
        write_wav(wav_path, sig, sr=sr)

        subprocess.run(
            [sys.executable, os.path.join(SCRIPTS, "beats.py"), "--drums", wav_path, "--out", out_json],
            check=True,
            capture_output=True,
        )
        with open(out_json) as fh:
            data = json.load(fh)
        self.assertAlmostEqual(data["bpm"], 120.0, delta=0.5)

    def test_audio_edit_handles_zero_fade_out_cleanly(self):
        sr = 48000
        t = np.linspace(0, 6.0, int(6.0 * sr), endpoint=False)
        tone = 0.4 * np.sin(2 * np.pi * 440 * t)
        stereo = np.stack([tone, tone], axis=1).astype(np.float32)
        src_wav = os.path.join(self.tmp, "song.wav")
        out_wav = os.path.join(self.tmp, "sub", "edit.wav")
        edit_json = os.path.join(self.tmp, "edit.json")
        write_wav(src_wav, stereo, sr=sr)

        with open(edit_json, "w") as fh:
            json.dump(
                {
                    "source": src_wav,
                    "out": out_wav,
                    "bpm": 120,
                    "firstDownbeat": 0.0,
                    "segments": [{"fromBar": 0, "toBar": 2, "why": "test"}],
                    "duration": 4.0,
                    "fadeOutSeconds": 0.0,
                },
                fh,
            )

        subprocess.run([sys.executable, os.path.join(SCRIPTS, "audio-edit.py"), edit_json], check=True, capture_output=True)
        with wave.open(out_wav, "rb") as handle:
            frames = np.frombuffer(handle.readframes(handle.getnframes()), dtype=np.int16)
        self.assertGreater(np.max(np.abs(frames)), 1000, "Zero fadeOutSeconds must NOT wipe output signal")

    def test_verify_auto_detects_vertical_9x16_and_checks_bg_and_audio(self):
        vid_dir = os.path.join(self.tmp, "v916")
        os.makedirs(vid_dir, exist_ok=True)
        mp4 = os.path.join(vid_dir, "clip.mp4")

        # Synthetic 3s 1080x1920 solid #171715 (23, 23, 21) native bt709 H.264
        make_solid_bt709_mp4(self.tmp, mp4, 1080, 1920, 3.0)

        ok = subprocess.run(
            [sys.executable, os.path.join(SCRIPTS, "verify.py"), vid_dir, "--duration", "3.0", "--bg", "23,23,21"],
            capture_output=True,
            text=True,
        )
        self.assertEqual(ok.returncode, 0, msg=ok.stdout + ok.stderr)
        self.assertIn("1080x1920", ok.stdout)

        wrong_bg = subprocess.run(
            [sys.executable, os.path.join(SCRIPTS, "verify.py"), vid_dir, "--duration", "3.0", "--bg", "200,200,200"],
            capture_output=True,
            text=True,
        )
        self.assertNotEqual(wrong_bg.returncode, 0)

        missing_audio = subprocess.run(
            [sys.executable, os.path.join(SCRIPTS, "verify.py"), vid_dir, "--duration", "3.0", "--bg", "23,23,21", "--expect-audio"],
            capture_output=True,
            text=True,
        )
        self.assertNotEqual(missing_audio.returncode, 0)

    def test_mix_voiceover_ducking_and_srt_verify(self):
        sr = 48000
        t_vo = np.linspace(0, 2.0, int(2.0 * sr), endpoint=False)
        vo_wav = os.path.join(self.tmp, "vo.wav")
        mus_wav = os.path.join(self.tmp, "music.wav")
        srt_path = os.path.join(self.tmp, "captions.srt")
        raw_mp4 = os.path.join(self.tmp, "raw.mp4")
        out_dir = os.path.join(self.tmp, "out")
        os.makedirs(out_dir, exist_ok=True)
        voiced_mp4 = os.path.join(out_dir, "voiced.mp4")

        write_wav(vo_wav, (0.3 * np.sin(2 * np.pi * 220 * t_vo)).astype(np.float32), sr=sr)
        t_m = np.linspace(0, 4.0, int(4.0 * sr), endpoint=False)
        write_wav(mus_wav, (0.25 * np.sin(2 * np.pi * 110 * t_m)).astype(np.float32), sr=sr)
        with open(srt_path, "w") as fh:
            fh.write("1\n00:00:00,000 --> 00:00:02,000\nHello Fillmotion.\n")

        make_solid_bt709_mp4(self.tmp, raw_mp4, 640, 360, 4.0)

        subprocess.run(
            [
                sys.executable,
                os.path.join(SCRIPTS, "mix.py"),
                "--video",
                raw_mp4,
                "--vo",
                vo_wav,
                "--music",
                mus_wav,
                "--srt",
                srt_path,
                "--out",
                voiced_mp4,
            ],
            check=True,
            capture_output=True,
        )

        ver = subprocess.run(
            [
                sys.executable,
                os.path.join(SCRIPTS, "verify.py"),
                out_dir,
                "--duration",
                "4.0",
                "--bg",
                "23,23,21",
                "--expect-audio",
            ],
            capture_output=True,
            text=True,
        )
        self.assertEqual(ver.returncode, 0, msg=ver.stdout + ver.stderr)
        self.assertIn("640x360", ver.stdout)
        self.assertIn("ok", ver.stdout)


if __name__ == "__main__":
    unittest.main()
