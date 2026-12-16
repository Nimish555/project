
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./JobAnalysis.css";
import { api } from "../services/api";

const JobAnalysis = () => {
  const navigate = useNavigate();

  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const handleResumeChange = (e) => {
    const file = e.target.files[0];

    if (file) { 
      const allowedTypes = [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];

      if (!allowedTypes.includes(file.type)) {
        alert("Please upload a PDF or DOCX file.");
        e.target.value = "";
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert("Maximum file size is 5MB.");
        e.target.value = "";
        return;
      }

      setResume(file);
      setAnalysisResult(null);
    }
  };

  const handleAnalyze = async () => {
    if (!resume) {
      alert("Please upload your resume.");
      return;
    }

    if (!jobDescription.trim()) {
      alert("Please enter the job description.");
      return;
    }

    try {
      setLoading(true);
      setAnalysisResult(null);

      const response = await api.uploadResume(resume, jobDescription);

      if (!response.success) {
        throw new Error(response.message || "Analysis failed.");
      }

      setAnalysisResult(response.skillGapAnalysis);
    } catch (error) {
      console.error("Analysis Error:", error);
      alert(error.message || "Unable to analyze resume.");
    } finally {
      setLoading(false);
    }
  };

  // Transfer AI skill analysis to Assessment module
  const handlePrepareAssessment = () => {
    if (!analysisResult) {
      alert("Please analyze your resume first.");
      return;
    }

    const assessmentContext = {
      targetRole: analysisResult.targetRole || "General Developer",

      missingSkills: (analysisResult.missingSkills || []).map(
        (item) => item.skill
      ),

      partialSkills: (analysisResult.partialSkills || []).map(
        (item) => item.skill
      ),

      matchedSkills: (analysisResult.matchedSkills || []).map(
        (item) => item.skill
      ),

      matchPercentage: analysisResult.matchPercentage || 0,

      source: "resume-analysis",
      createdAt: new Date().toISOString(),
    };

    sessionStorage.setItem(
      "skillsync_assessment_context",
      JSON.stringify(assessmentContext)
    );

    navigate("/assessment");
  };

  return (
    <div className="job-analysis-page">
      <div className="job-analysis-header">
        <div>
          <span className="analysis-tag">AI CAREER INTELLIGENCE</span>
          <h1>Resume & Job Analysis</h1>
          <p>
            Discover your skill gaps and prepare for your target job with AI.
          </p>
        </div>
      </div>

      <div className="analysis-grid">
        {/* Resume Upload */}
        <div className="analysis-card">
          <h2>01. Upload Resume</h2>
          <p>Upload your latest resume for AI analysis.</p>

          <label className="resume-upload-box">
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={handleResumeChange}
              hidden
            />

            <span className="upload-icon">↑</span>

            <strong>
              {resume ? resume.name : "Choose your resume"}
            </strong>

            <small>PDF or DOCX · Maximum 5MB</small>
          </label>

          {resume && (
            <div className="selected-file">
              ✓ Resume selected successfully
            </div>
          )}
        </div>

        {/* Job Description */}
        <div className="analysis-card">
          <h2>02. Target Job Description</h2>
          <p>Paste the job description you want to prepare for.</p>

          <textarea
            className="job-description-input"
            placeholder="Paste your complete job description here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />

          <div className="character-count">
            {jobDescription.length} characters
          </div>
        </div>
      </div>

      <div className="analysis-action">
        <button
          className="analyze-button"
          onClick={handleAnalyze}
          disabled={loading}
        >
          {loading
            ? "Analyzing with AI..."
            : "Analyze Resume & Find Skill Gaps →"}
        </button>
      </div>

      {/* AI Analysis Results */}
      {analysisResult && (
        <div className="analysis-card" style={{ marginTop: "28px" }}>
          <h2>AI Skill Gap Analysis</h2>

          <p>
            Target Role:{" "}
            <strong>
              {analysisResult.targetRole || "Not detected"}
            </strong>
          </p>

          {/* Match Percentage */}
          <div style={{ margin: "25px 0" }}>
            <h3>
              Skill Match: {analysisResult.matchPercentage}%
            </h3>

            <div
              style={{
                width: "100%",
                height: "12px",
                background: "#e5e7eb",
                borderRadius: "20px",
                overflow: "hidden",
                marginTop: "12px",
              }}
            >
              <div
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(
                      0,
                      Number(analysisResult.matchPercentage) || 0
                    )
                  )}%`,
                  height: "100%",
                  background: "#16a34a",
                  borderRadius: "20px",
                }}
              />
            </div>
          </div>

          {/* Matched Skills */}
          <div style={{ marginTop: "25px" }}>
            <h3>✓ Matched Skills</h3>

            {analysisResult.matchedSkills?.length > 0 ? (
              analysisResult.matchedSkills.map((item, index) => (
                <div key={index} style={{ margin: "12px 0" }}>
                  <strong>{item.skill}</strong>
                  <p>{item.reason}</p>
                </div>
              ))
            ) : (
              <p>No matched skills identified.</p>
            )}
          </div>

          {/* Partial Skills */}
          <div style={{ marginTop: "25px" }}>
            <h3>◐ Partially Matched Skills</h3>

            {analysisResult.partialSkills?.length > 0 ? (
              analysisResult.partialSkills.map((item, index) => (
                <div key={index} style={{ margin: "12px 0" }}>
                  <strong>{item.skill}</strong>
                  <p>{item.reason}</p>
                </div>
              ))
            ) : (
              <p>No partially matched skills identified.</p>
            )}
          </div>

          {/* Missing Skills */}
          <div style={{ marginTop: "25px" }}>
            <h3>✕ Skills Not Evidenced in Resume</h3>

            {analysisResult.missingSkills?.length > 0 ? (
              analysisResult.missingSkills.map((item, index) => (
                <div key={index} style={{ margin: "12px 0" }}>
                  <strong>{item.skill}</strong>
                  <p>{item.reason}</p>
                </div>
              ))
            ) : (
              <p>No skills without resume evidence identified.</p>
            )}
          </div>

          {/* Recommended Topics */}
          <div style={{ marginTop: "25px" }}>
            <h3>Recommended Learning Topics</h3>

            <ul>
              {analysisResult.recommendedTopics?.map((topic, index) => (
                <li key={index}>{topic}</li>
              ))}
            </ul>
          </div>

          {/* Learning Roadmap */}
          <div style={{ marginTop: "25px" }}>
            <h3>Personalized Learning Roadmap</h3>

            {analysisResult.learningRoadmap?.map((week, index) => (
              <div key={index} style={{ margin: "18px 0" }}>
                <strong>
                  Week {week.week}: {week.topic}
                </strong>

                <ul>
                  {week.tasks?.map((task, taskIndex) => (
                    <li key={taskIndex}>{task}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Overall Feedback */}
          <div style={{ marginTop: "25px" }}>
            <h3>AI Career Feedback</h3>
            <p>{analysisResult.overallFeedback}</p>
          </div>

          {/* Prepare for Target Role */}
          <div style={{ marginTop: "30px" }}>
            <button
              className="analyze-button"
              onClick={handlePrepareAssessment}
            >
              Prepare for This Role →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobAnalysis;
