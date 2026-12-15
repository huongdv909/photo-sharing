const express = require("express");
const User = require("../db/userModel");
const { verifyPassword } = require("../auth/password");

const router = express.Router();

function normalizeLoginName(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function publicUser(user) {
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

router.post("/login", async (request, response) => {
  const loginName = normalizeLoginName(request.body?.login_name);
  const password = request.body?.password;

  if (!loginName || typeof password !== "string" || password.length === 0) {
    return response.status(400).json({ message: "Vui lòng nhập tên đăng nhập và mật khẩu." });
  }

  try {
    const user = await User.findOne({ login_name: loginName }).select("+password");
    if (!user || !(await verifyPassword(password, user.password))) {
      return response.status(400).json({ message: "Tên đăng nhập hoặc mật khẩu không chính xác." });
    }

    request.session.userId = String(user._id);
    await new Promise((resolve, reject) => {
      request.session.save((error) => (error ? reject(error) : resolve()));
    });

    return response.json(publicUser(user));
  } catch (error) {
    console.error("Login failed:", error);
    return response.status(500).json({ message: "Không thể đăng nhập lúc này." });
  }
});

router.post("/logout", (request, response) => {
  if (!request.session?.userId) {
    return response.status(400).json({ message: "Hiện không có người dùng nào đăng nhập." });
  }

  request.session.destroy((error) => {
    if (error) {
      console.error("Logout failed:", error);
      return response.status(500).json({ message: "Không thể đăng xuất lúc này." });
    }
    response.clearCookie("photo.sid", { httpOnly: true, sameSite: "lax" });
    return response.json({ message: "Đăng xuất thành công." });
  });
});

router.get("/me", async (request, response) => {
  try {
    const user = await User.findById(request.session.userId)
      .select("_id login_name first_name last_name location description occupation")
      .lean();

    if (!user) {
      return response.status(401).json({ message: "Phiên đăng nhập không còn hợp lệ." });
    }
    return response.json(publicUser(user));
  } catch (error) {
    console.error("Unable to restore login session:", error);
    return response.status(500).json({ message: "Không thể kiểm tra phiên đăng nhập." });
  }
});

module.exports = router;
