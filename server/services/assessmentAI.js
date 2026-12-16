const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = process.env.GEMINI_API_KEY
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    : null;

// ==========================================
// RETRY CONFIGURATION
// ==========================================

const sleep = (ms) =>
    new Promise(resolve => setTimeout(resolve, ms));

const isTemporaryError = (error) => {
    const message = String(error?.message || "").toLowerCase();

    return (
        message.includes("503") ||
        message.includes("429") ||
        message.includes("500") ||
        message.includes("high demand") ||
        message.includes("overloaded") ||
        message.includes("temporarily unavailable")
    );
};

const generateWithRetry = async (model, prompt) => {
    for (let attempt = 1; attempt <= 3; attempt++) {
        try {
            const result = await model.generateContent(prompt);
            return result.response.text();

        } catch (error) {
            console.error(
                `Gemini Assessment Attempt ${attempt}/3:`,
                error.message
            );

            if (!isTemporaryError(error) || attempt === 3) {
                throw error;
            }

            await sleep(attempt * 2000);
        }
    }

    throw new Error("Gemini unavailable");
};

// ==========================================
// LOCAL QUESTION BANK
// ==========================================

const questionBank = {

    javascript: [
        {
            question: "What is the difference between let and var in JavaScript?",
            options: [
                "let is block-scoped while var is function-scoped",
                "var is block-scoped while let is function-scoped",
                "Both have identical scope",
                "let cannot store objects"
            ],
            answer: "Option A"
        },
        {
            question: "What does the === operator check?",
            options: [
                "Only values",
                "Only data types",
                "Both value and data type",
                "Only object references"
            ],
            answer: "Option C"
        },
        {
            question: "What is a Promise in JavaScript?",
            options: [
                "A loop",
                "An object representing eventual completion or failure of an asynchronous operation",
                "A CSS property",
                "A type of array"
            ],
            answer: "Option B"
        }
    ],

    react: [
        {
            question: "What is the primary purpose of React useState?",
            options: [
                "To manage component state",
                "To create API routes",
                "To connect MongoDB",
                "To style components"
            ],
            answer: "Option A"
        },
        {
            question: "When does useEffect run with an empty dependency array?",
            options: [
                "After every render",
                "After the initial mount",
                "Only when the component is deleted",
                "Before every state update"
            ],
            answer: "Option B"
        },
        {
            question: "Why are keys used when rendering lists in React?",
            options: [
                "To apply CSS",
                "To identify elements between renders",
                "To create API requests",
                "To store component state"
            ],
            answer: "Option B"
        }
    ],

    html: [
        {
            question: "What is the purpose of semantic HTML?",
            options: [
                "To give meaning and structure to content",
                "To execute JavaScript",
                "To connect databases",
                "To compress images"
            ],
            answer: "Option A"
        }
    ],

    css: [
        {
            question: "Which CSS layout system is designed for one-dimensional layouts?",
            options: [
                "Grid",
                "Flexbox",
                "Float",
                "Position absolute"
            ],
            answer: "Option B"
        }
    ],

    node: [
        {
            question: "What is the role of Node.js?",
            options: [
                "To execute JavaScript outside the browser",
                "To design HTML pages",
                "To manage CSS animations",
                "To replace databases"
            ],
            answer: "Option A"
        }
    ],

    express: [
        {
            question: "What is Express.js primarily used for?",
            options: [
                "Building web servers and APIs",
                "Designing databases",
                "Writing CSS",
                "Creating operating systems"
            ],
            answer: "Option A"
        }
    ],

    mongodb: [
        {
            question: "MongoDB stores data primarily in which format?",
            options: [
                "Rows and columns",
                "BSON documents",
                "Plain text files",
                "HTML documents"
            ],
            answer: "Option B"
        }
    ],

    java: [
        {
            question: "Which concept allows a class to acquire properties of another class?",
            options: [
                "Encapsulation",
                "Inheritance",
                "Polymorphism",
                "Abstraction"
            ],
            answer: "Option B"
        }
    ],

    sql: [
        {
            question: "Which SQL command retrieves data from a table?",
            options: [
                "INSERT",
                "UPDATE",
                "SELECT",
                "DELETE"
            ],
            answer: "Option C"
        }
    ],

    salesforce: [
        {
            question: "What is the primary purpose of a Salesforce Apex Trigger?",
            options: [
                "Execute custom logic in response to record events",
                "Design page layouts",
                "Create CSS animations",
                "Manage browser storage"
            ],
            answer: "Option A"
        }
    ],

    general: [
        {
            question: "What is the primary purpose of REST APIs?",
            options: [
                "Enable communication between applications",
                "Design user interfaces",
                "Compile Java programs",
                "Store images locally"
            ],
            answer: "Option A"
        },
        {
            question: "What is the purpose of input validation?",
            options: [
                "To improve font size",
                "To ensure input meets expected rules",
                "To increase database size",
                "To remove authentication"
            ],
            answer: "Option B"
        },
        {
            question: "What does debugging help developers do?",
            options: [
                "Find and fix errors",
                "Increase screen brightness",
                "Create database tables automatically",
                "Replace source code"
            ],
            answer: "Option A"
        }
    ]
};

