"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import API from "@/app/utils/api";
import Cookies from "js-cookie";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

const Page = () => {
  const { id } = useParams();
  const router = useRouter();

  const [astrologer, setAstrologer] = useState(null);
  const [loading, setLoading] = useState(true);

  const [incomingRequest, setIncomingRequest] = useState(null);

  useEffect(() => {
    if (id) fetchAstrologer();
  }, [id]);

  const fetchAstrologer = async () => {
    try {
      const res = await API.get(`/astrologer/${id}`);
      setAstrologer(res.data.astrologer);
    } catch (err) {
      console.log(err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };



  useEffect(() => {
  const userStr = Cookies.get("user");

  if (!userStr) return;


  console.log("Astrologer ID:", userStr);

  socket.emit("register", userStr);

  socket.on("connect", () => {
    console.log("Socket connected:", socket.id);
  });

  socket.on("receive_request", (data) => {
    console.log("🔥 New Request:", data);
    setIncomingRequest(data);
  });

  socket.on("request_accepted", ({ roomId }) => {
    router.push(`/chat/${roomId}`);
  });

  return () => {
    socket.off("connect");
    socket.off("receive_request");
    socket.off("request_accepted");
  };
}, []);

  const handleAccept = () => {
    const astrologerUser = Cookies.get("user");

    socket.emit("accept_request", {
      userId: incomingRequest.userId,
      astrologerId: astrologerUser._id,
    });

    setIncomingRequest(null);
  };

  const handleReject = () => {
    setIncomingRequest(null);
  };

  if (loading) return <p>Loading...</p>;
  if (!astrologer) return <p>Astrologer not found</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Astrologer Detail</h2>

      <h3>{astrologer.userId?.name}</h3>
      <p>Email: {astrologer.userId?.email}</p>
      <p>Experience: {astrologer.experience} years</p>
      <p>Skills: {astrologer.skills?.join(", ")}</p>
      <p>Languages: {astrologer.languages?.join(", ")}</p>
      <p>Price: ₹{astrologer.pricePerMinute}/min</p>

      {incomingRequest && (
        <div
          style={{
            position: "fixed",
            top: "20px",
            right: "20px",
            background: "#fff",
            border: "2px solid #000",
            padding: "20px",
            zIndex: 999,
            width: "250px",
            boxShadow: "0 0 10px rgba(0,0,0,0.3)",
          }}
        >
          <h4>💬 New Chat Request</h4>
          <p>User wants to chat</p>

          <button
            onClick={handleAccept}
            style={{ marginRight: "10px", background: "green", color: "#fff" }}
          >
            Accept
          </button>

          <button
            onClick={handleReject}
            style={{ background: "red", color: "#fff" }}
          >
            Reject
          </button>
        </div>
      )}
    </div>
  );
};

export default Page;