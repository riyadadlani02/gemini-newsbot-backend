const { initializeQdrant } = require("../config/database")
const { addArticle } = require("../controllers/articleController")

// Sample news articles for testing
const sampleArticles = [
  {
    title: "The Rise of 5G Networks: Revolutionizing Connectivity",
    content:
      "5G networks represent the next major evolution in mobile communication, offering faster speeds, lower latency, and greater connectivity compared to previous generations. With 5G, users can experience download speeds up to 100 times faster than 4G, enabling seamless streaming, real-time gaming, and faster data transfer. Beyond consumer benefits, 5G is set to transform industries by enabling the Internet of Things (IoT) at an unprecedented scale. Smart homes, connected cars, and industrial automation will thrive under the enhanced bandwidth and responsiveness provided by 5G. For example, in healthcare, 5G can enable remote surgeries and real-time patient monitoring using connected devices, while autonomous vehicles will rely on ultra-low latency to communicate with one another and traffic infrastructure in real time. However, the rollout of 5G also presents several challenges, including the need for substantial infrastructure investment and overcoming regulatory hurdles in different regions. There are concerns regarding privacy and security as well, as more devices become interconnected. Additionally, the rollout of 5G will require widespread collaboration between telecom companies, governments, and technology developers. Despite these challenges, the transformative potential of 5G cannot be overstated. As it continues to expand globally, 5G is expected to drive advancements in various fields, including healthcare, transportation, entertainment, and urban development.",
    author: "Telecom Tech",
    date: "2024-02-17",
    tags: "5G, connectivity, technology",
    category: "Technology",
  },
  {
    title: "The Impact of Artificial Intelligence on Creative Industries",
    content:
      "Artificial Intelligence (AI) is no longer confined to industries like finance and healthcare. It is increasingly making its way into the creative industries, transforming the way art, music, literature, and design are produced. AI tools are being used by musicians to compose original pieces, by visual artists to create digital art, and by writers to assist in generating stories or even poetry. For example, AI algorithms can analyze millions of data points to create music in specific genres or styles, often indistinguishable from compositions written by humans. In visual arts, AI systems are being trained to generate unique artwork or assist artists in their creative process. Some AI tools allow users to input a few parameters, such as color palettes or themes, and the AI generates original works of art based on those inputs. In writing, AI-powered tools like GPT-4 and other language models can assist writers in brainstorming ideas, creating outlines, or drafting entire passages of text. While AI's role in the creative process raises questions about authorship and originality, many creatives are embracing AI as a tool to enhance their work rather than replace it. For example, artists can use AI to speed up repetitive tasks or explore new creative possibilities they might not have otherwise considered. However, the integration of AI into creative fields also brings up concerns about job displacement and whether machines will eventually replace human creativity. The future of AI in creative industries remains an exciting, yet uncertain, frontier.",
    author: "CreativeTech Review",
    date: "2024-02-18",
    tags: "AI, creativity, technology",
    category: "Technology",
  },
  {
    title: "The Role of Blockchain in Digital Identity Management",
    content:
      "Blockchain technology is increasingly being considered a game-changer for digital identity management, offering a secure and transparent way for individuals to control and share their personal information. In a traditional identity management system, personal data is stored in centralized databases controlled by governments, banks, or other institutions. However, these systems are vulnerable to data breaches and identity theft. Blockchain offers a decentralized solution where personal information can be securely stored and shared only with authorized parties, eliminating the need for intermediaries. With blockchain, users can create a digital identity that is verifiable, secure, and under their control. This could revolutionize sectors such as finance, healthcare, and even voting systems, where identity verification is critical. In healthcare, for example, blockchain can securely store medical records, allowing patients to control who has access to their data. In finance, blockchain can enable more secure digital wallets and transactions. Blockchain-based identity systems also promise to reduce fraud by providing immutable proof of identity that cannot be altered or falsified. Furthermore, blockchain can simplify and speed up the verification process for things like online transactions, e-commerce, and even job applications. Despite its promise, widespread adoption of blockchain for digital identity management faces hurdles, including regulatory compliance, user adoption, and ensuring privacy protections. Nonetheless, as the technology matures, blockchain has the potential to transform the way we manage and protect personal data online.",
    author: "Blockchain Innovations",
    date: "2024-02-19",
    tags: "blockchain, digital identity, security",
    category: "Technology",
  },
  {
    title: "The Future of Electric Vehicles in a Sustainable World",
    content:
      "Electric vehicles (EVs) are rapidly gaining popularity as a cleaner, more sustainable alternative to traditional internal combustion engine vehicles. As concerns about climate change and air pollution continue to grow, EVs offer a solution to reduce greenhouse gas emissions, improve air quality, and reduce dependence on fossil fuels. The development of EV technology has advanced significantly in recent years, with longer battery ranges, faster charging times, and more affordable prices making them increasingly accessible to the general public. Additionally, governments around the world are implementing policies and incentives to encourage the adoption of EVs, such as tax rebates, subsidies, and the construction of charging infrastructure. The rise of electric vehicles is also driving innovation in related industries, such as battery manufacturing and renewable energy. For example, the use of solid-state batteries and fast-charging technologies promises to further extend the driving range and reduce charging times, making EVs even more convenient for consumers. Furthermore, the shift to electric vehicles is closely linked with the adoption of renewable energy sources. EVs paired with solar energy systems can create a truly sustainable and off-grid transportation solution. However, there are still challenges that need to be addressed before electric vehicles can achieve widespread adoption. These include the need for more charging stations, the environmental impact of battery production, and the recycling of used batteries. Despite these challenges, the future of electric vehicles looks bright, with advancements in technology and policy supporting their growth in the global market.",
    author: "GreenTech Report",
    date: "2024-02-20",
    tags: "electric vehicles, sustainability, technology",
    category: "Technology",
  },
  {
    title: "The Potential of Autonomous Delivery Robots in Urban Environments",
    content:
      "Autonomous delivery robots are quickly becoming an integral part of the future of urban logistics. These small, self-driving robots are designed to transport goods over short distances, usually in urban or suburban areas, and are capable of navigating sidewalks and streets autonomously using sensors, cameras, and AI algorithms. The main benefit of autonomous delivery robots is their ability to reduce congestion and emissions by replacing traditional delivery vehicles, which are often large and contribute to traffic and air pollution. These robots can carry packages ranging from food deliveries to small parcels, providing a faster and more efficient alternative to traditional delivery methods. In urban environments, where traffic congestion and parking are common challenges, autonomous robots can travel at ground level and avoid the need for costly infrastructure like dedicated lanes. Additionally, they offer a more affordable and energy-efficient solution, as they typically operate using electric power and require minimal human intervention. However, there are several hurdles to overcome before autonomous delivery robots can achieve widespread adoption. Regulatory challenges are significant, as cities need to implement new laws and infrastructure to accommodate these robots. There are also concerns about safety, as autonomous robots must navigate around pedestrians, cyclists, and other obstacles in crowded environments. Public acceptance of these robots is also a consideration, as some may be concerned about the privacy implications or the potential for job displacement. Despite these challenges, the potential of autonomous delivery robots to transform urban logistics is immense, and as technology improves, these robots are likely to become a common sight in cities around the world.",
    author: "Urban Mobility Insights",
    date: "2024-02-21",
    tags: "autonomous robots, delivery, urban logistics",
    category: "Technology",
  },
  {
    title: "The Future of Artificial Intelligence in Financial Services",
    content:
      "Artificial Intelligence (AI) is making profound changes to the financial services industry, with banks, insurance companies, and investment firms increasingly relying on AI to streamline operations, improve customer service, and enhance decision-making. AI algorithms are being used to analyze vast amounts of financial data, providing insights that were previously difficult or impossible to obtain. In banking, AI is used for fraud detection, credit scoring, and risk management. Machine learning models can analyze transaction patterns in real time and flag suspicious activities, helping financial institutions prevent fraud before it happens. AI is also transforming customer service with the rise of chatbots and virtual assistants, which can answer customer inquiries, process transactions, and provide personalized financial advice. These AI systems are available 24/7, improving customer satisfaction and reducing operational costs. In investment management, AI-driven robo-advisors are democratizing financial advice by providing low-cost, personalized investment strategies for individual investors. These systems analyze market data and make investment recommendations based on an individual’s risk profile and financial goals. In insurance, AI is being used to assess claims, detect fraud, and improve underwriting processes, allowing insurers to offer more tailored policies and faster claims resolution. Despite the many advantages of AI in financial services, there are concerns regarding data privacy, algorithmic bias, and the need for robust regulation. As AI continues to evolve, its role in financial services will likely expand, creating new opportunities for innovation, efficiency, and customer-centric solutions.",
    author: "FinTech Journal",
    date: "2024-02-22",
    tags: "AI, financial services, innovation",
    category: "Technology",
  }
];







const seedDatabase = async () => {
  try {
    console.log("Initializing database...")
    await initializeQdrant()

    console.log("Adding sample articles...")
    for (const article of sampleArticles) {
      // Simulate the request object for addArticle function
      const req = { body: article }
      const res = {
        json: (data) => console.log("Added:", data.message || data),
        status: (code) => ({
          json: (data) => console.log(`Error (${code}):`, data),
        }),
      }

      await addArticle(req, res)
      await new Promise((resolve) => setTimeout(resolve, 100))
    }

    console.log("Database seeded successfully!")
  } catch (error) {
    console.error("Error seeding database:", error)
  }
}

// Run if called directly
if (require.main === module) {
  seedDatabase()
}

module.exports = { seedDatabase }
