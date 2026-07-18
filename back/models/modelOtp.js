const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema(
  {
    email: { type: String, required: true },
    code: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    used: { type: Boolean, default: false },
    lastRequestedAt: { type: Date, default: Date.now },
  },
  { collection: "otps", versionKey: false }
);

module.exports = mongoose.model("Otp", otpSchema);
