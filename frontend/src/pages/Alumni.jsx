import { useState, useEffect } from "react";
import AlumniSidebar from "../components/AlumniSidebar";
import ShareExperience from "./ShareExperience";
import ExperienceList from "../components/ExperienceList";
import StudentRequests from "./StudentRequests";  // ← CHANGED THIS LINE
import MeetingNotificationForm from "../components/MeetingNotificationForm";
import AddJobForm from "./AddJobForm";
import AddInternshipForm from "./AddInternshipForm";
import axios from "axios";

export default function Alumni() {
  const [active, setActive] = useState("dashboard");
  const [experiences, setExperiences] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddJobForm, setShowAddJobForm] = useState(false);
  const [showAddInternshipForm, setShowAddInternshipForm] = useState(false);

  const fetchData = async () => {
    try {
      const [expRes, jobRes, internshipRes] = await Promise.all([
        axios.get("http://localhost:5000/api/experience"),
        axios.get("http://localhost:5000/api/jobs", { withCredentials: true }),
        axios.get("http://localhost:5000/api/internships", { withCredentials: true })
      ]);
      
      setExperiences(Array.isArray(expRes.data) ? expRes.data : []);
      setJobs(Array.isArray(jobRes.data) ? jobRes.data : []);
      setInternships(Array.isArray(internshipRes.data) ? internshipRes.data : []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleJobAdded = (newJob) => {
    setJobs(prev => [newJob, ...prev]);
    setShowAddJobForm(false);
  };

  const handleInternshipAdded = (newInternship) => {
    setInternships(prev => [newInternship, ...prev]);
    setShowAddInternshipForm(false);
  };

  const handleDeleteJob = async (jobId) => {
    try {
      await axios.delete(`http://localhost:5000/api/jobs/${jobId}`, {
        withCredentials: true
      });
      setJobs(prev => prev.filter(j => j._id !== jobId));
    } catch (error) {
      console.error("Error deleting job:", error);
      alert("Failed to delete job");
    }
  };

  const handleDeleteInternship = async (internshipId) => {
    try {
      await axios.delete(`http://localhost:5000/api/internships/${internshipId}`, {
        withCredentials: true
      });
      setInternships(prev => prev.filter(i => i._id !== internshipId));
    } catch (error) {
      console.error("Error deleting internship:", error);
      alert("Failed to delete internship");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AlumniSidebar setActive={setActive} />

      <div className="flex-1 p-8">
        {/* Dashboard Section */}
        {active === "dashboard" && (
          <>
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-8 rounded-2xl shadow-lg mb-8">
              <h1 className="text-4xl font-bold">Welcome Back 👋</h1>
              <p className="text-indigo-100 mt-2">Manage your experiences, jobs, and internships</p>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              </div>
            ) : (
              <ExperienceList experiences={experiences} />
            )}
          </>
        )}

        {/* Share Experience Section */}
        {active === "share" && (
          <ShareExperience
            refresh={() => {
              setLoading(true);
              fetchData();
            }}
          />
        )}

        {/* Student Requests Section */}
        {active === "requests" && <StudentRequests />}

        {/* Meeting Notifications Section */}
        {active === "meeting-notify" && <MeetingNotificationForm />}

        {/* Jobs Section */}
        {active === "jobs" && (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                💼 Job Opportunities
              </h1>
              <button
                onClick={() => setShowAddJobForm(true)}
                className="bg-gradient-to-r from-blue-600 to-blue-800 text-white px-6 py-3 rounded-lg hover:shadow-lg transition font-semibold"
              >
                ➕ Add Job
              </button>
            </div>

            {showAddJobForm && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                <AddJobForm 
                  onJobAdded={handleJobAdded}
                  onClose={() => setShowAddJobForm(false)}
                />
              </div>
            )}

            {loading ? (
              <div className="text-center py-12">Loading jobs...</div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-12 bg-blue-50 rounded-2xl">
                <p className="text-gray-600 text-lg">📭 No jobs posted yet. Be the first to post!</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6">
                {jobs.map((job) => (
                  <div key={job._id} className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition border-l-4 border-blue-600">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-lg font-bold text-blue-600">{job.companyName}</h3>
                    </div>
                    <p className="text-gray-700 font-semibold text-md mb-2">{job.role}</p>
                    {job.salary && <p className="text-gray-600 text-sm mb-2">💰 {job.salary}</p>}
                    {job.location && <p className="text-gray-600 text-sm mb-3">📍 {job.location}</p>}
                    
                    <div className="flex gap-2">
                      {job.applyLink && (
                        <a
                          href={job.applyLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 bg-blue-600 text-white text-center py-2 rounded-lg hover:bg-blue-700 transition text-sm font-semibold"
                        >
                          View
                        </a>
                      )}
                      <button
                        onClick={() => handleDeleteJob(job._id)}
                        className="flex-1 bg-red-100 text-red-600 py-2 rounded-lg hover:bg-red-200 transition text-sm font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Internships Section */}
        {active === "internships" && (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                🧑‍💻 Internship Opportunities
              </h1>
              <button
                onClick={() => setShowAddInternshipForm(true)}
                className="bg-gradient-to-r from-purple-600 to-purple-800 text-white px-6 py-3 rounded-lg hover:shadow-lg transition font-semibold"
              >
                ➕ Add Internship
              </button>
            </div>

            {showAddInternshipForm && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                <AddInternshipForm 
                  onInternshipAdded={handleInternshipAdded}
                  onClose={() => setShowAddInternshipForm(false)}
                />
              </div>
            )}

            {loading ? (
              <div className="text-center py-12">Loading internships...</div>
            ) : internships.length === 0 ? (
              <div className="text-center py-12 bg-purple-50 rounded-2xl">
                <p className="text-gray-600 text-lg">📭 No internships posted yet. Be the first to post!</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6">
                {internships.map((internship) => (
                  <div key={internship._id} className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition border-l-4 border-purple-600">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-lg font-bold text-purple-600">{internship.companyName}</h3>
                    </div>
                    <p className="text-gray-700 font-semibold text-md mb-2">{internship.role}</p>
                    {internship.duration && <p className="text-gray-600 text-sm mb-1">⏱️ {internship.duration}</p>}
                    {internship.stipend && <p className="text-gray-600 text-sm mb-2">💰 ₹{internship.stipend}</p>}
                    {internship.location && <p className="text-gray-600 text-sm mb-3">📍 {internship.location}</p>}
                    
                    <div className="flex gap-2">
                      {internship.applyLink && (
                        <a
                          href={internship.applyLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 bg-purple-600 text-white text-center py-2 rounded-lg hover:bg-purple-700 transition text-sm font-semibold"
                        >
                          View
                        </a>
                      )}
                      <button
                        onClick={() => handleDeleteInternship(internship._id)}
                        className="flex-1 bg-red-100 text-red-600 py-2 rounded-lg hover:bg-red-200 transition text-sm font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}