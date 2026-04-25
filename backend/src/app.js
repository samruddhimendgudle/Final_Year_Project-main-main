// backend/src/app.js
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();

app.use(express.json());
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174"],
  credentials: true
}));
app.use(cookieParser());

// Routes
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/experience", require("./routes/experience.routes"));
app.use("/api/jobs", require("./routes/job.routes"));
app.use("/api/internships", require("./routes/internship.routes"));
app.use("/api/genai", require("./routes/genai.routes"));
app.use("/api/meetings", require("./routes/meeting.routes"));
app.use("/api/chat", require("./routes/chat.routes"));
app.use("/api/mockinterview", require("./routes/mockinterview.routes"));

module.exports = app;