import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import searchRoute from './routes/search.js';
import audioFeaturesRoute from './routes/audioFeatures.js';
import recommendationsRoute from './routes/recommendations.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '256kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'setflow-server' });
});

app.use('/api/search', searchRoute);
app.use('/api/audio-features', audioFeaturesRoute);
app.use('/api/recommendations', recommendationsRoute);

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({
    error: err.publicMessage || 'Internal server error',
    code: err.code || 'INTERNAL_ERROR',
  });
});

app.listen(PORT, () => {
  console.log(`[setflow] server listening on :${PORT}`);
});
