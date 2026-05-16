import { io } from "socket.io-client";
import Cookies from "js-cookie";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000";

let socket;

export const getSocket = () => {
  const token = Cookies.get("token");
  if (!token) return null;

  if (!socket) {
    socket = io(SOCKET_URL, {
      auth: {
        token: token,
      },
    });

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
    });

    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
      if (err.message.includes("Authentication error")) {
        Cookies.remove("token");
        Cookies.remove("user");
        socket.disconnect();
        socket = null;
      }
    });
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
