#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:7457}"
HAS_JQ=0
if command -v jq >/dev/null 2>&1; then
	HAS_JQ=1
fi

pretty() {
	if [ "$HAS_JQ" -eq 1 ]; then
		jq .
	else
		cat
		echo ""
	fi
}

extract_id() {
	if [ "$HAS_JQ" -eq 1 ]; then
		jq -r '.data.id // empty'
	else
		node -e "const fs = require('node:fs'); const d = JSON.parse(fs.readFileSync(0, 'utf8')); console.log(d?.data?.id ?? '');"
	fi
}

COURSE_ID=""
VIDEO_ID=""

cleanup() {
	set +e
	if [ -n "${COURSE_ID:-}" ]; then
		curl -sS -X DELETE "$BASE_URL/api/courses/$COURSE_ID" >/dev/null 2>&1
	fi
	if [ -n "${VIDEO_ID:-}" ]; then
		curl -sS -X DELETE "$BASE_URL/api/videos/$VIDEO_ID" >/dev/null 2>&1
	fi
}
trap cleanup EXIT

echo "=== 1. Root & Health Check ==="
curl -sS "$BASE_URL/" | pretty
curl -sS "$BASE_URL/api/health" | pretty

echo "=== 2. GET Courses (Awal) ==="
curl -sS "$BASE_URL/api/courses" | pretty

echo "=== 3. POST Course Baru ==="
CREATE_COURSE_RES=$(curl -sS -X POST "$BASE_URL/api/courses" \
	-H "Content-Type: application/json" \
	-d '{
    "title": "Pengolahan Tanah untuk Tanaman Sehat",
    "slug": "pengolahan-tanah-test",
    "excerpt": "Langkah menyiapkan lahan sebelum tanam.",
    "body_markdown": "# Pengolahan Tanah\n\nBajak sawah saat tanah lembap.",
    "category": "Pengolahan Tanah",
    "status": "published"
  }')
echo "$CREATE_COURSE_RES" | pretty
COURSE_ID=$(echo "$CREATE_COURSE_RES" | extract_id)
echo "Created Course ID: ${COURSE_ID:-unknown}"

echo "=== 4. GET Course by Slug & Query Filter ==="
curl -sS "$BASE_URL/api/courses/pengolahan-tanah-test" | pretty
curl -sS "$BASE_URL/api/courses?status=published&q=Tanah" | pretty

if [ -n "${COURSE_ID:-}" ]; then
	echo "=== 5. PUT Update Course ($COURSE_ID) ==="
	curl -sS -X PUT "$BASE_URL/api/courses/$COURSE_ID" \
		-H "Content-Type: application/json" \
		-d '{
      "title": "Pengolahan Tanah (Diperbarui)",
      "status": "published"
    }' | pretty

	echo "=== 6. DELETE Course ($COURSE_ID) ==="
	curl -sS -X DELETE "$BASE_URL/api/courses/$COURSE_ID" | pretty
	COURSE_ID=""
fi

echo "=== 7. GET Videos (Awal) ==="
curl -sS "$BASE_URL/api/videos" | pretty

echo "=== 8. POST Video Baru ==="
CREATE_VIDEO_RES=$(curl -sS -X POST "$BASE_URL/api/videos" \
	-H "Content-Type: application/json" \
	-d '{
    "title": "Menyiapkan Lahan Tanam",
    "slug": "menyiapkan-lahan-tanam-test",
    "youtube_id": "dQw4w9WgXcQ",
    "description": "Panduan singkat mengolah lahan.",
    "category": "Pengolahan Tanah",
    "duration_seconds": 270,
    "is_published": 1
  }')
echo "$CREATE_VIDEO_RES" | pretty
VIDEO_ID=$(echo "$CREATE_VIDEO_RES" | extract_id)
echo "Created Video ID: ${VIDEO_ID:-unknown}"

if [ -n "${VIDEO_ID:-}" ]; then
	echo "=== 9. PUT Update Video ($VIDEO_ID) ==="
	curl -sS -X PUT "$BASE_URL/api/videos/$VIDEO_ID" \
		-H "Content-Type: application/json" \
		-d '{
      "title": "Menyiapkan Lahan Tanam (Revisi)",
      "is_published": 1
    }' | pretty

	echo "=== 10. DELETE Video ($VIDEO_ID) ==="
	curl -sS -X DELETE "$BASE_URL/api/videos/$VIDEO_ID" | pretty
	VIDEO_ID=""
fi

echo "=== Selesai ==="
