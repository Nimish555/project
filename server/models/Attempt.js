const mongoose = require("mongoose");

const attemptSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Optional for compatibility with legacy quiz/coding attempts.
    // AI-generated assessments will still save this reference.
    assessment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GeneratedAssessment",
      default: null,
    },

    skill: {
      type: String,
      required: true,
      trim: true,
    },

    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    assessmentType: {
      type: String,
      enum: ["mcq", "theory", "coding", "scenario"],
      default: "mcq",
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },

    totalQuestions: {
      type: Number,
      default: 0,
      min: 0,
    },

    correctAnswers: {
      type: Number,
      default: 0,
      min: 0,
    },

    targetRole: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// User skill performance history
attemptSchema.index({
  user: 1,
  skill: 1,
  createdAt: -1,
});

// Prevent duplicate skill records for the same generated assessment.
// Legacy attempts without assessment are excluded.
attemptSchema.index(
  {
    assessment: 1,
    user: 1,
    skill: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      assessment: { $type: "objectId" },
    },
  }
);

module.exports =
  mongoose.models.Attempt ||
  mongoose.model("Attempt", attemptSchema);