import { useEffect, useState } from "react";
import axios from "axios";

export default function Companies() {
  const [experiences, setExperiences] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedExperience, setSelectedExperience] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchExperiences = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/experience");
      if (Array.isArray(res.data)) {
        setExperiences(res.data);
      } else {
        setExperiences([]);
      }
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiences();
  }, []);

  const filteredExperiences = experiences.filter((exp) =>
    exp.companyName?.toLowerCase().includes(search.toLowerCase())
  );

  const uniqueCompanies = Array.from(
    new Map(
      filteredExperiences.map((exp) => [
        exp.companyName,
        filteredExperiences.filter((e) => e.companyName === exp.companyName),
      ])
    ).values()
  );

  const getRoundColor = (roundNum) => {
    const colors = [
      "bg-blue-500",
      "bg-indigo-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-rose-500"
    ];
    return colors[roundNum % colors.length];
  };

  return (
    <div>
      {/* Search Bar */}
      <div className="flex justify-between items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          🏢 Company Interview Experiences
        </h2>
        <input
          type="text"
          placeholder="Search companies..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border-2 border-indigo-200 px-5 py-3 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent w-64"
        />
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
          <p className="text-gray-600 mt-4">Loading companies...</p>
        </div>
      ) : uniqueCompanies.length === 0 ? (
        <div className="text-center py-12 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl">
          <p className="text-gray-500 text-lg">📭 No experiences found</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {uniqueCompanies.map((companyExperiences) => {
            const company = companyExperiences[0];
            const avgRounds = Math.round(
              companyExperiences.reduce((sum, exp) => sum + (exp.rounds || 0), 0) /
              companyExperiences.length
            );

            return (
              <div
                key={company.companyName}
                onClick={() => setSelectedExperience(companyExperiences)}
                className="bg-white p-6 rounded-2xl shadow-md hover:shadow-2xl hover:-translate-y-2 transition duration-300 cursor-pointer border-2 border-indigo-100"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-indigo-700">
                    {company.companyName}
                  </h3>
                  <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-semibold">
                    {companyExperiences.length}
                  </span>
                </div>

                <div className="space-y-3 mb-4">
                  <p className="text-gray-700">
                    <span className="font-semibold">📝 Total Experiences:</span> {companyExperiences.length}
                  </p>
                  <p className="text-gray-700">
                    <span className="font-semibold">🔄 Avg Rounds:</span> {avgRounds}
                  </p>
                </div>

                {/* Rounds Visualization */}
                <div className="mb-4">
                  <p className="text-sm font-semibold text-gray-600 mb-2">Rounds Covered:</p>
                  <div className="flex gap-2">
                    {Array.from({ length: avgRounds }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`${getRoundColor(idx)} text-white w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold`}
                        title={`Round ${idx + 1}`}
                      >
                        {idx + 1}
                      </div>
                    ))}
                  </div>
                </div>

                <button className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2 rounded-lg hover:shadow-lg transition font-semibold">
                  View Details →
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selectedExperience && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 sticky top-0">
              <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold">
                  {selectedExperience[0].companyName}
                </h2>
                <button
                  onClick={() => setSelectedExperience(null)}
                  className="text-3xl font-bold hover:scale-110 transition"
                >
                  ✕
                </button>
              </div>
              <p className="text-indigo-100 mt-2">
                {selectedExperience.length} shared experience(s)
              </p>
            </div>

            {/* Experiences List */}
            <div className="p-6 space-y-6">
              {selectedExperience.map((exp, index) => (
                <div
                  key={exp._id}
                  className="border-l-4 border-indigo-500 pl-4 pb-6 border-b last:border-b-0"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-bold text-indigo-700">
                      Experience #{index + 1}
                    </h3>
                    <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm">
                      📅 {new Date(exp.date).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div className="bg-indigo-50 p-3 rounded-lg">
                      <p className="text-gray-600 text-sm font-semibold">Role</p>
                      <p className="font-bold text-gray-800">{exp.role || "N/A"}</p>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <p className="text-gray-600 text-sm font-semibold">Number of Rounds</p>
                      <div className="flex gap-1 mt-1">
                        {Array.from({ length: exp.rounds || 0 }).map((_, idx) => (
                          <div
                            key={idx}
                            className={`${getRoundColor(idx)} text-white w-6 h-6 rounded flex items-center justify-center text-xs font-bold`}
                          >
                            {idx + 1}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {exp.roundDetails && (
                    <div className="mb-3">
                      <p className="text-gray-600 text-sm font-semibold mb-1">Round Details</p>
                      <p className="text-gray-800 bg-gray-50 p-3 rounded-lg border border-gray-200">
                        {exp.roundDetails}
                      </p>
                    </div>
                  )}

                  {exp.overallExperience && (
                    <div className="mb-3">
                      <p className="text-gray-600 text-sm font-semibold mb-1">Overall Experience</p>
                      <p className="text-gray-800 bg-blue-50 p-3 rounded-lg border border-blue-200">
                        {exp.overallExperience}
                      </p>
                    </div>
                  )}

                  {exp.suggestion && (
                    <div>
                      <p className="text-gray-600 text-sm font-semibold mb-1">💡 Suggestions</p>
                      <p className="text-gray-800 bg-green-50 p-3 rounded-lg border border-green-200">
                        {exp.suggestion}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}