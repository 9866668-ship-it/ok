#!/usr/bin/env bash
# 把静态站点发布到 gh-pages 分支（GitHub Pages）。用法：bash tools/deploy-pages.sh
# 静态站点不含服务器：AI 对话 / 作文批改自动用内置引擎，朗读用离线标准发音库（audio/）。
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$(mktemp -d)"
cd "$ROOT"
cp -r index.html css js img vendor audio LICENSE-ASSETS.txt "$OUT"/
[ -f manifest.webmanifest ] && cp manifest.webmanifest "$OUT"/
[ -d video ] && cp -r video "$OUT"/  # 情景小剧场的视频（在 js/data/videos.js 登记）
touch "$OUT/.nojekyll"
SHA="$(git rev-parse --short HEAD)"
cd "$OUT"
git init -q -b gh-pages
git add -A
git -c user.name="${GIT_AUTHOR_NAME:-deploy}" -c user.email="${GIT_AUTHOR_EMAIL:-deploy@users.noreply.github.com}" commit -q -m "Deploy site from $SHA"
git push -f "$(cd "$ROOT" && git remote get-url origin)" gh-pages:gh-pages
echo "已发布 gh-pages（$SHA）"
