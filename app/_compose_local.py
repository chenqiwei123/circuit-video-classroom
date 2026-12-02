"""Local wrapper around the explainer-video shared compositor.

The released compositor's filter/encoder capability regex expects a 3-char
capability prefix, but this full FFmpeg build prints a 4-char prefix
(e.g. ' TS overlay ...'). We widen only that prefix match; every other
validation, narration registry check, mix pipeline and final verification
run through the untouched upstream module.
"""
import re
import sys
from pathlib import Path

SKILL_SCRIPTS = Path(r"C:\Users\User\AppData\Local\Doubao\User Data\Default\.doubao\agent_mode\workspace\.skills"
                     r"\doubao-explainer-video\scripts")
sys.path.insert(0, str(SKILL_SCRIPTS))

import compose_media as cm  # noqa: E402

# Widen the capability-prefix match from exactly 3 chars to 3-4 chars so the
# full-build filter/encoder listing parses correctly.
_FILTER_RE = re.compile(r"^\s*[A-Z.]{2,4}\s+([A-Za-z0-9_]+)\s", re.MULTILINE)
_ENCODER_RE = re.compile(r"^\s*[A-Z.]{6}\s+([A-Za-z0-9_]+)\s", re.MULTILINE)


def check_ffmpeg(executable, has_audio):
    listing = cm.invoke([executable, "-hide_banner", "-filters"], capture=True, timeout=30)
    available = set(_FILTER_RE.findall(listing))
    needed = {"color", "trim", "setpts", "scale", "format", "colorchannelmixer", "overlay"}
    if has_audio:
        needed |= {"atrim", "asetpts", "aresample", "aformat", "volume", "afade", "adelay", "apad", "amix"}
    missing = needed - available
    cm.require(not missing, "MISSING_FFMPEG_FILTERS: use a full FFmpeg build; missing " + ", ".join(sorted(missing)))
    listing = cm.invoke([executable, "-hide_banner", "-encoders"], capture=True, timeout=30)
    available = set(_ENCODER_RE.findall(listing))
    missing = {"ffv1", "libx264"} | ({"aac"} if has_audio else set())
    missing -= available
    cm.require(not missing, "MISSING_FFMPEG_ENCODERS: use a compatible FFmpeg build; missing " + ", ".join(sorted(missing)))


cm.check_ffmpeg = check_ffmpeg

if __name__ == "__main__":
    cm.main()
