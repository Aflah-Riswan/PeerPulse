import app from './app.js';
import {
  otpEmailConsumer,
  rabbitConnection,
} from './container/notification.container.js';
import { ENV } from './infrastructure/config/env.js';

const startServer = async (): Promise<void> => {
  await otpEmailConsumer.start();

  const server = app.listen(ENV.PORT, () => {
    console.log('notification service is running on port', ENV.PORT);
  });

  const shutdown = async (): Promise<void> => {
    console.log('Shutting down notification service...');
    server.close();
    await rabbitConnection.close();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());
};

void startServer();
