import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import router from "./routes/authRoutes.js";
import AstrologerRouter from "./routes/astrologerRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import Message from "./models/Message.js";
import chatRoutes from "./routes/chatRoutes.js";
import jwt from "jsonwebtoken";
import ChatRoom from "./models/ChatRoom.js";

dotenv.config();


const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/astrology-app";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:3001"],
  credentials: true
}));
app.use(express.json());



//  SOCKET SETUP
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:3001"],
    methods: ["GET", "POST"],
    credentials: true
  },
});

// SOCKET AUTHENTICATION MIDDLEWARE
io.use((socket, next) => {
  const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(" ")[1];

  if (!token) {
    return next(new Error("Authentication error: No token provided"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your_secret_key");
    socket.user = decoded; 
    next();
  } catch (err) {
    next(new Error("Authentication error: Invalid token"));
  }
});

const onlineUsers = new Map(); 
global.onlineUsers = onlineUsers; 

io.on("connection", (socket) => {
  const userId = socket.user.id;
  console.log("Connected:", socket.id, "User ID:", userId);

  onlineUsers.set(userId, socket.id);
  io.emit("user_status", { userId, status: "online" });

  socket.join(userId);

  socket.on("join_room", (roomId) => {
    socket.join(roomId);
    console.log(`User ${userId} joined room: ${roomId}`);
  });

  socket.on("chat_request", ({ astrologerId, userName }) => {
    console.log(`Chat request from ${userId} to ${astrologerId}`);

    io.to(astrologerId).emit("receive_request", {
      userId,
      userName: userName || "User",
    });
  });

  socket.on("accept_request", async ({ userId: otherUserId }) => {
    const roomId = `${otherUserId}_${userId}`; 

    try {
      await ChatRoom.findOneAndUpdate(
        { roomId },
        {
          participants: [otherUserId, userId],
          status: "active",
          lastMessageAt: new Date()
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      io.to(otherUserId).emit("request_accepted", { roomId });
      socket.emit("request_accepted", { roomId });
    } catch (err) {
      console.error("Accept Request Error:", err.message);
    }
  });

  socket.on("send_message", async (data) => {
    const { roomId, receiverId, message } = data;

    try {
      const newMessage = await Message.create({
        roomId,
        senderId: userId,
        receiverId,
        message,
      });

      await ChatRoom.findOneAndUpdate(
        { roomId },
        {
          lastMessage: message,
          lastMessageAt: new Date()
        }
      );

      io.to(roomId).emit("receive_message", newMessage);

    } catch (err) {
      console.error("Socket Send Message Error:", err.message);
      socket.emit("error", { message: "Failed to send message." });
    }
  });

  socket.on("typing", ({ roomId }) => {
    socket.to(roomId).emit("user_typing", { userId, roomId });
  });

  socket.on("stop_typing", ({ roomId }) => {
    socket.to(roomId).emit("user_stop_typing", { userId, roomId });
  });

  socket.on("mark_as_read", async ({ roomId, messageIds }) => {
    try {
      await Message.updateMany(
        { _id: { $in: messageIds }, receiverId: userId },
        { isRead: true }
      );
      socket.to(roomId).emit("messages_read", { roomId, messageIds });
    } catch (err) {
      console.error("Mark as read error:", err.message);
    }
  });

  socket.on("end_chat", async ({ roomId }) => {
    try {
      await ChatRoom.findOneAndUpdate({ roomId }, { status: "ended" });
      io.to(roomId).emit("chat_ended", { roomId });
    } catch (err) {
      console.error("End Chat Error:", err.message);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
    onlineUsers.delete(userId);
    io.emit("user_status", { userId, status: "offline" });
  });
});

mongoose.connect(MONGO_URI)
  .then(() => console.log("DB connected successfully"))
  .catch(err => console.log("DB connection error:", err));

app.use("/api/auth", router);
app.use("/api/astrologer", AstrologerRouter);
app.use("/api/admin", adminRoutes);
app.use("/api/chat", chatRoutes);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
