import User from "../models/User.js";


export const blockUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role === "admin") {
      return res.status(400).json({
        success: false,
        message: "Admins cannot be blocked.",
      });
    }

    if (user.isBlocked) {
      return res.status(400).json({
        success: false,
        message: "User is already blocked.",
      });
    }

    user.isBlocked = true;
    await user.save();

    res.status(200).json({
      success: true,
      message: `${user.role.charAt(0).toUpperCase() + user.role.slice(1)} has been blocked successfully.`,
      data: {
        userId: user._id,
        isBlocked: user.isBlocked,
      },
    });

  } catch (err) {
    console.error("Block User Error:", err.message);
    res.status(500).json({
      success: false,
      message: "Internal server error while blocking user.",
    });
  }
};


export const unblockUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (!user.isBlocked) {
      return res.status(400).json({
        success: false,
        message: "User is not blocked.",
      });
    }

    user.isBlocked = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: `${user.role.charAt(0).toUpperCase() + user.role.slice(1)} has been unblocked successfully.`,
      data: {
        userId: user._id,
        isBlocked: user.isBlocked,
      },
    });

  } catch (err) {
    console.error("Unblock User Error:", err.message);
    res.status(500).json({
      success: false,
      message: "Internal server error while unblocking user.",
    });
  }
};


export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").lean();

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });

  } catch (err) {
    console.error("Get All Users Error:", err.message);
    res.status(500).json({
      success: false,
      message: "Internal server error while fetching users.",
    });
  }
};
