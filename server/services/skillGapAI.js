const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = process.env.GEMINI_API_KEY
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    : null;


// ==========================================
// RETRY CONFIGURATION
// ==========================================

const sleep = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));


const isTemporaryError = (error) => {

    const message = String(error?.message || "").toLowerCase();

    return (
        error?.status === 503 ||
        error?.status === 429 ||
        error?.status === 500 ||
        message.includes("503") ||
        message.includes("429") ||
        message.includes("high demand") ||
        message.includes("overloaded") ||
        message.includes("temporarily unavailable")
    );
};


const generateWithRetry = async (model, prompt, maxRetries = 3) => {

    for (let attempt = 1; attempt <= maxRetries; attempt++) {

        try {

            const result = await model.generateContent(prompt);

            return result.response.text();

        } catch (error) {

            console.error(
                `Skill Gap Gemini Attempt ${attempt}/${maxRetries}:`,
                error.message
            );

            if (!isTemporaryError(error) || attempt === maxRetries) {
                throw error;
            }

            const delay = Math.pow(2, attempt) * 1000;

            console.log(`Retrying Skill Gap AI in ${delay / 1000} seconds...`);

            await sleep(delay);
        }
    }

    throw new Error("Skill Gap AI failed after retries.");
};


// ==========================================
// NORMALIZE SKILL NAME
// ==========================================

