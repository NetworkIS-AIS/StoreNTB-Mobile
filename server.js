const express = require('express');
const path = require('path');
const QRCode = require('qrcode');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const BLOCKED_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
]);

const NO_CACHE_FILES = new Set([
  '/',
  '/index.html',
  '/script.js',
  '/style.css',
  '/sw.js',
  '/manifest.webmanifest',
]);

app.use((req, res, next) => {
  if (
    BLOCKED_FILES.has(req.path) ||
    req.path.startsWith('/.') ||
    req.path.startsWith('/node_modules')
  ) {
    return res.status(404).send('Not found');
  }
  if (NO_CACHE_FILES.has(req.path)) {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
  next();
});

app.get('/api/qr', async (req, res) => {
  const text = String(req.query.text || '').trim().slice(0, 120);
  if (!text) {
    return res.status(400).send('Missing text');
  }
  try {
    const pngBuffer = await QRCode.toBuffer(text, {
      type: 'png',
      width: 200,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#111315',
        light: '#ffffff'
      }
    });
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(pngBuffer);
  } catch (err) {
    console.error('QR generation failed:', err);
    res.status(500).send('QR generation failed');
  }
});

app.get('/vendor/html2canvas.min.js', (req, res) => {
  res.sendFile(path.join(__dirname, 'node_modules', 'html2canvas', 'dist', 'html2canvas.min.js'));
});

app.get('/vendor/jspdf.umd.min.js', (req, res) => {
  res.sendFile(path.join(__dirname, 'node_modules', 'jspdf', 'dist', 'jspdf.umd.min.js'));
});

app.use(express.static(path.join(__dirname), { index: 'index.html' }));

app.use((req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`SparePart Hub listening on http://${HOST}:${PORT}`);
});
