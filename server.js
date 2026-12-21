const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const PORT = process.env.PORT ? Number(process.env.PORT) : 8080;
const ROOT = __dirname;

const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.wasm': 'application/wasm',
    '.mjs': 'text/javascript',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ttf': 'font/ttf',
    '.mp4': 'video/mp4',
    '.task': 'application/octet-stream'
};

// 可压缩的文本类型（wasm/图片本身已压缩，跳过）
const compressible = new Set([
    'text/html', 'text/javascript', 'application/json',
    'text/css', 'image/svg+xml'
]);

const server = http.createServer((req, res) => {
    let urlPath = decodeURIComponent(req.url.split('?')[0]);
    let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);

    // 防目录穿越
    if (!filePath.startsWith(ROOT)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('403 Forbidden');
    }

    // 公网隧道会暴露本目录，本地脚本与说明文档不允许下载
    const denyExt = ['.bat', '.vbs', '.ps1', '.md', '.txt', '.cmd'];
    const denyName = ['server.js'];
    if (denyExt.includes(String(path.extname(filePath)).toLowerCase())
        || denyName.includes(path.basename(filePath))
        || path.basename(filePath).startsWith('.')) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('404 Not Found');
    }

    const extname = String(path.extname(filePath)).toLowerCase();
    let contentType = mimeTypes[extname] || 'application/octet-stream';
    if (contentType === 'text/html' || contentType === 'text/javascript') {
        contentType += '; charset=utf-8';
    }
    const baseType = contentType.split(';')[0];

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT' || error.code === 'EISDIR') {
                res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end('<h1>404 - File Not Found</h1><p>' + urlPath + '</p>');
            } else {
                res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
                res.end('Server Error: ' + error.code);
            }
            return;
        }

        const headers = {
            'Content-Type': contentType,
            'Cache-Control': extname === '.html' ? 'no-cache' : 'public, max-age=86400'
        };

        const acceptEncoding = String(req.headers['accept-encoding'] || '');
        const shouldCompress = (compressible.has(baseType) && content.length > 1024)
            || (extname === '.task' && content.length > 1024);
        if (shouldCompress && /\bgzip\b/.test(acceptEncoding)) {
            zlib.gzip(content, { level: 9 }, (err, gzipped) => {
                if (err) {
                    res.writeHead(200, headers);
                    return res.end(content);
                }
                headers['Content-Encoding'] = 'gzip';
                headers['Vary'] = 'Accept-Encoding';
                headers['Content-Length'] = gzipped.length;
                res.writeHead(200, headers);
                res.end(gzipped);
            });
        } else {
            headers['Content-Length'] = content.length;
            res.writeHead(200, headers);
            res.end(content);
        }
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
    console.log(`Root: ${ROOT}`);
});
