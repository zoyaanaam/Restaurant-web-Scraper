
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import ScrapedData from "./models/ScrapedData.js";
import authRoutes from "./routes/authRoutes.js";
import authMiddleware from "./middleware/authMiddleware.js";
import scrapeWebsite from "./services/scraper.js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ===============================
// MIDDLEWARE
// ===============================

const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Authentication routes
app.use("/api/auth", authRoutes);

// Protect all scraping routes
app.use("/api/scrapes", authMiddleware);

// ===============================
// HOME ROUTE
// ===============================

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Web Scraper API is running!",
  });
});

// ===============================
// GET ALL SCRAPED RECORDS
// ===============================

app.get("/api/scrapes", async (req, res) => {
  try {
    const records = await ScrapedData.find({
      owner: req.user.id,
    }).sort({ scrapedDate: -1 });

    res.status(200).json(records);
  } catch (error) {
    console.error("Fetch records error:", error);

    res.status(500).json({
      message: "Failed to fetch records",
    });
  }
});

// ===============================
// GET SINGLE SCRAPED RECORD
// ===============================

app.get("/api/scrapes/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid record ID",
      });
    }

    const record = await ScrapedData.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!record) {
      return res.status(404).json({
        message: "Record not found",
      });
    }

    res.status(200).json(record);
  } catch (error) {
    console.error("Fetch single record error:", error);

    res.status(500).json({
      message: "Failed to fetch record",
    });
  }
});

// ===============================
// SAVE SCRAPED RECORD
// ===============================


app.post("/api/scrapes", async (req, res) => {
  try {
    const { url } = req.body || {};

    if (!url) {
      return res.status(400).json({
        message: "Website URL is required",
      });
    }

    // Scrape the actual website
    const scrapedResult = await scrapeWebsite(url);

    // Save scraped information in MongoDB
    const record = await ScrapedData.create({
      owner: req.user.id,
      url: scrapedResult.url,
      pageTitle: scrapedResult.pageTitle,
      headings: scrapedResult.headings,
      links: scrapedResult.links,
      products: scrapedResult.products,
    });

    res.status(201).json({
      message: "Website scraped and saved successfully!",
      record,
    });

  } catch (error) {
    console.error("Scraping error:", error.message);

    res.status(500).json({
      message: "Failed to scrape website",
      error: error.message,
    });
  }
});

// ===============================
// DELETE SCRAPED RECORD
// ===============================

app.delete("/api/scrapes/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid record ID",
      });
    }

    const record = await ScrapedData.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!record) {
      return res.status(404).json({
        message: "Record not found",
      });
    }

    res.status(200).json({
      message: "Record deleted successfully",
    });
  } catch (error) {
    console.error("Delete record error:", error);

    res.status(500).json({
      message: "Failed to delete record",
    });
  }
});

// ===============================
// START SERVER
// ===============================

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log("--------------------------------");
      console.log("Web Scraper Backend Started");
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`Database: ${mongoose.connection.name}`);
      console.log("--------------------------------");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
