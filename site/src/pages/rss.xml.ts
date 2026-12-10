import type { APIRoute } from 'astro';
import { getPublishedVideos } from '../data/videos';
import { escapeXml, publishedVideoTitle } from '../data/xml';

export const GET: APIRoute = async ({ site }) => {
  const videos = (await getPublishedVideos()).sort(
    (left, right) =>
      (right.data.date ?? '').localeCompare(left.data.date ?? '') ||
      right.data.id.localeCompare(left.data.id),
  );
  const items = videos.map(({ data }) => {
    const url = new URL(`/videos/${data.slug}/`, site!).href;
    const pubDate = data.date
      ? new Date(`${data.date}T00:00:00Z`).toUTCString()
      : undefined;
    return `    <item>
      <title>${escapeXml(publishedVideoTitle(data))}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      ${pubDate ? `<pubDate>${escapeXml(pubDate)}</pubDate>` : ''}
      <description>${escapeXml(data.summary)}</description>
    </item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>BlackFault videos</title>
  <link>${escapeXml(new URL('/', site!).href)}</link>
  <description>Published BlackFault video source files.</description>
  <language>en</language>
${items.join('\n')}
</channel></rss>`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
