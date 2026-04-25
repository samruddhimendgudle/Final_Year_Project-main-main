import { useState } from "react";
import axios from "axios";

export default function AddInternshipForm({ onInternshipAdded, onClose }) {
  const [form, setForm] = useState({
    companyName: "",
    role: "",
    duration: "",
    stipend: "",
    location: "",
    description: "",
    requirements: "",
    applyLink: ""
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const requirementsArray = form.requirements
        .split(",")
        .map(req => req.trim())
        .filter(req => req.length > 0);

      const response = await axios.post(
        "http://localhost:5000/api/internships",
        {
          ...form,
          requirements: requirementsArray
        },
        {
          headers: {
            "Content-Type": "application/json"
          },
          withCredentials: true
        }
      );

      setMessage("✅ Internship posted successfully!");
      setForm({
        companyName: "",
        role: "",
        duration: "",
        stipend: "",
        location: "",
        description: "",
        requirements: "",
        applyLink: ""
      });

      if (onInternshipAdded) {
        onInternshipAdded(response.data.internship);
      }

      setTimeout(() => {
        if (onClose) onClose();
      }, 1500);
    } catch (error) {
      console.error("Error:", error);
      setMessage("❌ Failed to post internship. " + (error.response?.data?.msg || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-xl max-w-2xl w-full">
      <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent mb-6">
        ➕ Post a New Internship Opportunity
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <input
            type="text"
            name="companyName"
            placeholder="Company Name"
            value={form.companyName}
            onChange={handleChange}
            className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 outline-none"
            required
          />

          <input
            type="text"
            name="role"
            placeholder="Internship Role"
            value={form.role}
            onChange={handleChange}
            className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 outline-none"
            required
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <input
            type="text"
            name="duration"
            placeholder="Duration (e.g., 3 months)"
            value={form.duration}
            onChange={handleChange}
            className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 outline-none"
          />

          <input
            type="text"
            name="stipend"
            placeholder="Stipend (e.g., 20,000 - 50,000)"
            value={form.stipend}
            onChange={handleChange}
            className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 outline-none"
          />
        </div>

        <input
          type="text"
          name="location"
          placeholder="Location"
          value={form.location}
          onChange={handleChange}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 outline-none"
        />

        <textarea
          name="description"
          placeholder="Internship Description"
          value={form.description}
          onChange={handleChange}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 outline-none"
          rows="3"
        />

        <input
          type="text"
          name="requirements"
          placeholder="Requirements (comma-separated, e.g., Python, React, SQL)"
          value={form.requirements}
          onChange={handleChange}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 outline-none"
        />

        <input
          type="url"
          name="applyLink"
          placeholder="Application Link (e.g., https://...)"
          value={form.applyLink}
          onChange={handleChange}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 outline-none"
        />

        <div className="flex gap-3 mt-6">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-purple-600 to-purple-800 text-white px-6 py-3 rounded-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
          >
            {loading ? "Posting..." : "Post Internship"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 transition font-semibold"
          >
            Cancel
          </button>
        </div>
      </form>

      {message && (
        <div className={`mt-4 p-3 rounded-lg text-center font-medium ${
          message.startsWith("✅") 
            ? "bg-green-100 text-green-700" 
            : "bg-red-100 text-red-700"
        }`}>
          {message}
        </div>
      )}
    </div>
  );
}