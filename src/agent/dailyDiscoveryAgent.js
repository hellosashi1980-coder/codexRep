import cron from 'node-cron';

import { logger } from '../utils/logger.js';
import { saveDiscovery } from '../utils/fileStore.js';

export class DailyDiscoveryAgent {
  constructor({ youtubeService, discoveryService, scheduleTime, scheduleTimezone }) {
    this.youtubeService = youtubeService;
    this.discoveryService = discoveryService;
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
    return report;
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
