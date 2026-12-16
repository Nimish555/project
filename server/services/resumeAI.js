const { GoogleGenerativeAI } = require("@google/generative-ai");

if (!process.env.GEMINI_API_KEY) {
    console.warn("WARNING: GEMINI_API_KEY is missing.");
}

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

            const result = await model.generateContent({
                contents: [
                    {
                        role: "user",
                        parts: [{ text: prompt }]
                    }
                ],
                generationConfig: {
                    responseMimeType: "application/json",
                    temperature: 0.2
                }
            });

            return result.response.text();

        } catch (error) {

            console.error(
                `Gemini Resume Attempt ${attempt}/${maxRetries}:`,
                error.message
            );

            if (!isTemporaryError(error) || attempt === maxRetries) {
                throw error;
            }

            const delay = Math.pow(2, attempt) * 1000;

            console.log(`Retrying Gemini in ${delay / 1000} seconds...`);

            await sleep(delay);
        }
    }

    throw new Error("Gemini request failed after retries.");
};


// ==========================================
// LOCAL FALLBACK ANALYSIS
// ==========================================

const extractFallbackData = (resumeText, requiredSkills = []) => {

    const text = resumeText || "";
    const lowerText = text.toLowerCase();

    const skillDatabase = [
        "JavaScript",
        "TypeScript",
        "Java",
        "Python",
        "C++",
        "C",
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
        "GraphQL"
    ];

    const technicalSkills = skillDatabase.filter((skill) => {

        const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        const regex = new RegExp(`\\b${escaped}\\b`, "i");

        return regex.test(text);
    });


    // Extract email
    const emailMatch = text.match(
        /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
    );


    // Extract phone
    const phoneMatch = text.match(
        /(?:\+91[\s-]?)?[6-9]\d{9}/
    );


    // Extract name (best-effort)
    const firstLines = text
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(Boolean);

    let name = null;

    if (firstLines.length > 0) {

        const candidate = firstLines[0];

        if (
            candidate.length <= 60 &&
            !candidate.includes("@") &&
            !/\d{5,}/.test(candidate)
        ) {
            name = candidate;
        }
    }


    // Extract project-related lines
    const projects = [];

    const lines = text.split(/\r?\n/);

    for (let i = 0; i < lines.length; i++) {

        const line = lines[i].trim();

        if (
            /project|developed|implemented|built|created/i.test(line)
        ) {

            projects.push({
                name: line.substring(0, 150),
                description: line
            });
        }
    }


    // Extract education-related lines
    const education = [];

    for (const line of lines) {

        if (
            /b\.?tech|mca|bca|b\.?sc|m\.?sc|bachelor|master|university|college|degree/i.test(line)
        ) {

            education.push({
                details: line.trim()
            });
        }
    }


    // Avoid duplicate skills
    const uniqueSkills = [...new Set(technicalSkills)];


    return {
        personalInfo: {
            name,
            email: emailMatch ? emailMatch[0] : null,
            phone: phoneMatch ? phoneMatch[0] : null
        },

        education,

        technicalSkills: uniqueSkills,

        softSkills: [],

        projects: projects.slice(0, 15),

        experience: [],

        certifications: [],

        totalExperience: null
    };
};


// ==========================================
// MAIN RESUME ANALYSIS
// ==========================================

const analyzeResume = async (resumeText, requiredSkills = []) => {

    try {

        if (!resumeText || !resumeText.trim()) {
            throw new Error("Resume text is required.");
        }


        if (!genAI) {

            console.warn("Gemini unavailable. Using local resume analysis.");

            return extractFallbackData(resumeText, requiredSkills);
        }


        const model = genAI.getGenerativeModel({
            model: process.env.GEMINI_MODEL || "gemini-2.5-flash"
        });


        const prompt = `
You are an expert technical recruiter and career advisor.

Analyze the resume and return structured JSON only.

RESUME:
${resumeText.substring(0, 50000)}

REQUIRED SKILLS:
${requiredSkills.join(", ")}

Rules:
- Extract only information present in the resume.
- Never invent information.
- Use empty arrays for missing lists.
- Use null for missing individual values.
- Return valid JSON only.

Expected JSON:

{
  "personalInfo": {
    "name": null,
    "email": null,
    "phone": null
  },
  "education": [],
  "technicalSkills": [],
  "softSkills": [],
  "projects": [],
  "experience": [],
  "certifications": [],
  "totalExperience": null
}
`;


        const response = await generateWithRetry(model, prompt);

        if (!response) {
            throw new Error("Gemini returned an empty response.");
        }


        const parsedData = JSON.parse(response);


        return {
            personalInfo: parsedData.personalInfo || {},

            education: Array.isArray(parsedData.education)
                ? parsedData.education : [],

            technicalSkills: Array.isArray(parsedData.technicalSkills)
                ? parsedData.technicalSkills : [],

            softSkills: Array.isArray(parsedData.softSkills)
                ? parsedData.softSkills : [],

            projects: Array.isArray(parsedData.projects)
                ? parsedData.projects : [],

            experience: Array.isArray(parsedData.experience)
                ? parsedData.experience : [],

            certifications: Array.isArray(parsedData.certifications)
                ? parsedData.certifications : [],

            totalExperience: parsedData.totalExperience ?? null
        };


    } catch (error) {

        console.error("Gemini Resume Analysis Error:", error.message);

        console.warn("Switching to local resume analysis fallback.");

        return extractFallbackData(resumeText, requiredSkills);
    }
};


module.exports = analyzeResume;