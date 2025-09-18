const { getQdrantClient, generateEmbedding } = require("../config/database")
const { getModel } = require("../config/gemini")
const { v4: uuidv4 } = require("uuid")

const retryWithBackoff = async (fn, maxRetries = 3, baseDelay = 1000) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      if (error.message?.includes("503") || error.message?.includes("overloaded")) {
        if (attempt === maxRetries) throw error

        const delay = baseDelay * Math.pow(2, attempt - 1) + Math.random() * 1000
        console.log(`[v0] API overloaded, retrying in ${delay}ms (attempt ${attempt}/${maxRetries})`)
        await new Promise((resolve) => setTimeout(resolve, delay))
        continue
      }
      throw error
    }
  }
}

let lastApiCall = 0
const MIN_API_INTERVAL = 500 // 500ms between API calls

const rateLimitedApiCall = async (fn) => {
  const now = Date.now()
  const timeSinceLastCall = now - lastApiCall

  if (timeSinceLastCall < MIN_API_INTERVAL) {
    const waitTime = MIN_API_INTERVAL - timeSinceLastCall
    await new Promise((resolve) => setTimeout(resolve, waitTime))
  }

  lastApiCall = Date.now()
  return await fn()
}

const detectLanguage = (text) => {
  const lowerText = text.toLowerCase().trim()

  // First check for non-Latin scripts (most reliable)
  if (/[\u0900-\u097F]/.test(text)) return "hi" // Hindi
  if (/[\u0600-\u06FF]/.test(text)) return "ar" // Arabic/Urdu
  if (/[\u4e00-\u9fff]/.test(text)) return "zh" // Chinese
  if (/[\u3040-\u309f\u30a0-\u30ff]/.test(text)) return "ja" // Japanese
  if (/[\uac00-\ud7af]/.test(text)) return "ko" // Korean
  if (/[\u0400-\u04FF]/.test(text)) return "ru" // Russian

  // Enhanced English detection patterns
  const englishIndicators = [
    // Common English words that rarely appear in other languages
    "the",
    "and",
    "that",
    "have",
    "for",
    "not",
    "with",
    "you",
    "this",
    "but",
    "his",
    "from",
    "they",
    "she",
    "her",
    "been",
    "than",
    "its",
    "who",
    "did",
    "get",
    "may",
    "him",
    "old",
    "see",
    "now",
    "way",
    "could",
    "my",
    "than",
    "first",
    "been",
    "call",
    "who",
    "oil",
    "sit",
    "now",
    "find",
    "long",
    "down",
    "day",
    "get",
    "has",
    "him",
    "his",
    "how",
    "man",
    "new",
    "now",
    "old",
    "see",
    "two",
    "way",
    "who",
    "boy",
    "did",
    "its",
    "let",
    "put",
    "say",
    "she",
    "too",
    "use",
    // English question words
    "what",
    "where",
    "when",
    "why",
    "how",
    "which",
    "whose",
    // English auxiliary verbs
    "is",
    "are",
    "was",
    "were",
    "will",
    "would",
    "should",
    "could",
    "can",
    "do",
    "does",
    "did",
    // English articles and prepositions
    "a",
    "an",
    "in",
    "on",
    "at",
    "by",
    "to",
    "of",
    "it",
  ]

  // Count English indicators
  const words = lowerText.split(/\s+/)
  const englishScore = words.filter((word) => englishIndicators.includes(word)).length
  const englishRatio = englishScore / words.length

  // If high English ratio, it's likely English
  if (englishRatio > 0.3 || englishScore >= 3) {
    return "en"
  }

  // Language-specific patterns for other languages
  const languagePatterns = {
    spanish: ["el", "la", "los", "las", "un", "una", "es", "son", "está", "están", "por", "para", "con", "sin"],
    portuguese: ["o", "a", "os", "as", "um", "uma", "é", "são", "está", "estão", "por", "para", "com", "sem"],
    french: ["le", "la", "les", "un", "une", "est", "sont", "dans", "sur", "avec", "sans", "pour", "par"],
    german: ["der", "die", "das", "ein", "eine", "ist", "sind", "mit", "ohne", "für", "von", "zu", "auf"],
    italian: ["il", "la", "gli", "le", "un", "una", "è", "sono", "con", "senza", "per", "da", "su"],
    hindi: ["kya", "hai", "hum", "aap", "main", "yeh", "woh", "kaise", "kahan", "kyun"],
    urdu: ["kya", "hai", "hum", "aap", "main", "yeh", "woh", "kaise", "kahan", "kyun"],
  }

  // Score each language
  let maxScore = 0
  let detectedLang = "en"

  for (const [lang, patterns] of Object.entries(languagePatterns)) {
    const score = patterns.filter((pattern) => lowerText.includes(pattern)).length
    if (score > maxScore) {
      maxScore = score
      detectedLang =
        lang === "spanish"
          ? "es"
          : lang === "portuguese"
            ? "pt"
            : lang === "french"
              ? "fr"
              : lang === "german"
                ? "de"
                : lang === "italian"
                  ? "it"
                  : lang === "hindi"
                    ? "hi"
                    : lang === "urdu"
                      ? "ur"
                      : "en"
    }
  }

  // Default to English if no strong indicators found
  return maxScore > 0 ? detectedLang : "en"
}

