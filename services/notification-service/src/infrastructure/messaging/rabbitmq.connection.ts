import amqplib from 'amqplib';
import type { IRabbitMQConnection } from '../interfaces/rabbitmq-connection.interface.js';
import type {
  RabbitChannel,
  RabbitConnection,
  RabbitReconnectHandler,
} from '../types/rabbitmq.type.js';

export class RabbitMQConnection implements IRabbitMQConnection {
  private connection: RabbitConnection | null = null;
  private channel: RabbitChannel | null = null;
  private isClosing = false;

  constructor(private readonly url: string) {}

  async connect(onReconnect?: RabbitReconnectHandler): Promise<RabbitChannel> {
    if (this.channel) {
      return this.channel;
    }

    const conn = await amqplib.connect(this.url);
    const ch = await conn.createChannel();

    conn.on('error', (err) => {
      console.error('Notification RabbitMQ connection error:', err);
    });

    conn.on('close', () => {
      this.connection = null;
      this.channel = null;
      if (!this.isClosing) {
        console.warn(
          'Notification RabbitMQ connection closed. Reconnecting in 3s...',
        );
        setTimeout(() => {
          void this.connect(onReconnect)
            .then((newChannel) => onReconnect?.(newChannel))
            .catch((err) => {
              console.error('Notification RabbitMQ reconnect failed:', err);
            });
        }, 3000);
      }
    });

    this.isClosing = false;
    this.connection = conn;
    this.channel = ch;
    return ch;
  }

  async close(): Promise<void> {
    this.isClosing = true;
    await this.channel?.close().catch(() => {});
    await this.connection?.close().catch(() => {});
    this.channel = null;
    this.connection = null;
  }
}
