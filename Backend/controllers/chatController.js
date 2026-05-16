import Message from "../models/Message.js";
import ChatRoom from "../models/ChatRoom.js";
import AstrologerProfile from "../models/AstrologerProfile.js";


export const getChatHistory = async (req, res) => {
  try {
    const { roomId } = req.params;

    const history = await Message.find({ roomId })
      .sort({ createdAt: 1 })
      .lean();

    res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });

  } catch (err) {
    console.error("Get Chat History Error:", err.message);
    res.status(500).json({
      success: false,
      message: "Internal server error while fetching chat history.",
    });
  }
};


export const getMyChatRooms = async (req, res) => {
  try {
    const userId = req.user._id;

    const rooms = await ChatRoom.find({
      participants: userId,
    })
      .populate("participants", "name email role")
      .sort({ lastMessageAt: -1 })
      .lean();

    const formattedRooms = await Promise.all(rooms.map(async (room) => {
      const otherUser = room.participants.find(
        p => p._id.toString() !== userId.toString()
      );

      let profile = null;
      if (otherUser && otherUser.role === "astrologer") {
        profile = await AstrologerProfile.findOne({ userId: otherUser._id }).lean();
      }

      return {
        ...room,
        otherUser: {
          ...otherUser,
          profile
        },
      };
    }));

    res.status(200).json({
      success: true,
      count: formattedRooms.length,
      data: formattedRooms,
    });

  } catch (err) {
    console.error("Get My Chat Rooms Error:", err.message);
    res.status(500).json({
      success: false,
      message: "Internal server error while fetching chat rooms.",
    });
  }
};


export const getOnlineStatus = async (req, res) => {
  try {
   
    res.status(200).json({
      success: true,
      onlineUsers: Array.from(global.onlineUsers?.keys() || []),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

