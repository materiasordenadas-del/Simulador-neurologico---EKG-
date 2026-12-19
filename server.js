import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ECG_BANK_URL_PREFIX = '/output/ECG_BANCO_INICIAL_REAL';
export const VIEWER_ENTRY_URL = `${ECG_BANK_URL_PREFIX}/viewer/index.html`;
export const ECG_BANK_DIR = path.join(__dirname, 'output', 'ECG_BANCO_INICIAL_REAL');

export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use(
    ECG_BANK_URL_PREFIX,
    express.static(ECG_BANK_DIR, {
      dotfiles: 'ignore',
      index: 'ABRIR_VISOR.html',
    }),
  );

  app.get('/', (_req, res) => {
    res.redirect(302, VIEWER_ENTRY_URL);
  });

  app.get('/index.html', (_req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
  });

  app.use((_req, res) => {
    res.status(404).type('text/plain').send('Not Found');
  });

  return app;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectRun) {
  const port = Number(process.env.PORT) || 3000;
  const host = '0.0.0.0';
  const app = createApp();

  app.listen(port, host, () => {
    console.log(`ECG viewer server listening on http://${host}:${port}`);
  });
}
