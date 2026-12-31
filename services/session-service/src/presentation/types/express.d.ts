import type { GatewayUser } from "./auth.types.js";

declare global {
  namespace Express {
    interface Request {
      user?: GatewayUser;
      validatedQuery?: unknown;
      validatedParams?: unknown;
    }
  }
}
