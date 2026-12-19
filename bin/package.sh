#!/bin/sh
# Builds dist/peroks-meta-fields-columns.zip from the files that .distignore doesn't list. Run from the plugin root.
set -e

slug=peroks-meta-fields-columns

rm -rf dist
mkdir -p "dist/$slug"
rsync -a --exclude-from=.distignore ./ "dist/$slug/"
(cd dist && zip -qr "$slug.zip" "$slug")
