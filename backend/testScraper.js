
import scrapeWebsite from "./services/scraper.js";

const test = async () => {
  try {
    const result = await scrapeWebsite("https://www.scrapingcourse.com/ecommerce/");
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("Scraping failed:", error.message);
  }
};

test();
