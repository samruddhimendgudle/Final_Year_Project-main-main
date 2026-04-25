const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth.middleware");
const { isAlumni } = require("../middlewares/role.middleware");
const { 
  getAllInternships, 
  getInternshipsByAlumni, 
  createInternship, 
  deleteInternship 
} = require("../controllers/internship.controller");

// GET all internships (public)
router.get("/", getAllInternships);

// GET internships posted by current alumni
router.get("/my-internships", auth, isAlumni, getInternshipsByAlumni);

// POST new internship (alumni only)
router.post("/", auth, isAlumni, createInternship);

// DELETE internship (alumni only)
router.delete("/:id", auth, isAlumni, deleteInternship);

module.exports = router;