// ==========================================
// LOCAL ASSESSMENT GENERATOR
// ==========================================

const normalizeSkill = (skill) =>
    String(skill || "").toLowerCase().trim();

const getQuestionBank = (skill) => {
    const name = normalizeSkill(skill);

    if (name.includes("javascript") || name === "js") {
        return questionBank.javascript;
    }

    if (name.includes("react")) {
        return questionBank.react;
    }

    if (name.includes("html")) {
        return questionBank.html;
    }

    if (name.includes("css")) {
        return questionBank.css;
    }

    if (name.includes("node")) {
        return questionBank.node;
    }

    if (name.includes("express")) {
        return questionBank.express;
    }

    if (name.includes("mongo")) {
        return questionBank.mongodb;
    }

    if (name.includes("java")) {
        return questionBank.java;
    }

    if (name.includes("sql") || name.includes("mysql")) {
        return questionBank.sql;
    }

    if (name.includes("salesforce") || name.includes("apex")) {
        return questionBank.salesforce;
    }

    return questionBank.general;
};

const generateLocalAssessment = ({
    targetRole,
    missingSkills,
    partialSkills,
    assessmentType,
    difficulty,
    questionCount
}) => {

    const skills = [
        ...missingSkills,
        ...partialSkills
    ]
        .map(item =>
            typeof item === "string" ? item : item.skill
        )
        .filter(Boolean);

    const selectedSkills = skills.length
        ? skills
        : ["General Technical Knowledge"];

    const questions = [];

    let index = 0;

    while (questions.length < questionCount) {

        const skill = selectedSkills[index % selectedSkills.length];

        const bank = getQuestionBank(skill);

        const template = bank[
            Math.floor(index / selectedSkills.length) % bank.length
        ];

        const questionNumber = questions.length + 1;

        if (assessmentType === "mcq") {

            questions.push({
                question: template.question,
                skill,
                type: "mcq",
                options: template.options,
                correctAnswer: template.answer,
                expectedAnswer: "",
                sampleInput: "",
                sampleOutput: "",
                constraints: "",
                points: 10
            });

        } else {

            const questionText =
                assessmentType === "coding"
                    ? `Write a program or implementation related to ${skill}. Explain your approach and handle appropriate edge cases.`
                    : assessmentType === "scenario"
                    ? `You are working as a ${targetRole} developer. Explain how you would solve a real-world problem involving ${skill}.`
                    : `Explain ${skill} in detail. Discuss its concepts, practical applications and important use cases.`;

            questions.push({
                question: questionText,
                skill,
                type: assessmentType,
                options: [],
                correctAnswer: "",
                expectedAnswer: `A correct answer should demonstrate practical understanding of ${skill}.`,
                sampleInput: "",
                sampleOutput: "",
                constraints: "",
                points: 10
            });
        }

        index++;

        if (index > questionCount * 5) {
            break;
        }
    }

    return {
        targetRole,
        assessmentType,
        difficulty,
        questions
    };
};

// ==========================================
// MAIN ASSESSMENT GENERATOR
// ==========================================

