const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true
    },
    skill: {
      type: String,
      default: "General"
    },
    type: {
      type: String,
      default: "mcq"
    },
    options: {
      type: [String],
      default: []
    },
    correctIndex: {
      type: Number,
      default: null
    },
    expectedAnswer: {
      type: String,
      default: ""
    },
    points: {
      type: Number,
      default: 10
    }
  },
  { _id: false }
);

const generatedAssessmentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true
    },
    targetRole: {
      type: String,
      required: true
    },
    assessmentType: {
      type: String,
      enum: ["mcq", "theory", "coding", "scenario"],
      default: "mcq"
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium"
    },
    questions: {
      type: [questionSchema],
      required: true
    },
    status: {
      type: String,
      enum: ["pending", "submitted"],
      default: "pending"
    },
    submittedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.GeneratedAssessment ||
  mongoose.model("GeneratedAssessment", generatedAssessmentSchema);