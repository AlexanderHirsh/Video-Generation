#!/bin/bash
# Paste into: claude.ai/code -> environment selector -> New environment -> Setup script.
# Runs once as root before Claude starts; the result is cached (keep it under ~5 minutes).
set -u
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq || true
# ffmpeg is not pre-installed; the rest give software OpenGL for headless Chrome/Blender tests and basic fonts.
apt-get install -y -qq ffmpeg fonts-dejavu-core fonts-liberation libgl1-mesa-dri libglx-mesa0 libegl1 libosmesa6 xvfb mesa-utils || true
# Analysis + alignment libraries (the renderer is chosen by the Stage 0 bake-off, so it is not installed here).
pip install --quiet --break-system-packages numpy scipy pillow pyyaml opencv-python-headless pocketsphinx || true
exit 0
