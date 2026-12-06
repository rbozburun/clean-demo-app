# VULNERABLE build (branch: vulnerable). Deliberately NOT distroless and NOT
# non-root: the Falco demo needs a shell in the container and enough privilege
# to read sensitive files, so the attack is visible. The `main` branch uses a
# minimal nginx:alpine image instead.
FROM node:20-slim

# iputils-ping makes the injected `ping` actually resolve; curl is handy for
# in-container demos. Neither is required for the injection to fire.
RUN apt-get update \
    && apt-get install -y --no-install-recommends iputils-ping curl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY server.js ./
COPY public ./public

EXPOSE 3000
CMD ["node", "server.js"]
