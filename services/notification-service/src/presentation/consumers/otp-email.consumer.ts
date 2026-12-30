import type { ConsumeMessage } from 'amqplib';
import type { ISendOtpEmailUseCase } from '../../application/use-cases/send-otp-email.use-case.js';
import type { IRabbitMQConnection } from '../../infrastructure/interfaces/rabbitmq-connection.interface.js';
import type { RabbitChannel } from '../../infrastructure/types/rabbitmq.type.js';
import type { IOtpEmailRpcConsumer } from '../interfaces/otp-email-consumer.interface.js';
import type { IOtpRpcErrorMapper } from '../interfaces/otp-rpc-error-mapper.interface.js';
import type {
  OtpEmailRpcReply,
  RpcMessageProperties,
} from '../types/otp-rpc.type.js';
import { sendOtpEmailSchema } from '../validators/send-otp-email.validator.js';

export class OtpEmailRpcConsumer implements IOtpEmailRpcConsumer {
  constructor(
    private readonly rabbitConnection: IRabbitMQConnection,
    private readonly queueName: string,
    private readonly prefetchCount: number,
    private readonly sendOtpEmailUseCase: ISendOtpEmailUseCase,
    private readonly errorMapper: IOtpRpcErrorMapper,
  ) {}

  async start(): Promise<void> {
    const channel = await this.rabbitConnection.connect((reconnectedChannel) =>
      this.setupConsumer(reconnectedChannel),
    );
    await this.setupConsumer(channel);
  }

  private async setupConsumer(channel: RabbitChannel): Promise<void> {
    await channel.assertQueue(this.queueName, { durable: true });
    await channel.prefetch(this.prefetchCount);

    await channel.consume(
      this.queueName,
      (msg) => {
        if (!msg) return;
        void this.handleMessage(channel, msg);
      },
      { noAck: false },
    );

    console.log(
      `Notification RPC consumer listening on queue: ${this.queueName}`,
    );
  }

  private async handleMessage(
    channel: RabbitChannel,
    msg: ConsumeMessage,
  ): Promise<void> {
    const { replyTo, correlationId } = msg.properties as RpcMessageProperties;
    let reply: OtpEmailRpcReply;

    try {
      const rawPayload: unknown = JSON.parse(msg.content.toString('utf-8'));
      const dto = sendOtpEmailSchema.parse(rawPayload);
      await this.sendOtpEmailUseCase.execute(dto);

      reply = {
        success: true,
        message: 'OTP email sent successfully',
      };
    } catch (error) {
      reply = this.errorMapper.map(error);
    }

    try {
      if (replyTo && correlationId) {
        channel.sendToQueue(replyTo, Buffer.from(JSON.stringify(reply)), {
          correlationId,
          contentType: 'application/json',
        });
      }
    } finally {
      try {
        channel.ack(msg);
      } catch (ackError) {
        console.error('Failed to ack RabbitMQ message:', ackError);
      }
    }
  }
}
