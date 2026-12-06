#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_SRC="$SCRIPT_DIR/skills/fillmotion"
CMD_SRC="$SCRIPT_DIR/commands/fillmotion"

if [[ ! -f "$SKILL_SRC/SKILL.md" ]]; then
  echo "Error: skill source not found at $SKILL_SRC" >&2
  exit 1
fi

MODE="global"
PROJECT_DIR=""
RUN_CHECK=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --global|-g)
      MODE="global"
      shift
      ;;
    --project|-p)
      MODE="project"
      if [[ $# -lt 2 ]]; then
        echo "Error: --project requires a target directory path" >&2
        exit 1
      fi
      PROJECT_DIR="$2"
      shift 2
      ;;
    --check|-c)
      RUN_CHECK=1
      shift
      ;;
    --help|-h)
      cat <<'EOF'
Usage: ./install.sh [--global | --project <repo-path>] [--check]

Install the Fillmotion v2.0 Agent Skill and Gemini CLI slash commands
(/fillmotion:doctor, :start, :story, :review, :render, :vo).

Options:
  --global, -g             Install to ~/.agent/skills/fillmotion, ~/.gemini/skills/fillmotion,
                           and ~/.gemini/commands/fillmotion (default)
  --project, -p <path>     Install into <path>/.agent/skills/fillmotion, <path>/.gemini/skills/fillmotion,
                           and <path>/.gemini/commands/fillmotion
  --check, -c              Run environment readiness check (Node, Python, ffmpeg/uv) after install
  --help, -h               Show this help message

Tip: For native Gemini CLI extension lifecycle (context, settings, agents, updates):
  gemini extensions install https://github.com/iqbalassyraf/fillmotion
  # or from a local checkout:
  gemini extensions link .
EOF
      exit 0
      ;;
    *)
      echo "Unknown option: $1 (use --help)" >&2
      exit 1
      ;;
  esac
done

copy_dir() {
  local src="$1"
  local dest="$2"
  mkdir -p "$(dirname "$dest")"
  rm -rf "$dest"
  cp -R "$src" "$dest"
  echo "Installed -> $dest"
}

if [[ "$MODE" == "global" ]]; then
  copy_dir "$SKILL_SRC" "${HOME}/.agent/skills/fillmotion"
  copy_dir "$SKILL_SRC" "${HOME}/.gemini/skills/fillmotion"
  if [[ -d "$CMD_SRC" ]]; then
    copy_dir "$CMD_SRC" "${HOME}/.gemini/commands/fillmotion"
  fi
else
  PROJECT_ABS="$(cd "$PROJECT_DIR" && pwd)"
  copy_dir "$SKILL_SRC" "$PROJECT_ABS/.agent/skills/fillmotion"
  copy_dir "$SKILL_SRC" "$PROJECT_ABS/.gemini/skills/fillmotion"
  if [[ -d "$CMD_SRC" ]]; then
    copy_dir "$CMD_SRC" "$PROJECT_ABS/.gemini/commands/fillmotion"
  fi
fi

if [[ "$RUN_CHECK" -eq 1 ]]; then
  echo "--- Environment Check ---"
  if command -v node >/dev/null 2>&1; then
    echo "Node:    $(node -v)"
  else
    echo "Node:    MISSING (Node 20+ required)" >&2
  fi
  if command -v python3 >/dev/null 2>&1; then
    echo "Python:  $(python3 --version 2>&1)"
  else
    echo "Python:  MISSING (Python 3 required)" >&2
  fi
  if command -v ffmpeg >/dev/null 2>&1; then
    echo "FFmpeg:  $(command -v ffmpeg)"
  elif command -v uv >/dev/null 2>&1; then
    echo "FFmpeg:  via uv (--with imageio-ffmpeg --with numpy)"
  else
    echo "FFmpeg:  MISSING (install full ffmpeg or uv)" >&2
  fi
  if command -v gemini >/dev/null 2>&1; then
    echo "Gemini:  installed (tip: run 'gemini extensions link .' inside this repo)"
  fi
fi
