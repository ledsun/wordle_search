#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
export BUNDLE_GEMFILE="$PWD/Gemfile"
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
version=4.0.10
curl --fail --location "https://cache.ruby-lang.org/pub/ruby/4.0/ruby-$version.tar.gz" -o "$stage/source.tar.gz"
echo "b53eef3371fa5d3e3b74340edcd015f06d5d8853968d4e539a5264fce41ed9f1  $stage/source.tar.gz" | sha256sum --check
tar xzf "$stage/source.tar.gz" -C "$stage"

export RUBY_WASM_ROOT="$stage/build-cache"
export ENCS='--no-encs=* --no-transes=*'
export optflags='-Oz -fno-fast-math'
bundle exec rbwasm build --ruby-version "$stage/ruby-$version" --build-profile minimal \
  --no-stdlib --output "$stage/ruby.wasm"
wasm-strip "$stage/ruby.wasm"
mv "$stage/ruby.wasm" "ruby-$version.wasm"
