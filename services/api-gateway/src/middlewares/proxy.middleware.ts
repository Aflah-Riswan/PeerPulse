import type { IncomingMessage } from "http";
import type { Socket } from "net";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { env } from "../config/env.js";

export interface ServiceProxyOptions {
  serviceName: string;
  target: string;
  ws?: boolean;
  proxyTimeoutMs?: number;
}

export type GatewayProxyHandler = RequestHandler & {
  upgrade?: (req: IncomingMessage, socket: Socket, head: Buffer) => void;
};

const CORS_RESPONSE_HEADERS = [
  "access-control-allow-origin",
  "access-control-allow-credentials",
  "access-control-allow-methods",
  "access-control-allow-headers",
  "access-control-expose-headers"
] as const;

export const createServiceProxy = ({
  serviceName,
  target,
  ws = false,
  proxyTimeoutMs = env.PROXY_TIMEOUT_MS
}: ServiceProxyOptions): GatewayProxyHandler => {
  if (!target) {
    return (_req: Request, res: Response, _next: NextFunction): void => {
      res.status(503).json({
        success: false,
        message: `${serviceName} is not configured yet`
      });
    };
  }

  return createProxyMiddleware<Request, Response>({
    target,
    changeOrigin: true,
    ws,
    proxyTimeout: proxyTimeoutMs,
    timeout: proxyTimeoutMs,
    pathRewrite: (_path, req) => req.originalUrl ?? _path,
    on: {
      proxyReq: (proxyReq, req) => {
        if (req.requestId) {
          proxyReq.setHeader("x-request-id", req.requestId);
        }
        if (req.user) {
          proxyReq.setHeader("x-user-id", req.user.userId);
          proxyReq.setHeader("x-user-email", req.user.email);
          if (req.user.role) {
            proxyReq.setHeader("x-user-role", req.user.role);
          }
        }
        if (env.GATEWAY_INTERNAL_SECRET) {
          proxyReq.setHeader("x-gateway-secret", env.GATEWAY_INTERNAL_SECRET);
        }
      },
      proxyReqWs: (proxyReq) => {
        if (env.GATEWAY_INTERNAL_SECRET) {
          proxyReq.setHeader("x-gateway-secret", env.GATEWAY_INTERNAL_SECRET);
        }
      },
      proxyRes: (proxyRes) => {
        for (const header of CORS_RESPONSE_HEADERS) {
          delete proxyRes.headers[header];
        }
      },
      error: (err, _req, res) => {
        console.error(`[Gateway Proxy Error - ${serviceName}]:`, err.message);
        if ("status" in res && typeof res.status === "function") {
          if (!res.headersSent) {
            res.status(502).json({
              success: false,
              message: `${serviceName} is temporarily unavailable`
            });
          }
        } else if ("destroy" in res && typeof res.destroy === "function") {
          res.destroy();
        }
      }
    }
  });
};
