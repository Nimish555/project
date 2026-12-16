 

import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import "./Dashboard.css";

const STARTER_CODE = {
  63: `// JavaScript
function solve() {
    // Write your solution here
}

solve();`,
  62: `// Java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Write your solution here
    }
}`,
  71: `# Python
def solve():
    # Write your solution here
    pass

solve()`
};

export function Coding() {
  const [list, setList] = useState([]);
  const [id, setId] = useState("");
  const [language, setLanguage] = useState(63);
  const [code, setCode] = useState(STARTER_CODE[63]);
  const [out, setOut] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadProblems();
  }, []);

  const loadProblems = async () => {
    try {
      setLoading(true);
      const data = await api.call("/problems");
      setList(Array.isArray(data) ? data : []);
    } catch (error) {
      setOut(`Unable to load problems: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const selectedProblem = list.find((item) => item._id === id);

  const handleLanguageChange = (value) => {
    setLanguage(Number(value));
    setCode(STARTER_CODE[value]);
    setOut("");
  };

  const handleProblemChange = (value) => {
    setId(value);
    setOut("");
  };

  const runCode = async () => {
    if (!id) {
      setOut("Please select a coding problem first.");
      return;
    }

    if (!code.trim()) {
      setOut("Please write your code before running.");
      return;
    }

    try {
      setBusy(true);
      setOut("Running your code...");

      const result = await api.call(`/problems/${id}/run`, {
        method: "POST",
        body: {
          code,
          language
        }
      });

      setOut(
        `Status: ${result.status || "Completed"}\n\n${result.output || "No output returned."}`
      );
    } catch (error) {
      setOut(`Execution failed:\n${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  const resetCode = () => {
    setCode(STARTER_CODE[language]);
    setOut("");
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setOut("Unable to copy code.");
    }
  };

  return (
    <div className="coding-workspace">

      <div className="coding-heading">
        <div>
          <span className="coding-eyebrow">SKILLSYNC PRACTICE ARENA</span>
          <h2>Coding Challenges</h2>
          <p>Practice problems, write code and test your solutions.</p>
        </div>

        <div className="coding-count">
          <strong>{list.length}</strong>
          <span>Available Problems</span>
        </div>
      </div>

      <div className="coding-layout">

        {/* LEFT: PROBLEM PANEL */}
        <section className="card coding-problem-panel">

          <div className="coding-section-title">
            <span>01</span>
            <h3>Problem Description</h3>
          </div>

          <label htmlFor="problem-select">Select Problem</label>

          <select
            id="problem-select"
            value={id}
            onChange={(e) => handleProblemChange(e.target.value)}
          >
            <option value="">Choose a problem</option>

            {list.map((problem) => (
              <option key={problem._id} value={problem._id}>
                {problem.title}
              </option>
            ))}
          </select>

          {loading ? (
            <div className="coding-empty">
              <p>Loading coding problems...</p>
            </div>
          ) : selectedProblem ? (
            <div className="problem-details">

              <h3>{selectedProblem.title}</h3>

              {selectedProblem.difficulty && (
                <span className="problem-difficulty">
                  {selectedProblem.difficulty}
                </span>
              )}

              <h4>Problem Statement</h4>
              <p>{selectedProblem.prompt}</p>

              {selectedProblem.input && (
                <>
                  <h4>Sample Input</h4>
                  <pre>{selectedProblem.input}</pre>
                </>
              )}

              {selectedProblem.output && (
                <>
                  <h4>Sample Output</h4>
                  <pre>{selectedProblem.output}</pre>
                </>
              )}

              {selectedProblem.constraints && (
                <>
                  <h4>Constraints</h4>
                  <p>{selectedProblem.constraints}</p>
                </>
              )}

            </div>
          ) : (
            <div className="coding-empty">
              <div className="coding-empty-icon">&lt;/&gt;</div>
              <h3>{list.length ? "Choose a challenge" : "No problems available"}</h3>
              <p>
                {list.length
                  ? "Select a problem from the dropdown to start practising."
                  : "Coding questions will appear here once an admin adds them to the database."}
              </p>
              <button
                className="btn"
                type="button"
                onClick={loadProblems}
              >
                Refresh Problems
              </button>
            </div>
          )}

        </section>

        {/* RIGHT: CODE EDITOR */}
        <section className="card coding-editor-panel">

          <div className="coding-section-title">
            <span>02</span>
            <h3>Code Editor</h3>
          </div>

          <div className="editor-toolbar">

            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              aria-label="Programming language"
            >
              <option value={63}>JavaScript</option>
              <option value={62}>Java</option>
              <option value={71}>Python</option>
            </select>

            <button
              type="button"
              className="editor-action"
              onClick={copyCode}
            >
              {copied ? "Copied!" : "Copy Code"}
            </button>

            <button
              type="button"
              className="editor-action"
              onClick={resetCode}
            >
              Reset
            </button>

          </div>

          <textarea
            className="code coding-code-editor"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck="false"
            placeholder="Write your solution here..."
            aria-label="Code editor"
          />

          <div className="coding-actions">

            <button
              className="btn btn-primary"
              disabled={!id || !code.trim() || busy}
              onClick={runCode}
            >
              {busy ? "Running..." : "▶ Run Code"}
            </button>

            <button
              className="btn"
              onClick={() => setOut("")}
              disabled={!out || busy}
            >
              Clear Output
            </button>

          </div>

          <div className="coding-output">
            <div className="coding-output-heading">
              <span>Execution Console</span>
              <span className={busy ? "console-running" : "console-ready"}>
                {busy ? "RUNNING" : "READY"}
              </span>
            </div>

            <pre role="status">
              {out || "Your program output will appear here..."}
            </pre>
          </div>

        </section>

      </div>
    </div>
  );
}
