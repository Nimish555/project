const mongoose = require("mongoose");

const problemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },

    prompt: {
      type: String,
      required: true
    },

    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Easy"
    },

    input: {
      type: String,
      default: ""
    },

    output: {
      type: String,
      default: ""
    },

    constraints: {
      type: String,
      default: ""
    },

    testCases: [
      {
        input: String,
        expectedOutput: String,
        isHidden: {
          type: Boolean,
          default: false
        }
      }
    ],

    tags: [{
      type: String
    }],

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports =
  mongoose.models.Problem ||
  mongoose.model("Problem", problemSchema);