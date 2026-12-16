require("dotenv").config();

const mongoose = require("mongoose");

const RoleSchema = new mongoose.Schema({
  name: {
    type: String,
    unique: true,
    required: true
  },
  skills: [String]
});

const Role = mongoose.model("Role", RoleSchema);

const roles = [
  // 1. React Developer
  {
    name: "React Developer",
    skills: [
      "HTML", "CSS", "JavaScript", "React",
      "React Hooks", "React Router", "Redux",
      "Node.js", "Express.js", "MongoDB",
      "REST API", "Git", "Bootstrap", "Tailwind CSS"
    ]
  },

  // 2. Java Developer
  {
    name: "Java Developer",
    skills: [
      "Java", "OOP", "Collections", "Multithreading",
      "Exception Handling", "Spring Boot", "Hibernate",
      "SQL", "MySQL", "REST API", "JDBC", "Git", "Maven"
    ]
  },

  // 3. Python Developer
  {
    name: "Python Developer",
    skills: [
      "Python", "OOP", "Django", "Flask", "FastAPI",
      "SQL", "MongoDB", "REST API", "Git",
      "NumPy", "Pandas"
    ]
  },

  // 4. MERN Stack Developer
  {
    name: "MERN Stack Developer",
    skills: [
      "HTML", "CSS", "JavaScript", "React",
      "Node.js", "Express.js", "MongoDB",
      "REST API", "JWT", "Redux", "Git"
    ]
  },

  // 5. Software Engineer
  {
    name: "Software Engineer",
    skills: [
      "Java", "Python", "JavaScript", "DSA",
      "OOP", "DBMS", "Operating Systems",
      "Computer Networks", "SQL", "Git", "Problem Solving"
    ]
  },

  // 6. Backend Developer
  {
    name: "Backend Developer",
    skills: [
      "Node.js", "Express.js", "Java", "Spring Boot",
      "Python", "REST API", "MongoDB", "MySQL",
      "PostgreSQL", "JWT", "Authentication", "Git"
    ]
  },

  // 7. Frontend Developer
  {
    name: "Frontend Developer",
    skills: [
      "HTML", "CSS", "JavaScript", "React",
      "TypeScript", "Redux", "React Router",
      "Bootstrap", "Tailwind CSS",
      "Responsive Design", "Git"
    ]
  },

  // 8. Data Analyst
  {
    name: "Data Analyst",
    skills: [
      "Python", "SQL", "Excel", "Power BI",
      "Tableau", "Pandas", "NumPy",
      "Data Visualization", "Statistics", "Data Cleaning"
    ]
  },

  // 9. QA Engineer
  {
    name: "QA Engineer",
    skills: [
      "Manual Testing", "Automation Testing",
      "Selenium", "Java", "Python", "Postman",
      "API Testing", "SQL", "JIRA",
      "Test Cases", "Bug Reporting"
    ]
  },

  // 10. Salesforce Developer
  {
    name: "Salesforce Developer",
    skills: [
      "Salesforce", "Apex", "Triggers",
      "Lightning Web Components", "SOQL", "SOSL",
      "Flows", "Validation Rules", "Salesforce Security",
      "REST API", "Governor Limits"
    ]
  },

  // 11. Full Stack Developer
  {
    name: "Full Stack Developer",
    skills: [
      "HTML", "CSS", "JavaScript", "React",
      "Node.js", "Express.js", "MongoDB",
      "SQL", "REST API", "Authentication",
      "Git", "Deployment"
    ]
  },

  // 12. Node.js Developer
  {
    name: "Node.js Developer",
    skills: [
      "JavaScript", "Node.js", "Express.js",
      "REST API", "MongoDB", "Mongoose",
      "JWT", "Authentication", "Async Programming",
      "Error Handling", "Git"
    ]
  },

  // 13. Data Scientist
  {
    name: "Data Scientist",
    skills: [
      "Python", "Statistics", "Probability",
      "Machine Learning", "Deep Learning",
      "Pandas", "NumPy", "Scikit-learn",
      "Data Visualization", "SQL", "Matplotlib"
    ]
  },

  // 14. AI/ML Engineer
  {
    name: "AI/ML Engineer",
    skills: [
      "Python", "Machine Learning", "Deep Learning",
      "TensorFlow", "PyTorch", "Scikit-learn",
      "NLP", "Neural Networks", "Pandas",
      "NumPy", "Model Deployment"
    ]
  },

  // 15. Java Full Stack Developer
  {
    name: "Java Full Stack Developer",
    skills: [
      "Java", "Spring Boot", "Hibernate",
      "React", "JavaScript", "HTML", "CSS",
      "REST API", "MySQL", "PostgreSQL",
      "Maven", "Git", "JWT"
    ]
  },

  // 16. DevOps Engineer
  {
    name: "DevOps Engineer",
    skills: [
      "Linux", "Git", "Docker", "Kubernetes",
      "Jenkins", "CI/CD", "AWS",
      "Azure", "Shell Scripting",
      "Terraform", "Monitoring"
    ]
  },

  // 17. QA / Test Engineer
  {
    name: "QA / Test Engineer",
    skills: [
      "Software Testing", "Manual Testing",
      "Automation Testing", "Selenium",
      "Cypress", "Postman", "API Testing",
      "JIRA", "SQL", "TestNG", "JUnit"
    ]
  },

  // 18. Android Developer
  {
    name: "Android Developer",
    skills: [
      "Java", "Kotlin", "Android SDK",
      "Android Studio", "XML", "Jetpack Compose",
      "Firebase", "REST API", "SQLite",
      "MVVM", "Git"
    ]
  },

  // 19. Cybersecurity Analyst
  {
    name: "Cybersecurity Analyst",
    skills: [
      "Networking", "Linux", "Python",
      "Network Security", "Ethical Hacking",
      "Penetration Testing", "Cryptography",
      "OWASP", "Wireshark", "SIEM",
      "Vulnerability Assessment"
    ]
  },

  // 20. Cloud Engineer
  {
    name: "Cloud Engineer",
    skills: [
      "AWS", "Microsoft Azure", "Google Cloud",
      "Linux", "Docker", "Kubernetes",
      "Networking", "Cloud Security",
      "CI/CD", "Terraform", "Python"
    ]
  }
];

async function seedRoles() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI missing in .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully");

    for (const role of roles) {
      await Role.updateOne(
        { name: role.name },
        {
          $set: {
            skills: role.skills
          }
        },
        { upsert: true }
      );

      console.log(`Saved: ${role.name}`);
    }

    console.log("\nAll job roles saved successfully!");

    const savedRoles = await Role.find()
      .select("name skills")
      .sort({ name: 1 });

    console.log(`Total roles in database: ${savedRoles.length}`);

    console.log("\nAvailable Job Roles:");

    savedRoles.forEach((role, index) => {
      console.log(`${index + 1}. ${role.name}`);
    });

  } catch (error) {
    console.error("Seed error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedRoles();