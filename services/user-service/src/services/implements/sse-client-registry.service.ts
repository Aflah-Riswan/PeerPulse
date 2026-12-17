import type { Response } from "express";
import type { ForceLogoutEventPayload } from "../../types/session-revocation.types.js";
import type { ISseClientRegistry } from "../interfaces/sse-client-registry.interface.js";

export class SseClientRegistry implements ISseClientRegistry {
  private readonly clients = new Map<string, Set<Response>>();

  add(userId: string, res: Response): void {
    const existing = this.clients.get(userId) ?? new Set<Response>();
    existing.add(res);
    this.clients.set(userId, existing);
  }

  remove(userId: string, res: Response): void {
    const existing = this.clients.get(userId);
    if (!existing) return;
    existing.delete(res);
    if (existing.size === 0) {
      this.clients.delete(userId);
    }
  }

  emitForceLogout(payload: ForceLogoutEventPayload): void {
    const userSockets = this.clients.get(payload.userId);
    if (!userSockets) return;

    const data = JSON.stringify({ code: payload.code, message: payload.message });
    for (const res of userSockets) {
      res.write(`event: force-logout\ndata: ${data}\n\n`);
      res.end();
    }
    this.clients.delete(payload.userId);
  }
}

export const sseClientRegistry: ISseClientRegistry = new SseClientRegistry();
