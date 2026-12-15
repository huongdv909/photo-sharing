const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  first_name: { type: String, required: true, trim: true },
  last_name: { type: String, required: true, trim: true },
  location: { type: String, default: "" },
  description: { type: String, default: "" },
  occupation: { type: String, default: "" },
  login_name: { type: String, trim: true, lowercase: true, unique: true, sparse: true },
  // The field is deliberately excluded from normal queries and API responses.
  password: { type: String, select: false },
});

module.exports = mongoose.models.Users || mongoose.model("Users", userSchema);
