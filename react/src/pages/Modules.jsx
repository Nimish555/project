import React, { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";
import "./Dashboard.css";

const col = {
  display: "grid",
  gap: 16,
};

// ==========================================
// COMMON DATA LOADING HOOK
// ==========================================

function useLoad(path, start) {
  const [data, setData] = useState(start);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      api
        .call(path)
        .then((response) => {
          setData(response);
          setError("");
          return response;
        })
        .catch((e) => {
          setError(e.message);
          throw e;
        }),
    [path],
  );

  useEffect(() => {
    load().catch(() => {});
  }, [load]);

  return { data, load, error, setError };
}

// ==========================================
// SKILL GAP COMPONENT
// ==========================================

export function SkillGap() {
  const roles = useLoad("/roles", []);

  const { data: r, load, error, setError } = useLoad("/report", { rows: [] });

  const [role, setRole] = useState("");
  const [resume, setResume] = useState("");
  const [busy, setBusy] = useState(false);

  const analyze = async () => {
    setBusy(true);
    setError("");

    try {
      await api.call("/analysis", {
        method: "POST",
        body: { role, resume },
      });

      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const gaps = (r.rows || [])
    .filter((x) => x.score === null || x.score < 75)
    .sort((a, b) => (a.score || 0) - (b.score || 0));

  return (
    <div style={col}>
      <article className="card" style={col}>
        <h3>Resume analysis</h3>

        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">Select target role</option>

          {(roles.data || []).map((x) => (
            <option key={x._id} value={x.name}>
              {x.name}
            </option>
          ))}
        </select>

        <textarea
          rows={6}
          placeholder="Paste your resume text"
          value={resume}
          onChange={(e) => setResume(e.target.value)}
        />

        <button className="btn btn-primary" disabled={busy} onClick={analyze}>
          {busy ? "Analyzing…" : "Analyze resume"}
        </button>

        <p role="alert">{error}</p>
      </article>

      <article className="card">
        <h3>
          {r.role || "No analysis yet"}: {r.match || 0}% resume match
        </h3>

        <table style={{ width: "100%" }}>
          <thead>
            <tr>
              <th align="left">Skill</th>
              <th align="left">In resume</th>
              <th align="left">Assessment</th>
            </tr>
          </thead>

          <tbody>
            {(r.rows || []).map((x) => (
              <tr key={x.skill}>
                <td>{x.skill}</td>
                <td>{x.claimed ? "Yes" : "Not found"}</td>
                <td>{x.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>

      <article className="card">
        <h3>Learning roadmap</h3>

        <ol>
          {gaps.map((x) => (
            <li key={x.skill}>
              {x.skill}:{" "}
              {x.score === null ? "take the assessment" : "revise and retake"}
            </li>
          ))}
        </ol>
      </article>
    </div>
  );
}

// ==========================================
// AI-POWERED ASSESSMENT COMPONENT
// ==========================================

export function Assessment() {
  // Assessment configuration
  const [assessmentType, setAssessmentType] = useState("mcq");
  const [difficulty, setDifficulty] = useState("medium");
  const [questionCount, setQuestionCount] = useState(10);

  // Read context passed from Resume & Job Analysis
  const [assessmentContext] = useState(() => {
    try {
      const savedContext = sessionStorage.getItem(
        "skillsync_assessment_context",
      );
      return savedContext ? JSON.parse(savedContext) : null;
    } catch (error) {
      console.error("Assessment context error:", error);
      return null;
    }
  });

  // Use resume-derived values when available; otherwise keep fields editable.
  const [targetRole, setTargetRole] = useState(
    assessmentContext?.targetRole || "",
  );

  const [missingSkills, setMissingSkills] = useState(
    (assessmentContext?.missingSkills || []).join(", "),
  );

  const [partialSkills, setPartialSkills] = useState(
    (assessmentContext?.partialSkills || []).join(", "),
  );

  // Assessment data
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});

  const [assessmentId, setAssessmentId] = useState(null);

  const [currentQuestion, setCurrentQuestion] = useState(0);

  // UI states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // ========================================
  // GENERATE AI ASSESSMENT
  // ========================================

  const generateAssessment = async () => {
    if (!targetRole.trim()) {
      setError("Please enter a target job role.");
      return;
    }

    if (!missingSkills.trim() && !partialSkills.trim()) {
      setError("Please enter at least one skill.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      setQuestions([]);
      setAnswers({});
      setResult(null);
      setCurrentQuestion(0);

      const response = await api.call("/assessment/generate", {
        method: "POST",

        body: {
          targetRole: targetRole.trim(),

          missingSkills: missingSkills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),

          partialSkills: partialSkills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),

          assessmentType,
          difficulty,
          questionCount: Number(questionCount),
        },
      });

      const generatedQuestions = response?.assessment?.questions;

      if (!response.assessmentId) {
        throw new Error("Assessment ID was not returned by server.");
      }

      setAssessmentId(response.assessmentId);

      if (
        !response.success ||
        !Array.isArray(generatedQuestions) ||
        generatedQuestions.length === 0
      ) {
        throw new Error("No assessment questions were generated.");
      }

      // Current scoring interface supports MCQs.
      if (
        generatedQuestions.some(
          (q) => !Array.isArray(q.options) || q.options.length !== 4,
        )
      ) {
        throw new Error(
          "The generated questions are not valid MCQs. Please generate another assessment.",
        );
      }

      setQuestions(generatedQuestions);
    } catch (e) {
      setError(e.message || "Assessment generation failed.");
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // SELECT ANSWER
  // ========================================

  const selectAnswer = (questionIndex, optionIndex) => {
    setAnswers((previous) => ({
      ...previous,
      [questionIndex]: optionIndex,
    }));

    setError("");
  };

  // ========================================
  // NEXT QUESTION
  // ========================================

  const nextQuestion = () => {
    if (answers[currentQuestion] === undefined) {
      setError("Please select an answer first.");
      return;
    }

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((previous) => previous + 1);

      setError("");
    }
  };

  // ========================================
  // PREVIOUS QUESTION
  // ========================================

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((previous) => previous - 1);

      setError("");
    }
  };

  // ========================================
  // SUBMIT ASSESSMENT
  // ========================================

  const submitAssessment = async () => {
    if (!assessmentId) {
      setError("Assessment session not found. Please generate again.");
      return;
    }

    if (Object.keys(answers).length !== questions.length) {
      setError("Please answer all questions before submitting.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.call("/assessment/submit", {
        method: "POST",
        body: {
          assessmentId,
          answers,
        },
      });

      if (!response.success || !response.result) {
        throw new Error(response.message || "Assessment submission failed.");
      }

      setResult(response.result);
    } catch (e) {
      setError(e.message || "Unable to submit assessment.");
    } finally {
      setLoading(false);
    }
  };
  // ========================================
  // RESET ASSESSMENT
  // ========================================

  const resetAssessment = () => {
    setQuestions([]);
    setAnswers({});
    setResult(null);
    setCurrentQuestion(0);
    setError("");
    setAssessmentId(null);
  };

  // ========================================
  // CURRENT QUESTION
  // ========================================

  const question = questions[currentQuestion];

  // ========================================
  // RENDER UI
  // ========================================

  return (
    <article className="card assessment-page" style={col}>
      <h3>AI-Powered Skill Assessment</h3>

      {assessmentContext && (
        <div style={{ marginBottom: 12 }}>
          <p>
            <strong>Source:</strong> Resume &amp; Job Analysis
          </p>
          <p>
            <strong>Target Role:</strong> {assessmentContext.targetRole}
          </p>
          <p>
            <strong>Resume Match:</strong>{" "}
            {assessmentContext.matchPercentage ?? 0}%
          </p>
        </div>
      )}

      <p>
        Generate personalized questions based on your target job role and
        identified skill gaps.
      </p>

      {/* ================================= */}
      {/* ASSESSMENT CONFIGURATION */}
      {/* ================================= */}

      {questions.length === 0 && !loading && (
        <>
          <label>Target Job Role</label>

          <input
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="Enter target job role"
          />

          <label>Missing Skills</label>

          <input
            value={missingSkills}
            onChange={(e) => setMissingSkills(e.target.value)}
            placeholder="Postman, Jira"
          />

          <label>Partially Matched Skills</label>

          <input
            value={partialSkills}
            onChange={(e) => setPartialSkills(e.target.value)}
            placeholder="API Testing, Regression Testing"
          />

          <label>Assessment Type</label>

          <select
            value={assessmentType}
            onChange={(e) => setAssessmentType(e.target.value)}
          >
            <option value="mcq">Multiple Choice Questions</option>
          </select>

          <label>Difficulty Level</label>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <label>Number of Questions</label>

          <select
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
          >
            <option value={5}>5 Questions</option>
            <option value={10}>10 Questions</option>
            <option value={15}>15 Questions</option>
            <option value={20}>20 Questions</option>
          </select>

          <button
            type="button"
            className="assessment-action-button"
            onClick={generateAssessment}
            disabled={loading}
          >
            {assessmentContext
              ? "Generate Role-Based Assessment"
              : "Generate AI Assessment"}
          </button>
        </>
      )}

      {/* ================================= */}
      {/* LOADING */}
      {/* ================================= */}

      {loading && (
        <div style={{ padding: 20 }}>
          <h3>Generating Your Assessment...</h3>

          <p>
            AI is preparing questions based on your target job and skill gaps.
          </p>
        </div>
      )}

      {/* ================================= */}
      {/* ERROR */}
      {/* ================================= */}

      {error && (
        <p role="alert" style={{ color: "red" }}>
          {error}
        </p>
      )}

      {/* ================================= */}
      {/* QUESTION INTERFACE */}
      {/* ================================= */}

      {question && !result && (
        <>
          <div style={{ marginTop: 20 }}>
            <p>
              Question {currentQuestion + 1} of {questions.length}
            </p>

            {/* Progress Bar */}

            <div
              style={{
                height: 8,
                background: "#e5e7eb",
                borderRadius: 10,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${((currentQuestion + 1) / questions.length) * 100}%`,
                  background: "#16a34a",
                  transition: "width 0.3s ease",
                }}
              />
            </div>
          </div>

          {/* Question */}

          <div style={{ marginTop: 24 }}>
            <h3>{question.question}</h3>

            <p>
              Skill: <strong>{question.skill}</strong>
            </p>

            {/* Options */}

            {question.options.map((option, index) => (
              <label
                key={index}
                style={{
                  display: "block",
                  padding: 14,
                  margin: "10px 0",
                  border:
                    answers[currentQuestion] === index
                      ? "2px solid #263b73"
                      : "1px solid #ddd",
                  borderRadius: 8,
                  cursor: "pointer",
                }}
              >
                <input
                  type="radio"
                  name={`question-${currentQuestion}`}
                  checked={answers[currentQuestion] === index}
                  onChange={() => selectAnswer(currentQuestion, index)}
                />{" "}
                {option}
              </label>
            ))}
          </div>

          {/* Navigation Buttons */}

          <div
            style={{
              display: "flex",
              gap: 12,
              marginTop: 20,
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              className="assessment-action-button assessment-secondary-button"
              disabled={currentQuestion === 0}
              onClick={previousQuestion}
            >
              Previous
            </button>

            {currentQuestion < questions.length - 1 ? (
              <button
                type="button"
                className="assessment-action-button"
                onClick={nextQuestion}
                disabled={answers[currentQuestion] === undefined}
              >
                Next Question →
              </button>
            ) : (
              <button
                type="button"
                className="assessment-action-button"
                onClick={submitAssessment}
                disabled={Object.keys(answers).length !== questions.length}
              >
                Submit Assessment
              </button>
            )}
          </div>
        </>
      )}

      {/* ================================= */}
      {/* FINAL RESULT */}
      {/* ================================= */}

      {result && (
        <div className="assessment-result" style={{ marginTop: 24 }}>
          <h2>Assessment Completed!</h2>

          <h3>Your Score: {result.percentage}%</h3>

          <h3>
            {result.obtainedMarks} / {result.totalMarks} Marks
          </h3>

          <p>Correct Answers: {result.correct}</p>

          <p>Incorrect Answers: {result.total - result.correct}</p>

          {/* Skill Wise Results */}

          <h3>Skill-wise Performance</h3>

          {Object.entries(result.skillResults).map(([skill, data]) => (
            <div key={skill} style={{ marginBottom: 15 }}>
              <strong>{skill}</strong>

              <p>
                {data.correct} / {data.total} correct
              </p>

              <div
                style={{
                  height: 8,
                  background: "#e5e7eb",
                  borderRadius: 10,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${(data.correct / data.total) * 100}%`,
                    background: "#16a34a",
                  }}
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            className="assessment-action-button"
            onClick={resetAssessment}
          >
            Take Another Assessment
          </button>
        </div>
      )}
    </article>
  );
}

// ==========================================
// ADMIN COMPONENT
// ==========================================

export function Admin() {
  const { data, load, error, setError } = useLoad("/admin/data", {
    roles: [],
    questions: [],
    users: [],
  });

  const [role, setRole] = useState({
    name: "",
    skills: "",
  });

  const [p, setP] = useState({
    title: "",
    prompt: "",
    skill: "DSA",
    input: "",
    expected: "",
  });

  const [q, setQ] = useState({
    skill: "",
    level: "Beginner",
    text: "",
    options: "",
    answer: 1,
  });

  const send = (path, method, body) =>
    api
      .call(path, { method, body })
      .then(load)
      .catch((e) => setError(e.message));

  const list = (v) =>
    v
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const field = (state, set, key, label) => (
    <input
      placeholder={label}
      value={state[key]}
      onChange={(e) =>
        set({
          ...state,
          [key]: e.target.value,
        })
      }
    />
  );

  const rows = (type, items, label) =>
    items.map((x) => (
      <p key={x._id}>
        {label(x)}

        <button onClick={() => send(`/admin/${type}/${x._id}`, "DELETE")}>
          Delete
        </button>
      </p>
    ));

  return (
    <div style={col}>
      <p role="alert">{error}</p>

      {/* JOB ROLES */}

      <article className="card" style={col}>
        <h3>Job roles</h3>

        {field(role, setRole, "name", "Role name")}

        {field(role, setRole, "skills", "Skills, comma separated")}

        <button
          className="btn btn-primary"
          onClick={() =>
            send("/admin/roles", "POST", {
              name: role.name,
              skills: list(role.skills),
            })
          }
        >
          Add role
        </button>

        {rows("roles", data.roles, (x) => `${x.name}: ${x.skills.join(", ")}`)}
      </article>

      {/* QUESTIONS */}

      <article className="card" style={col}>
        <h3>Questions</h3>

        {field(q, setQ, "skill", "Skill (same spelling as in the role)")}

        {field(q, setQ, "level", "Level")}

        {field(q, setQ, "text", "Question")}

        {field(q, setQ, "options", "Options, comma separated")}

        {field(q, setQ, "answer", "Correct option number")}

        <button
          className="btn btn-primary"
          onClick={() =>
            send("/admin/questions", "POST", {
              ...q,
              options: list(q.options),
              answer: q.answer - 1,
            })
          }
        >
          Add question
        </button>

        {rows("questions", data.questions, (x) => `${x.skill}: ${x.text}`)}
      </article>

      {/* CODING PROBLEMS */}

      <article className="card" style={col}>
        <h3>Coding problems</h3>

        {["title", "prompt", "skill", "input", "expected"].map((k) => (
          <React.Fragment key={k}>{field(p, setP, k, k)}</React.Fragment>
        ))}

        <button
          className="btn btn-primary"
          onClick={() => send("/admin/problems", "POST", p)}
        >
          Add problem
        </button>

        {rows("problems", data.problems || [], (x) => x.title)}
      </article>

      {/* USERS */}

      <article className="card">
        <h3>Users ({data.users.length})</h3>

        {data.users.map((u) => (
          <p key={u._id}>
            {u.fullName}, {u.email}, {u.role || "student"}
          </p>
        ))}
      </article>
    </div>
  );
}
