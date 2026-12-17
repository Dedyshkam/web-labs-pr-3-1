#!/usr/bin/env bash
# test-requests.sh — перевірка маршрутів сайту через curl.
# Спочатку: npm install && npm start (в іншому вікні). Потім: bash test-requests.sh
B=${BASE_URL:-http://localhost:3000}
echo "### GET / (HTML)";              curl -s -i -H "Accept: text/html" "$B/" | head -n 12; echo
echo "### GET /about (HTML)";         curl -s -o /dev/null -w "HTTP %{http_code}, %{content_type}\n" "$B/about"
echo "### GET /contact (HTML)";       curl -s -o /dev/null -w "HTTP %{http_code}, %{content_type}\n" "$B/contact"
echo "### GET /data (JSON)";          curl -s -i "$B/data"; echo
echo "### POST /submit (валідно, 201)"; curl -s -i -X POST "$B/submit" -H "Content-Type: application/json" --data-binary @tests/valid.json; echo
echo "### POST /submit (невалідно, 400)"; curl -s -i -X POST "$B/submit" -H "Content-Type: application/json" --data-binary @tests/invalid.json; echo
echo "### POST /submit (зламаний JSON, 400)"; curl -s -i -X POST "$B/submit" -H "Content-Type: application/json" --data-binary @tests/broken.json; echo
echo "### POST /submit (завелике тіло, 413)"; curl -s -i -X POST "$B/submit" -H "Content-Type: application/json" --data-binary @tests/too-large.json; echo
echo "### GET /nothing (404 HTML)";   curl -s -o /dev/null -w "HTTP %{http_code}, %{content_type}\n" -H "Accept: text/html" "$B/nothing"
echo "### GET /api/nothing (404 JSON)"; curl -s -i "$B/api/nothing"; echo
