import { io, type Socket } from "socket.io-client";
import { API_BASE_URL } from "../constants/api.constants";
import { tokenUtil } from "../utils/token.util";

export const createLiveRoomSocket = (): Socket => {
  const apiUrl = new URL(API_BASE_URL || "/api/v1", window.location.origin);
  const basePath = apiUrl.pathname.replace(/\/+$/, "");
  const token = tokenUtil.getAccesstoken();

  return io(apiUrl.origin, {
    path: `${basePath}/sessions/socket.io`,
    withCredentials: true,
    transports: ["polling", "websocket"],
    auth: token ? { token } : undefined,
    extraHeaders: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
};
