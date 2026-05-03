// Tiny diagnostic Node server for verifying that a reverse proxy
// (OpenLiteSpeed, nginx, Apache, etc.) forwards the `Authorization`
// header to the upstream Node application.
//
// It listens on PORT (default 5678) and replies with JSON describing
// what it received. It also logs every request to stdout so you can
// `tail` the process output while curl'ing through the proxy.
//
// No npm install required — plain Node http only.

const http = require('http');

const PORT = parseInt(process.env.PORT, 10) || 5678;
const HOST = process.env.HOST || '127.0.0.1';

const server = http.createServer((req, res) => {
    const auth = req.headers['authorization'] || null;
    const received = {
        method: req.method,
        url: req.url,
        remoteAddress: req.socket.remoteAddress,
        authorizationHeaderPresent: auth !== null,
        authorizationHeaderValue: auth,
        headers: req.headers,
        timestamp: new Date().toISOString(),
    };

    console.log(JSON.stringify({
        event: 'request',
        method: req.method,
        url: req.url,
        authorizationHeaderPresent: auth !== null,
        authorizationHeaderValue: auth,
        userAgent: req.headers['user-agent'] || null,
        remoteAddress: req.socket.remoteAddress,
        xForwardedFor: req.headers['x-forwarded-for'] || null,
    }));

    res.writeHead(200, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify(received, null, 2));
});

server.listen(PORT, HOST, () => {
    console.log(`auth-header-check listening on http://${HOST}:${PORT}`);
});

const shutdown = (signal) => {
    console.log(`Received ${signal}, shutting down...`);
    server.close(() => process.exit(0));
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
