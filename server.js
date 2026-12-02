const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const fs = require('fs');

app.get('/downloads/:filename', (req, res) => {
  const safeName = path.basename(String(req.params.filename || ''));
  if (!/^[A-Za-z0-9._-]+\.(zip|pdf)$/i.test(safeName)) {
    return res.status(400).send('Invalid archive name');
  }
  const archivePath = path.join(__dirname, 'downloads', safeName);
  if (!fs.existsSync(archivePath)) {
    return res.status(404).send('Archive not found');
  }
  const isPdf = /\.pdf$/i.test(safeName);
  res.setHeader('Content-Type', isPdf ? 'application/pdf' : 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  return res.sendFile(archivePath);
});

app.use(express.static(__dirname, {
  index: 'index.html',
  extensions: ['html'],
  setHeaders: (res, filePath) => {
    const base = path.basename(filePath);
    if (base === 'index.html' || base === 'sw.js' || base === 'manifest.json') {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    } else if (base === 'GLKAI-Kullanim-Kilavuzu.pdf') {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="GLKAI-Kullanim-Kilavuzu.pdf"');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
  }
}));

app.get('/', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
