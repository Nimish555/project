import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import "./Dashboard.css";

const col = { display: "grid", gap: 16 };

export function Coding() {
  const [list, setList] = useState([]);
  const [id, setId] = useState("");
  const [language, setLanguage] = useState(63);
  const [code, setCode] = useState("");
  const [out, setOut] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.call("/problems").then(setList).catch((e) => setOut(e.message)); }, []);
  const p = list.find((x) => x._id === id);
  const submit = async () => {
    setBusy(true);
    try {
      const d = await api.call(`/problems/${id}/run`, { method: "POST", body: { code, language } });
      setOut(`${d.status}\n${d.output}`);
    } catch (e) { setOut(e.message); }
    setBusy(false);
  };
  return (
    <div className="split">
      <article className="card" style={col}>
        <h3>Coding practice</h3>
        <select value={id} onChange={(e) => { setId(e.target.value); setOut(""); }}>
          <option value="">Choose a problem</option>
          {list.map((x) => <option key={x._id} value={x._id}>{x.title}</option>)}
        </select>
        <p>{p ? p.prompt : list.length ? "Read input from stdin and print the answer." : "No problems yet. An admin can add them."}</p>
        {p?.input && <pre>Sample input:{"\n"}{p.input}</pre>}
      </article>
      <article className="card" style={col}>
        <select value={language} onChange={(e) => setLanguage(Number(e.target.value))}>
          <option value={63}>JavaScript</option><option value={62}>Java</option><option value={71}>Python</option>
        </select>
        <textarea className="code" rows={14} spellCheck="false" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="btn btn-primary" disabled={!id || !code || busy} onClick={submit}>{busy ? "Running…" : "Run and submit"}</button>
        <pre role="status">{out}</pre>
      </article>
    </div>
  );
}

export function Interview() {
  const [rows, setRows] = useState([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.call("/report").then((r) => setRows(r.rows)).catch((e) => setFeedback(e.message)); }, []);
  const ask = async () => {
    setBusy(true);
    try { setFeedback((await api.call("/interview", { method: "POST", body: { question, answer } })).feedback); }
    catch (e) { setFeedback(e.message); }
    setBusy(false);
  };
  return (
    <article className="card" style={col}>
      <h3>Interview preparation</h3>
      <select value={question} onChange={(e) => { setQuestion(e.target.value); setFeedback(""); }}>
        <option value="">{rows.length ? "Choose a question" : "Analyze your resume first"}</option>
        {rows.flatMap((r) => [`Explain the core concepts of ${r.skill}.`, `Describe how you used ${r.skill} in a project.`])
          .map((q) => <option key={q}>{q}</option>)}
      </select>
      <textarea rows={8} placeholder="Type your answer as you would say it" value={answer} onChange={(e) => setAnswer(e.target.value)} />
      <button className="btn btn-primary" disabled={!question || !answer || busy} onClick={ask}>{busy ? "Reviewing…" : "Get feedback"}</button>
      <p role="status" style={{ whiteSpace: "pre-wrap" }}>{feedback}</p>
    </article>
  );
}
