import crypto from "crypto";
import { env } from "../../../config/env.js";
import { AppError } from "../../../errors/app-errors.js";
import { SendOtpEmailPayload } from "../../../types/otp.types.js";
import { connectRabbitMQ, type RabbitChannel } from "../../rabbitmq/rabbitmq.js";
import { INotificationClient } from "../interface/notification.client.js";

interface OtpEmailRpcReply {
  success: boolean;
  message: string;
  statusCode?: number;
}

interface PendingRpcRequest {
  resolve: () => void;
  reject: (err: Error) => void;
  timer: NodeJS.Timeout;
}

export class NotificationClient implements INotificationClient {
  private readonly queueName: string;
  private readonly rpcTimeoutMs: number;
  private readonly pendingRequests = new Map<string, PendingRpcRequest>();

  private activeChannel: RabbitChannel | null = null;
  private replyQueueName: string | null = null;
  private initPromise: Promise<void> | null = null;

  constructor(queueName = env.RABBITMQ_OTP_QUEUE, rpcTimeoutMs = env.RABBITMQ_RPC_TIMEOUT_MS) {
    this.queueName = queueName;
    this.rpcTimeoutMs = rpcTimeoutMs;
  }

  private rejectAllPending(message: string): void {
    for (const [correlationId, pending] of this.pendingRequests.entries()) {
      clearTimeout(pending.timer);
      pending.reject(new AppError(message, 503));
      this.pendingRequests.delete(correlationId);
    }
  }

  private async ensureReplyConsumer(channel: RabbitChannel): Promise<string> {
    if (this.activeChannel === channel && this.replyQueueName) {
      return this.replyQueueName;
    }

    if (!this.initPromise || this.activeChannel !== channel) {
      this.activeChannel = channel;
      this.replyQueueName = null;

      this.initPromise = (async () => {
        await channel.assertQueue(this.queueName, { durable: true });
        const { queue } = await channel.assertQueue("", {
          exclusive: true,
          autoDelete: true
        });
        this.replyQueueName = queue;

        channel.on("close", () => {
          if (this.activeChannel === channel) {
            this.activeChannel = null;
            this.replyQueueName = null;
            this.initPromise = null;
          }
          this.rejectAllPending("Notification service is unavailable");
        });

        await channel.consume(
          queue,
          (msg) => {
            if (!msg) return;
            const correlationId = msg.properties.correlationId as string | undefined;
            if (!correlationId) return;

            const pending = this.pendingRequests.get(correlationId);
            if (!pending) return;

            clearTimeout(pending.timer);
            this.pendingRequests.delete(correlationId);

            try {
              const reply = JSON.parse(msg.content.toString("utf-8")) as OtpEmailRpcReply;
              if (reply.success) {
                pending.resolve();
              } else {
                pending.reject(
                  new AppError(reply.message || "Failed to send OTP email", reply.statusCode ?? 502)
                );
              }
            } catch {
              pending.reject(new AppError("Invalid response from notification service", 502));
            }
          },
          { noAck: true }
        );
      })().catch((err) => {
        this.activeChannel = null;
        this.replyQueueName = null;
        this.initPromise = null;
        throw err;
      });
    }

    await this.initPromise;
    if (!this.replyQueueName) {
      throw new AppError("Notification service is unavailable", 503);
    }
    return this.replyQueueName;
  }

  async sendOtpEmail(payload: SendOtpEmailPayload): Promise<void> {
    let channel: RabbitChannel;
    let replyTo: string;

    try {
      channel = await connectRabbitMQ();
      replyTo = await this.ensureReplyConsumer(channel);
    } catch (error) {
      console.error("RabbitMQ connection error in NotificationClient:", error);
      throw new AppError("Notification service is unavailable", 503);
    }

    const correlationId = crypto.randomUUID();

    return new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pendingRequests.delete(correlationId);
        reject(new AppError("Notification service is unavailable", 503));
      }, this.rpcTimeoutMs);

      this.pendingRequests.set(correlationId, { resolve, reject, timer });

      try {
        const sent = channel.sendToQueue(this.queueName, Buffer.from(JSON.stringify(payload)), {
          correlationId,
          replyTo,
          contentType: "application/json",
          expiration: String(this.rpcTimeoutMs),
          persistent: false
        });

        if (!sent) {
          clearTimeout(timer);
          this.pendingRequests.delete(correlationId);
          reject(new AppError("Notification service is busy, please try again", 503));
        }
      } catch (error) {
        clearTimeout(timer);
        this.pendingRequests.delete(correlationId);
        console.error("Failed to publish OTP RPC request:", error);
        reject(new AppError("Notification service is unavailable", 503));
      }
    });
  }
}
