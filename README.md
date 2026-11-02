# DevSecOps Clean Demo App

Tiny static site used alongside https://github.com/rbozburun/devsecops-udemy
to demonstrate the SAST Quality Gate passing end to end in the shared
Jenkinsfile there (the break-the-build demo uses real Juice Shop instead).

No known findings: no hardcoded secrets, no dependencies. SonarQube's
Quality Gate passes on it.

Not meant to be a real application — just enough (HTML/CSS/JS + an nginx
Dockerfile listening on port 3000) to run through every stage of the
pipeline: build, scan, deploy.
