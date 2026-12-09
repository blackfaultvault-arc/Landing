import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const time = z.string().regex(/^\d{1,2}:\d{2}$/);
const privateMarker = new RegExp(['raw', 'evidence'].join('_'), 'i');
const evidence = z
  .object({
    claim: z.string().regex(/^(C\d{2,3}|H\d+)$/),
    status: z.enum([
      'VERIFICADA',
      'PARCIAL',
      'CONTRADICHA',
      'PENDIENTE',
      'UNCONFIRMED',
    ]),
    in_description: z.boolean().optional(),
  })
  .strict();
const traceable = z
  .object({
    text: z.string(),
    sources: z.array(z.string()).min(1),
    evidence: z.array(evidence).min(1),
  })
  .strict();
const source = z
  .object({
    id: z.string().regex(/^S\d{2}[a-z]?$/),
    title: z.string(),
    publisher: z.string(),
    date: z.union([
      date,
      z.string().regex(/^\d{4}-\d{2}$/),
      z.string().regex(/^\d{4}$/),
      z.null(),
    ]),
    url: z.url({ protocol: /^https$/, error: 'R-https: URL must use https' }),
    archive_url: z
      .url({
        protocol: /^https$/,
        error: 'R-https: archive URL must use https',
      })
      .optional(),
    primary: z.boolean(),
  })
  .strict();

const videoSchema = z
  .object({
    id: z.string().regex(/^(EP\d{3}|SI-\d{2})$/),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    kind: z.enum(['episode', 'short']),
    published: z.boolean(),
    short_number: z.number().int().min(1).optional(),
    title: z.string().min(1).max(100),
    headline: z.string().min(1).max(60).optional(),
    title_confirmed: z.boolean(),
    short_title: z.string().max(40),
    topic: z.string().max(80),
    date: z.union([date, z.null()]),
    youtube_id: z.union([z.string().regex(/^[A-Za-z0-9_-]{11}$/), z.null()]),
    duration: time,
    sources_checked: date,
    summary: z.string().min(1).max(400),
    hook: z
      .object({
        prefix: z.string().optional(),
        value: z.string(),
        text: z.string(),
        sources: z.array(z.string()).min(1),
        evidence: z.array(evidence).min(1),
      })
      .strict(),
    chapters: z.array(z.object({ t: time, title: z.string() }).strict()),
    open_from: z.union([time, z.null()]),
    facts: z.array(traceable),
    hypotheses: z.array(traceable),
    notes: z.array(z.string()),
    credits: z.array(z.string()),
    related: z.array(z.string().regex(/^(EP\d{3}|SI-\d{2})$/)),
    sources: z.array(source).superRefine((items, ctx) => {
      if (new Set(items.map(({ id }) => id)).size !== items.length) {
        ctx.addIssue({
          code: 'custom',
          message: 'R-source-id: source IDs must be unique',
        });
      }
    }),
    thumbnail: z.unknown(),
  })
  .strict();

