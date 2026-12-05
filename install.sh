#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_SRC="$SCRIPT_DIR/skills/fillmotion"

if [[ ! -f "$SKILL_SRC/SKILL.md" ]]; then
  echo "Error: skill source not found at $SKILL_SRC" >&2
  exit 1
fi

MODE="global"
PROJECT_DIR=""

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
    --help|-h)
      cat <<'EOF'
Usage: ./install.sh [--global | --project <repo-path>]

Install the fillmotion Agent Skill for Antigravity and Gemini CLI.

Options:
  --global, -g             Install to ~/.agent/skills/fillmotion and ~/.gemini/skills/fillmotion (default)
  --project, -p <path>     Install into <path>/.agent/skills/fillmotion and <path>/.gemini/skills/fillmotion
  --help, -h               Show this help message
EOF
      exit 0
      ;;
    *)
      echo "Unknown option: $1 (use --help)" >&2
      exit 1
      ;;
  esac
done

copy_skill() {
  local dest="$1"
  mkdir -p "$(dirname "$dest")"
  rm -rf "$dest"
  cp -R "$SKILL_SRC" "$dest"
  echo "Installed -> $dest"
}

if [[ "$MODE" == "global" ]]; then
  copy_skill "${HOME}/.agent/skills/fillmotion"
  copy_skill "${HOME}/.gemini/skills/fillmotion"
else
  PROJECT_ABS="$(cd "$PROJECT_DIR" && pwd)"
  copy_skill "$PROJECT_ABS/.agent/skills/fillmotion"
  copy_skill "$PROJECT_ABS/.gemini/skills/fillmotion"
fi
