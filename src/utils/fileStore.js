import fs from 'node:fs/promises';
import path from 'node:path';

const OUTPUT_DIR = path.resolve('output');

export const ensureOutputDir = async () => {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
};

export const saveDiscovery = async (report) => {
  await ensureOutputDir();

  const dateSlug = report.generatedAt.slice(0, 10);
  const jsonPath = path.join(OUTPUT_DIR, `discovery-${dateSlug}.json`);
  const markdownPath = path.join(OUTPUT_DIR, `discovery-${dateSlug}.md`);

  await fs.writeFile(jsonPath, JSON.stringify(report, null, 2), 'utf8');

  const md = [
    `# Daily Blog Discovery (${dateSlug})`,
    '',
    `Generated at: ${report.generatedAt}`,
    '',
    `## Best Blog Link`,
    report.bestBlogLink ? `- ${report.bestBlogLink}` : '- No blog link discovered today.',
    '',
    '## Source Videos',
    ...report.sourceVideos.map((video) => `- [${video.title}](${video.url})`),
    '',
    '## Candidate Links',
    ...report.candidateLinks.map((link) => `- ${link.url} (score: ${link.score})`)
  ].join('\n');

  await fs.writeFile(markdownPath, md, 'utf8');

  return { jsonPath, markdownPath };
};
