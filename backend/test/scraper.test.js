import assert from "node:assert/strict";
import test from "node:test";
import { isPublicAddress } from "../services/scraper.js";
import scrapeWebsite from "../services/scraper.js";

test("allows public IPv4 and IPv6 destinations", () => {
  assert.equal(isPublicAddress("93.184.216.34"), true);
  assert.equal(isPublicAddress("2001:4860:4860::8888"), true);
});

test("rejects private, reserved, and local destinations", () => {
  for (const address of [
    "127.0.0.1",
    "10.1.2.3",
    "100.64.0.1",
    "169.254.1.1",
    "172.20.1.1",
    "192.168.1.1",
    "198.18.0.1",
    "224.0.0.1",
    "::1",
    "fc00::1",
    "fe80::1",
    "2001:db8::1",
    "::ffff:192.168.1.1",
  ]) {
    assert.equal(isPublicAddress(address), false, address);
  }
});

test("rejects invalid schemes and local URLs before making a request", async () => {
  await assert.rejects(scrapeWebsite("file:///etc/passwd"), {
    statusCode: 400,
  });
  await assert.rejects(scrapeWebsite("http://localhost/"), {
    statusCode: 400,
  });
  await assert.rejects(scrapeWebsite("http://127.0.0.1/"), {
    statusCode: 400,
  });
  await assert.rejects(scrapeWebsite("http://[::1]/"), {
    statusCode: 400,
  });
  await assert.rejects(scrapeWebsite("http://service.internal/"), {
    statusCode: 400,
  });
});
