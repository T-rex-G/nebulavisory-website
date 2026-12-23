import { publication } from './publication';
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Editorial interests and their figure keys are independent of publication dates.
const topics = defineCollection({
  loader: glob({ base: './src/content/topics', pattern: '*.md' }),
  schema: z.object({
    title: z.string().min(5),
    caption: z.string(),
    summary: z.string(),
    question: z.string(),
    figure: z.number().int().positive(),
    kind: z.literal('Research interest'),
  }),
});
const publications = defineCollection({
  loader: file('./src/content/publications.json'),
  schema: publication,
});
export const collections = { topics, publications };
