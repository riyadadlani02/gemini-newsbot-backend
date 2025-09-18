const { QdrantClient } = require("@qdrant/js-client-rest")
const { GoogleGenerativeAI } = require("@google/generative-ai")
const dotenv = require('dotenv')
dotenv.config()

let qdrantClient = null
let genAI = null
let embeddingModel = null

const initializeQdrant = async () => {
  try {
    // Initialize Qdrant client
    qdrantClient = new QdrantClient({
      url: process.env.QDRANT_URL || "https://34edccc0-9a17-4a0e-8168-5e25a705984d.europe-west3-0.gcp.cloud.qdrant.io",
      apiKey: process.env.QDRANT_API_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2Nlc3MiOiJtIn0.FUJrzOAG_vkTRP0xRA3oRFq7UR3Og3vafabIcmmSxT8",
    })

    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "AIzaSyDMkHiIGLRdSZI4xJ74DCLMLZ9MWYY85HU")
    embeddingModel = genAI.getGenerativeModel({ model: "text-embedding-004" })

    const collectionName = "news_articles"

    try {
      const collections = await qdrantClient.getCollections()
      const collectionExists = collections.collections.some((col) => col.name === collectionName)

      if (collectionExists) {
        console.log(`Collection ${collectionName} already exists, skipping creation`)
        return qdrantClient
      }
    } catch (error) {
      console.log("Error checking collections, proceeding with creation")
    }

    // Create the collection only if it doesn't exist
    await qdrantClient.createCollection(collectionName, {
      vectors: {
        size: 768, // text-embedding-004 produces 768-dimensional vectors
        distance: "Cosine",
      },
    })
    console.log("Qdrant collection created successfully")

    return qdrantClient
  } catch (error) {
    console.error("Error initializing Qdrant database:", error)
    throw error
  }
}

const getQdrantClient = () => {
  if (!qdrantClient) {
    throw new Error("Database not initialized. Call initializeQdrant first.")
  }
  
  return qdrantClient
}

const generateEmbedding = async (text) => {
  try {
    if (!embeddingModel) {
      if (!genAI) {
        genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "AIzaSyDMkHiIGLRdSZI4xJ74DCLMLZ9MWYY85HU")
      }
      embeddingModel = genAI.getGenerativeModel({ model: "text-embedding-004" })
    }

    const result = await embeddingModel.embedContent(text)
    return result.embedding.values
  } catch (error) {
    console.error("Error generating embedding:", error)
    throw error
  }
}

module.exports = {
  initializeQdrant,
  getQdrantClient,
  generateEmbedding,
}