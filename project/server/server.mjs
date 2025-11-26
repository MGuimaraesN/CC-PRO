// server/server.mjs
import 'dotenv/config';
import express from 'express';
import next from 'next';

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port, dir: '.' });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = express();

  // API routes
  server.use('/api', (req, res) => {
    res.json({ message: 'Hello from Express!' });
  });

  // Next.js routes
  server.use(handle);

  server.listen(port, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
