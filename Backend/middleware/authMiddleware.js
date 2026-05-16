import jwt from "jsonwebtoken";
import User from "../models/User.js";


export const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ 
        success: false, 
        message: "Access denied. No token provided or invalid format." 
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: "Access denied. Token missing." 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your_secret_key");

    const user = await User.findById(decoded.id).select("isBlocked role").lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked by an administrator.",
      });
    }

    req.user = user; 
    next();

  } catch (err) {
    console.error("Auth Middleware Error:", err.message);
    return res.status(401).json({ 
      success: false, 
      message: "Invalid or expired token. Please log in again." 
    });
  }
};


export const isAstrologer = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: "Unauthorized. Authentication required." 
      });
    }

    if (req.user.role !== "astrologer") {
      return res.status(403).json({
        success: false,
        message: "Access denied. This action is restricted to astrologers only.",
      });
    }

    next();

  } catch (err) {
    console.error("Role Check Error:", err.message);
    return res.status(500).json({ 
      success: false, 
      message: "Internal server error during role validation" 
    });
  }
};


export const isAdmin = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: "Unauthorized. Authentication required." 
      });
    }

    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. This action is restricted to admins only.",
      });
    }

    next();

  } catch (err) {
    console.error("Role Check Error:", err.message);
    return res.status(500).json({ 
      success: false, 
      message: "Internal server error during role validation" 
    });
  }
};

