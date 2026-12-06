#!/usr/bin/env python3
"""Validate Fillmotion v2.0 Gemini extension manifest, TOML commands, sub-agents, and markdown links."""

import json
import os
import re
import sys
import tomllib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def assert_file(rel: str):
    full = os.path.join(ROOT, rel)
    if not os.path.exists(full):
        raise AssertionError(f"Missing expected path: {rel}")
    return full


def check_manifest():
    path = assert_file("gemini-extension.json")
    with open(path, "r", encoding="utf-8") as fh:
        data = json.load(fh)
    assert data["name"] == "fillmotion", f"Unexpected extension name: {data['name']}"
    assert data["version"] == "2.0.0", f"Expected version 2.0.0, got {data['version']}"
    assert_file(data["contextFileName"])
    settings = data.get("settings", [])
    assert len(settings) >= 4, "Expected v2 settings in gemini-extension.json"
    for item in settings:
        assert "name" in item and "envVar" in item and "description" in item, f"Malformed setting: {item}"
    print(f"manifest ok: {data['name']}@{data['version']} ({len(settings)} settings)")


def check_commands():
    expected = ["doctor", "start", "story", "review", "render", "vo"]
    for name in expected:
        rel = os.path.join("commands", "fillmotion", f"{name}.toml")
        full = assert_file(rel)
        with open(full, "rb") as fh:
            parsed = tomllib.load(fh)
        assert parsed.get("description", "").strip(), f"{rel} missing description"
        prompt = parsed.get("prompt", "")
        assert prompt.strip(), f"{rel} missing prompt"
        assert "{{args}}" in prompt, f"{rel} missing {{{{args}}}} placeholder"
    print(f"commands ok: {len(expected)} TOML commands verified")


def check_agents():
    for rel in ["agents/film-discoverer.md", "agents/frame-critic.md"]:
        full = assert_file(rel)
        with open(full, "r", encoding="utf-8") as fh:
            content = fh.read()
        assert len(content.splitlines()) > 10, f"Agent definition too short: {rel}"
    print("agents ok: film-discoverer.md, frame-critic.md")


def check_markdown_links():
    targets = ["README.md", "GEMINI.md", "skills/fillmotion/SKILL.md", "docs/showcase.md"]
    link_re = re.compile(r"\[[^\]]+\]\(([^)#]+)(?:#[^)]*)?\)")
    checked = 0
    for rel in targets:
        full = assert_file(rel)
        base_dir = os.path.dirname(full)
        with open(full, "r", encoding="utf-8") as fh:
            text = fh.read()
        for match in link_re.finditer(text):
            href = match.group(1).strip()
            if not href or href.startswith(("http://", "https://", "mailto:", "file://", "#")):
                continue
            resolved = os.path.normpath(os.path.join(base_dir, href))
            if not os.path.exists(resolved):
                raise AssertionError(f"Broken relative link in {rel}: ({href}) -> {resolved}")
            checked += 1
    print(f"links ok: {checked} relative markdown links verified")


if __name__ == "__main__":
    check_manifest()
    check_commands()
    check_agents()
    check_markdown_links()
