# clean-demo-app — `vulnerable` branch

> ⚠️ This branch is **intentionally vulnerable**. It is used only for the
> "Runtime Security with Falco" section of the course, to show Falco detecting
> a container compromise at runtime. Do **not** deploy it anywhere real.

`main` is a tiny static site that runs clean through the whole pipeline. This
branch is the same app with one deliberate flaw added, plus the minimum backend
needed to make the flaw reachable and the compromise observable:

- **OS Command Injection (CWE-78)** in `GET /api/ping?host=` — the `host`
  query parameter is passed straight into a shell command (`server.js`).
- Built on a normal `node:20-slim` image (a shell inside the container, runs as
  root) instead of a minimal/distroless image, so the attacker actually lands
  somewhere and Falco has something to see.

## Trigger it (no browser needed)

```bash
# benign
curl "http://<node-ip>:30002/api/ping?host=8.8.8.8"
# command injection — runs `id` as a new process in the container
curl "http://<node-ip>:30002/api/ping?host=8.8.8.8;id"
# read a sensitive file
curl "http://<node-ip>:30002/api/ping?host=;cat%20/etc/shadow"
# spawn a shell
curl "http://<node-ip>:30002/api/ping?host=;sh%20-c%20id"
```

Each of these makes Node spawn `/bin/sh -c "ping -c 1 ..."` inside the
container. Falco sees the shell spawn / sensitive-file read and alerts within
seconds — the detection the pipeline's shift-left scans can't give you, because
none of this exists until the container is actually running.
