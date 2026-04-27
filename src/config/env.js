import dotenv from 'dotenv';

dotenv.config();

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

export const env = {
  youtubeApiKey: process.env.YOUTUBE_API_KEY,
  youtubeChannelId: process.env.YOUTUBE_CHANNEL_ID,
  youtubeSearchQuery: process.env.YOUTUBE_SEARCH_QUERY,
  maxVideos: toInt(process.env.MAX_VIDEOS, 10),
  scheduleTime: process.env.SCHEDULE_TIME || '0 22 * * *',
  scheduleTimezone: process.env.SCHEDULE_TZ || 'America/New_York',
  whatsappAccessToken: process.env.WHATSAPP_ACCESS_TOKEN,
  whatsappPhoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
  whatsappRecipientNumber: process.env.WHATSAPP_RECIPIENT_NUMBER,
  emailUser: process.env.EMAIL_USER,
  emailPass: process.env.EMAIL_PASS,
  emailTo: process.env.EMAIL_TO
};

export const validateEnv = () => {
  if (!env.youtubeApiKey) {
    throw new Error('Missing YOUTUBE_API_KEY in environment variables.');
  }

  if (!env.youtubeChannelId && !env.youtubeSearchQuery) {
    throw new Error('Provide either YOUTUBE_CHANNEL_ID or YOUTUBE_SEARCH_QUERY.');
  }
};
