import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type TestCard = {
  id: string;
  slug: string;
  kind: 'episode' | 'short';
  published: boolean;
  date: string | null;
  short_number?: number;
  short_title: string;
  title: string;
  topic: string;
  headline?: string;
  youtube_id?: string | null;
  hook: { value: string; prefix?: string; text: string; sources: string[] };
  facts: unknown[];
  sources: { id: string; url: string; publisher: string }[];
};

export const publishedCards: TestCard[] = readdirSync(
  join(process.cwd(), 'src', 'content', 'videos'),
  { withFileTypes: true },
)
  .filter((entry) => entry.isDirectory())
  .map((entry) =>
    JSON.parse(
      readFileSync(
        join(
          process.cwd(),
          'src',
          'content',
          'videos',
          entry.name,
          'web_card.json',
        ),
        'utf8',
      ),
    ),
  )
  .filter((card: TestCard) => card.published)
  .sort(
    (left: TestCard, right: TestCard) =>
      (right.date ?? '').localeCompare(left.date ?? '') ||
      right.id.localeCompare(left.id),
  );

export const episodeCards = publishedCards.filter(
  ({ kind }) => kind === 'episode',
);
export const shortCards = publishedCards
  .filter(({ kind }) => kind === 'short')
  .sort(
    (left, right) =>
      (right.date ?? '').localeCompare(left.date ?? '') ||
      right.id.localeCompare(left.id),
  );
export const latestEpisode = episodeCards[0];
