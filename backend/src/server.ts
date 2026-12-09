import 'dotenv/config';
import { app } from './app';
import { initializeDatabase } from './services/initializeDatabase';

const port = Number(process.env.PORT ?? 4000);

async function startServer(): Promise<void> {
  await initializeDatabase();
  app.listen(port, () => {
    console.log(`API disponível em http://localhost:${port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error('Não foi possível iniciar o backend.', error);
  process.exitCode = 1;
});
