import { getImage } from 'astro:assets';
import { getLatestPublishedEpisode } from '../data/videos';

export async function GET() {
  const latest = await getLatestPublishedEpisode();
  if (!latest) {
    return new Response('', {
      headers: { 'Content-Type': 'text/css; charset=utf-8' },
    });
  }

  const image = await getImage({
    src: latest.data.thumbnail,
    width: 1280,
    format: 'jpeg',
  });
  const css = `.motion .mosaic .m{background-image:url("${image.src}")}`;
  return new Response(css, {
    headers: { 'Content-Type': 'text/css; charset=utf-8' },
  });
}
