import { TokenPayload } from "./token.types.ts";


declare global {
    namespace Express {
        interface Request {
            user?: TokenPayload
        }
    }
}