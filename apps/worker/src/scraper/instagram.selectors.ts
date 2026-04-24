// Instagram DOM selectors — isolated here for easy maintenance when Instagram updates their layout

export const SELECTORS = {
  // Profile header
  AVATAR: "img[data-testid='user-avatar'], header img[alt*='profile'], header section img",
  USERNAME: "h2[dir='auto'], header h2",
  BIO: "span[dir='auto'], header section span",

  // Stats (followers, following, posts)
  STATS_SECTION: "header section ul",
  STAT_ITEM: "header section ul li",

  // Posts grid on profile page
  POST_LINKS: "article a[href*='/p/']",
  POST_IMAGE: "img[decoding='auto'], article img",

  // Individual post page
  POST_CAPTION: "div[data-testid='post-comment-root'] span, h1[dir='auto']",
  POST_LIKES: "section span[aria-label*='like'], button span",

  // External link in bio
  BIO_LINK: "a[href*='l.instagram.com'], header a[target='_blank']",
} as const;

export const INSTAGRAM_BASE_URL = "https://www.instagram.com";
export const MAX_POSTS_TO_SCRAPE = 9; // First 3x3 grid
export const SCRAPE_TIMEOUT_MS = 30_000;
export const NAVIGATION_DELAY_MS = { min: 1500, max: 3500 };
export const POST_DELAY_MS = { min: 800, max: 2000 };
