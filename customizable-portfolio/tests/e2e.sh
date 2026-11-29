#!/usr/bin/env bash
# End-to-end API test for FolioCraft.
# Usage: SERVER_LOG=/path/to/server.log DATABASE_URL=... tests/e2e.sh [base-url]
# The server must run without SMTP so emails (reset/verify links) are written to SERVER_LOG.
set -u
B=${1:-http://localhost:3000}
F=$(cd "$(dirname "$0")" && pwd)/fixtures
LOG=${SERVER_LOG:-/tmp/foliocraft.log}
DB=${DATABASE_URL:-postgresql://postgres:postgres@localhost:5432/foliocraft}
DB=${DB%%\?*}
J=/tmp/e2e; rm -rf $J; mkdir -p $J
pass=0; fail=0
ok(){ echo "  ✓ $1"; pass=$((pass+1)); }
bad(){ echo "  ✗ $1 :: $2"; fail=$((fail+1)); }
check(){ # name, expected-substring, actual
  if [[ "$3" == *"$2"* ]]; then ok "$1"; else bad "$1" "${3:0:200}"; fi; }
code(){ curl -s -o /dev/null -w "%{http_code}" "$@"; }
req(){ local jar=$1; shift; curl -s -b $J/$jar -c $J/$jar -H 'content-type: application/json' "$@"; }

U=demo$RANDOM
echo "== Auth"
r=$(req a -XPOST $B/api/auth/register -d "{\"email\":\"$U@example.com\",\"username\":\"$U\",\"password\":\"Passw0rd!\",\"fullName\":\"Jordan Avery\"}")
check "register" '"ok":true' "$r"
r=$(req a -XPOST $B/api/auth/register -d "{\"email\":\"$U@example.com\",\"username\":\"$U\",\"password\":\"Passw0rd!\",\"fullName\":\"J\"}")
check "duplicate rejected" 'already exists' "$r"
check "dashboard needs auth" "307" "$(code $B/dashboard)"
check "dashboard with session" "200" "$(code -b $J/a $B/dashboard)"
r=$(req x -XPOST $B/api/auth/login -d "{\"email\":\"$U@example.com\",\"password\":\"nope12345\"}")
check "wrong password" "don't match" "$r"
r=$(req b -XPOST $B/api/auth/login -d "{\"email\":\"$U@EXAMPLE.com\",\"password\":\"Passw0rd!\"}")
check "login (case-insensitive email)" '"ok":true' "$r"
r=$(req b -XPOST $B/api/auth/logout)
check "logout" '"ok":true' "$r"
check "session revoked after logout" "401" "$(code -b $J/b $B/api/profile)"
r=$(curl -s -H 'origin: https://evil.example' -H 'content-type: application/json' -b $J/a -XPUT $B/api/profile -d '{}')
check "cross-origin write blocked" "Cross-site" "$r"

echo "== Uploads"
r=$(curl -s -b $J/a -F file=@$F/avatar.jpg -F kind=image $B/api/upload); AV=$(echo $r | python3 -c 'import sys,json;print(json.load(sys.stdin)["url"])'); check "upload avatar" "/api/files/" "$AV"
r=$(curl -s -b $J/a -F file=@$F/cover.png -F kind=image $B/api/upload); CV=$(echo $r | python3 -c 'import sys,json;print(json.load(sys.stdin)["url"])')
for i in 0 1 2 3 4; do r=$(curl -s -b $J/a -F file=@$F/p$i.png -F kind=image $B/api/upload); eval "P$i=$(echo $r | python3 -c 'import sys,json;print(json.load(sys.stdin)["url"])')"; done
check "upload gallery" "/api/files/" "$P4"
r=$(curl -s -b $J/a -F file=@$F/fake.png -F kind=image $B/api/upload)
check "disguised SVG rejected" "Upload a JPG" "$r"
check "uploaded file served" "200" "$(code $B$AV)"
check "path traversal blocked" "404" "$(code "$B/api/files/..%2F..%2Fetc/passwd")"

echo "== Profile"
r=$(req a -XPUT $B/api/profile -d "{\"fullName\":\"Jordan Avery\",\"title\":\"Full-stack engineer\",\"tagline\":\"I build reliable products that people enjoy using.\",\"introduction\":\"Engineer with 6 years across fintech and climate tech. I care about fast, accessible interfaces and boring, dependable backends.\",\"bio\":\"I started out building internal tools at a logistics startup and never stopped caring about the people on the other side of the screen.\\n\\nToday I lead small teams shipping web products end to end.\",\"location\":\"Karachi, Pakistan\",\"email\":\"jordan@example.com\",\"phone\":\"+92 300 1234567\",\"avatarUrl\":\"$AV\",\"coverUrl\":\"$CV\",\"resumeUrl\":null,\"resumeName\":null}")
check "save profile" '"title":"Full-stack engineer"' "$r"
r=$(req a -XPUT $B/api/profile -d '{"fullName":"x","title":"","tagline":"","bio":"","introduction":"","location":"","email":"not-an-email","phone":"abc","avatarUrl":"javascript:alert(1)"}')
check "profile validation" 'fieldErrors' "$r"

echo "== Projects"
mk(){ req a -XPOST $B/api/projects -d "$1" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d.get("item",{}).get("id") or d)'; }
A=$(mk "{\"title\":\"Carbon Ledger\",\"summary\":\"Emissions accounting for mid-size manufacturers, from invoice to audit-ready report.\",\"overview\":\"A SaaS platform that reads supplier invoices and estimates scope 3 emissions.\",\"objectives\":\"Make carbon reporting take hours instead of weeks.\",\"problem\":\"Manufacturers spent six weeks every quarter compiling spreadsheets.\",\"solution\":\"Automatic invoice parsing with an auditable calculation trail.\",\"process\":\"Interviewed 14 sustainability leads, prototyped in two weeks, then shipped weekly.\",\"results\":\"Adopted by 40 factories in the first year.\",\"category\":\"Web App\",\"technologies\":[\"TypeScript\",\"Next.js\",\"PostgreSQL\"],\"tools\":[\"Docker\",\"Figma\"],\"achievements\":[\"Reporting time cut from 6 weeks to 2 days\",\"SOC 2 Type II in 5 months\"],\"githubUrl\":\"https://github.com/example/carbon\",\"liveUrl\":\"https://carbon.example.com\",\"externalUrl\":\"https://medium.com/example\",\"extraLinks\":[{\"label\":\"Press coverage\",\"url\":\"https://news.example.com/carbon\"}],\"thumbnailUrl\":\"$P0\",\"images\":[{\"url\":\"$P1\",\"caption\":\"Supplier dashboard\"},{\"url\":\"$P2\",\"caption\":\"Audit trail\"},{\"url\":\"$P3\",\"caption\":\"\"}],\"startDate\":\"2023-02\",\"endDate\":\"2024-06\",\"status\":\"COMPLETED\",\"featured\":true,\"published\":true}")
check "create project" "c" "$A"
Bp=$(mk "{\"title\":\"Tide\",\"summary\":\"Offline-first field notes app for marine biologists.\",\"category\":\"Mobile App\",\"technologies\":[\"React Native\",\"SQLite\"],\"thumbnailUrl\":\"$P2\",\"githubUrl\":\"https://github.com/example/tide\",\"status\":\"IN_PROGRESS\",\"startDate\":\"2024-09\",\"published\":true}")
C=$(mk "{\"title\":\"Rent Split\",\"summary\":\"A tiny app that splits bills fairly between flatmates.\",\"category\":\"Web App\",\"technologies\":[\"Svelte\"],\"thumbnailUrl\":\"$P4\",\"liveUrl\":\"https://rent.example.com\",\"published\":true}")
D=$(mk "{\"title\":\"Secret Draft\",\"summary\":\"Not ready yet\",\"category\":\"Research\"}")
r=$(req a -XPOST $B/api/projects -d '{"title":"","githubUrl":"ftp://bad","extraLinks":[{"label":"x","url":"javascript:alert(1)"}]}')
check "project validation" '"title":"Title is required"' "$r"
check "project url validation" 'githubUrl' "$r"
r=$(req a -XPOST $B/api/projects -d '{"title":"Carbon Ledger"}' | python3 -c 'import sys,json;print(json.load(sys.stdin)["item"]["slug"])')
check "unique slug" "carbon-ledger-2" "$r"; DUPSLUG_ID=$(req a $B/api/projects | python3 -c 'import sys,json;print([p["id"] for p in json.load(sys.stdin)["items"] if p["slug"]=="carbon-ledger-2"][0])')
req a -XDELETE $B/api/projects/$DUPSLUG_ID >/dev/null
r=$(req a -XPOST $B/api/projects/$A/duplicate | python3 -c 'import sys,json;d=json.load(sys.stdin)["item"];print(d["title"],d["published"],d["id"])'); E=$(echo $r | awk '{print $NF}')
check "duplicate project" "Carbon Ledger (copy) False" "$r"
r=$(req a $B/api/projects/$E | python3 -c 'import sys,json;print(len(json.load(sys.stdin)["item"]["images"]))')
check "duplicate keeps images" "3" "$r"
r=$(req a -XPUT $B/api/projects/$E -d '{"title":"Carbon Ledger v2","summary":"Edited","images":[]}' | python3 -c 'import sys,json;d=json.load(sys.stdin)["item"];print(d["slug"],d["summary"])')
check "edit project" "carbon-ledger-v2 Edited" "$r"
req a -XDELETE $B/api/projects/$E >/dev/null
check "delete project" "404" "$(code -b $J/a $B/api/projects/$E)"
r=$(req a -XPOST $B/api/projects/$D/publish -d '{"published":true}'); check "publish" '"published":true' "$r"
r=$(req a -XPOST $B/api/projects/$D/publish -d '{"published":false}'); check "unpublish" '"published":false' "$r"
r=$(req a -XPOST $B/api/projects/$Bp/feature -d '{"featured":true}'); check "feature toggle" '"featured":true' "$r"
req a -XPOST $B/api/projects/reorder -d "{\"ids\":[\"$A\",\"$Bp\",\"$C\",\"$D\"]}" >/dev/null
r=$(req a "$B/api/projects" | python3 -c 'import sys,json;print(",".join(p["title"] for p in json.load(sys.stdin)["items"]))')
check "reorder" "Carbon Ledger,Tide,Rent Split,Secret Draft" "$r"
r=$(req a "$B/api/projects?q=svelte" | python3 -c 'import sys,json;print([p["title"] for p in json.load(sys.stdin)["items"]])')
check "search by technology" "Rent Split" "$r"
r=$(req a "$B/api/projects?status=draft" | python3 -c 'import sys,json;print([p["title"] for p in json.load(sys.stdin)["items"]])')
check "filter drafts" "['Secret Draft']" "$r"

echo "== Skills / experience / education / certs / social"
for s in '{"name":"TypeScript","category":"Programming","level":5,"related":["Node.js","Deno"],"icon":""}' '{"name":"PostgreSQL","category":"Engineering","level":4,"related":[]}' '{"name":"System design","category":"Engineering","level":4}' '{"name":"Product strategy","category":"Business","level":3}' '{"name":"Figma","category":"Design","level":3}'; do req a -XPOST $B/api/skills -d "$s" >/dev/null; done
r=$(req a $B/api/skills | python3 -c 'import sys,json;print(len(json.load(sys.stdin)["items"]))'); check "skills created" "5" "$r"
r=$(req a -XPOST $B/api/skills -d '{"name":"","level":9}'); check "skill validation" 'fieldErrors' "$r"
r=$(req a -XPOST $B/api/experience -d '{"company":"Northwind","title":"Senior Engineer","employmentType":"Full-time","location":"Remote","startDate":"2022-01","current":true,"endDate":"2023-01","description":"Lead engineer on the payments platform.","responsibilities":["Own the ledger service","Mentor three engineers"],"achievements":["Cut failed payouts by 72%"]}')
check "experience current clears end date" '"endDate":null' "$r"
req a -XPOST $B/api/experience -d '{"company":"Blue Ocean Labs","title":"Software Engineer","employmentType":"Full-time","startDate":"2019-03","endDate":"2021-12","description":"Built data pipelines and internal tools.","achievements":["Shipped 3 products"]}' >/dev/null
r=$(req a -XPOST $B/api/experience -d '{"company":"X","title":"Y","startDate":"2022-05","endDate":"2021-01"}'); check "experience date validation" 'End date must be after' "$r"
r=$(req a -XPOST $B/api/education -d '{"institution":"NED University","degree":"BE","field":"Software Engineering","startDate":"2014-09","endDate":"2018-06","description":"","achievements":["Dean'"'"'s list"]}'); check "education" '"degree":"BE"' "$r"
r=$(req a -XPOST $B/api/certifications -d "{\"name\":\"AWS Solutions Architect – Associate\",\"issuer\":\"Amazon Web Services\",\"issueDate\":\"2023-04-10\",\"expirationDate\":\"2026-04-10\",\"credentialId\":\"AWS-123\",\"verificationUrl\":\"https://aws.amazon.com/verification\",\"imageUrl\":\"$P1\"}"); check "certification" '"issuer":"Amazon Web Services"' "$r"
for s in '{"platform":"GitHub","url":"https://github.com/jordan"}' '{"platform":"LinkedIn","url":"https://linkedin.com/in/jordan"}' '{"platform":"X","url":"https://x.com/jordan"}' '{"platform":"Website","url":"https://jordan.dev"}'; do req a -XPOST $B/api/social-links -d "$s" >/dev/null; done
r=$(req a -XPOST $B/api/social-links -d '{"platform":"GitHub","url":"javascript:alert(1)"}'); check "social url validation" 'fieldErrors' "$r"
SID=$(req a $B/api/skills | python3 -c 'import sys,json;print(json.load(sys.stdin)["items"][0]["id"])')
r=$(req a -XPUT $B/api/skills/$SID -d '{"name":"TypeScript","category":"Programming","level":4,"related":["Node.js"]}'); check "edit skill" '"level":4' "$r"

echo "== Isolation (second user cannot touch first user's data)"
V=intruder$RANDOM
req v -XPOST $B/api/auth/register -d "{\"email\":\"$V@example.com\",\"username\":\"$V\",\"password\":\"Passw0rd!\",\"fullName\":\"Mallory\"}" >/dev/null
check "read other's project" "404" "$(code -b $J/v $B/api/projects/$A)"
check "edit other's project" "404" "$(code -b $J/v -XPUT -H 'content-type: application/json' $B/api/projects/$A -d '{"title":"pwned"}')"
check "delete other's project" "404" "$(code -b $J/v -XDELETE $B/api/projects/$A)"
check "publish other's project" "404" "$(code -b $J/v -XPOST -H 'content-type: application/json' $B/api/projects/$D/publish -d '{"published":true}')"
check "duplicate other's project" "404" "$(code -b $J/v -XPOST $B/api/projects/$A/duplicate)"
check "edit other's skill" "404" "$(code -b $J/v -XPUT -H 'content-type: application/json' $B/api/skills/$SID -d '{"name":"x","level":1}')"
check "delete other's skill" "404" "$(code -b $J/v -XDELETE $B/api/skills/$SID)"
req v -XPOST $B/api/projects/reorder -d "{\"ids\":[\"$D\",\"$C\"]}" >/dev/null
r=$(req a "$B/api/projects" | python3 -c 'import sys,json;print(",".join(p["title"] for p in json.load(sys.stdin)["items"]))')
check "reorder other's projects ignored" "Carbon Ledger,Tide,Rent Split,Secret Draft" "$r"
r=$(req v $B/api/skills | python3 -c 'import sys,json;print(len(json.load(sys.stdin)["items"]))'); check "lists are user-scoped" "0" "$r"

echo "== Publishing & public portfolio"
check "private portfolio is 404 to visitors" "404" "$(code $B/$U)"
check "owner sees private notice" "200" "$(code -b $J/a $B/$U)"
check "preview hidden from others" "404" "$(code -b $J/v "$B/$U?preview=1")"
check "owner preview works" "200" "$(code -b $J/a "$B/$U?preview=1")"
r=$(req a -XPUT $B/api/appearance -d '{"theme":"light","layout":"spotlight","projectLayout":"grid","accent":"walnut","font":"editorial","sections":[{"id":"about","visible":true},{"id":"featured","visible":true},{"id":"projects","visible":true},{"id":"skills","visible":true},{"id":"experience","visible":true},{"id":"education","visible":true},{"id":"certifications","visible":true},{"id":"contact","visible":true}]}')
check "save draft appearance" '"accent":"walnut"' "$r"
r=$(req a -XPUT $B/api/appearance -d '{"theme":"neon","layout":"x","projectLayout":"grid","accent":"a","font":"comic","sections":[]}'); check "appearance validation" 'fieldErrors' "$r"
r=$(req a -XPOST $B/api/appearance/publish); check "publish portfolio" '"isPublic":true' "$r"
html=$(curl -s $B/$U)
check "public page renders name" "Jordan Avery" "$html"
check "published project listed" "Tide" "$html"
check "draft project hidden" "" "$( [[ "$html" == *"Secret Draft"* ]] && echo LEAK || echo '')"
[[ "$html" == *"Secret Draft"* ]] && bad "draft hidden" "draft visible publicly"
check "light theme applied" 'data-theme="light"' "$html"
check "SEO title" "<title>Jordan Avery — Full-stack engineer</title>" "$html"
check "JSON-LD" 'application/ld+json' "$html"
check "project detail page" "200" "$(code $B/$U/projects/carbon-ledger)"
dh=$(curl -s $B/$U/projects/carbon-ledger)
check "detail: problem/solution" "Problem &amp; solution" "$dh"
check "detail: next project nav" "Next project" "$dh"
check "draft project page hidden" "404" "$(code $B/$U/projects/secret-draft)"
check "draft visible in owner preview" "200" "$(code -b $J/a "$B/$U/projects/secret-draft?preview=1")"
req a -XPUT $B/api/appearance -d '{"theme":"dark","layout":"split","projectLayout":"list","accent":"amber","font":"technical","sections":[{"id":"projects","visible":true},{"id":"about","visible":false}]}' >/dev/null
check "unpublished appearance not live" 'data-theme="light"' "$(curl -s $B/$U)"
check "draft appearance in preview" 'data-theme="dark"' "$(curl -s -b $J/a "$B/$U?preview=1")"
r=$(req a -XPATCH $B/api/appearance -d '{"isPublic":false}'); check "make private" '"isPublic":false' "$r"
check "private again" "404" "$(code $B/$U)"
req a -XPATCH $B/api/appearance -d '{"isPublic":true}' >/dev/null
curl -s -A "Mozilla/5.0 test" $B/$U >/dev/null; curl -s -A "Mozilla/5.0 other" $B/$U/projects/tide >/dev/null; sleep 1
check "views recorded" "Portfolio views" "$(curl -s -b $J/a $B/dashboard)"
r=$(psql -tA $DB -c "select count(*) from portfolio_views v join users u on u.id=v.user_id where u.username='$U'")
check "view rows (bots/owner excluded, deduped)" "2" "$r"
check "sitemap lists portfolio" "/$U" "$(curl -s $B/sitemap.xml)"

echo "== Account"
r=$(req a -XPOST $B/api/account/password -d '{"currentPassword":"wrong","newPassword":"NewPassw0rd"}'); check "change password needs current" "incorrect" "$r"
r=$(req a -XPOST $B/api/account/password -d '{"currentPassword":"Passw0rd!","newPassword":"NewPassw0rd"}'); check "change password" '"ok":true' "$r"
r=$(req c -XPOST $B/api/auth/login -d "{\"email\":\"$U@example.com\",\"password\":\"NewPassw0rd\"}"); check "login with new password" '"ok":true' "$r"
check "export data" "Carbon Ledger" "$(curl -s -b $J/a $B/api/account/export)"
r=$(req a -XPATCH $B/api/account -d "{\"username\":\"$V\",\"email\":\"$U@example.com\"}"); check "username clash" "taken" "$r"

echo "== Forgot / reset password"
req z -XPOST $B/api/auth/forgot -d "{\"email\":\"$V@example.com\"}" >/dev/null; sleep 1
TOKEN=$(grep -o "reset-password?token=[A-Za-z0-9_-]*" $LOG | tail -1 | cut -d= -f2)
r=$(req z -XPOST $B/api/auth/reset -d "{\"token\":\"$TOKEN\",\"password\":\"Reset12345\"}"); check "reset password" '"ok":true' "$r"
r=$(req z -XPOST $B/api/auth/reset -d "{\"token\":\"$TOKEN\",\"password\":\"Reset12345\"}"); check "reset token single-use" "expired or was already used" "$r"
check "old sessions revoked on reset" "401" "$(code -b $J/v $B/api/profile)"
r=$(req z -XPOST $B/api/auth/forgot -d '{"email":"nobody@nowhere.com"}'); check "forgot doesn't reveal accounts" '"ok":true' "$r"

echo "== Email verification"
req a -XPOST $B/api/auth/resend >/dev/null; sleep 1
VT=$(grep -o "verify-email?token=[A-Za-z0-9_-]*" $LOG | tail -1 | cut -d= -f2)
check "verify email" "Email confirmed" "$(curl -s "$B/verify-email?token=$VT")"
check "verify token single-use" "Link not valid" "$(curl -s "$B/verify-email?token=$VT")"

echo "== Delete account (intruder)"
r=$(req z -XDELETE $B/api/account -d '{"password":"Reset12345"}'); check "delete account" '"ok":true' "$r"
check "deleted user's portfolio gone" "404" "$(code $B/$V)"

echo; echo "USER=$U"; echo "PASSED $pass  FAILED $fail"
