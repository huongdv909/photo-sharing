const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");

const router = express.Router();

function isValidUserId(id) {
  return /^[0-9a-fA-F]{24}$/.test(id) && mongoose.Types.ObjectId.isValid(id);
}

router.get("/:id", async (request, response) => {
  const { id } = request.params;

  if (!isValidUserId(id)) {
    return response.status(400).json({
      message: `Invalid user id: '${id}'. A valid MongoDB user id is required.`,
    });
  }

  try {
    const [user, photos] = await Promise.all([
      User.findById(id).select("_id").lean(),
      Photo.find({ user_id: id })
        .select("_id user_id comments file_name date_time")
        .lean(),
    ]);

    if (!user) {
      return response.status(400).json({
        message: `No user exists with id '${id}'.`,
      });
    }

    const commentUserIds = [
      ...new Set(
        photos.flatMap((photo) =>
          (photo.comments || [])
            .map((comment) => comment.user_id)
            .filter(Boolean)
            .map((commentUserId) => String(commentUserId))
        )
      ),
    ];

    const commentUsers = commentUserIds.length
      ? await User.find({ _id: { $in: commentUserIds } })
          .select("_id first_name last_name")
          .lean()
      : [];

    const usersById = new Map(
      commentUsers.map((commentUser) => [String(commentUser._id), {
        _id: commentUser._id,
        first_name: commentUser.first_name,
        last_name: commentUser.last_name,
      }])
    );

    const result = photos.map((photo) => ({
      _id: photo._id,
      user_id: photo.user_id,
      comments: (photo.comments || []).map((comment) => {
        const commentUser = comment.user_id
          ? usersById.get(String(comment.user_id))
          : null;

        if (!commentUser) {
          throw new Error(`The author of a comment on photo '${photo.file_name}' does not exist.`);
        }

        return {
          comment: comment.comment,
          date_time: comment.date_time,
          _id: comment._id,
          user: commentUser,
        };
      }),
      file_name: photo.file_name,
      date_time: photo.date_time,
    }));

    return response.json(result);
  } catch (error) {
    console.error(`Unable to fetch photos for user '${id}':`, error);
    return response.status(500).json({ message: "Unable to fetch the user's photos." });
  }
});

module.exports = router;
