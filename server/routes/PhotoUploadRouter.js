const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const express = require("express");
const multer = require("multer");
const Photo = require("../db/photoModel");

const router = express.Router();
const imageDirectory = path.join(__dirname, "..", "images");
fs.mkdirSync(imageDirectory, { recursive: true });

const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".gif", ".webp"]);
const storage = multer.diskStorage({
  destination: (request, file, callback) => callback(null, imageDirectory),
  filename: (request, file, callback) => {
    const extension = path.extname(file.originalname || "").toLowerCase();
    callback(null, `${crypto.randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (request, file, callback) => {
    const extension = path.extname(file.originalname || "").toLowerCase();
    if (!allowedExtensions.has(extension) || !/^image\/(jpeg|png|gif|webp)$/.test(file.mimetype)) {
      return callback(new Error("Chỉ chấp nhận tệp ảnh JPG, PNG, GIF hoặc WEBP."));
    }
    return callback(null, true);
  },
});

// Accept a multipart file under any field name to remain compatible with common lab clients.
router.post("/new", upload.any(), async (request, response) => {
  const uploadedFile = request.files && request.files[0];
  if (!uploadedFile) {
    return response.status(400).json({ message: "Yêu cầu phải chứa một tệp ảnh." });
  }

  try {
    const photo = await Photo.create({
      file_name: uploadedFile.filename,
      date_time: new Date(),
      user_id: request.session.userId,
      comments: [],
    });

    return response.status(200).json({
      _id: photo._id,
      user_id: photo.user_id,
      file_name: photo.file_name,
      date_time: photo.date_time,
      comments: [],
    });
  } catch (error) {
    await fs.promises.unlink(uploadedFile.path).catch(() => {});
    console.error("Unable to save uploaded photo:", error);
    return response.status(500).json({ message: "Không thể lưu ảnh vào cơ sở dữ liệu." });
  }
});

module.exports = router;
