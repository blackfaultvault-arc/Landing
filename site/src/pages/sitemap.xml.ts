import type { APIRoute } from 'astro';
import { getPublishedVideos } from '../data/videos';
import { escapeXml } from '../data/xml';

const staticPaths = [
  '/',
  '/method/',
  '/about/',
  '/links/',
  '/privacy/',
  '/videos/',
];

export const GET: APIRoute = async ({ site }) => {
  const staticEntries = staticPaths.map(
    (path) => `  <url><loc>${escapeXml(new URL(path, site!).href)}</loc></url>`,
  );
  const videos = await getPublishedVideos();
  const videoEntries = videos.map(({ data }) => {
    const url = new URL(`/videos/${data.slug}/`, site!).href;
    const lastmod = data.date
      ? `<lastmod>${escapeXml(data.date)}</lastmod>`
      : '';
    return `  <url><loc>${escapeXml(url)}</loc>${lastmod}</url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticEntries, ...videoEntries].join('\n')}
</urlset>`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
