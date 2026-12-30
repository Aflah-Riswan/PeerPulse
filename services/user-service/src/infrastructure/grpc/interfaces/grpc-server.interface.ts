export interface IGrpcServer {
  start(): Promise<void>;
  stop(): Promise<void>;
}
