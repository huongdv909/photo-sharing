const mongoose = require("mongoose");
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

const models = require("../modelData/models");
const { hashPassword } = require("../auth/password");
const User = require("./userModel");
const Photo = require("./photoModel");
const SchemaInfo = require("./schemaInfo");

const versionString = "2.0";
const DEFAULT_DATABASE_URL = "mongodb://127.0.0.1:27017/photoSharing";
const SEEDED_PASSWORD = "password123";

async function dbLoad() {
  try {
    await mongoose.connect(process.env.DB_URL || DEFAULT_DATABASE_URL, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);
    console.log("Clearing the previous sample data...");

    await Promise.all([
      User.deleteMany({}),
      Photo.deleteMany({}),
      SchemaInfo.deleteMany({}),
    ]);

    const fakeUsers = models.userListModel();
    const realUserIds = new Map();
    for (const fakeUser of fakeUsers) {
      const seedPasswordHash = await hashPassword(SEEDED_PASSWORD);
      const loginName = fakeUser.first_name.toLowerCase().replace(/[^a-z0-9_]/g, "");
      const savedUser = await User.create({
        first_name: fakeUser.first_name,
        last_name: fakeUser.last_name,
        location: fakeUser.location || "",
        description: fakeUser.description || "",
        occupation: fakeUser.occupation || "",
        login_name: loginName,
        password: seedPasswordHash,
      });

      realUserIds.set(fakeUser._id, savedUser._id);
      console.log(`Added user: ${fakeUser.first_name} ${fakeUser.last_name} (login: ${loginName})`);
    }

    const fakePhotos = fakeUsers.flatMap((user) => models.photoOfUserModel(user._id));

    for (const fakePhoto of fakePhotos) {
      const ownerId = realUserIds.get(fakePhoto.user_id);
      if (!ownerId) {
        throw new Error(`The owner of photo '${fakePhoto.file_name}' was not found.`);
      }

      const comments = (fakePhoto.comments || []).map((fakeComment) => {
        const commentUserId = realUserIds.get(fakeComment.user._id);
        if (!commentUserId) {
          throw new Error(`The author of a comment on '${fakePhoto.file_name}' was not found.`);
        }
        return {
          comment: fakeComment.comment,
          date_time: fakeComment.date_time,
          user_id: commentUserId,
        };
      });

      await Photo.create({
        file_name: fakePhoto.file_name,
        date_time: fakePhoto.date_time,
        user_id: ownerId,
        comments,
      });
    }

    const schemaInfo = await SchemaInfo.create({ version: versionString });
    console.log(`SchemaInfo object created with version ${schemaInfo.version}.`);
    console.log(`Database initialized with ${fakeUsers.length} users and ${fakePhotos.length} photos.`);
    console.log(`Sample account password for all seeded users: ${SEEDED_PASSWORD}`);
  } catch (error) {
    console.error("Database initialization failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  dbLoad();
}

module.exports = dbLoad;