const translateToEnglish = async (text, fromLang) => {
  if (fromLang === "en") return text

  try {
    return await retryWithBackoff(async () => {
      return await rateLimitedApiCall(async () => {
        const model = getModel()
        const translationPrompt = `Translate this ${fromLang} text to English. Return only the English translation:\n\n${text}`

        const result = await model.generateContent(translationPrompt)
        const translation = result.response.text().trim()

        console.log(`[v0] Translation: ${text} -> ${translation}`)
        return translation
      })
    })
  } catch (error) {
    console.error("Translation error:", error)
    return text // fallback to original text
  }
}

const askQuestion = async (req, res) => {
  try {
    const { message } = req.body
    console.log("req.body", req.body)

    if (!message) {
      return res.status(400).json({ error: "Message is required" })
    }

    const detectedLanguage = detectLanguage(message)
    let englishQuery = message

    // Only translate if it's clearly non-English and not a simple greeting
    const isSimpleGreeting = /^(hi|hello|hey|good morning|good afternoon|good evening)$/i.test(message.trim())

    if (detectedLanguage !== "en" && !isSimpleGreeting) {
      englishQuery = await translateToEnglish(message, detectedLanguage)
    }

    // Generate the query embedding for search
    const queryEmbedding = await generateEmbedding(englishQuery)
    const qdrantClient = getQdrantClient()

    const searchResults = await qdrantClient.search("news_articles", {
      vector: queryEmbedding,
      limit: 1,
      with_payload: ["content"], // Only fetch content field
      score_threshold: 0.7, // Higher threshold for better relevance
    })

    let context = ""
    let hasRelevantResults = false

    if (searchResults && searchResults.length > 0) {
      context = searchResults.map((result, index) => `Article ${index + 1}: ${result.payload.content}`).join("\n\n")
      hasRelevantResults = true
    }

    let systemPrompt = ""

    if (hasRelevantResults) {
      // Use context-based response when we have relevant database results
      systemPrompt = `You are a helpful news assistant.

Use only the provided context. If no relevant information exists, say "I don't have information about that" in the user's language.

Context:
${context}

Question: ${message}`
    } else {
      systemPrompt = `You are a helpful AI assistant. Answer the user's question naturally and helpfully. If the user greets you, respond warmly and ask how you can help. And give me the response in 55 words only dont give me too much response only 55 words
Question: ${message}`
    }

    // Set up streaming response
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Cache-Control",
    })

    try {
      await retryWithBackoff(async () => {
        return await rateLimitedApiCall(async () => {
          const model = getModel()
          const result = await model.generateContentStream(systemPrompt)

          let fullResponse = ""

          for await (const chunk of result.stream) {
            try {
              const chunkText = chunk.text()
              if (chunkText) {
                fullResponse += chunkText
                res.write(`data: ${JSON.stringify({ type: "text", content: chunkText })}\n\n`)
              }
            } catch (chunkError) {
              console.error("Chunk processing error:", chunkError)
              // Continue processing other chunks
              continue
            }
          }

          res.write(`data: ${JSON.stringify({ type: "done" })}\n\n`)
          res.end()
        })
      })
    } catch (streamError) {
      console.error("Streaming error:", streamError)
      if (!res.headersSent) {
        res.writeHead(200, {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Headers": "Cache-Control",
        })
      }

      const errorMessage =
        streamError.message?.includes("503") || streamError.message?.includes("overloaded")
          ? "Service is temporarily busy. Please try again in a moment."
          : "Failed to generate response"

      res.write(`data: ${JSON.stringify({ type: "error", message: errorMessage })}\n\n`)
      res.end()
    }
  } catch (error) {
    console.error("Error in askQuestion:", error)
    if (!res.headersSent) {
      res.status(500).json({ error: "Internal server error" })
    } else {
      res.write(`data: ${JSON.stringify({ type: "error", message: "Internal server error" })}\n\n`)
      res.end()
    }
  }
}

module.exports = { askQuestion }
