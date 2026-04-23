# YouTube Daily Blog Discovery Agent (Node.js)

This project runs an AI-style discovery workflow that:

1. Reads the latest YouTube videos (from a specific channel or search query).
2. Extracts and scores blog-like links from video descriptions.
3. Saves a daily report and prints the **best discovered blog link**.
4. Sends the report summary to a personal WhatsApp number (optional).
5. Runs every day at **10:00 PM** (default: `America/New_York`).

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
│   │   ├── whatsappService.js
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

   Optional WhatsApp delivery:
   - `WHATSAPP_ACCESS_TOKEN`
   - `WHATSAPP_PHONE_NUMBER_ID`
   - `WHATSAPP_RECIPIENT_NUMBER` (with country code, e.g. `91XXXXXXXXXX`)

## WhatsApp Cloud API setup

1. Create a Meta app and enable WhatsApp Cloud API.
2. Get a permanent access token and a phone number ID.
3. Add the recipient number in your WhatsApp Cloud API allowed recipients (or send to numbers allowed by your business account setup).
4. Set the WhatsApp env variables in `.env`.

If WhatsApp variables are not configured, the app still runs and saves reports, but skips WhatsApp sending.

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

The top-ranked link is logged to console and sent to WhatsApp (if configured).
