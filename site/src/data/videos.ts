import { getCollection, type CollectionEntry } from 'astro:content';

export type VideoEntry = CollectionEntry<'videos'>;

export async function getPublishedVideos() {
  return getCollection('videos', ({ data }) => data.published);
}

export async function getPublishedVideoPath(id = 'EP006') {
  const video = (await getPublishedVideos()).find(
    (entry) => entry.data.id === id,
  );
  return video ? `/videos/${video.data.slug}/` : '/';
}

export function videoPath(video: VideoEntry) {
  return `/videos/${video.data.slug}/`;
}
