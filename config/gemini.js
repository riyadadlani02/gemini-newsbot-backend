const { GoogleGenerativeAI } = require("@google/generative-ai")
const dotenv = require("dotenv")
dotenv.config()
let genAI = null
let model = null

const initializeGemini = () => {
  try {
    const apiKey = process.env.GEMINI_API_KEY || "AIzaSyDMkHiIGLRdSZI4xJ74DCLMLZ9MWYY85HU"
    console.log("apiKey", apiKey)

    if (!apiKey) {
      throw new Error("GEMINI_API_KEY not found in environment variables")
    }

    genAI = new GoogleGenerativeAI(apiKey)
    model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" })

    console.log("Gemini AI initialized successfully")
    return model
  } catch (error) {
    console.error("Error initializing Gemini:", error)
    throw error
  }
}

const getModel = () => {
  if (!model) {
    throw new Error("Gemini not initialized. Call initializeGemini first.")
  }
  console.log("model", model)

  return model
}

module.exports = {
  initializeGemini,
  getModel,
}
