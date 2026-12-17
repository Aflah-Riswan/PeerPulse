import type { Redis } from "ioredis";
import { FORCE_LOGOUT_CHANNEL } from "../../constants/auth.constants.js";
import type { ISseClientRegistry } from "../../services/interfaces/sse-client-registry.interface.js";
import type { ForceLogoutEventPayload } from "../../types/session-revocation.types.js";

export const startForceLogoutSubscriber = async (
  subscriber: Redis,
  sseRegistry: ISseClientRegistry
): Promise<void> => {
  await subscriber.subscribe(FORCE_LOGOUT_CHANNEL);
  subscriber.on("message", (channel, rawMessage) => {
    if (channel !== FORCE_LOGOUT_CHANNEL) return;
    try {
      const payload = JSON.parse(rawMessage) as ForceLogoutEventPayload;
      sseRegistry.emitForceLogout(payload);
    } catch (err) {
      console.error("Failed to process force-logout event:", err);
    }
  });
};
