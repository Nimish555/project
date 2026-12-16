const router = require('express').Router();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { Schema, model, Types } = mongoose;

// Models
const Role = model(
  'Role',
  new Schema({
    name: { type: String, unique: true, required: true },
    skills: [String]
  })
);

const Question = model(
  'Question',
  new Schema({
    skill: String,
    level: String,
    text: String,
    options: [String],
    answer: Number
  })
);

const Analysis = model(
  'Analysis',
  new Schema({
    user: { type: Schema.Types.ObjectId, unique: true },
    role: String,
    found: [String]
  })
);

// Shared Attempt model
const Attempt = require('../models/Attempt');

const Problem = model(
  'Problem',
  new Schema({
    title: String,
    prompt: String,
    skill: String,
    input: String,
    expected: String
  })
);

// Helpers
const users = () => mongoose.connection.collection('users');

const run = fn => (req, res) =>
  fn(req, res).catch(e =>
    res.status(400).json({ message: e.message })
  );

// Authentication
const auth = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization || '';

    if (!authorization.startsWith('Bearer ')) {
      throw new Error('Invalid token');
    }

    const p = jwt.verify(
      authorization.slice(7),
      process.env.JWT_SECRET
    );

    const userId = p.id || p.userId || p._id || p.sub;

    if (!userId || !Types.ObjectId.isValid(userId)) {
      throw new Error('Invalid user ID');
    }

    req.user = await users().findOne({
      _id: new Types.ObjectId(userId)
    });

    if (!req.user) throw new Error('User not found');

    next();

  } catch {
    res.status(401).json({
      message: 'Please log in again'
    });
  }
};

// Admin authorization
const admin = [
  auth,
  (req, res, next) =>
    req.user.role === 'admin'
      ? next()
      : res.status(403).json({ message: 'Admin only' })
];

// Resume skill extraction
async function extract(text, skills) {
  const {
    GEMINI_API_KEY: key,
    GEMINI_MODEL: m
  } = process.env;

  if (key && m) {
    try {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': key
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `Return a JSON array with only those items of ${JSON.stringify(skills)} that this resume shows:\n${text}`
              }]
            }],
            generationConfig: {
              responseMimeType: 'application/json'
            }
          })
        }
      );

      const data = await r.json();

      if (!r.ok) {
        throw new Error('Gemini request failed');
      }

      const found = JSON.parse(
        data.candidates[0].content.parts[0].text
      );

      return skills.filter(s => found.includes(s));

    } catch {
      // Fall back to keyword matching
    }
  }

  return skills.filter(s =>
    new RegExp(
      `(^|[^a-z0-9])${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`,
      'i'
    ).test(text)
  );
}

// ======================================
// ROLE ROUTES
// ======================================

router.get('/roles', auth, run(async (req, res) => {
  res.json(await Role.find());
}));

// ======================================
// RESUME ANALYSIS
// ======================================

router.post('/analysis', auth, run(async (req, res) => {
  const role = await Role.findOne({
    name: req.body.role
  });

  if (!role || !req.body.resume?.trim()) {
    throw new Error('Select a role and paste your resume');
  }

  const found = await extract(
    req.body.resume,
    role.skills
  );

  await Analysis.updateOne(
    { user: req.user._id },
    {
      role: role.name,
      found
    },
    { upsert: true }
  );

  res.json({ ok: true });
}));

// ======================================
// SKILL GAP REPORT
// ======================================

router.get('/report', auth, run(async (req, res) => {
  const analysis = await Analysis.findOne({
    user: req.user._id
  });

  const role = analysis
    ? await Role.findOne({ name: analysis.role })
    : null;

  // Get all attempts, newest first
  const attempts = await Attempt.find({
    user: req.user._id
  }).sort({ createdAt: -1 });

  const attemptsBySkill = new Map();

  for (const attempt of attempts) {
    const skill = String(attempt.skill || '').trim();

    if (!skill) continue;

    if (!attemptsBySkill.has(skill)) {
      attemptsBySkill.set(skill, []);
    }

    attemptsBySkill.get(skill).push(attempt);
  }

  const roleSkills = role?.skills || [];
  const attemptedSkills = [...attemptsBySkill.keys()];

  const names = [
    ...new Set([...roleSkills, ...attemptedSkills])
  ];

  const claimedSkills = new Set(
    (analysis?.found || []).map(skill =>
      String(skill).toLowerCase()
    )
  );

  const rows = names.map(skill => {
    const skillAttempts = attemptsBySkill.get(skill) || [];

    const latestAttempt = skillAttempts[0] || null;
    const previousAttempt = skillAttempts[1] || null;

    const scores = skillAttempts
      .map(item => Number(item.score))
      .filter(score => Number.isFinite(score));

    const latestScore = latestAttempt
      ? Number(latestAttempt.score)
      : null;

    const previousScore = previousAttempt
      ? Number(previousAttempt.score)
      : null;

    const averageScore = scores.length
      ? Math.round(
          scores.reduce((sum, score) => sum + score, 0) /
          scores.length
        )
      : null;

    const improvement =
      latestScore !== null && previousScore !== null
        ? latestScore - previousScore
        : null;

    const claimed = claimedSkills.has(
      skill.toLowerCase()
    );

    const assessed = latestScore !== null;

    let status = 'Not assessed';

    if (assessed) {
      status = latestScore >= 80
        ? 'Strong'
        : latestScore >= 60
          ? 'Developing'
          : 'Needs Improvement';
    }

    let evidenceStatus;

    if (claimed && assessed) {
      evidenceStatus = 'Resume evidence assessed';
    } else if (claimed) {
      evidenceStatus = 'Mentioned in resume - not assessed';
    } else if (assessed) {
      evidenceStatus = 'Not mentioned in resume - assessed';
    } else {
      evidenceStatus = 'Not evidenced - not assessed';
    }

    return {
      skill,
      claimed,
      assessed,

      // Retained for existing frontend compatibility
      score: latestScore,

      latestScore,
      previousScore,
      averageScore,
      improvement,

      attempts: skillAttempts.length,

      totalQuestions:
        latestAttempt?.totalQuestions ?? null,

      correctAnswers:
        latestAttempt?.correctAnswers ?? null,

      lastAttemptAt:
        latestAttempt?.createdAt ?? null,

      status,
      evidenceStatus
    };
  });

  // Only assessed skills contribute to the overall score
  const assessedRows = rows.filter(row => row.assessed);

  const assessedCount = assessedRows.length;

  const overall = assessedCount
    ? Math.round(
        assessedRows.reduce(
          (sum, row) => sum + row.latestScore,
          0
        ) / assessedCount
      )
    : 0;

  // Resume match percentage
  const match = roleSkills.length
    ? Math.round(
        roleSkills.filter(skill =>
          claimedSkills.has(String(skill).toLowerCase())
        ).length * 100 / roleSkills.length
      )
    : 0;

  // Assessment coverage
  const assessmentCoverage = roleSkills.length
    ? Math.round(
        roleSkills.filter(skill =>
          (attemptsBySkill.get(skill) || []).length > 0
        ).length * 100 / roleSkills.length
      )
    : 0;

  res.json({
    role: role?.name || analysis?.role || null,

    rows,
    attempts,

    match,

    overall,
    readinessScore: overall,

    assessmentCoverage,
    assessedSkills: assessedCount,

    totalSkills: roleSkills.length || rows.length
  });
}));

