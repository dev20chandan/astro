"use client";

import { useEffect, useState } from "react";
import API from "../utils/api";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { getSocket } from "../utils/socket";

export default function ListPage() {
  const [astrologers, setAstrologers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [requesting, setRequesting] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const router = useRouter();
  const socket = getSocket();

  useEffect(() => {
    const userStr = Cookies.get("user");
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }
    fetchAstrologers();
    fetchOnlineStatus();
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    socket.on("user_status", (data) => {
      setOnlineUsers(prev => {
        if (data.status === "online") {
          return [...new Set([...prev, data.userId])];
        } else {
          return prev.filter(id => id !== data.userId);
        }
      });
    });

    socket.on("receive_request", (data) => {
      if (confirm(`New chat request from ${data.userName}. Accept?`)) {
        socket.emit("accept_request", { userId: data.userId });
      }
    });

    socket.on("request_accepted", (data) => {
      router.push(`/chat/${data.roomId}`);
    });

    return () => {
      socket.off("user_status");
      socket.off("receive_request");
      socket.off("request_accepted");
    };
  }, [currentUser]);

  const fetchAstrologers = async () => {
    try {
      const res = await API.get("/astrologer/all");
      setAstrologers(res.data.astrologers);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOnlineStatus = async () => {
    try {
      const res = await API.get("/chat/online-status");
      setOnlineUsers(res.data.onlineUsers);
    } catch (err) {
      console.error("Failed to fetch online status");
    }
  };

  const handleChatRequest = (astrologerUserId) => {
    if (!currentUser) {
      alert("Please login first to chat with astrologers.");
      router.push("/login");
      return;
    }

    setRequesting(astrologerUserId);
    socket.emit("chat_request", {
      astrologerId: astrologerUserId,
      userName: currentUser.name,
    });

    setTimeout(() => setRequesting(null), 10000);
  };

  const isOnline = (userId) => onlineUsers.includes(userId);

  const filteredAstrologers = astrologers.filter(astro => 
    astro.userId?.name?.toLowerCase().includes(search.toLowerCase()) ||
    astro.skills?.some(s => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="container" style={{ maxWidth: '1200px' }}>
      <header style={{ marginBottom: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Astrologers</h1>
            <p style={{ color: 'var(--text-muted)' }}>Choose an expert to start your journey</p>
          </div>
          <button 
            onClick={() => router.push('/dashboard')} 
            style={{ 
              background: 'rgba(99, 102, 241, 0.1)', 
              border: '1px solid var(--primary)', 
              color: 'var(--primary)', 
              padding: '0.75rem 1.5rem', 
              borderRadius: '0.75rem', 
              fontWeight: 'bold', 
              cursor: 'pointer' 
            }}
          >
            My Dashboard
          </button>
        </div>

        <div style={{ position: 'relative', maxWidth: '600px' }}>
          <input
            className="chat-input"
            style={{ width: '100%', height: '3.5rem', fontSize: '1.1rem', paddingLeft: '3rem' }}
            placeholder="Search by name or specialty..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}>🔍</span>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
        {filteredAstrologers.length === 0 ? (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '5rem' }}>
            <h3 style={{ color: 'var(--text-muted)' }}>No astrologers found.</h3>
          </div>
        ) : (
          filteredAstrologers.map((item) => {
            const online = isOnline(item.userId?._id);
            return (
              <div
                key={item._id}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '1.5rem',
                  padding: '2rem',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  opacity: online ? 1 : 0.8
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.borderColor = 'var(--primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <div style={{ 
                    width: '60px', 
                    height: '60px', 
                    borderRadius: '1rem', 
                    background: 'linear-gradient(135deg, #6366f1, #a855f7)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    marginRight: '1rem'
                  }}>
                    {item.userId?.name?.[0]}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.25rem' }}>{item.userId?.name}</h3>
                    <p style={{ 
                      color: online ? 'var(--success)' : 'var(--text-muted)', 
                      fontSize: '0.85rem', 
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem'
                    }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: online ? 'var(--success)' : 'var(--text-muted)' }}></span>
                      {online ? 'ONLINE' : 'OFFLINE'}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem' }}>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.2rem' }}>Experience</p>
                    <p style={{ fontWeight: 'bold' }}>{item.experience}+ Years</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.2rem' }}>Pricing</p>
                    <p style={{ fontWeight: 'bold' }}>₹{item.pricePerMinute}<span style={{ fontSize: '0.8rem', fontWeight: 'normal' }}>/min</span></p>
                  </div>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Specialties</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {item.skills.map(skill => (
                      <span key={skill} style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', padding: '0.3rem 0.75rem', borderRadius: '0.5rem', fontSize: '0.8rem', fontWeight: 'bold' }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={() => handleChatRequest(item.userId?._id)}
                  disabled={requesting === item.userId?._id}
                  style={{ 
                    width: '100%', 
                    background: !online ? 'var(--border)' : (requesting === item.userId?._id ? 'var(--border)' : 'var(--primary)'), 
                    color: 'white', 
                    border: 'none', 
                    padding: '1rem', 
                    borderRadius: '1rem', 
                    fontWeight: 'bold', 
                    cursor: (!online || requesting === item.userId?._id) ? 'not-allowed' : 'pointer',
                  }}
                >
                  {!online ? "Offline" : (requesting === item.userId?._id ? "Requesting..." : "Start Conversation")}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
