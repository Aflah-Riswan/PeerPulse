import type amqplib from 'amqplib';

export type RabbitConnection = Awaited<ReturnType<typeof amqplib.connect>>;
export type RabbitChannel = Awaited<
  ReturnType<RabbitConnection['createChannel']>
>;
export type RabbitReconnectHandler = (channel: RabbitChannel) => Promise<void>;
