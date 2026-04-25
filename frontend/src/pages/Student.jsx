import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Mentorship from "../components/Mentorship";
import Companies from "../components/Companies";
import Preparation from "../components/Preparation";
import Jobs from "../components/Jobs";
import Internships from "../components/Internships";
import MentorChat from "../components/MentorChat";
import ResumeCompanyMatcher from "../components/ResumeCompanyMatcher";

export default function StudentDashboard() {
  const [active, setActive] = useState("mentorship");

  const renderSection = () => {
    switch (active) {
      case "mentorship":
        return <Mentorship />;
      case "companies":
        return <Companies />;
      case "prep":
        return <Preparation />;
      case "jobs":
        return <Jobs />;
      case "internships":
        return <Internships />;
      case "mentorChat":
        return <MentorChat />;
      case "genai":
        return <ResumeCompanyMatcher />;
      default:
        return <Mentorship />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar setActive={setActive} />

      <div className="flex-1 p-8">
        {/* HEADER */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 text-white p-8 rounded-2xl shadow-lg mb-8">
          <h1 className="text-4xl font-bold">Student Dashboard 🎓</h1>
          <p className="text-indigo-100 mt-2 text-lg">
            Connect with alumni, prepare smarter, and land your dream role.
          </p>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          {renderSection()}
        </div>
      </div>
    </div>
  );
}