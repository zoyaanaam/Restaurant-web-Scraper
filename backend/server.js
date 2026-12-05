
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { pathToFileURL } from "node:url";

import connectDB from "./config/db.js";
import ScrapedData from "./models/ScrapedData.js";
import authRoutes from "./routes/authRoutes.js";
import authMiddleware from "./middleware/authMiddleware.js";
import scrapeWebsite from "./services/scraper.js";

// Load environment variables
dotenv.config();

export const app = express();

// ===============================
// MIDDLEWARE
// ===============================

const allowedOrigins = [
  process.env.CLIENT_URL ? new URL(process.env.CLIENT_URL).origin : null,
  ...(process.env.NODE_ENV === "production" ? [] : ["http://localhost:5173"]),
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      callback(null, !origin || allowedOrigins.includes(origin));
    },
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

app.get("/health", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "unavailable",
    database: databaseConnected ? "connected" : "disconnected",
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

    if (typeof url !== "string" || !url.trim()) {
      return res.status(400).json({
        message: "Website URL is required",
      });
    }

    // Scrape the actual website
    const scrapedResult = await scrapeWebsite(url.trim());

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
    console.error("Scraping error:", error.code || error.name || "Unknown error");

    const statusCode = error.statusCode
      || (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT" ? 504 : 502);
    const message = error.statusCode
      ? error.message
      : error.code === "ECONNABORTED" || error.code === "ETIMEDOUT"
        ? "The website request timed out."
        : error.response
          ? `The website returned HTTP ${error.response.status}.`
          : "Could not connect to the website.";

    res.status(statusCode).json({
      message,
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

export async function startServer() {
  if (!process.env.JWT_SECRET?.trim()) {
    throw new Error(
      "JWT_SECRET is required. Configure it in the deployment environment."
    );
  }

  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port.");
  }

  await connectDB();

  const server = app.listen(port, "0.0.0.0", () => {
    console.log("--------------------------------");
    console.log("Web Scraper Backend Started");
    console.log(`Listening on port ${port}`);
    console.log(`Database: ${mongoose.connection.name}`);
    console.log("--------------------------------");
  });

  return server;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  startServer().catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exitCode = 1;
  });
}
