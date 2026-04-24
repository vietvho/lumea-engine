import axios from "axios";
import { HttpsProxyAgent } from "https-proxy-agent";
import type { ScrapeResult, InstagramPost } from "@lumea/types";
import {
  INSTAGRAM_BASE_URL,
  MAX_POSTS_TO_SCRAPE,
} from "./instagram.selectors.js";

// ─── Configuration ────────────────────────────────────────────────────────────

const USER_AGENTS = [
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1",
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_2_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
];

function getRandomUserAgent(): string {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)] || USER_AGENTS[0]!;
}

function getProxyAgent() {
  const proxyStr = process.env.SCRAPER_PROXIES;
  if (!proxyStr) return undefined;
  
  const proxies = proxyStr.split(",").map(p => p.trim()).filter(Boolean);
  if (proxies.length === 0) return undefined;
  
  const proxyUrl = proxies[Math.floor(Math.random() * proxies.length)];
  if (!proxyUrl) return undefined;
  
  return new HttpsProxyAgent(proxyUrl);
}

// ─── Main Scraper ─────────────────────────────────────────────────────────────

/**
 * Scrapes an Instagram profile using the web_profile_info API.
 * This is more reliable than parsing the HTML as Instagram frequently changes its DOM structure
 * and obfuscates JSON in hydrated script tags.
 */
export async function scrapeInstagramProfile(
  handle: string
): Promise<ScrapeResult> {
  const cleanHandle = handle.replace(/^@/, "").toLowerCase().trim();
  const apiUrl = `https://i.instagram.com/api/v1/users/web_profile_info/?username=${cleanHandle}`;

  console.log(`[Scraper] Starting API-based scrape for @${cleanHandle}`);

  try {
    const agent = getProxyAgent();
    const response = await axios.get(apiUrl, {
      headers: {
        "User-Agent": getRandomUserAgent(),
        "Accept": "*/*",
        "Accept-Language": "en-US,en;q=0.5",
        "X-IG-App-ID": "936619743392459", // Standard Instagram Web App ID
        "X-ASBD-ID": "129477",
        "X-IG-WWW-Claim": "0",
        "Origin": "https://www.instagram.com",
        "Referer": `${INSTAGRAM_BASE_URL}/${cleanHandle}/`,
        "Sec-Fetch-Dest": "empty",
        "Sec-Fetch-Mode": "cors",
        "Sec-Fetch-Site": "same-site",
      },
      httpsAgent: agent,
      timeout: 20000,
      validateStatus: (status) => status === 200 || status === 404,
    });

    if (response.status === 404) {
      throw new Error("NOT_FOUND: Profile not found");
    }

    const user = response.data.data?.user;
    if (!user) {
      throw new Error("BLOCK: API returned success but no user data found. Instagram might be challenging the request.");
    }

    console.log(`[Scraper] Successfully extracted data from API for @${cleanHandle}`);

    const posts: InstagramPost[] = (user.edge_owner_to_timeline_media?.edges || [])
      .slice(0, MAX_POSTS_TO_SCRAPE)
      .map((edge: any) => ({
        imageUrl: edge.node.display_url,
        caption: edge.node.edge_media_to_caption?.edges?.[0]?.node?.text || "",
        url: `${INSTAGRAM_BASE_URL}/p/${edge.node.shortcode}/`,
      }));

    return {
      handle: cleanHandle,
      username: user.full_name || user.username || cleanHandle,
      bio: user.biography || "",
      avatarUrl: user.profile_pic_url_hd || user.profile_pic_url || "",
      followerCount: user.edge_followed_by?.count,
      externalLinks: user.external_url ? [user.external_url] : [],
      recentPosts: posts,
      scrapedAt: new Date().toISOString(),
    };

  } catch (error: any) {
    if (error.response?.status === 429) {
      console.error(`[Scraper] Rate limited by Instagram for @${cleanHandle}`);
      throw new Error("RATE_LIMIT: Instagram is rate limiting requests.");
    }
    
    console.error(`[Scraper] API scrape failed for @${cleanHandle}:`, error.message);
    throw error;
  }
}
