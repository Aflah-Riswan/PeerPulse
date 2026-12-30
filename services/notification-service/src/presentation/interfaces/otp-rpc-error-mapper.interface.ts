import type { OtpEmailRpcReply } from '../types/otp-rpc.type.js';

export interface IOtpRpcErrorMapper {
  map(error: unknown): OtpEmailRpcReply;
}
