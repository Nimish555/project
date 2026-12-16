const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

const router = express.Router();

const { Types } = mongoose;

const {
  createAssessment,
  submitAssessment
} = require("../controllers/assessmentController");

// Authentication Middleware
const auth = async (req, res, next) => {
  try {
    const token = (req.headers.authorization || "").slice(7);

    if (!req.headers.authorization?.startsWith("Bearer ") || !token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const userId =
      payload.id ||
      payload.userId ||
      payload._id ||
      payload.sub;

    if (!userId || !Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    const user = await mongoose.connection
      .collection("users")
      .findOne({ _id: new Types.ObjectId(userId) });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found.",
      });
    }

    req.user = user;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

// Generate Assessment
router.post("/generate", auth, createAssessment);
router.post("/submit", auth, submitAssessment);

module.exports = router;