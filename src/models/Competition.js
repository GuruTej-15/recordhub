import mongoose from "mongoose";

const CompetitionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: true,
    index: true,
  },
  date: String,
  organizer: String,
  role: String,
  deadline: {
  type: Date,
  },
  isImportant: {
  type: Boolean,
  default: false,
  },
  important: {
  type: Boolean,
  default: false,
  },
  problemStatement: {
    type: String,
    maxlength: 300,
  },
  solution: {
    type: String,
    maxlength: 500,
  },
  domain: {
    type: String,
    default: "",
  },
  techStack: [String],
  outcome: String,
  learning: {
    type: String,
    maxlength: 300,
  },
  documentationCompletedAt: {
    type: Date,
    default: null,
  },
  certificateUrl: String,
  teamSize: {
    type: Number,
    default: null,
  },
  githubUrl: {
    type: String,
    default: "",
  },
  demoUrl: {
    type: String,
    default: "",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Competition ||
  mongoose.model("Competition", CompetitionSchema);