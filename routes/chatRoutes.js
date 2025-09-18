const express = require("express")
const { askQuestion } = require("../controllers/chatController")

const router = express.Router()

// POST /api/chat/ask - Ask a question
router.post("/ask", askQuestion)



module.exports = router
