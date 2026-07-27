import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, index: true, trim: true, lowercase: true },
  password: String,
  bio: {
    type: String,
    default: "",
  },
  location: {
    type: String,
    default: "",
  },
  college: {
    type: String,
    default: "",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  avatar: {
    type: String,
    default: "",
  },
  profilePic: {
    type: String,
    default: "",
  },
  profileUrl: {
    type: String,
    default: "",
  },
  skills: {
    type: [String],
    default: [],
  },
  githubUrl: {
    type: String,
    default: "",
  },
  linkedinUrl: {
    type: String,
    default: "",
  },
  websiteUrl: {
    type: String,
    default: "",
  },
  sessionId: {
    type: String,
    default: null,
  },
  lastActivityAt: {
    type: Date,
    default: null,
  },
  resetPasswordOTP: {
    type: String,
    default: null,
  },
  resetPasswordOTPExpiry: {
    type: Date,
    default: null,
  },
  resetPasswordAttempts: {
    type: Number,
    default: 0,
  },
  resetPasswordOTPRequestedAt: {
    type: Date,
    default: null,
  },
  resetPasswordResetTokenId: {
    type: String,
    default: null,
  },
  resetPasswordVerifiedAt: {
    type: Date,
    default: null,
  },
});

export default mongoose.models.User ||
  mongoose.model("User", UserSchema);