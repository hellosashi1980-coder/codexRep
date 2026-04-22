# YouTube Daily Blog Discovery Agent (Node.js)

This project runs an AI-style discovery workflow that:

1. Reads the latest YouTube videos (from a specific channel or search query).
2. Extracts and scores blog-like links from video descriptions.
3. Saves a daily report and prints the **best discovered blog link**.
4. Runs every day at **10:00 PM** (default: `America/New_York`).

## Project structure

```text
.
├── src
│   ├── agent
│   │   └── dailyDiscoveryAgent.js
│   ├── config
│   │   └── env.js
│   ├── services
│   │   ├── blogDiscoveryService.js
│   │   └── youtubeService.js
│   └── utils
│       ├── fileStore.js
│       └── logger.js
├── .env.example
├── package.json
└── README.md
```

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set values:

   ```bash
   cp .env.example .env
   ```

   Required:
   - `YOUTUBE_API_KEY`
   - One of: `YOUTUBE_CHANNEL_ID` or `YOUTUBE_SEARCH_QUERY`

   Optional:
   - `MAX_VIDEOS` (default `10`)
   - `SCHEDULE_TIME` (default `0 22 * * *`)
   - `SCHEDULE_TZ` (default `America/New_York`)

## Run

### Start scheduled mode (daily at 10:00 PM)

```bash
npm start
```

### Run once immediately

```bash
npm run run-once
```

## Output

Each run writes report files to `output/`:

- `discovery-YYYY-MM-DD.json`
- `discovery-YYYY-MM-DD.md`

The top-ranked link is also logged to console as the best daily discovered blog link.
