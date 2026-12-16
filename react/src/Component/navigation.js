import {
  LayoutDashboard,
  ClipboardCheck,
  Code2,
  BookOpen,
  BrainCircuit,
  Map,
  UserRound,
  Settings,
  FileText,
} from "lucide-react";

export const navigation = [
  {
    title: "WORKSPACE",
    links: [
      {
        name: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "Skill Assessment",
        path: "/assessment",
        icon: ClipboardCheck,
      },
      {
        name: "Coding Challenges",
        path: "/coding",
        icon: Code2,
      },
      {
        name: "Theory Questions",
        path: "/theory",
        icon: BookOpen,
      },
      {
        name: "Interview Prep",
        path: "/interview",
        icon: UserRound,
      },
    ],
  },

  {
    title: "INTELLIGENCE",
    links: [
      {
        name: "Skill Gap Analysis",
        path: "/skill-gap",
        icon: BrainCircuit,
      },
      {
        name: "Resume & Job Analysis",
        path: "/job-analysis",
        icon: FileText,
      },
      {
        name: "Learning Roadmap",
        path: "/roadmap",
        icon: Map,
      },
    ],
  },

  {
    title: "ACCOUNT",
    links: [
      {
        name: "My Profile",
        path: "/profile",
        icon: UserRound,
      },
      {
        name: "Settings",
        path: "/settings",
        icon: Settings,
      },
    ],
  },
];