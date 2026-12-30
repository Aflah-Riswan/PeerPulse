import express from 'express';
import { notificationController } from './container/notification.container.js';
import { errorMiddleware } from './presentation/middlewares/error.middleware.js';
import { createNotificationRouter } from './presentation/routes/notification.routes.js';

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ success: true, service: 'notification service' });
});

app.use(
  '/api/v1/notifications',
  createNotificationRouter(notificationController),
);
app.use(errorMiddleware);

export default app;
