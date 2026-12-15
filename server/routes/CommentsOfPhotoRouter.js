const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");

const router = express.Router();

router.post("/:photo_id", async (request, response) => {
  const { photo_id: photoId } = request.params;
  const commentText = request.body?.comment;

  if (!/^[0-9a-fA-F]{24}$/.test(photoId) || !mongoose.Types.ObjectId.isValid(photoId)) {
    return response.status(400).json({ message: "Mã ảnh không hợp lệ." });
  }
  if (typeof commentText !== "string" || !commentText.trim()) {
    return response.status(400).json({ message: "Nội dung bình luận không được để trống." });
  }

  try {
    const user = await User.findById(request.session.userId)
      .select("_id first_name last_name")
      .lean();
    if (!user) {
      return response.status(401).json({ message: "Phiên đăng nhập không hợp lệ." });
    }

    const photo = await Photo.findById(photoId);
    if (!photo) {
      return response.status(400).json({ message: "Không tìm thấy ảnh cần bình luận." });
    }

    photo.comments.push({
      comment: commentText.trim(),
      date_time: new Date(),
      user_id: user._id,
    });
    const savedPhoto = await photo.save();
    const savedComment = savedPhoto.comments[savedPhoto.comments.length - 1];

    return response.status(200).json({
      _id: savedComment._id,
      comment: savedComment.comment,
      date_time: savedComment.date_time,
      user: {
        _id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
      },
    });
  } catch (error) {
    console.error(`Unable to add comment to photo '${photoId}':`, error);
    return response.status(500).json({ message: "Không thể thêm bình luận." });
  }
});

module.exports = router;
