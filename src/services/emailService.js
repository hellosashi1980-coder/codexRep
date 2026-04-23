import nodemailer from 'nodemailer';

const formatReportForEmail = (report) => {
  const best = report.bestBlogLink || 'No blog link discovered today.';
  const sourceVideoList = report.sourceVideos
    .slice(0, 5)
    .map((video) => `- ${video.title} (${video.url})`)
    .join('\n');

  const candidateLinkList = report.candidateLinks
    .slice(0, 5)
    .map((link) => `- ${link.url} (score: ${link.score})`)
    .join('\n');

  return [
    `Daily YouTube Blog Discovery Report (${report.generatedAt.slice(0, 10)})`,
    '',
    `Best blog link: ${best}`,
    `Videos scanned: ${report.sourceVideos.length}`,
    `Candidate links found: ${report.candidateLinks.length}`,
    '',
    'Top source videos:',
    sourceVideoList || '- None',
    '',
    'Top candidate links:',
    candidateLinkList || '- None'
  ].join('\n');
};

export class EmailService {
  constructor({ emailUser, emailPass, emailTo }) {
    this.emailUser = emailUser;
    this.emailPass = emailPass;
    this.emailTo = emailTo;

    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.emailUser,
        pass: this.emailPass
      }
    });
  }

  isConfigured() {
    return Boolean(this.emailUser && this.emailPass && this.emailTo);
  }

  async sendEmail(report) {
    if (!this.isConfigured()) {
      throw new Error('Email service is not configured.');
    }

    const text = formatReportForEmail(report);

    return this.transporter.sendMail({
      from: this.emailUser,
      to: this.emailTo,
      subject: `Daily YouTube Report - ${report.generatedAt.slice(0, 10)}`,
      text
    });
  }
}

export { formatReportForEmail };
