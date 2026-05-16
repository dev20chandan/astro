"use client";

import { useEffect, useState, memo } from "react";
import { getSocket } from "../utils/socket";
import { useRouter, usePathname } from "next/navigation";
import Cookies from "js-cookie";

const Content = memo(({ children }) => <>{children}</>);

export default function SocketWrapper({ children }) {
  const [request, setRequest] = useState(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/login" || pathname === "/signup") {
      setRequest(null);
      return;
    }

    const userStr = Cookies.get("user");
    if (!userStr) return;

    const socket = getSocket();
    if (!socket) return;

    const user = JSON.parse(userStr);

    const handleReceiveRequest = (data) => {
      if (user.role === "astrologer") {
        setRequest(data);
      }
    };

    const handleRequestAccepted = (data) => {
      setRequest(null);
      router.push(`/chat/${data.roomId}`);
    };

    socket.on("receive_request", handleReceiveRequest);
    socket.on("request_accepted", handleRequestAccepted);

    return () => {
      socket.off("receive_request", handleReceiveRequest);
      socket.off("request_accepted", handleRequestAccepted);
    };
  }, [pathname, router]);

  const handleAccept = () => {
    const socket = getSocket();
    if (request && socket) {
      socket.emit("accept_request", { userId: request.userId });
      setRequest(null);
    }
  };

  const handleDecline = () => {
    setRequest(null);
  };

  return (
    <>
      <Content>{children}</Content>

      {request && (
        <div style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          width: '350px',
          background: 'var(--bg-card)',
          border: '1px solid var(--primary)',
          borderRadius: '1.25rem',
          padding: '1.5rem',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          zIndex: 9999,
          animation: 'slideIn 0.4s ease-out'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ 
              width: '50px', 
              height: '50px', 
              borderRadius: '50%', 
              background: 'var(--primary)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              fontSize: '1.2rem',
              fontWeight: 'bold'
            }}>
              {request.userName?.[0]}
            </div>
            <div>
              <h4 style={{ margin: 0 }}>New Chat Request</h4>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {request.userName} wants to consult with you
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button 
              onClick={handleDecline}
              style={{ 
                flex: 1, 
                padding: '0.75rem', 
                borderRadius: '0.75rem', 
                background: 'rgba(239, 68, 68, 0.1)', 
                color: 'var(--danger)', 
                border: 'none', 
                fontWeight: 'bold', 
                cursor: 'pointer' 
              }}
            >
              Decline
            </button>
            <button 
              onClick={handleAccept}
              style={{ 
                flex: 2, 
                padding: '0.75rem', 
                borderRadius: '0.75rem', 
                background: 'var(--primary)', 
                color: 'white', 
                border: 'none', 
                fontWeight: 'bold', 
                cursor: 'pointer' 
              }}
            >
              Accept & Start
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </>
  );
}
