// backend/src/controllers/mockinterview.controller.js
const { GoogleGenerativeAI } = require("@google/generative-ai");

function getModel() {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GENAI_API_KEY;
  if (!apiKey) return null;
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || "gemini-2.0-flash" });
}

function extractJson(text) {
  const cleaned = text.replace(/```json|```/gi, "").trim();
  try { return JSON.parse(cleaned); } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) { try { return JSON.parse(match[0]); } catch { return null; } }
    return null;
  }
}

// POST /api/mockinterview/start
// body: { company, role, difficulty }
exports.startInterview = async (req, res) => {
  try {
    const { company, role, difficulty = "medium" } = req.body;
    if (!company || !role) {
      return res.status(400).json({ msg: "Company and role are required" });
    }

    const model = getModel();
    if (!model) {
      return res.status(500).json({ msg: "Gemini API key not configured" });
    }

    const prompt = `You are conducting a technical placement interview for ${company} for the role of ${role}. 
Difficulty level: ${difficulty}.

Generate the FIRST interview question. It should be appropriate for a fresher/campus placement at ${company}.
For product companies like Google/Amazon/Microsoft, focus on DSA/problem solving.
For service companies like TCS/Infosys/Wipro, focus on conceptual CS questions, SQL, or basic coding.

Respond ONLY with valid JSON (no markdown, no backticks):
{
  "question": "the interview question text",
  "questionType": "coding|conceptual|behavioral|system_design",
  "hint": "a small hint to guide the candidate (1 sentence)",
  "questionNumber": 1,
  "totalQuestions": 5
}`;

    const result = await model.generateContent(prompt);
    const raw = result.response.text();
    const parsed = extractJson(raw);

    if (!parsed) {
      return res.status(500).json({ msg: "Failed to generate question" });
    }

    res.json({
      question: parsed.question,
      questionType: parsed.questionType,
      hint: parsed.hint,
      questionNumber: 1,
      totalQuestions: 5,
      company,
      role,
      difficulty
    });
  } catch (err) {
    console.error("Mock interview start error:", err);
    res.status(500).json({ msg: "Failed to start interview", error: err.message });
  }
};

// POST /api/mockinterview/answer
// body: { company, role, difficulty, questionNumber, question, questionType, answer, conversationHistory }
exports.submitAnswer = async (req, res) => {
  try {
    const {
      company, role, difficulty,
      questionNumber, question, questionType,
      answer, conversationHistory = []
    } = req.body;

    if (!answer || !question) {
      return res.status(400).json({ msg: "Question and answer are required" });
    }

    const model = getModel();
    if (!model) return res.status(500).json({ msg: "Gemini not configured" });

    const isLastQuestion = questionNumber >= 5;

    const evalPrompt = `You are evaluating a placement interview answer for ${company}, role: ${role}, difficulty: ${difficulty}.

Question (${questionType}): "${question}"
Candidate's Answer: "${answer}"

Evaluate this answer and ${isLastQuestion ? "since this is the LAST question, do NOT generate a next question" : "generate the NEXT interview question"}.

Respond ONLY with valid JSON:
{
  "score": <number 0-10>,
  "feedback": "<2-3 sentences of constructive feedback on their answer>",
  "idealAnswer": "<brief ideal answer or key points they should have mentioned (2-3 sentences)>",
  ${!isLastQuestion ? `
  "nextQuestion": "<the next interview question>",
  "nextQuestionType": "coding|conceptual|behavioral|system_design",
  "nextHint": "<a small hint for the next question>"
  ` : `
  "nextQuestion": null,
  "nextQuestionType": null,
  "nextHint": null
  `}
}`;

    const result = await model.generateContent(evalPrompt);
    const raw = result.response.text();
    const parsed = extractJson(raw);

    if (!parsed) {
      return res.status(500).json({ msg: "Failed to evaluate answer" });
    }

    res.json({
      score: parsed.score,
      feedback: parsed.feedback,
      idealAnswer: parsed.idealAnswer,
      nextQuestion: parsed.nextQuestion,
      nextQuestionType: parsed.nextQuestionType,
      nextHint: parsed.nextHint,
      questionNumber: questionNumber + 1,
      isComplete: isLastQuestion
    });
  } catch (err) {
    console.error("Mock interview answer error:", err);
    res.status(500).json({ msg: "Failed to evaluate answer", error: err.message });
  }
};

// POST /api/mockinterview/end
// body: { company, role, scores, questions, answers }
exports.endInterview = async (req, res) => {
  try {
    const { company, role, difficulty, scores = [], questions = [], answers = [] } = req.body;

    const model = getModel();
    if (!model) {
      // Return basic report without AI
      const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      return res.json({
        overallScore: avg,
        grade: avg >= 8 ? "Excellent" : avg >= 6 ? "Good" : avg >= 4 ? "Average" : "Needs Improvement",
        strengths: ["Attempted all questions"],
        improvements: ["Practice more"],
        verdict: avg >= 6 ? "Likely to Clear" : "Needs More Preparation",
        studyPlan: ["Practice DSA", "Review CS fundamentals"]
      });
    }

    const avg = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : 0;

    const summaryPrompt = `You conducted a placement interview for ${company} (role: ${role}, difficulty: ${difficulty}).

The candidate answered ${questions.length} questions.
Average score: ${avg}/10
Individual scores: ${scores.join(", ")}

Questions asked: ${questions.slice(0, 5).join(" | ")}

Generate a final interview report. Respond ONLY with valid JSON:
{
  "overallScore": ${avg},
  "grade": "Excellent|Good|Average|Needs Improvement",
  "verdict": "Strong Hire|Hire|Maybe|No Hire",
  "strengths": ["strength1", "strength2", "strength3"],
  "improvements": ["area1", "area2", "area3"],
  "studyPlan": ["specific topic to study 1", "specific topic 2", "specific topic 3", "specific topic 4"],
  "encouragement": "a personalized motivational message (2 sentences)"
}`;

    const result = await model.generateContent(summaryPrompt);
    const raw = result.response.text();
    const parsed = extractJson(raw);

    if (!parsed) {
      const avgNum = parseFloat(avg);
      return res.json({
        overallScore: avgNum,
        grade: avgNum >= 8 ? "Excellent" : avgNum >= 6 ? "Good" : avgNum >= 4 ? "Average" : "Needs Improvement",
        verdict: avgNum >= 7 ? "Strong Hire" : avgNum >= 5 ? "Hire" : avgNum >= 3 ? "Maybe" : "No Hire",
        strengths: ["Attempted all questions", "Showed effort"],
        improvements: ["Practice more problems", "Study fundamentals deeper"],
        studyPlan: ["LeetCode Easy problems", "CS fundamentals", "System design basics"],
        encouragement: "Keep practicing! Every interview makes you better."
      });
    }

    res.json(parsed);
  } catch (err) {
    console.error("Mock interview end error:", err);
    res.status(500).json({ msg: "Failed to generate report", error: err.message });
  }
};