const normalizeSkill = (skill) => {

    return String(skill || "")
        .toLowerCase()
        .replace(/\.js/g, "")
        .replace(/[^a-z0-9+#]/g, "")
        .trim();
};


// ==========================================
// LOCAL SKILL GAP FALLBACK
// ==========================================

const localSkillGapAnalysis = (resumeText, jobDescription) => {

    const resume = resumeText.toLowerCase();

    const jd = jobDescription.toLowerCase();


    const skillDatabase = [

        "JavaScript",
        "TypeScript",
        "Java",
        "Python",
        "C++",
        "React",
        "React.js",
        "Node.js",
        "Express.js",
        "MongoDB",
        "MySQL",
        "PostgreSQL",
        "SQL",
        "HTML",
        "CSS",
        "Bootstrap",
        "Tailwind CSS",
        "Redux",
        "Spring Boot",
        "Hibernate",
        "REST API",
        "Git",
        "GitHub",
        "Docker",
        "AWS",
        "Firebase",
        "Machine Learning",
        "Deep Learning",
        "NumPy",
        "Pandas",
        "TensorFlow",
        "Scikit-learn",
        "Salesforce",
        "Apex",
        "Lightning Web Components",
        "SOQL",
        "Selenium",
        "Postman",
        "Jest",
        "Next.js",
        "Angular",
        "Vue.js",
        "Django",
        "Flask",
        "FastAPI",
        "Redis",
        "GraphQL",
        "OOP",
        "Data Structures",
        "Algorithms",
        "Problem Solving",
        "Operating Systems",
        "DBMS",
        "Computer Networks",
        "Manual Testing",
        "Automation Testing",
        "JIRA",
        "Excel",
        "Power BI",
        "Tableau"
    ];


    // Find skills mentioned in JD
    const requiredSkills = skillDatabase.filter((skill) => {

        const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        const regex = new RegExp(`\\b${escaped}\\b`, "i");

        return regex.test(jobDescription);
    });


    // Remove duplicate concepts
    const uniqueSkills = [];

    const seen = new Set();

    for (const skill of requiredSkills) {

        const normalized = normalizeSkill(skill);

        if (!seen.has(normalized)) {

            seen.add(normalized);

            uniqueSkills.push(skill);
        }
    }


    const matchedSkills = [];
    const partialSkills = [];
    const missingSkills = [];


    for (const skill of uniqueSkills) {

        const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        const regex = new RegExp(`\\b${escaped}\\b`, "i");

        if (regex.test(resume)) {

            matchedSkills.push({
                skill,
                reason: "This skill is explicitly mentioned in the resume. Detailed proficiency requires assessment."
            });

        } else {

            missingSkills.push({
                skill,
                reason: "Not evidenced in the resume. This does not establish that the candidate lacks this skill."
            });
        }
    }


    const matchPercentage = uniqueSkills.length > 0
        ? Math.round(
            (matchedSkills.length / uniqueSkills.length) * 100
        )
        : 0;


    const recommendedTopics = missingSkills.map(
        item => `${item.skill} fundamentals and practical implementation`
    );


    const learningRoadmap = missingSkills.slice(0, 6).map(
        (item, index) => ({

            week: index + 1,

            topic: `${item.skill} fundamentals`,

            tasks: [
                `Understand the core concepts of ${item.skill}.`,
                `Practice practical exercises using ${item.skill}.`,
                `Build a small project demonstrating ${item.skill}.`
            ]
        })
    );


    return {

        targetRole: "Target Role",

        matchPercentage,

        matchedSkills,

        partialSkills,

        missingSkills,

        recommendedTopics,

        learningRoadmap,

        overallFeedback:
            "This analysis uses local keyword matching because AI service is temporarily unavailable. Resume evidence indicates explicitly mentioned skills only. Complete skill assessments to verify actual proficiency."
    };
};


// ==========================================
// VALIDATE AI RESPONSE
// ==========================================

const validateAnalysis = (analysis) => {

    const requiredArrays = [
        "matchedSkills",
        "partialSkills",
        "missingSkills",
        "recommendedTopics",
        "learningRoadmap"
    ];


    for (const field of requiredArrays) {

        if (!Array.isArray(analysis[field])) {

            throw new Error(
                `Invalid AI response: ${field} must be an array.`
            );
        }
    }


    analysis.matchPercentage = Math.max(
        0,
        Math.min(
            100,
            Math.round(Number(analysis.matchPercentage) || 0)
        )
    );


    // Remove duplicates across skill categories
    const seenSkills = new Set();


    for (const field of [
        "matchedSkills",
        "partialSkills",
        "missingSkills"
    ]) {

        analysis[field] = analysis[field].filter((item) => {

            if (!item || !item.skill) return false;

            const normalized = normalizeSkill(item.skill);

            if (seenSkills.has(normalized)) return false;

            seenSkills.add(normalized);

            return true;
        });
    }


    return analysis;
};


// ==========================================
// MAIN SKILL GAP ANALYSIS
// ==========================================

const analyzeSkillGap = async (resumeText, jobDescription) => {

    try {

        if (!resumeText || !resumeText.trim()) {

            throw new Error("Resume text is required.");
        }


        if (!jobDescription || !jobDescription.trim()) {

            throw new Error("Job description is required.");
        }


        if (!genAI) {

            console.warn("Gemini unavailable. Using local skill gap analysis.");

            return localSkillGapAnalysis(resumeText, jobDescription);
        }


        const model = genAI.getGenerativeModel({

            model: process.env.GEMINI_MODEL || "gemini-2.5-flash",

            generationConfig: {

                responseMimeType: "application/json",

                temperature: 0.1
            }
        });


        const prompt = `
You are an expert technical recruiter and AI career intelligence system.

Compare the candidate resume with the target job description.

RESUME:
${resumeText.substring(0, 50000)}

JOB DESCRIPTION:
${jobDescription.substring(0, 20000)}

RULES:

1. Identify unique technical skills required by the job.

2. MATCHED SKILLS:
Only include skills explicitly mentioned or demonstrated through strong project/work evidence.

3. PARTIALLY MATCHED SKILLS:
Include skills with limited or related evidence.

4. MISSING SKILLS:
Use "Not evidenced in the resume".
Never assume that the candidate does not know the skill.

5. Never treat related technologies as identical.

Examples:
- Context API is not Redux.
- Tailwind CSS is not Bootstrap.
- JavaScript is not TypeScript.
- Node.js is not Express.js.
- REST API is not Postman.

6. Every skill must appear in only one category.

7. Calculate matchPercentage from required job skills.
Matched skills receive full credit.
Partial skills receive partial credit.
Not evidenced skills receive zero credit.

8. Generate a practical 3-6 week learning roadmap.

9. Recommend only job-related topics.

10. Do not invent candidate qualifications or experience.

RETURN ONLY VALID JSON:

{
  "targetRole": "Detected job role",
  "matchPercentage": 0,
  "matchedSkills": [
    {
      "skill": "React.js",
      "reason": "Evidence from resume"
    }
  ],
  "partialSkills": [
    {
      "skill": "Redux",
      "reason": "Related knowledge but no direct evidence"
    }
  ],
  "missingSkills": [
    {
      "skill": "Jest",
      "reason": "Not evidenced in the resume"
    }
  ],
  "recommendedTopics": [
    "Redux Toolkit"
  ],
  "learningRoadmap": [
    {
      "week": 1,
      "topic": "Redux Toolkit",
      "tasks": [
        "Understand Redux store.",
        "Practice reducers and actions.",
        "Implement Redux Toolkit in a project."
      ]
    }
  ],
  "overallFeedback": "Actionable career feedback"
}

Return JSON only. No Markdown.
`;


        const response = await generateWithRetry(model, prompt);

        if (!response) {

            throw new Error("Gemini returned an empty response.");
        }


        const analysis = JSON.parse(response);

        return validateAnalysis(analysis);


    } catch (error) {

        console.error("Skill Gap AI Error:", error.message);

        console.warn("Switching to local skill gap analysis fallback.");

        return localSkillGapAnalysis(resumeText, jobDescription);
    }
};


module.exports = analyzeSkillGap;