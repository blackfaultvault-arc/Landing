import { getCollection, type CollectionEntry } from 'astro:content';

export type VideoEntry = CollectionEntry<'videos'>;
export type VideoDisplayData = Pick<
  VideoEntry['data'],
  'id' | 'kind' | 'short_number'
>;

export type HookDisplayData = Pick<
  VideoEntry['data'],
  'id' | 'hook' | 'sources'
>;

export function getHookDisplayData(data: HookDisplayData) {
  const sourceId = data.hook.sources[0];
  const source = data.sources.find(({ id }) => id === sourceId);
  if (!source) {
    throw new Error(
      `Video ${data.id} references missing hook source ${sourceId}`,
    );
  }
  return {
    value: data.hook.value,
    prefix: data.hook.prefix ?? '',
    text: data.hook.text,
    sourceUrl: source.url,
    sourceLabel: `${source.publisher} [${source.id}]`,
  };
}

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
    .sort(
      (left, right) =>
        (right.data.date ?? '').localeCompare(left.data.date ?? '') ||
        right.data.id.localeCompare(left.data.id),
    );
}

export async function getPublishedShortsNewestFirst() {
  return (await getPublishedVideos())
    .filter(({ data }) => data.kind === 'short')
    .sort(
      (left, right) =>
        (right.data.date ?? '').localeCompare(left.data.date ?? '') ||
        right.data.id.localeCompare(left.data.id),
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
