import { FaUserGraduate, FaClipboardList, FaPlusCircle, FaSignOutAlt, FaBriefcase, FaFileAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function AlumniSidebar({ setActive }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="w-64 min-h-screen bg-gradient-to-b from-indigo-600 to-purple-600 text-white p-6 shadow-2xl">
      
      {/* Logo Section */}
      <div className="flex items-center gap-3 mb-10">
        <img
          src="https://cdn-icons-png.flaticon.com/512/3135/3135755.png"
          className="w-10 h-10 filter invert"
          alt="logo"
        />
        <h2 className="text-xl font-bold tracking-wide">Alumni Connect</h2>
      </div>

      {/* Menu Items */}
      <ul className="space-y-2 text-md font-medium flex-1 pb-6">
        
        <li 
          onClick={() => setActive("dashboard")} 
          className="flex items-center gap-3 cursor-pointer hover:bg-indigo-500 p-3 rounded-xl transition duration-300"
        >
          <FaClipboardList className="text-lg" /> Dashboard
        </li>

        <li 
          onClick={() => setActive("share")} 
          className="flex items-center gap-3 cursor-pointer hover:bg-indigo-500 p-3 rounded-xl transition duration-300"
        >
          <FaPlusCircle className="text-lg" /> Share Experience
        </li>

        <li 
          onClick={() => setActive("jobs")} 
          className="flex items-center gap-3 cursor-pointer hover:bg-indigo-500 p-3 rounded-xl transition duration-300"
        >
          <FaBriefcase className="text-lg" /> Post Jobs
        </li>

        <li 
          onClick={() => setActive("internships")} 
          className="flex items-center gap-3 cursor-pointer hover:bg-indigo-500 p-3 rounded-xl transition duration-300"
        >
          <FaFileAlt className="text-lg" /> Post Internships
        </li>

        <li 
          onClick={() => setActive("requests")} 
          className="flex items-center gap-3 cursor-pointer hover:bg-indigo-500 p-3 rounded-xl transition duration-300"
        >
          <FaUserGraduate className="text-lg" /> Student Requests
        </li>

        <li 
          onClick={() => setActive("meeting-notify")} 
          className="flex items-center gap-3 cursor-pointer hover:bg-indigo-500 p-3 rounded-xl transition duration-300"
        >
          <FaUserGraduate className="text-lg" /> Schedule Meeting
        </li>
      </ul>

      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="w-full flex items-center gap-3 cursor-pointer bg-white text-indigo-600 font-semibold p-3 rounded-xl hover:shadow-lg transition duration-300"
      >
        <FaSignOutAlt className="text-lg" /> Logout
      </button>
    </div>
  );
}