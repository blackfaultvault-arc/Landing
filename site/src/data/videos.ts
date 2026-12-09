import { getCollection, type CollectionEntry } from 'astro:content';

export type VideoEntry = CollectionEntry<'videos'>;
export type VideoDisplayData = Pick<
  VideoEntry['data'],
  'id' | 'kind' | 'short_number'
>;

export function displayId(data: VideoDisplayData) {
  return data.kind === 'short'
    ? `Short ${String(data.short_number).padStart(2, '0')}`
    : data.id;
}

export async function getPublishedVideos() {
  return getCollection('videos', ({ data }) => data.published);
}

export async function getPublishedEpisodesNewestFirst() {
  return (await getPublishedVideos())
    .filter(({ data }) => data.kind === 'episode')
    .sort((left, right) =>
      (right.data.date ?? '').localeCompare(left.data.date ?? ''),
    );
}

export async function getLatestPublishedEpisode() {
  return (await getPublishedEpisodesNewestFirst())[0];
}

export async function getPublishedVideoPath(id?: string) {
  const video = id
    ? (await getPublishedVideos()).find((entry) => entry.data.id === id)
    : await getLatestPublishedEpisode();
  return video ? `/videos/${video.data.slug}/` : '/';
}

export function videoPath(video: VideoEntry) {
  return `/videos/${video.data.slug}/`;
}
