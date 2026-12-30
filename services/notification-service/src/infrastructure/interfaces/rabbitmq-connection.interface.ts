import type {
  RabbitChannel,
  RabbitReconnectHandler,
} from '../types/rabbitmq.type.js';

export interface IRabbitMQConnection {
  connect(onReconnect?: RabbitReconnectHandler): Promise<RabbitChannel>;
  close(): Promise<void>;
}
