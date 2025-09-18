const express = require("express")
const cors = require("cors")
const dotenv = require("dotenv")
const { initializeQdrant } = require("./config/database")
const chatRoutes = require("./routes/chatRoutes")
const articleRoutes = require("./routes/articleRoutes")
const { seedDatabase } = require("./scripts/seedArticles")
const { initializeGemini } = require("./config/gemini")
const path = require("path")
dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000
// initializeGemini()
// seedDatabase()
// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))


// Routes
app.use("/api/chat", chatRoutes)
app.use("/api/articles", articleRoutes)

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "News Chatbot API is running" })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: "Something went wrong!" })
})

async function initializeServices() {
  try {

    await initializeQdrant()

    initializeGemini()
  } catch (error) {
    console.error("Failed to initialize services:", error)
    process.exit(1)
  }
}

// Start server
async function startServer() {
  await initializeServices()

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`)
  })
}

startServer().catch(console.error)
