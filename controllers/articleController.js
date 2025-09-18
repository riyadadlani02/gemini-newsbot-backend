const { getQdrantClient, generateEmbedding } = require("../config/database")
const { v4: uuidv4 } = require("uuid")

const addArticle = async (req, res) => {
  try {
    const { title, content, author, date, tags, category } = req.body

    if (!title || !content) {
      return res.status(400).json({ error: "Title and content are required" })
    }

    const qdrantClient = getQdrantClient()
    const articleId = uuidv4()

    const embedding = await generateEmbedding(content)

    await qdrantClient.upsert("news_articles", {
      wait: true,
      points: [
        {
          id: articleId,
          vector: embedding,
          payload: {
            title: title,
            content: content,
            author: author || "",
            date: date || new Date().toISOString(),
            tags: tags || "",
            category: category || "",
            articleId: articleId,
          },
        },
      ],
    })

    res.json({
      message: "Article added successfully",
      articleId: articleId,
    })
  } catch (error) {
    console.error("Error adding article:", error)
    res.status(500).json({ error: "Failed to add article" })
  }
}

const getArticles = async (req, res) => {
  try {
    const qdrantClient = getQdrantClient()

    // Get all points from the collection including vectors
    const result = await qdrantClient.scroll("news_articles", {
      limit: 100,
      with_payload: true, // Keep this to get the payload
      with_vector: true,  // Set this to true to include the vectors
    })

    const articles = result.points.map((point) => ({
      id: point.id,
      ...point.payload,
      vector: point.vector,  // Add the vector to the response
    }))
    

    res.json({
      articles: articles,
      total: articles.length,
    })
  } catch (error) {
    console.error("Error retrieving articles:", error)
    res.status(500).json({ error: "Failed to retrieve articles" })
  }
}


const searchArticles = async (req, res) => {
  try {
    const { query, limit = 10 } = req.body

    if (!query) {
      return res.status(400).json({ error: "Search query is required" })
    }

    const qdrantClient = getQdrantClient()
    const queryEmbedding = await generateEmbedding(query)

    const searchResult = await qdrantClient.search("news_articles", {
      vector: queryEmbedding,
      limit: Number.parseInt(limit),
      with_payload: true,
      with_vector: false,
    })

    const articles = searchResult.map((result) => ({
      id: result.id,
      score: result.score,
      ...result.payload,
    }))

    res.json({
      articles: articles,
      query: query,
      total: articles.length,
    })
  } catch (error) {
    console.error("Error searching articles:", error)
    res.status(500).json({ error: "Failed to search articles" })
  }
}

module.exports = {
  addArticle,
  getArticles,
  searchArticles,
}