const generateAssessment = async ({
    targetRole,
    missingSkills = [],
    partialSkills = [],
    assessmentType = "mcq",
    difficulty = "medium",
    questionCount = 10
}) => {

    try {

        const validTypes = [
            "mcq",
            "theory",
            "coding",
            "scenario"
        ];

        const validDifficulties = [
            "easy",
            "medium",
            "hard"
        ];

        questionCount = Number(questionCount);

        if (!validTypes.includes(assessmentType)) {
            throw new Error("Invalid assessment type.");
        }

        if (!validDifficulties.includes(difficulty)) {
            throw new Error("Invalid difficulty.");
        }

        if (
            !Number.isInteger(questionCount) ||
            questionCount < 1 ||
            questionCount > 20
        ) {
            throw new Error("Question count must be between 1 and 20.");
        }

        // Gemini unavailable: use local generator
        if (!genAI) {
            console.log("Gemini unavailable. Using local assessment generator.");

            return generateLocalAssessment({
                targetRole,
                missingSkills,
                partialSkills,
                assessmentType,
                difficulty,
                questionCount
            });
        }

        try {

            const model = genAI.getGenerativeModel({
                model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
                generationConfig: {
                    responseMimeType: "application/json",
                    temperature: 0.3
                }
            });

            const prompt = `
Generate exactly ${questionCount} professional assessment questions.

Target Role: ${targetRole}

Missing Skills: ${missingSkills.join(", ")}

Partially Matched Skills: ${partialSkills.join(", ")}

Assessment Type: ${assessmentType}

Difficulty: ${difficulty}

Return JSON only:

{
  "targetRole": "${targetRole}",
  "assessmentType": "${assessmentType}",
  "difficulty": "${difficulty}",
  "questions": [
    {
      "question": "Question text",
      "skill": "Skill name",
      "type": "${assessmentType}",
      "options": [
        "Option 1",
        "Option 2",
        "Option 3",
        "Option 4"
      ],
      "correctAnswer": "Option A",
      "expectedAnswer": "Expected answer",
      "sampleInput": "",
      "sampleOutput": "",
      "constraints": "",
      "points": 10
    }
  ]
}

Rules:
- Generate exactly ${questionCount} questions.
- Every question must have a skill.
- MCQs must have four options and one correct answer.
- correctAnswer must be Option A, Option B, Option C or Option D.
- Avoid duplicate questions.
- Questions must match the target role.
- Return valid JSON only.
`;

            const response = await generateWithRetry(model, prompt);

            const assessment = JSON.parse(response);

            if (
                !assessment ||
                !Array.isArray(assessment.questions) ||
                assessment.questions.length !== questionCount
            ) {
                throw new Error("Invalid assessment generated by Gemini.");
            }

            assessment.questions = assessment.questions.map(question => {

                if (!question.question || !question.skill) {
                    throw new Error("Invalid question generated.");
                }

                if (
                    assessmentType === "mcq" &&
                    (
                        !Array.isArray(question.options) ||
                        question.options.length !== 4 ||
                        !["Option A", "Option B", "Option C", "Option D"]
                            .includes(question.correctAnswer)
                    )
                ) {
                    throw new Error("Invalid MCQ question.");
                }

                return {
                    question: question.question,
                    skill: question.skill,
                    type: assessmentType,
                    options: assessmentType === "mcq"
                        ? question.options
                        : [],
                    correctAnswer: question.correctAnswer || "",
                    expectedAnswer: question.expectedAnswer || "",
                    sampleInput: question.sampleInput || "",
                    sampleOutput: question.sampleOutput || "",
                    constraints: question.constraints || "",
                    points: Number(question.points) || 10
                };
            });

            console.log("Assessment generated successfully using Gemini.");

            return assessment;

        } catch (geminiError) {

            console.error("Gemini failed:", geminiError.message);

            console.log("Switching to local assessment generator.");

            return generateLocalAssessment({
                targetRole,
                missingSkills,
                partialSkills,
                assessmentType,
                difficulty,
                questionCount
            });
        }

    } catch (error) {

        console.error("Assessment Generation Error:", error.message);

        throw new Error(error.message || "Unable to generate assessment.");
    }
};

module.exports = {
    generateAssessment
};