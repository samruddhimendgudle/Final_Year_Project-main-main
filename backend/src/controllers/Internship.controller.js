const Internship = require("../models/internship.model");
const User = require("../models/user.model");

// GET all internships
exports.getAllInternships = async (req, res) => {
  try {
    const internships = await Internship.find()
      .populate("postedBy", "name company jobRole")
      .sort({ date: -1 });
    res.json(internships);
  } catch (err) {
    res.status(500).json({ message: "Error fetching internships", error: err.message });
  }
};

// GET internships by alumni
exports.getInternshipsByAlumni = async (req, res) => {
  try {
    const internships = await Internship.find({ postedBy: req.user.id })
      .populate("postedBy", "name company jobRole")
      .sort({ date: -1 });
    res.json(internships);
  } catch (err) {
    res.status(500).json({ message: "Error fetching internships", error: err.message });
  }
};

// POST new internship
exports.createInternship = async (req, res) => {
  try {
    const { companyName, role, duration, stipend, location, description, requirements, applyLink } = req.body;

    if (!companyName || !role) {
      return res.status(400).json({ msg: "Company name and role are required" });
    }

    const internship = new Internship({
      companyName,
      role,
      duration,
      stipend,
      location,
      description,
      requirements: Array.isArray(requirements) ? requirements : [],
      applyLink,
      postedBy: req.user.id
    });

    await internship.save();

    // Populate before sending
    const populatedInternship = await Internship.findById(internship._id).populate("postedBy", "name company jobRole");
    
    res.status(201).json({
      msg: "Internship posted successfully",
      internship: populatedInternship
    });
  } catch (err) {
    res.status(500).json({ message: "Error creating internship", error: err.message });
  }
};

// DELETE internship
exports.deleteInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);

    if (!internship) {
      return res.status(404).json({ msg: "Internship not found" });
    }

    if (internship.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ msg: "Not authorized to delete this internship" });
    }

    await Internship.findByIdAndDelete(req.params.id);
    res.json({ msg: "Internship deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting internship", error: err.message });
  }
};