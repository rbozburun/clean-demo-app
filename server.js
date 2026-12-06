// clean-demo-app — VULNERABLE build (branch: vulnerable)
//
// This is the SAME demo app as `main`, but with ONE intentional flaw added
// for the "Runtime Security with Falco" section of the course. It exists only
// on this branch. `main` stays clean and runs the pipeline end to end.
//
// Why a backend at all? The `main` branch is a static nginx site, and its
// container (nginx:alpine) is fine for the pipeline demo. But to show Falco
// catching a real container compromise at RUNTIME we need two things the
// static site can't give us:
//   1. a reachable vulnerability an attacker can trigger from outside, and
//   2. a shell inside the container for that attacker to land in.
// So this branch ships a tiny Node backend on a normal (non-distroless) image.

const express = require("express");
const { exec } = require("child_process");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Serve the little status page (same page as main, moved under public/).
app.use(express.static(path.join(__dirname, "public")));

// Liveness endpoint — used by Kubernetes and kept identical to a real app.
app.get("/health", (req, res) => res.json({ status: "ok" }));

// ---------------------------------------------------------------------------
// INTENTIONALLY VULNERABLE ENDPOINT — OS Command Injection (CWE-78)
// ---------------------------------------------------------------------------
// A "network diagnostics" feature: ping a host the caller supplies. The bug is
// that `host` is concatenated straight into a shell command, so anything after
// a `;`, `|` or `&&` runs as a new process inside the container.
//
// Trigger it with curl (no browser needed):
//   curl "http://<node-ip>:30002/api/ping?host=8.8.8.8"          # benign
//   curl "http://<node-ip>:30002/api/ping?host=8.8.8.8;id"       # runs `id`
//   curl "http://<node-ip>:30002/api/ping?host=;cat%20/etc/shadow"
//   curl "http://<node-ip>:30002/api/ping?host=;sh"              # shell attempt
//
// Each of these makes Node spawn `/bin/sh -c "ping -c 1 ..."`, which is exactly
// the kind of unexpected process/file activity Falco is built to detect. The
// pipeline's SAST stage (SonarQube) would flag this too — which is the point:
// SAST finds it before deploy, Falco catches it if it ships anyway.
app.get("/api/ping", (req, res) => {
  const host = req.query.host || "127.0.0.1";
  exec(`ping -c 1 ${host}`, { timeout: 5000 }, (err, stdout, stderr) => {
    res
      .type("text/plain")
      .send(stdout + stderr + (err ? `\n[exec error] ${err.message}` : ""));
  });
});

app.listen(PORT, () => {
  console.log(`clean-demo-app (VULNERABLE build) listening on :${PORT}`);
});
