const WHATSAPP_GRAPH_BASE = 'https://graph.facebook.com/v22.0';

const formatReportForWhatsApp = (report) => {
  const best = report.bestBlogLink || 'No blog link discovered today.';
  return [
    `📌 Daily YouTube Blog Discovery (${report.generatedAt.slice(0, 10)})`,
    '',
    `Best link: ${best}`,
    `Videos scanned: ${report.sourceVideos.length}`,
    `Candidate links: ${report.candidateLinks.length}`
  ].join('\n');
};

export class WhatsAppService {
  constructor({ accessToken, phoneNumberId, recipientNumber }) {
    this.accessToken = accessToken;
    this.phoneNumberId = phoneNumberId;
    this.recipientNumber = recipientNumber;
  }

  isConfigured() {
    return Boolean(this.accessToken && this.phoneNumberId && this.recipientNumber);
  }

  async sendTextMessage(bodyText) {
    if (!this.isConfigured()) {
      throw new Error('WhatsApp service is not configured.');
    }

    const url = `${WHATSAPP_GRAPH_BASE}/${this.phoneNumberId}/messages`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: this.recipientNumber,
        type: 'text',
        text: {
          preview_url: false,
          body: bodyText
        }
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`WhatsApp send failed (${response.status}): ${errorBody}`);
    }

    return response.json();
  }

  async sendReport(report) {
    const message = formatReportForWhatsApp(report);
    return this.sendTextMessage(message);
  }
}

export { formatReportForWhatsApp };
