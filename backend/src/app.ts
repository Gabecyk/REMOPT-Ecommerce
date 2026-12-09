import cors from 'cors';
import express from 'express';
import { errorHandler } from './middleware/errorHandler';
import { apiRouter } from './routes/api';

export const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
  }),
);
app.use(express.json());

app.get('/health', (_request, response) => {
  response.json({ status: 'ok' });
});
app.use('/api', apiRouter);
app.use((_request, response) => {
  response.status(404).json({
    error: { code: 'NOT_FOUND', message: 'Rota não encontrada.' },
  });
});
app.use(errorHandler);