// ======================================
// EXISTING QUIZ ROUTES
// ======================================

router.get('/quiz', auth, run(async (req, res) => {
  res.json(
    await Question.find(
      req.query.skill
        ? { skill: req.query.skill }
        : {}
    ).select('-answer')
  );
}));

router.post('/quiz', auth, run(async (req, res) => {
  const qs = await Question.find({
    skill: req.body.skill
  });

  if (!qs.length) {
    throw new Error('No questions for this skill');
  }

  const answers = req.body.answers || {};

  const score = Math.round(
    qs.filter(x => answers[x.id] === x.answer).length *
    100 / qs.length
  );

  await Attempt.create({
    user: req.user._id,
    skill: req.body.skill,
    score
  });

  res.json({ score });
}));

// ======================================
// CODING PROBLEMS
// ======================================

router.get('/problems', auth, run(async (req, res) => {
  res.json(
    await Problem.find().select('-expected')
  );
}));

router.post('/problems/:id/run', auth, run(async (req, res) => {
  const p = await Problem.findById(req.params.id);

  const {
    JUDGE0_URL: url,
    JUDGE0_KEY: key
  } = process.env;

  if (!p || !url) {
    throw new Error(
      p
        ? 'Set JUDGE0_URL in server/.env'
        : 'Problem not found'
    );
  }

  const r = await fetch(
    `${url}/submissions?base64_encoded=false&wait=true`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(key && {
          'X-RapidAPI-Key': key,
          'X-RapidAPI-Host': new URL(url).host
        })
      },
      body: JSON.stringify({
        source_code: req.body.code,
        language_id: req.body.language,
        stdin: p.input,
        expected_output: p.expected
      })
    }
  );

  const d = await r.json();

  if (!d.status) {
    throw new Error(
      d.message || 'Judge0 request failed'
    );
  }

  await Attempt.create({
    user: req.user._id,
    skill: p.skill,
    score: d.status.id === 3 ? 100 : 0
  });

  res.json({
    status: d.status.description,

    output:
      d.stdout ||
      d.compile_output ||
      d.stderr ||
      ''
  });
}));

// ======================================
// INTERVIEW FEEDBACK
// ======================================

router.post('/interview', auth, run(async (req, res) => {
  const {
    GEMINI_API_KEY: key,
    GEMINI_MODEL: m
  } = process.env;

  if (!key || !m) {
    throw new Error(
      'Set GEMINI_API_KEY and GEMINI_MODEL in server/.env'
    );
  }

  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': key
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Interview question: ${req.body.question}
Candidate answer: ${req.body.answer}
Give short feedback: what is right, what is missing, one follow-up question.`
          }]
        }]
      })
    }
  );

  const d = await r.json();

  if (!r.ok) {
    throw new Error(
      d.error?.message || 'Gemini request failed'
    );
  }

  res.json({
    feedback: d.candidates[0].content.parts[0].text
  });
}));

// ======================================
// ADMIN ROUTES
// ======================================

router.get('/admin/data', admin, run(async (req, res) => {
  res.json({
    roles: await Role.find(),
    questions: await Question.find(),
    problems: await Problem.find(),

    users: await users().find(
      {},
      {
        projection: {
          fullName: 1,
          email: 1,
          role: 1
        }
      }
    ).toArray()
  });
}));

router.post('/admin/roles', admin, run(async (req, res) => {
  res.json(await Role.create(req.body));
}));

router.post('/admin/questions', admin, run(async (req, res) => {
  res.json(await Question.create(req.body));
}));

router.post('/admin/problems', admin, run(async (req, res) => {
  res.json(await Problem.create(req.body));
}));

router.delete('/admin/:type/:id', admin, run(async (req, res) => {
  const models = {
    roles: Role,
    questions: Question,
    problems: Problem
  };

  const selectedModel = models[req.params.type];

  if (!selectedModel) {
    throw new Error('Invalid resource type');
  }

  await selectedModel.findByIdAndDelete(req.params.id);

  res.json({ ok: true });
}));

module.exports = router;