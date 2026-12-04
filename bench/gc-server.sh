#!/bin/sh
# Starts `bench/gc-server.js` in the Playwright image, for `bench/gc.js`: it launches the browsers with their garbage
# collection logging on and writes their output to `$GC_DIR/out/`.
#
# Usage: GC_DIR=<a directory> bench/gc-server.sh [start|stop]
# Then:  GC_DIR=<the same directory> node bench/gc.js

set -eu

NAME=clever-components-gc
version=$(pnpm why playwright --depth 0 --json | node -e 'process.stdout.write(JSON.parse(require("fs").readFileSync(0, "utf8"))[0].version)')
image=mcr.microsoft.com/playwright:v$version-noble

case "${1:-start}" in
stop)
	docker rm -f "$NAME" >/dev/null 2>&1 || true
	exit 0
	;;
start) ;;
*)
	echo "usage: $0 [start|stop]" >&2
	exit 2
	;;
esac

: "${GC_DIR:?GC_DIR: the directory the browsers write their output to}"
mkdir -p "$GC_DIR/out"
cp "$(dirname "$0")/gc-server.js" "$GC_DIR/gc-server.js"
docker rm -f "$NAME" >/dev/null 2>&1 || true
# --network host: the browsers reach the benchmark page on localhost, and the runner reaches the server.
docker run -d --rm --init --name "$NAME" \
	--network host --ipc host \
	--user "$(id -u):$(id -g)" -e HOME=/tmp \
	-v "$GC_DIR:/w" \
	"$image" \
	/bin/sh -c "mkdir -p /tmp/pw && cd /tmp/pw && npm i -s playwright-core@$version >/dev/null 2>&1 && node /w/gc-server.js" >/dev/null

i=0
until curl -s -o /dev/null "http://127.0.0.1:3130/"; do
	i=$((i + 1))
	if [ "$i" -gt 240 ]; then
		echo "GC server did not start, see: docker logs $NAME" >&2
		exit 1
	fi
	sleep 0.5
done
