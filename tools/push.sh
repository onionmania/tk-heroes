#!/bin/bash
# 작업 폴더(samgukji)의 내용을 GitHub 저장소(tk-heroes)로 옮겨 올려요. 사용: tools/push.sh "바꾼 내용"
set -e
SRC=/home/claude/samgukji; DST=/home/claude/tk-heroes
find "$DST" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
tar -C "$SRC" --exclude=./raw --exclude=./dist --exclude='./test/*.png' --exclude='__pycache__' -cf - . | tar -C "$DST" -xf -
cp "$SRC/dist/index.html" "$DST/index.html"; cp "$SRC"/pwa/* "$DST"/
cd "$DST"
git add -A
git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -q -m "$1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01LdpNufsDHXqds9AjDepqC8" || { echo "바뀐 것 없음"; exit 0; }
git -c push.negotiate=true push -q -u origin HEAD:main 2>&1 | grep -v "negotiation" || true
git log --oneline -1
