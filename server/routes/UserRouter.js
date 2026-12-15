const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const { hashPassword } = require("../auth/password");

const router = express.Router();

function isValidUserId(id) {
  return /^[0-9a-fA-F]{24}$/.test(id) && mongoose.Types.ObjectId.isValid(id);
}

function safeUser(user) {
  return {
    _id: user._id,
    login_name: user.login_name,
    first_name: user.first_name,
    last_name: user.last_name,
    location: user.location || "",
    description: user.description || "",
    occupation: user.occupation || "",
  };
}

// Final Project Problem 4: register a new user.
router.post("/", async (request, response) => {
  const body = request.body || {};
  const loginName = typeof body.login_name === "string" ? body.login_name.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const firstName = typeof body.first_name === "string" ? body.first_name.trim() : "";
  const lastName = typeof body.last_name === "string" ? body.last_name.trim() : "";

  if (!loginName) {
    return response.status(400).json({ message: "Tên đăng nhập không được để trống." });
  }
  if (!firstName) {
    return response.status(400).json({ message: "Họ không được để trống." });
  }
  if (!lastName) {
    return response.status(400).json({ message: "Tên không được để trống." });
  }
  if (!password.trim()) {
    return response.status(400).json({ message: "Mật khẩu không được để trống." });
  }

  try {
    const existingUser = await User.findOne({ login_name: loginName }).select("_id").lean();
    if (existingUser) {
      return response.status(400).json({ message: "Tên đăng nhập đã tồn tại. Hãy chọn tên khác." });
    }

    const newUser = await User.create({
      login_name: loginName,
      password: await hashPassword(password),
      first_name: firstName,
      last_name: lastName,
      location: typeof body.location === "string" ? body.location.trim() : "",
      description: typeof body.description === "string" ? body.description.trim() : "",
      occupation: typeof body.occupation === "string" ? body.occupation.trim() : "",
    });

    return response.status(200).json(safeUser(newUser));
  } catch (error) {
    if (error && error.code === 11000) {
      return response.status(400).json({ message: "Tên đăng nhập đã tồn tại. Hãy chọn tên khác." });
    }
    if (error instanceof mongoose.Error.ValidationError) {
      return response.status(400).json({ message: error.message });
    }
    console.error("Registration failed:", error);
    return response.status(500).json({ message: "Không thể tạo tài khoản lúc này." });
  }
});

// Lab 2 Problem 1: return only the fields needed by the navigation sidebar.
router.get("/list", async (request, response) => {
  try {
    const users = await User.find({})
      .select("_id first_name last_name")
      .lean();

    return response.json(users.map((user) => ({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
    })));
  } catch (error) {
    console.error("Unable to fetch the user list:", error);
    return response.status(500).json({ message: "Unable to fetch the user list." });
  }
});

// Lab 2 Extra Credit: photo and authored-comment counts per user.
router.get("/stats", async (request, response) => {
  try {
    const [users, photoCounts, commentCounts] = await Promise.all([
      User.find({}).select("_id").lean(),
      Photo.aggregate([
        { $group: { _id: "$user_id", photoCount: { $sum: 1 } } },
      ]),
      Photo.aggregate([
        { $unwind: "$comments" },
        { $group: { _id: "$comments.user_id", commentCount: { $sum: 1 } } },
      ]),
    ]);

    const photosByUser = new Map(photoCounts.map((item) => [String(item._id), item.photoCount]));
    const commentsByUser = new Map(commentCounts.map((item) => [String(item._id), item.commentCount]));

    return response.json(users.map((user) => ({
      _id: user._id,
      photoCount: photosByUser.get(String(user._id)) || 0,
      commentCount: commentsByUser.get(String(user._id)) || 0,
    })));
  } catch (error) {
    console.error("Unable to fetch user statistics:", error);
    return response.status(500).json({ message: "Unable to fetch user statistics." });
  }
});

router.get("/:id", async (request, response) => {
  const { id } = request.params;
  if (!isValidUserId(id)) {
    return response.status(400).json({
      message: `Invalid user id: '${id}'. A valid MongoDB user id is required.`,
    });
  }

  try {
    const user = await User.findById(id)
      .select("_id first_name last_name location description occupation")
      .lean();

    if (!user) {
      return response.status(400).json({ message: `No user exists with id '${id}'.` });
    }

    return response.json({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      location: user.location,
      description: user.description,
      occupation: user.occupation,
    });
  } catch (error) {
    console.error(`Unable to fetch user '${id}':`, error);
    return response.status(500).json({ message: "Unable to fetch user details." });
  }
});

module.exports = router;
