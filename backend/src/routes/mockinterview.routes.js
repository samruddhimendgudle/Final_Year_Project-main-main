// backend/src/routes/mockinterview.routes.js
const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth.middleware");
const { startInterview, submitAnswer, endInterview } = require("../controllers/mockinterview.controller");

router.post("/start", auth, startInterview);
router.post("/answer", auth, submitAnswer);
router.post("/end", auth, endInterview);

module.exports = router;