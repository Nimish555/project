const Resume = require("../models/Resume");

const parseResume = require("../services/resumeParser");
const analyzeResume = require("../services/resumeAI");
const analyzeSkillGap = require("../services/skillGapAI");

const uploadAndAnalyzeResume = async (req, res) => {
  try {
    // 1. Check uploaded resume
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload your resume.",
      });
    }

    // 2. Get Job Description
    const { jobDescription } = req.body;

    if (!jobDescription || !jobDescription.trim()) {
      return res.status(400).json({
        success: false,
        message: "Job description is required.",
      });
    }

    // 3. Extract text from PDF/DOCX
    const resumeText = await parseResume(req.file);

    // 4. Analyze resume using Gemini
    const resumeAnalysis = await analyzeResume(resumeText, []);

    // 5. Compare Resume with Job Description
    const skillGapAnalysis = await analyzeSkillGap(
      resumeText,
      jobDescription
    );

    // 6. Save resume in MongoDB
    const newResume = await Resume.create({
      user: req.user._id,
      originalName: req.file.originalname,
      fileType: req.file.originalname.toLowerCase().endsWith(".pdf")
        ? "pdf"
        : "docx",
      fileSize: req.file.size,
      resumeText: resumeText,

      personalInfo: resumeAnalysis.personalInfo || {},

      education: resumeAnalysis.education || [],

      technicalSkills: resumeAnalysis.technicalSkills || [],

      softSkills: resumeAnalysis.softSkills || [],

      projects: resumeAnalysis.projects || [],

      experience: resumeAnalysis.experience || [],

      certifications: resumeAnalysis.certifications || [],

      targetRole: skillGapAnalysis.targetRole || null,

      analysisStatus: "completed",
    });

    // 7. Send complete analysis to frontend
    return res.status(200).json({
      success: true,
      message: "Resume and skill gap analysis completed successfully.",

      resumeId: newResume._id,

      resumeAnalysis: resumeAnalysis,

      skillGapAnalysis: skillGapAnalysis,
    });

  } catch (error) {
    console.error("Resume Controller Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Resume analysis failed.",
    });
  }
};

module.exports = {
  uploadAndAnalyzeResume,
};