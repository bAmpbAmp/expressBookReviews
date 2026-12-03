#!/usr/bin/env bash
set -euo pipefail
mkdir -p evidence
base=http://localhost:5000
capture() {
  local name="$1"; shift
  { printf 'curl'; printf ' %q' "$@"; printf '\n'; curl --fail-with-body -sS "$@"; printf '\n'; } | tee "evidence/$name.txt"
}
capture githubrepo https://api.github.com/repos/bAmpbAmp/expressBookReviews
capture getallbooks "$base/"
capture getbooksbyISBN "$base/isbn/1"
capture getbooksbyauthor "$base/author/Unknown"
capture getbooksbytitle "$base/title/Things%20Fall%20Apart"
capture getbookreview "$base/review/1"
user="demo$(date +%s)"
data="{\"username\":\"$user\",\"password\":\"DemoBook123!\"}"
capture register -X POST -H 'Content-Type: application/json' -d "$data" "$base/register"
jar=$(mktemp)
trap 'rm -f "$jar"' EXIT
capture login -c "$jar" -X POST -H 'Content-Type: application/json' -d "$data" "$base/customer/login"
capture reviewadded -b "$jar" -X PUT "$base/customer/auth/review/1?review=Excellent%20book"
capture deletereview -b "$jar" -X DELETE "$base/customer/auth/review/1"
