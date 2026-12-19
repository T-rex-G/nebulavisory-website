import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const date = z.iso.date();
export const publication = z
  .strictObject({
    status: z.enum(['draft', 'published']),
    approved: z.boolean(),
    kind: z.enum(['Paper', 'Engineering note', 'Advisory', 'Report']),
    title: text,
    abstract: text,
    authors: z.array(text).min(1),
    issued: date.optional(),
    revised: date.optional(),
    topics: z.array(z.enum(['adversarial', 'defense', 'autonomy', 'assurance'])).min(1),
    sources: z.array(z.object({ label: text, href: z.url({ protocol: /^https$/ }) })),
    figures: z.array(
      z.object({
        src: z.string().regex(/^\/art\/[\w-]+\.(webp|png|jpg)$/),
        alt: text,
        caption: text,
      }),
    ),
    sections: z.array(z.object({ heading: text, paragraphs: z.array(text).min(1) })).min(1),
  })
  .refine(
    (item) =>
      item.status === 'draft' || (item.approved && !!item.issued && item.sources.length > 0),
    'Publication requires explicit approval, issue date and sources.',
  )
  .refine(
    (item) => !item.revised || (!!item.issued && item.revised >= item.issued),
    'Review date order.',
  );

export type Publication = z.infer<typeof publication>;
export function eligible(item: Publication, today = new Date().toISOString().slice(0, 10)) {
  return (
    item.status === 'published' &&
    item.approved &&
    !!item.issued &&
    (item.revised ?? item.issued) <= today
  );
}
