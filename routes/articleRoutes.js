const express = require("express")
const router = express.Router()
const { addArticle, getArticles, searchArticles } = require("../controllers/articleController")

// GET /api/articles - Get all articles
router.get("/", getArticles)

// POST /api/articles - Add new article
router.post("/", addArticle)

// POST /api/articles/search - Search articles
router.post("/search", searchArticles)

module.exports = router
