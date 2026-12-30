export interface OtpEmailRpcReply {
  success: boolean;
  message: string;
  statusCode?: number | undefined;
}

export interface RpcMessageProperties {
  replyTo?: string | undefined;
  correlationId?: string | undefined;
}
