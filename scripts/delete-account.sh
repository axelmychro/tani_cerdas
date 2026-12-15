#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://127.0.0.1:7457}"
TEST_EMAIL="test-delete-$(date +%s)@example.com"
TEST_PASS="rahasia123"

echo "=== 1. Daftar akun uji ==="
curl -sS -X POST "$BASE_URL/api/auth/register" \
	-H "Content-Type: application/json" \
	-d "{\"name\":\"Akun Uji Hapus\",\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASS\",\"role\":\"pengguna\"}"
echo ""

echo "=== 2. Coba hapus dengan password salah (harus 401) ==="
BAD_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE "$BASE_URL/api/auth/account" \
	-H "Content-Type: application/json" \
	-d "{\"email\":\"$TEST_EMAIL\",\"password\":\"salah123\"}")
echo "HTTP Status: $BAD_CODE"

echo "=== 3. Hapus akun dengan kredensial benar ==="
curl -sS -X DELETE "$BASE_URL/api/auth/account" \
	-H "Content-Type: application/json" \
	-d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASS\"}"
echo ""

echo "=== 4. Coba login setelah akun dihapus (harus 401) ==="
LOGIN_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_URL/api/auth/login" \
	-H "Content-Type: application/json" \
	-d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASS\"}")
echo "HTTP Status: $LOGIN_CODE"
