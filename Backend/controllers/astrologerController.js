import AstrologerProfile from "../models/AstrologerProfile.js";


export const createProfile = async (req, res) => {
  try {
    const { experience, skills, languages, pricePerMinute, bio } = req.body;

    let profile = await AstrologerProfile.findOne({ userId: req.user.id });

    if (profile) {
      profile.experience = experience || profile.experience;
      profile.skills = skills || profile.skills;
      profile.languages = languages || profile.languages;
      profile.pricePerMinute = pricePerMinute || profile.pricePerMinute;
      profile.bio = bio || profile.bio;
      
      await profile.save();
      
      return res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        profile,
      });
    }

    profile = await AstrologerProfile.create({
      userId: req.user.id,
      experience,
      skills,
      languages,
      pricePerMinute,
      bio,
    });

    res.status(201).json({
      success: true,
      message: "Profile created successfully",
      profile,
    });

  } catch (err) {
    console.error("Create Profile Error:", err.message);
    res.status(500).json({ 
      success: false, 
      message: "Server error while managing astrologer profile" 
    });
  }
};

import User from "../models/User.js";


export const getAllAstrologers = async (req, res) => {
  try {
    const astrologerUsers = await User.find({ role: "astrologer" }).select("name email role").lean();

    const astrologers = await Promise.all(astrologerUsers.map(async (user) => {
      const profile = await AstrologerProfile.findOne({ userId: user._id }).lean();
      return {
        _id: profile?._id || null,
        userId: user,
        experience: profile?.experience || 0,
        skills: profile?.skills || [],
        languages: profile?.languages || [],
        pricePerMinute: profile?.pricePerMinute || 0,
        bio: profile?.bio || "No bio available yet.",
        hasProfile: !!profile
      };
    }));

    res.status(200).json({
      success: true,
      count: astrologers.length,
      astrologers,
    });

  } catch (err) {
    console.error("Get All Astrologers Error:", err.message);
    res.status(500).json({ 
      success: false, 
      message: "Server error while fetching astrologers" 
    });
  }
};



export const getAstrologerById = async (req, res) => {
  try {
    const { id } = req.params;

    const astrologer = await AstrologerProfile.findById(id)
      .populate("userId", "name email")
      .lean();

    if (!astrologer) {
      return res.status(404).json({ 
        success: false, 
        message: "Astrologer not found" 
      });
    }

    res.status(200).json({
      success: true,
      astrologer,
    });

  } catch (err) {
    console.error("Get Astrologer By ID Error:", err.message);
    res.status(500).json({ 
      success: false, 
      message: "Server error while fetching astrologer details" 
    });
  }
};


export const getMyProfile = async (req, res) => {
  try {
    const profile = await AstrologerProfile.findOne({ userId: req.user._id }).lean();

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    res.status(200).json({
      success: true,
      profile,
    });

  } catch (err) {
    console.error("Get My Profile Error:", err.message);
    res.status(500).json({
      success: false,
      message: "Server error while fetching your profile",
    });
  }
};