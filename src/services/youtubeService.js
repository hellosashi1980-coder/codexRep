const YOUTUBE_BASE = 'https://www.googleapis.com/youtube/v3';

const buildSearchParams = (params) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  });
  return query.toString();
};

const fetchJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`YouTube API request failed (${response.status}): ${body}`);
  }
  return response.json();
};

export class YouTubeService {
  constructor({ apiKey, channelId, searchQuery, maxVideos }) {
    this.apiKey = apiKey;
    this.channelId = channelId;
    this.searchQuery = searchQuery;
    this.maxVideos = maxVideos;
  }

  async getLatestVideos() {
    const searchParams = {
      key: this.apiKey,
      part: 'snippet',
      order: 'date',
      type: 'video',
      maxResults: this.maxVideos
    };

    if (this.channelId) {
      searchParams.channelId = this.channelId;
    }

    if (this.searchQuery) {
      searchParams.q = this.searchQuery;
    }

    const searchUrl = `${YOUTUBE_BASE}/search?${buildSearchParams(searchParams)}`;
    const searchResult = await fetchJson(searchUrl);
    const videoIds = (searchResult.items || []).map((item) => item.id?.videoId).filter(Boolean);

    if (videoIds.length === 0) {
      return [];
    }

    const detailsUrl = `${YOUTUBE_BASE}/videos?${buildSearchParams({
      key: this.apiKey,
      part: 'snippet,statistics',
      id: videoIds.join(',')
    })}`;

    const detailsResult = await fetchJson(detailsUrl);

    return (detailsResult.items || []).map((item) => ({
      id: item.id,
      title: item.snippet?.title || 'Untitled',
      description: item.snippet?.description || '',
      publishedAt: item.snippet?.publishedAt || null,
      viewCount: Number.parseInt(item.statistics?.viewCount || '0', 10),
      url: `https://www.youtube.com/watch?v=${item.id}`
    }));
  }
}
