
import axios from "axios";
import * as cheerio from "cheerio";
import { lookup as dnsLookup } from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import { isIP } from "node:net";

const blockedIPv4Ranges = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
];

function ipv4ToNumber(address) {
  return address
    .split(".")
    .reduce((value, octet) => value * 256 + Number(octet), 0);
}

function isPublicIPv4(address) {
  const value = ipv4ToNumber(address);

  return !blockedIPv4Ranges.some(([network, prefix]) => {
    const mask = 2 ** (32 - prefix);
    return Math.floor(value / mask) === Math.floor(ipv4ToNumber(network) / mask);
  });
}

function expandIPv6(address) {
  const halves = address.toLowerCase().split("::");
  const parseHalf = (half) => (half ? half.split(":") : []);
  const left = parseHalf(halves[0]);
  const right = parseHalf(halves[1]);
  const groups = [...left, ...Array(8 - left.length - right.length).fill("0"), ...right];
  return groups.map((group) => Number.parseInt(group || "0", 16));
}

export function isPublicAddress(address) {
  const version = isIP(address);

  if (version === 4) {
    return isPublicIPv4(address);
  }

  if (version !== 6) {
    return false;
  }

  const groups = expandIPv6(address);
  const first = groups[0];
  const second = groups[1];

  if (first < 0x2000 || first > 0x3fff || first === 0x3fff || first === 0x2002) {
    return false;
  }

  if (
    first === 0x2001 &&
    (second <= 0x01ff || second === 0x0db8)
  ) {
    return false;
  }

  return true;
}

class ScraperError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = "ScraperError";
    this.statusCode = statusCode;
  }
}

async function getPublicTarget(websiteUrl) {
  let parsedUrl;

  try {
    parsedUrl = new URL(websiteUrl);
  } catch {
    throw new ScraperError("Please provide a valid public website URL.", 400);
  }

  if (
    !["http:", "https:"].includes(parsedUrl.protocol) ||
    parsedUrl.username ||
    parsedUrl.password
  ) {
    throw new ScraperError("Please provide a valid public website URL.", 400);
  }

  const hostname = parsedUrl.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".lan") ||
    hostname === "home.arpa"
  ) {
    throw new ScraperError("Private and internal network addresses are not allowed.", 400);
  }

  let addresses;

  if (isIP(hostname)) {
    addresses = [{ address: hostname, family: isIP(hostname) }];
  } else {
    try {
      addresses = await dnsLookup(hostname, { all: true, verbatim: true });
    } catch {
      throw new ScraperError("The website hostname could not be resolved.", 400);
    }
  }

  if (!addresses.length || addresses.some(({ address }) => !isPublicAddress(address))) {
    throw new ScraperError("Private and internal network addresses are not allowed.", 400);
  }

  const pinnedLookup = (requestedHostname, options, callback) => {
    if (typeof options === "function") {
      callback = options;
      options = {};
    }

    if (requestedHostname.toLowerCase() !== hostname) {
      callback(new Error("Unexpected hostname during DNS lookup."));
      return;
    }

    callback(
      null,
      options?.all ? addresses : addresses[0].address,
      options?.all ? undefined : addresses[0].family
    );
  };

  return {
    parsedUrl,
    agent:
      parsedUrl.protocol === "https:"
        ? new https.Agent({ lookup: pinnedLookup })
        : new http.Agent({ lookup: pinnedLookup }),
  };
}

const scrapeWebsite = async (websiteUrl) => {
  if (typeof websiteUrl !== "string" || !websiteUrl.trim()) {
    throw new ScraperError("Please provide a valid public website URL.", 400);
  }

  const { parsedUrl, agent } = await getPublicTarget(websiteUrl.trim());
  let response;

  try {
    response = await axios.get(parsedUrl.href, {
      timeout: 15000,
      maxRedirects: 0,
      maxContentLength: 5 * 1024 * 1024,
      proxy: false,
      httpAgent: agent,
      httpsAgent: agent,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; RestaurantWebScraper/1.0)",
      },
    });
  } finally {
    agent.destroy();
  }

  const contentType = response.headers["content-type"]
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  if (contentType && !["text/html", "application/xhtml+xml"].includes(contentType)) {
    throw new ScraperError("The website does not provide an HTML page to scrape.", 415);
  }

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
    url: parsedUrl.href,
    pageTitle,
    headings,
    links: [...new Set(links)],
    products,
  };
};

export default scrapeWebsite;
