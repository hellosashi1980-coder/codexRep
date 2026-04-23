import { DailyDiscoveryAgent } from './agent/dailyDiscoveryAgent.js';
import { env, validateEnv } from './config/env.js';
import { BlogDiscoveryService } from './services/blogDiscoveryService.js';
import { EmailService } from './services/emailService.js';
import { WhatsAppService } from './services/whatsappService.js';
import { YouTubeService } from './services/youtubeService.js';
import { logger } from './utils/logger.js';

const bootstrap = async () => {
  validateEnv();

  const youtubeService = new YouTubeService({
    apiKey: env.youtubeApiKey,
    channelId: env.youtubeChannelId,
    searchQuery: env.youtubeSearchQuery,
    maxVideos: env.maxVideos
  });

  const discoveryService = new BlogDiscoveryService();
  const whatsAppService = new WhatsAppService({
    accessToken: env.whatsappAccessToken,
    phoneNumberId: env.whatsappPhoneNumberId,
    recipientNumber: env.whatsappRecipientNumber
  });

  const emailService = new EmailService({
    emailUser: env.emailUser,
    emailPass: env.emailPass,
    emailTo: env.emailTo
  });

  const agent = new DailyDiscoveryAgent({
    youtubeService,
    discoveryService,
    whatsAppService,
    emailService,
    scheduleTime: env.scheduleTime,
    scheduleTimezone: env.scheduleTimezone
  });

  const runOnce = process.argv.includes('--once');

  if (runOnce) {
    await agent.runOnce();
    return;
  }

  agent.schedule();
  logger.info('Agent is running. Keep this process alive for daily 10:00 PM execution.');
};

bootstrap().catch((error) => {
  logger.error(error.message);
  process.exitCode = 1;
});
