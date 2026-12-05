
import axios from "axios";
import * as cheerio from "cheerio";

const isPublicWebsite = (url) => {
  try {
    const parsedUrl = new URL(url);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return false;
    }

    const hostname = parsedUrl.hostname.toLowerCase();

    // Block local and private network destinations
    if (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname.endsWith(".local") ||
      hostname === "127.0.0.1" ||
      hostname === "::1" ||
      hostname.startsWith("10.") ||
      hostname.startsWith("192.168.") ||
      hostname.startsWith("169.254.") ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(hostname)
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
};

const scrapeWebsite = async (websiteUrl) => {
  if (!isPublicWebsite(websiteUrl)) {
    throw new Error("Please provide a valid public website URL.");
  }

  const response = await axios.get(websiteUrl, {
    timeout: 15000,
    maxRedirects: 0,
    maxContentLength: 5 * 1024 * 1024,
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; RestaurantWebScraper/1.0)",
    },
  });

  const $ = cheerio.load(response.data);

  // Remove elements that don't contain useful page content
  $("script, style, noscript, iframe, svg").remove();

  // Extract page title
  const pageTitle = $("title").first().text().trim() || "Untitled Page";

  // Extract headings
  const headings = $("h1, h2, h3")
    .map((_, element) => $(element).text().trim())
    .get()
    .filter(Boolean);

  // Extract links and convert relative URLs into absolute URLs
  const links = $("a[href]")
    .map((_, element) => {
      try {
        return new URL($(element).attr("href"), websiteUrl).href;
      } catch {
        return null;
      }
    })
    .get()
    .filter(Boolean);

  // Extract possible restaurant menu items
  const products = [];

  $(".menu-item, .dish, .product, [itemprop='menuItem']").each(
    (_, element) => {
      const item = $(element);

      const name =
        item.find("h2, h3, h4, .name, .title").first().text().trim() ||
        item.attr("data-name");

      const price = item
        .find(".price, [itemprop='price']")
        .first()
        .text()
        .trim();

      const description = item
        .find(".description, p")
        .first()
        .text()
        .trim();

      if (name) {
        products.push({
          name,
          price: price || "Not available",
          description: description || "No description available",
        });
      }
    }
  );

  return {
    url: websiteUrl,
    pageTitle,
    headings,
    links: [...new Set(links)],
    products,
  };
};

export default scrapeWebsite;
