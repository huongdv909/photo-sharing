const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");

const router = express.Router();

function isValidObjectId(id) {
  return /^[0-9a-fA-F]{24}$/.test(id) && mongoose.Types.ObjectId.isValid(id);
}

// Existing Lab 2 API: list the comments written by a user (Extra Credit).
router.get("/:id", async (request, response) => {
  const { id } = request.params;
  if (!isValidObjectId(id)) {
    return response.status(400).json({ message: `Invalid user id: '${id}'.` });
  }

  try {
    const [user, photos] = await Promise.all([
      User.findById(id).select("_id").lean(),
      Photo.find({ "comments.user_id": id })
        .select("_id user_id file_name comments")
        .lean(),
    ]);

    if (!user) {
      return response.status(400).json({ message: `No user exists with id '${id}'.` });
    }

    const comments = photos.flatMap((photo) =>
      (photo.comments || [])
        .filter((comment) => String(comment.user_id) === String(user._id))
        .map((comment) => ({
          _id: comment._id,
          comment: comment.comment,
          date_time: comment.date_time,
          photo: {
            _id: photo._id,
            user_id: photo.user_id,
            file_name: photo.file_name,
          },
        }))
    );

    comments.sort((a, b) => new Date(b.date_time) - new Date(a.date_time));
    return response.json(comments);
  } catch (error) {
    console.error(`Unable to fetch comments for user '${id}':`, error);
    return response.status(500).json({ message: "Unable to fetch the user's comments." });
  }
});

module.exports = router;
