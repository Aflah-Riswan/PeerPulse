import amqplib from "amqplib";
import { env } from "../../config/env.js";

export type RabbitConnection = Awaited<ReturnType<typeof amqplib.connect>>;
export type RabbitChannel = Awaited<ReturnType<RabbitConnection["createChannel"]>>;

let connection: RabbitConnection | null = null;
let channel: RabbitChannel | null = null;
let connectPromise: Promise<RabbitChannel> | null = null;
let isClosing = false;

export const connectRabbitMQ = async (): Promise<RabbitChannel> => {
  if (channel) return channel;
  if (connectPromise) return connectPromise;

  connectPromise = (async () => {
    const conn = await amqplib.connect(env.RABBITMQ_URL);
    const ch = await conn.createChannel();

    conn.on("error", (err) => {
      console.error("User-service RabbitMQ connection error:", err);
    });

    conn.on("close", () => {
      connection = null;
      channel = null;
      if (!isClosing) {
        console.warn("User-service RabbitMQ connection closed");
      }
    });

    ch.on("close", () => {
      channel = null;
    });

    isClosing = false;
    connection = conn;
    channel = ch;
    console.log("User-service connected to RabbitMQ");
    return ch;
  })().finally(() => {
    connectPromise = null;
  });

  return connectPromise;
};

export const closeRabbitMQ = async (): Promise<void> => {
  isClosing = true;
  await channel?.close().catch(() => {});
  await connection?.close().catch(() => {});
  channel = null;
  connection = null;
};
