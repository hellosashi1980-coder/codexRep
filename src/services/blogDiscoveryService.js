const URL_REGEX = /(https?:\/\/[^\s)\]]+)/gim;

const BLOG_DOMAIN_SCORES = new Map([
  ['medium.com', 4],
  ['dev.to', 4],
  ['hashnode.dev', 4],
  ['substack.com', 4],
  ['blog', 2]
]);

const sanitizeUrl = (url) => {
  try {
    const parsed = new URL(url.trim());
    parsed.hash = '';

    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach((param) => {
      parsed.searchParams.delete(param);
    });

    return parsed.toString();
  } catch {
    return null;
  }
};

const domainScore = (hostname) => {
  const host = hostname.toLowerCase();

  for (const [marker, score] of BLOG_DOMAIN_SCORES.entries()) {
    if (host.includes(marker)) {
      return score;
    }
  }

  return 1;
};

const looksLikeBlog = (urlObj) => {
  const host = urlObj.hostname.toLowerCase();
  const path = urlObj.pathname.toLowerCase();

  return (
    host.includes('blog') ||
    path.includes('/blog') ||
    host.includes('medium.com') ||
    host.includes('dev.to') ||
    host.includes('substack.com') ||
    host.includes('hashnode')
  );
};

export class BlogDiscoveryService {
  discover(videos) {
    const candidates = [];

    videos.forEach((video) => {
      const matches = video.description.match(URL_REGEX) || [];

      matches.forEach((rawUrl) => {
        const cleaned = sanitizeUrl(rawUrl);
        if (!cleaned) {
          return;
        }

        const urlObj = new URL(cleaned);
        if (!looksLikeBlog(urlObj)) {
          return;
        }

        const score = domainScore(urlObj.hostname) + Math.min(5, Math.floor(video.viewCount / 50000));

        candidates.push({
          url: cleaned,
          score,
          sourceVideoTitle: video.title,
          sourceVideoUrl: video.url,
          publishedAt: video.publishedAt
        });
      });
    });

    const uniqueByUrl = new Map();

    candidates.forEach((item) => {
      const existing = uniqueByUrl.get(item.url);
      if (!existing || item.score > existing.score) {
        uniqueByUrl.set(item.url, item);
      }
    });

    return [...uniqueByUrl.values()].sort((a, b) => b.score - a.score);
  }
}
