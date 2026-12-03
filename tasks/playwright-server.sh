#!/bin/sh
# Starts a Playwright browser server in Docker, at the exact version of the `playwright` package installed here, for
# hosts where Playwright cannot run its browsers (WebKit on most Linux distributions other than Ubuntu).
#
# Usage: tasks/playwright-server.sh [start|stop]
# Then:  PW_WS_ENDPOINT=ws://127.0.0.1:3125/ PW_WS_BROWSERS=webkit pnpm test:cross-browser

set -eu

PORT=${PW_SERVER_PORT:-3125}
NAME=clever-components-playwright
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

if [ "$(docker inspect -f '{{.State.Running}} {{.Config.Image}}' "$NAME" 2>/dev/null)" = "true $image" ]; then
	exit 0
fi
docker rm -f "$NAME" >/dev/null 2>&1 || true

# --network host: the browsers reach the test server on localhost.
docker run -d --rm --init --name "$NAME" \
	--network host --ipc host \
	--user "$(id -u):$(id -g)" -e HOME=/tmp \
	"$image" \
	/bin/sh -c "cd /tmp && npx -y playwright-core@$version run-server --port $PORT --host 127.0.0.1" >/dev/null

i=0
until curl -s -o /dev/null "http://127.0.0.1:$PORT/"; do
	i=$((i + 1))
	if [ "$i" -gt 120 ]; then
		echo "Playwright server did not start, see: docker logs $NAME" >&2
		exit 1
	fi
	sleep 0.5
done
