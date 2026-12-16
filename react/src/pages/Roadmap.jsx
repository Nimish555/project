import React, { useState } from "react";

const roadmapData = [
  {
    level: "Beginner",
    duration: "Week 1–2",
    topics: [
      "HTML Fundamentals",
      "CSS Fundamentals",
      "JavaScript Basics",
      "ES6+ Features",
    ],
  },
  {
    level: "Intermediate",
    duration: "Week 3–4",
    topics: [
      "React Fundamentals",
      "Components and Props",
      "State and Hooks",
      "React Router",
      "API Integration",
    ],
  },
  {
    level: "Advanced",
    duration: "Week 5–6",
    topics: [
      "Redux Toolkit",
      "Performance Optimization",
      "Authentication",
      "Full Stack Integration",
      "Deployment",
    ],
  },
];

export default function Roadmap() {
  const [completed, setCompleted] = useState([]);

  const totalTopics = roadmapData.reduce(
    (total, level) => total + level.topics.length,
    0,
  );

  const progress = Math.round((completed.length / totalTopics) * 100);

  const toggleTopic = (topic) => {
    setCompleted((previous) =>
      previous.includes(topic)
        ? previous.filter((item) => item !== topic)
        : [...previous, topic],
    );
  };

  return (
    <div className="roadmap-page">
      <div className="roadmap-header">
        <div>
          <span className="roadmap-label">YOUR LEARNING JOURNEY</span>
          <h1>Learning Roadmap</h1>
          <p>Follow your personalized path and build skills step by step.</p>
        </div>

        <div className="roadmap-role">
          <span>Target Role</span>
          <h3>React Developer</h3>
        </div>
      </div>

      <div className="roadmap-progress">
        <div className="progress-heading">
          <div>
            <h3>Overall Progress</h3>
            <p>
              {completed.length} of {totalTopics} topics completed
            </p>
          </div>
          <strong>{progress}%</strong>
        </div>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="roadmap-levels">
        {roadmapData.map((level, index) => (
          <section className="roadmap-card" key={level.level}>
            <div className="roadmap-card-header">
              <div>
                <span>PHASE {index + 1}</span>
                <h2>{level.level}</h2>
              </div>
              <span className="roadmap-duration">{level.duration}</span>
            </div>

            <div className="roadmap-topics">
              {level.topics.map((topic) => {
                const isDone = completed.includes(topic);

                return (
                  <label className="roadmap-topic" key={topic}>
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => toggleTopic(topic)}
                    />

                    <span className={isDone ? "completed-topic" : ""}>
                      {topic}
                    </span>

                    <small>{isDone ? "Completed" : "Pending"}</small>
                  </label>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
