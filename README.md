# ols-auth-header-check

A tiny Node.js diagnostic server that echoes back the `Authorization` header
it received. Use it to verify that a reverse proxy (OpenLiteSpeed, nginx,
Apache, Cloudflare, etc.) is correctly forwarding the `Authorization` header
to the upstream Node application.

No dependencies — plain Node `http` only.

## Run

```bash
node server.js
# or
npm start
```

Defaults: binds to `127.0.0.1:5678`. Override with `HOST` and `PORT` env vars:

```bash
PORT=3000 HOST=0.0.0.0 node server.js
```

## Test directly (bypass proxy)

```bash
curl -s -H 'Authorization: Bearer test-direct-123' http://127.0.0.1:5678/ | jq
```

You should see `"authorizationHeaderPresent": true` and the value echoed back.

## Test through OpenLiteSpeed / your proxy

```bash
curl -s -H 'Authorization: Bearer test-via-proxy-456' https://your-site.example.com/ | jq
```

If the proxy forwards the header correctly, you'll see the same value in the
response. If the response shows `"authorizationHeaderPresent": false`, your
proxy is stripping it.

## Response shape

```json
{
    "method": "POST",
    "url": "/webhook",
    "remoteAddress": "127.0.0.1",
    "authorizationHeaderPresent": true,
    "authorizationHeaderValue": "Bearer test-via-proxy-456",
    "headers": { "...": "..." },
    "timestamp": "2026-05-03T12:34:56.000Z"
}
```

The server also logs a one-line JSON record to stdout for each request, so you
can `tail` it while running curl tests.

## Run as a systemd service (quick)

```ini
# /etc/systemd/system/auth-header-check.service
[Unit]
Description=Auth Header Check
After=network.target

[Service]
ExecStart=/usr/bin/node /opt/ols-auth-header-check/server.js
Restart=on-failure
Environment=PORT=5678
Environment=HOST=127.0.0.1

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now auth-header-check
sudo journalctl -fu auth-header-check
```
