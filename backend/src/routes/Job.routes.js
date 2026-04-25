const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth.middleware");
const { isAlumni } = require("../middlewares/role.middleware");
const { 
  getAllJobs, 
  getJobsByAlumni, 
  createJob, 
  deleteJob 
} = require("../controllers/job.controller");

// GET all jobs (public)
router.get("/", getAllJobs);

// GET jobs posted by current alumni
router.get("/my-jobs", auth, isAlumni, getJobsByAlumni);

// POST new job (alumni only)
router.post("/", auth, isAlumni, createJob);

// DELETE job (alumni only)
router.delete("/:id", auth, isAlumni, deleteJob);

module.exports = router;