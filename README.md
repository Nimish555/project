# SkillSync – AI-Powered Resume-Based Skill Intelligence and Practice Platform

## 1. Project Overview

SkillSync is a full-stack web application designed to help students and job seekers identify skill gaps and improve their technical skills according to their target job roles.

The platform analyzes uploaded resumes, extracts relevant skills, projects, education and experience, and compares them with the expected competencies of a selected job role.

It also provides personalized MCQs, technical theory questions and coding challenges to help users assess and improve their skills.

**Important:** A skill not mentioned in a resume is treated as unverified rather than automatically missing. Assessments help verify the learner's actual proficiency.

## 2. Key Features

- User Registration and Login
- Secure JWT-Based Authentication
- Resume Upload (PDF/DOCX)
- AI-Based Resume Parsing
- Automatic Skill Extraction
- Target Job Role Selection
- Role-Based Skill Gap Analysis
- MCQ-Based Skill Assessment
- Technical Theory Questions
- Coding Challenges
- Online Code Execution
- Performance Tracking
- Personalized Learning Recommendations
- Learning Roadmap
- Dashboard and Analytics

## 3. Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- React Router
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Multer

### AI and External Services
- Google Gemini API – Resume Analysis and AI-Based Question Generation
- Judge0 API – Online Code Execution

## 4. System Workflow

1. User registers or logs into the platform.
2. User uploads their resume.
3. The system extracts resume information.
4. AI identifies skills, projects, education and experience.
5. User selects a target job role.
6. The platform compares extracted skills with role requirements.
7. Potential skill gaps and unverified competencies are identified.
8. Personalized assessments are generated.
9. Users attempt MCQs, theory questions and coding challenges.
10. The system evaluates performance and provides recommendations.

## 5. Project Structure

```text
SkillSync/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── server/
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── uploads/
    ├── server.js
    └── package.json
```

*Note: Directory names may vary according to the final project implementation.*

## 6. Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account or local MongoDB
- Google Gemini API Key
- Judge0 API access

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd SkillSync
```

### Step 2: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the server directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_gemini_model
JUDGE0_URL=your_judge0_api_url
JUDGE0_KEY=your_judge0_api_key
```

Do not share API keys or commit the `.env` file to a public repository.

### Step 4: Start Backend

```bash
npm run dev
```

### Step 5: Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### Step 6: Start Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 7. AI Integration

SkillSync uses Google Gemini API for:

- Resume information extraction
- Skill identification
- Role-based skill comparison
- Assessment question generation
- Personalized learning recommendations

A rule-based fallback mechanism can be used when AI services are unavailable.

## 8. Code Execution

The platform integrates Judge0 API to execute submitted programming solutions.

It supports automated evaluation using execution results, test cases and language-specific configurations.

## 9. Database

MongoDB is used to store application data.

Major entities include:

- User
- Resume
- Role
- Analysis
- Question
- Attempt
- Problem

Mongoose is used for database schema management and interaction.

## 10. Security

- Password hashing using bcryptjs
- JWT-based authentication
- Protected backend routes
- Environment-based secret management
- Input validation
- Role-based access where implemented

## 11. Future Enhancements

- More supported job roles
- Advanced AI-based recommendations
- Resume improvement suggestions
- More programming languages
- Detailed performance analytics
- Learning resource integration
- Adaptive difficulty levels

## 12. Conclusion

SkillSync provides an integrated platform for resume analysis, skill assessment and placement preparation. By combining AI-based analysis with practical assessments, it helps learners understand their current competencies and prepare systematically for their desired job roles.

---

**Project Name:** SkillSync  
**Project Type:** Full-Stack Web Application  
**Course:** Master of Computer Applications (MCA)  
**Institution:** KIET Deemed to be University, Ghaziabad  
**Developed By:** Nimish Chauhan
