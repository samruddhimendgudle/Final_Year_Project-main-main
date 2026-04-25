const mongoose = require("mongoose");

const internshipSchema = new mongoose.Schema({
  companyName: {
    type: String,
    required: true
  },
  role: {
    type: String,
    required: true
  },
  duration: String,
  stipend: String,
  location: String,
  description: String,
  requirements: [String],
  applyLink: String,
  
  // Alumni who posted
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Internship", internshipSchema);