const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const session = require("express-session");
const dbConnect = require("./db/dbConnect");
const AdminRouter = require("./routes/AdminRouter");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const PhotoUploadRouter = require("./routes/PhotoUploadRouter");
const CommentRouter = require("./routes/CommentRouter");
const CommentsOfPhotoRouter = require("./routes/CommentsOfPhotoRouter");

const app = express();
const port = Number(process.env.PORT) || 8081;
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("This origin is not allowed by the CORS configuration."));
  },
  credentials: true,
}));

app.use(express.json({ limit: "1mb" }));
app.use(session({
  name: "photo.sid",
  secret: process.env.SESSION_SECRET || "local-photo-sharing-session-secret-change-me",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    maxAge: 24 * 60 * 60 * 1000,
  },
}));

// Require a logged-in session for all routes except login, logout, and public registration.
app.use((request, response, next) => {
  const isLoginOrLogout = request.path === "/admin/login" || request.path === "/admin/logout";
  const isPublicRegistration = request.method === "POST" && (request.path === "/user" || request.path === "/user/");
  if (isLoginOrLogout || isPublicRegistration) return next();
  if (!request.session || !request.session.userId) {
    return response.status(401).json({ message: "Bạn cần đăng nhập để sử dụng ứng dụng." });
  }
  return next();
});

app.use("/admin", AdminRouter);
app.use("/user", UserRouter);
app.use("/photosOfUser", PhotoRouter);
app.use("/photos", PhotoUploadRouter);
app.use("/commentsOfUser", CommentRouter);
app.use("/commentsOfPhoto", CommentsOfPhotoRouter);
app.use("/images", express.static(path.join(__dirname, "images")));

app.get("/", (request, response) => {
  response.json({
    message: "Photo Sharing App API is running.",
    endpoints: [
      "POST /admin/login",
      "POST /admin/logout",
      "GET /admin/me",
      "POST /user",
      "GET /user/list",
      "GET /user/:id",
      "GET /photosOfUser/:id",
      "POST /photos/new",
      "POST /commentsOfPhoto/:photo_id",
      "GET /commentsOfUser/:id",
    ],
  });
});

app.use((error, request, response, next) => {
  console.error("Request failed:", error);
  if (response.headersSent) return next(error);
  if (error && (error.name === "MulterError" || /Chỉ chấp nhận|File too large/i.test(error.message || ""))) {
    return response.status(400).json({ message: error.message });
  }
  return response.status(500).json({ message: "An unexpected server error occurred." });
});

async function startServer() {
  try {
    await dbConnect();
    app.listen(port, () => {
      console.log(`Photo-sharing API is listening at http://localhost:${port}`);
    });
  } catch (error) {
    console.error("The server could not start:", error.message);
    process.exitCode = 1;
  }
}

if (require.main === module) startServer();

module.exports = app;
