
import mongoose from "mongoose";

const scrapedDataSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    url: {
      type: String,
      required: true,
      trim: true,
    },

    pageTitle: {
      type: String,
      required: true,
    },

    scrapedDate: {
      type: Date,
      default: Date.now,
    },

    headings: {
      type: [String],
      default: [],
    },

    links: {
      type: [String],
      default: [],
    },

    products: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: "scraped_data",
  }
);

const ScrapedData = mongoose.model(
  "ScrapedData",
  scrapedDataSchema
);

export default ScrapedData;
