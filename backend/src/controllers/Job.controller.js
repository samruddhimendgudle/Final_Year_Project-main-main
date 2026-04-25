const Job = require("../models/job.model");
const User = require("../models/user.model");

// GET all jobs
exports.getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate("postedBy", "name company jobRole")
      .sort({ date: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: "Error fetching jobs", error: err.message });
  }
};

// GET jobs by alumni
exports.getJobsByAlumni = async (req, res) => {
  try {
    const jobs = await Job.find({ postedBy: req.user.id })
      .populate("postedBy", "name company jobRole")
      .sort({ date: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: "Error fetching jobs", error: err.message });
  }
};

// POST new job
exports.createJob = async (req, res) => {
  try {
    const { companyName, role, salary, location, description, requirements, applyLink } = req.body;

    if (!companyName || !role) {
      return res.status(400).json({ msg: "Company name and role are required" });
    }

    const job = new Job({
      companyName,
      role,
      salary,
      location,
      description,
      requirements: Array.isArray(requirements) ? requirements : [],
      applyLink,
      postedBy: req.user.id
    });

    await job.save();

    // Populate before sending
    const populatedJob = await Job.findById(job._id).populate("postedBy", "name company jobRole");
    
    res.status(201).json({
      msg: "Job posted successfully",
      job: populatedJob
    });
  } catch (err) {
    res.status(500).json({ message: "Error creating job", error: err.message });
  }
};

// DELETE job
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ msg: "Job not found" });
    }

    if (job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ msg: "Not authorized to delete this job" });
    }

    await Job.findByIdAndDelete(req.params.id);
    res.json({ msg: "Job deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting job", error: err.message });
  }
};