const refineVideo = (
  card: z.infer<typeof videoSchema>,
  ctx: z.RefinementCtx,
) => {
  const checkHypothesisEvidence = (
    entries: z.infer<typeof evidence>[],
    path: (string | number)[],
    isHypothesis: boolean,
  ) =>
    entries.forEach((entry, index) => {
      const isHypothesisClaim = /^H\d+$/.test(entry.claim);
      const isUnconfirmed = entry.status === 'UNCONFIRMED';
      if (
        (isHypothesis && isHypothesisClaim !== isUnconfirmed) ||
        (!isHypothesis && (isHypothesisClaim || isUnconfirmed))
      ) {
        ctx.addIssue({
          code: 'custom',
          path: [...path, index],
          message:
            'R-hyp: H claims and UNCONFIRMED status are reserved for hypotheses and must appear together',
        });
      }
    });
  checkHypothesisEvidence(card.hook.evidence, ['hook', 'evidence'], false);
  card.facts.forEach((fact, index) =>
    checkHypothesisEvidence(fact.evidence, ['facts', index, 'evidence'], false),
  );
  card.hypotheses.forEach((hypothesis, index) =>
    checkHypothesisEvidence(
      hypothesis.evidence,
      ['hypotheses', index, 'evidence'],
      true,
    ),
  );
  if (card.kind === 'short' && card.short_number === undefined) {
    ctx.addIssue({
      code: 'custom',
      path: ['short_number'],
      message: 'R-short-number: short_number is required for shorts',
    });
  }
  if (card.kind === 'episode' && card.short_number !== undefined) {
    ctx.addIssue({
      code: 'custom',
      path: ['short_number'],
      message: 'R-short-number: short_number is forbidden for episodes',
    });
  }
  if (card.kind === 'episode' && card.chapters.length === 0) {
    ctx.addIssue({
      code: 'custom',
      path: ['chapters'],
      message: 'R-chapters: episodes must have at least one chapter',
    });
  }
  const ids = new Set(card.sources.map(({ id }) => id));
  const checkRefs = (refs: string[], path: (string | number)[]) =>
    refs.forEach((id, index) => {
      if (!ids.has(id))
        ctx.addIssue({
          code: 'custom',
          path: [...path, index],
          message: `R-src: source ${id} does not exist`,
        });
    });
  checkRefs(card.hook.sources, ['hook', 'sources']);
  card.facts.forEach((fact, i) =>
    checkRefs(fact.sources, ['facts', i, 'sources']),
  );
  card.hypotheses.forEach((fact, i) =>
    checkRefs(fact.sources, ['hypotheses', i, 'sources']),
  );
  const accepted = (
    items: { evidence: { status: string; in_description?: boolean }[] }[],
    label: string,
    strict: boolean,
  ) =>
    items.forEach((item, i) => {
      const invalid = item.evidence.some(
        (entry) =>
          entry.status === 'CONTRADICHA' ||
          (strict && entry.status === 'PENDIENTE'),
      );
      const valid = item.evidence.some(
        (entry) =>
          entry.status === 'VERIFICADA' ||
          (strict &&
            entry.status === 'PARCIAL' &&
            entry.in_description === true) ||
          (!strict && entry.status !== 'CONTRADICHA'),
      );
      if (invalid || !valid)
        ctx.addIssue({
          code: 'custom',
          path: [label, i, 'evidence'],
          message: `R-evid: ${label}[${i}] lacks acceptable evidence`,
        });
    });
  accepted([card.hook], 'hook', true);
  accepted(card.facts, 'facts', true);
  accepted(card.hypotheses, 'hypotheses', false);
  let previous = -1;
  card.chapters.forEach(({ t }, i) => {
    const [minutes, seconds] = t.split(':').map(Number);
    const current = minutes * 60 + seconds;
    if (current <= previous || (i === 0 && t !== '0:00'))
      ctx.addIssue({
        code: 'custom',
        path: ['chapters', i, 't'],
        message: 'R-chapters: times must increase and begin at 0:00',
      });
    previous = current;
  });
  const allText = JSON.stringify(card);
  if (
    /\b[A-Za-z]:[\\/]|\/Users\/|\/home\//.test(allText) ||
    privateMarker.test(allText)
  ) {
    ctx.addIssue({
      code: 'custom',
      message:
        'R-private: local paths and private evidence markers are forbidden',
    });
  }
  card.sources.forEach(({ url, archive_url }, i) => {
    if (url.startsWith('http:') || archive_url?.startsWith('http:'))
      ctx.addIssue({
        code: 'custom',
        path: ['sources', i],
        message: 'R-https: source URLs must use https',
      });
  });
};

const videos = defineCollection({
  loader: glob({
    pattern: '*/web_card.json',
    base: process.env.BF_CONTENT_DIR ?? './src/content/videos',
  }),
  schema: ({ image }) =>
    videoSchema.extend({ thumbnail: image() }).superRefine(refineVideo),
});

export const collections = { videos };
