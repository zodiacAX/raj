import { createApp } from './app.js';
import { loadConfig } from './config/env.js';

const config = loadConfig();

if (config.nodeEnv === 'production' && config.enquiryStorage === 'file') {
  console.warn(
    JSON.stringify({
      level: 'warn',
      timestamp: new Date().toISOString(),
      event: 'ephemeral_enquiry_storage',
      message: 'ENQUIRY_STORAGE=file is not recommended in production; set ENQUIRY_STORAGE=supabase.',
    })
  );
}

const app = createApp({ config });

const server = app.listen(config.port, '0.0.0.0', () => {
  console.log(`MCS Backend API listening on http://0.0.0.0:${config.port}`);
});

server.requestTimeout = 30_000;
server.headersTimeout = 15_000;
server.keepAliveTimeout = 65_000;

function shutdown(signal: string): void {
  console.log(
    JSON.stringify({
      level: 'info',
      timestamp: new Date().toISOString(),
      event: 'shutdown_started',
      signal,
    })
  );
  server.close((err) => {
    process.exit(err ? 1 : 0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
