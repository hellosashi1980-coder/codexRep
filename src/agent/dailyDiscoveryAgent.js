import cron from 'node-cron';

import { logger } from '../utils/logger.js';
import { saveDiscovery } from '../utils/fileStore.js';

export class DailyDiscoveryAgent {
  constructor({ youtubeService, discoveryService, whatsAppService, emailService, scheduleTime, scheduleTimezone }) {
    this.youtubeService = youtubeService;
    this.discoveryService = discoveryService;
    this.whatsAppService = whatsAppService;
    this.emailService = emailService;
    this.scheduleTime = scheduleTime;
    this.scheduleTimezone = scheduleTimezone;
  }

  async runOnce() {
    logger.info('Starting daily discovery run...');

    const videos = await this.youtubeService.getLatestVideos();
    const candidateLinks = this.discoveryService.discover(videos);

    const report = {
      generatedAt: new Date().toISOString(),
      sourceVideos: videos,
      candidateLinks,
      bestBlogLink: candidateLinks[0]?.url || null
    };

    const paths = await saveDiscovery(report);

    if (report.bestBlogLink) {
      logger.info(`Best discovered blog link: ${report.bestBlogLink}`);
    } else {
      logger.warn('No blog links were discovered in the latest video descriptions.');
    }

    logger.info(`Saved report files: ${paths.jsonPath}, ${paths.markdownPath}`);

    await this.sendReportToWhatsApp(report);
    await this.sendReportToEmail(report);

    return report;
  }

  async sendReportToWhatsApp(report) {
    if (!this.whatsAppService?.isConfigured()) {
      logger.warn('WhatsApp not configured. Skipping WhatsApp report delivery.');
      return;
    }

    try {
      await this.whatsAppService.sendReport(report);
      logger.info('WhatsApp report sent successfully.');
    } catch (error) {
      logger.error(`WhatsApp report send failed: ${error.message}`);
    }
  }

  async sendReportToEmail(report) {
    if (!this.emailService?.isConfigured()) {
      logger.warn('Email not configured. Skipping email report delivery.');
      return;
    }

    try {
      await this.emailService.sendEmail(report);
      logger.info('Email report sent successfully.');
    } catch (error) {
      logger.error(`Email report send failed: ${error.message}`);
    }
  }

  schedule() {
    logger.info(`Scheduling job with cron "${this.scheduleTime}" in timezone "${this.scheduleTimezone}".`);

    cron.schedule(
      this.scheduleTime,
      async () => {
        try {
          await this.runOnce();
        } catch (error) {
          logger.error(`Scheduled run failed: ${error.message}`);
        }
      },
      {
        timezone: this.scheduleTimezone
      }
    );
  }
}
