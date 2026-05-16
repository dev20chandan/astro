"use client";

import { useEffect, useState } from "react";
import API from "../utils/api";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { getSocket } from "../utils/socket";

export default function DashboardPage() {
  const [rooms, setRooms] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [myProfile, setMyProfile] = useState(null);
  const router = useRouter();
  const socket = getSocket();

  useEffect(() => {
    const userStr = Cookies.get("user");
    if (userStr) {
      const user = JSON.parse(userStr);
      setCurrentUser(user);
      if (user.role === "astrologer") {
        fetchMyProfile();
      }
    } else {
      router.push("/login");
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchRooms();
    }
  }, [currentUser]);

  const fetchMyProfile = async () => {
    try {
      const res = await API.get("/astrologer/my-profile");
      setMyProfile(res.data.profile);
    } catch (err) {
      console.log("No profile found or error fetching profile");
    }
  };

  const fetchRooms = async () => {
    try {
      const res = await API.get("/chat/rooms");
      setRooms(res.data.data);
    } catch (err) {
      console.error("Failed to fetch rooms:", err);
    }
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="container" style={{ maxWidth: '1400px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '2rem' }}>
        
        <aside style={{ 
          background: 'var(--bg-card)', 
          borderRadius: '1.5rem', 
          padding: '2rem', 
          height: 'fit-content',
          border: '1px solid var(--border)',
          position: 'sticky',
          top: '2rem'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ 
              width: '100px', 
              height: '100px', 
              borderRadius: '50%', 
              background: 'linear-gradient(135deg, var(--primary), #818cf8)', 
              margin: '0 auto 1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
              fontWeight: 'bold',
              boxShadow: '0 10px 15px -3px rgba(99, 102, 241, 0.3)'
            }}>
              {currentUser?.name?.[0]}
            </div>
            <h2 style={{ marginBottom: '0.5rem' }}>{currentUser?.name}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{currentUser?.email}</p>
            <span style={{ 
              display: 'inline-block', 
              marginTop: '1rem', 
              padding: '0.25rem 1rem', 
              borderRadius: '2rem', 
              background: 'rgba(99, 102, 241, 0.1)', 
              color: 'var(--primary)',
              fontSize: '0.8rem',
              fontWeight: 'bold',
              textTransform: 'uppercase'
            }}>
              {currentUser?.role}
            </span>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
            <h4 style={{ marginBottom: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>
              Profile Details
            </h4>
            
            {currentUser?.role === "astrologer" ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Experience</span>
                  <span style={{ fontWeight: 'bold' }}>{myProfile?.experience || 0} Years</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Price/Min</span>
                  <span style={{ fontWeight: 'bold', color: 'var(--success)' }}>₹{myProfile?.pricePerMinute || 0}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Skills</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {myProfile?.skills?.map(skill => (
                      <span key={skill} style={{ background: 'var(--border)', padding: '0.2rem 0.6rem', borderRadius: '0.5rem', fontSize: '0.75rem' }}>
                        {skill}
                      </span>
                    )) || <span style={{ fontSize: '0.8rem', fontStyle: 'italic' }}>No skills added</span>}
                  </div>
                </div>
                <button 
                  onClick={() => router.push('/profile/edit')}
                  style={{ marginTop: '1rem', width: '100%', padding: '0.75rem', borderRadius: '0.75rem', background: 'none', border: '1px solid var(--border)', color: 'var(--text-main)', cursor: 'pointer' }}
                >
                  Edit Profile
                </button>
              </div>
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic', textAlign: 'center', padding: '1rem' }}>
                Welcome to Astrolozer! Find the best astrologers to guide your future.
              </div>
            )}
          </div>

          <button 
            onClick={() => {
              Cookies.remove("token");
              Cookies.remove("user");
              router.push("/login");
            }}
            style={{ marginTop: '2rem', width: '100%', padding: '0.75rem', borderRadius: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', border: 'none', color: 'var(--danger)', fontWeight: 'bold', cursor: 'pointer' }}
          >
            Logout
          </button>
        </aside>

        <main>
          <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1>Recent Chats</h1>
              <p style={{ color: 'var(--text-muted)' }}>Your active and past conversations</p>
            </div>
            {currentUser?.role === "user" && (
              <button 
                onClick={() => router.push('/list')} 
                style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '0.75rem 1.5rem', borderRadius: '0.75rem', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.4)' }}
              >
                + New Chat
              </button>
            )}
          </header>

          <div style={{ background: 'var(--bg-card)', borderRadius: '1.5rem', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)' }}>
            {rooms.length === 0 ? (
              <div style={{ padding: '5rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💬</div>
                <h3>No conversations yet</h3>
                <p>Start a chat to see it here.</p>
              </div>
            ) : (
              rooms.map((room) => (
                <div
                  key={room.roomId}
                  onClick={() => router.push(`/chat/${room.roomId}`)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '1.5rem',
                    borderBottom: '1px solid var(--border)',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ 
                    width: '60px', 
                    height: '60px', 
                    borderRadius: '1rem', 
                    background: room.status === 'active' ? 'var(--primary)' : 'var(--border)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    marginRight: '1.25rem'
                  }}>
                    {room.otherUser?.name?.[0]}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{room.otherUser?.name}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{formatTime(room.lastMessageAt)}</span>
                    </div>
                    {room.otherUser?.profile && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>
                        {room.otherUser.profile.experience} Years Exp • {room.otherUser.profile.skills?.slice(0, 2).join(", ")}
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '400px' }}>
                        {room.lastMessage || "No messages yet"}
                      </span>
                      {room.status === "active" && (
                        <span style={{ fontSize: '0.7rem', background: 'var(--success)', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '1rem', fontWeight: 'bold' }}>ACTIVE</span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
}