"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { getSocket } from "../../utils/socket";
import API from "../../utils/api";
import Cookies from "js-cookie";

export default function ChatPage() {
  const params = useParams();
  const roomId = Array.isArray(params.roomId) ? params.roomId[0] : params.roomId;
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const scrollRef = useRef(null);
  const socket = getSocket();

  useEffect(() => {
    const userStr = Cookies.get("user");
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    } else {
      router.push("/login");
    }
  }, []);

  useEffect(() => {
    if (!roomId || !currentUser) return;

    const fetchHistory = async () => {
      try {
        const res = await API.get(`/chat/history/${roomId}`);
        setChat(res.data.data);
      } catch (err) {
        console.error("Failed to fetch history:", err);
      }
    };
    fetchHistory();

    socket.emit("join_room", roomId);

    socket.on("receive_message", (data) => {
      setChat((prev) => [...prev, data]);
      if (data.receiverId === currentUser._id) {
        socket.emit("mark_as_read", { roomId, messageIds: [data._id] });
      }
    });

    socket.on("user_typing", (data) => {
      if (data.userId !== currentUser._id) {
        setOtherUserTyping(true);
      }
    });

    socket.on("user_stop_typing", (data) => {
      if (data.userId !== currentUser._id) {
        setOtherUserTyping(false);
      }
    });

    socket.on("chat_ended", () => {
      alert("Chat has been ended by the other party.");
      router.push("/dashboard");
    });

    return () => {
      socket.off("receive_message");
      socket.off("user_typing");
      socket.off("user_stop_typing");
      socket.off("chat_ended");
    };
  }, [roomId, currentUser]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const handleTyping = (e) => {
    setMessage(e.target.value);
    if (!isTyping) {
      setIsTyping(true);
      socket.emit("typing", { roomId });
    }

    const timeout = setTimeout(() => {
      setIsTyping(false);
      socket.emit("stop_typing", { roomId });
    }, 2000);

    return () => clearTimeout(timeout);
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!message.trim() || !currentUser) return;

  
    const parts = roomId.split("_");
    const receiverId = parts.find(id => id !== currentUser._id);

    const msgData = {
      roomId,
      receiverId,
      message,
    };

    socket.emit("send_message", msgData);
    setMessage("");
    setIsTyping(false);
    socket.emit("stop_typing", { roomId });
  };

  const endChat = () => {
    if (confirm("Are you sure you want to end this chat?")) {
      socket.emit("end_chat", { roomId });
      router.push("/dashboard");
    }
  };

  return (
    <div className="container">
      <div className="chat-container">
        <div className="chat-main">
          <header className="chat-header">
            <div>
              <h3>Chat Room</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--success)' }}>Active Session</p>
            </div>
            <button 
              onClick={endChat}
              style={{ background: 'var(--danger)', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '0.5rem', cursor: 'pointer' }}
            >
              End Chat
            </button>
          </header>

          <div className="message-list">
            {chat.map((msg, i) => (
              <div 
                key={i} 
                className={`message ${msg.senderId === currentUser?._id ? "sent" : "received"}`}
              >
                {msg.message}
                <div style={{ fontSize: '0.7rem', opacity: 0.7, marginTop: '0.25rem', textAlign: 'right' }}>
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
            {otherUserTyping && (
              <div className="typing-indicator">Other person is typing...</div>
            )}
            <div ref={scrollRef} />
          </div>

          <form className="chat-input-area" onSubmit={sendMessage}>
            <input
              className="chat-input"
              value={message}
              onChange={handleTyping}
              placeholder="Type your message..."
              autoFocus
            />
            <button className="btn-send" type="submit">
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}