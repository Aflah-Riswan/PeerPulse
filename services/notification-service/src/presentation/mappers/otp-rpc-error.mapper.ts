import { ZodError } from 'zod';
import { AppError } from '../../errors/app.error.js';
import type { IOtpRpcErrorMapper } from '../interfaces/otp-rpc-error-mapper.interface.js';
import type { OtpEmailRpcReply } from '../types/otp-rpc.type.js';

export class OtpRpcErrorMapper implements IOtpRpcErrorMapper {
  map(error: unknown): OtpEmailRpcReply {
    if (error instanceof SyntaxError) {
      return {
        success: false,
        statusCode: 400,
        message: 'Invalid JSON payload',
      };
    }

    if (error instanceof ZodError) {
      return {
        success: false,
        statusCode: 400,
        message: error.issues[0]?.message ?? 'Validation failed',
      };
    }

    if (error instanceof AppError) {
      return {
        success: false,
        statusCode: error.statusCode,
        message: error.message,
      };
    }

    console.error('Failed to send OTP email via RabbitMQ RPC:', error);
    return {
      success: false,
      statusCode: 502,
      message: 'Failed to send OTP email',
    };
  }
}
