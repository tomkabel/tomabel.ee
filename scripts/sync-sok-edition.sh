#!/usr/bin/env bash
# Vendor the built interactive SoK edition (Astro static output) into this repo.
#
#   scripts/sync-sok-edition.sh <path-to-dist> [--allow-root-base] [--allow-noindex]
#
# <dist> is web/app/dist of the paper repo, built with Astro
#   base: '/disclosures/why-vlms-break-client-side-anti-fraud', site: 'https://tomabel.ee'
# (the paper repo: `make web && make web-check`).
#
# The edition lands in public/disclosures/<slug>/, which Vite copies verbatim into
# pub/ (scripts/spa-routes.mjs skips this route so it never overwrites it).
# The directory is replaced as a whole: staged next to the target, then swapped
# with two renames, so a failed run leaves the previous edition untouched.
#
# Flags (dry-run testing only; never for the real sync):
#   --allow-root-base   dist was built with base '/'. References are NOT rewritten;
#                       the staged copy will fail the prepare step, so this flag only
#                       lets the base check be skipped and still fails later. Kept
#                       for diagnostics: it shows every root-relative reference.
#   --allow-noindex     do not fail when the page carries noindex.
set -euo pipefail

SLUG="why-vlms-break-client-side-anti-fraud"
PREFIX="/disclosures/${SLUG}/"

dist="" allow_root=0 allow_noindex=0
for a in "$@"; do
  case "$a" in
    --allow-root-base) allow_root=1 ;;
    --allow-noindex) allow_noindex=1 ;;
    -h|--help) sed -n '2,22p' "$0"; exit 0 ;;
    -*) echo "unknown flag: $a" >&2; exit 2 ;;
    *) [ -z "$dist" ] && dist="$a" || { echo "one dist path only" >&2; exit 2; } ;;
  esac
done
[ -n "$dist" ] || { echo "usage: $0 <path-to-dist> [--allow-root-base] [--allow-noindex]" >&2; exit 2; }

repo="$(cd "$(dirname "$0")/.." && pwd)"
dist="$(cd "$dist" && pwd)"
target="$repo/public/disclosures/$SLUG"

[ -f "$dist/index.html" ] || { echo "FAIL: $dist/index.html missing" >&2; exit 1; }
[ -d "$dist/_astro" ] && [ -n "$(ls -A "$dist/_astro")" ] || { echo "FAIL: $dist/_astro missing or empty" >&2; exit 1; }

# A stylesheet link (href) or, when Astro inlines the stylesheets, a script (src) under the base path proves it.
if ! grep -Eq "(href|src)=\"${PREFIX}_astro/" "$dist/index.html"; then
  if [ "$allow_root" -eq 0 ]; then
    echo "FAIL: dist was not built with base '${PREFIX%/}' (no ${PREFIX}_astro/ references)." >&2
    echo "      Rebuild the paper repo web app with that Astro base, or pass --allow-root-base to diagnose." >&2
    exit 1
  fi
  echo "WARN: dist uses a root base; the prepare step below will list every root-relative reference." >&2
fi

# Provenance of the dist: the paper repo checkout it was built from.
src_root="$(git -C "$dist" rev-parse --show-toplevel 2>/dev/null || true)"
if [ -n "$src_root" ]; then
  src_commit="$(git -C "$src_root" rev-parse HEAD)"
  src_branch="$(git -C "$src_root" rev-parse --abbrev-ref HEAD)"
  src_remote="$(git -C "$src_root" config --get remote.origin.url || echo none)"
  src_subject="$(git -C "$src_root" log -1 --format=%s)"
  src_dirty="clean"
  [ -z "$(git -C "$src_root" status --porcelain -- paper.md web 2>/dev/null)" ] || src_dirty="DIRTY (uncommitted changes in paper.md or web/)"
else
  src_commit="unknown"; src_branch="unknown"; src_remote="unknown"; src_subject="unknown"; src_dirty="unknown (dist is not inside a git checkout)"
fi

mkdir -p "$repo/public/disclosures"
stage="$(mktemp -d "$repo/public/disclosures/.sok-stage.XXXXXX")"
old=""
cleanup() { rm -rf "$stage"; [ -z "$old" ] || rm -rf "$old"; }
trap cleanup EXIT

# Copy everything except what GitHub Pages cannot use or must not serve:
# precompressed *.gz (Pages does its own gzip) and the edition's robots.txt (only the site-root
# one counts). The edition's sitemap.xml is kept: it lists only URLs under this prefix, so it is
# a valid sitemap at this path, and the site-root robots.txt declares it as an extra Sitemap line.
(cd "$dist" && find . -type f ! -name '*.gz' ! -path './robots.txt' -print0 | sort -z) |
  while IFS= read -r -d '' f; do
    mkdir -p "$stage/$(dirname "$f")"
    cp -p "$dist/$f" "$stage/$f"
  done

node "$repo/scripts/sok-prepare-edition.mjs" "$stage" "$PREFIX"

[ -f "$stage/index.html" ] && [ -d "$stage/_astro" ] || { echo "FAIL: staged edition is incomplete" >&2; exit 1; }
if [ "$allow_noindex" -eq 0 ] && grep -qi 'name="robots"[^>]*noindex' "$stage/index.html"; then
  echo "FAIL: noindex present" >&2; exit 1
fi

files="$(cd "$stage" && find . -type f | wc -l | tr -d ' ')"
bytes="$(du -sk "$stage" | cut -f1)"
cat > "$stage/SOURCE" <<EOF
Vendored build of the interactive SoK edition. Do not edit by hand; regenerate with
scripts/sync-sok-edition.sh <dist>.

source_repo:    ${src_remote}
source_commit:  ${src_commit}
source_branch:  ${src_branch}
source_subject: ${src_subject}
source_tree:    ${src_dirty}
dist_path:      ${dist}
synced_at:      $(date -u +%Y-%m-%dT%H:%M:%SZ)
url_prefix:     ${PREFIX}
files:          ${files}
size_kib:       ${bytes}
transforms:     *.gz and robots.txt dropped (sitemap.xml kept); inline <script> moved to _astro/inline.<hash>.js
                (site CSP is script-src 'self'); hard-coded '/data/' and '/vendor/d3.min.js'
                in scripts/embed-runtime.js moved under url_prefix.
EOF

# Swap: target -> .old, stage -> target. A failure between the renames is the only window
# with no edition on disk; the trap does not remove .old until both renames succeeded.
mkdir -p "$(dirname "$target")"
if [ -e "$target" ]; then
  old="$(mktemp -d "$repo/public/disclosures/.sok-old.XXXXXX")"
  rmdir "$old"
  mv -T "$target" "$old"
fi
if ! mv -T "$stage" "$target"; then
  [ -z "$old" ] || mv -T "$old" "$target"
  old=""
  echo "FAIL: could not install the staged edition; previous edition restored" >&2
  exit 1
fi
chmod 755 "$target"
echo "synced ${files} files (${bytes} KiB) from ${src_commit:0:12} [${src_dirty}] into public/disclosures/${SLUG}/"
