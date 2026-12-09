import { displayId, type VideoDisplayData } from './videos';

export function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&apos;',
    };
    return entities[character];
  });
}

export function publishedVideoTitle(
  video: VideoDisplayData & {
    title: string;
  },
) {
  return video.kind === 'short'
    ? `${displayId(video)}: ${video.title}`
    : video.title;
}
