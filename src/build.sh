#!/bin/sh
# Собирает index.html из частей. Запуск из папки src: sh build.sh
cd "$(dirname "$0")" && cat p1_head.html p2_core.js p3_scene.js p4_game.js p5_render.js > ../index.html && printf "\n</script>\n</body></html>\n" >> ../index.html
