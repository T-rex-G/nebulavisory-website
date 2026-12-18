import { getCollection } from 'astro:content';
// The sequence also indexes the four home illustration poses.
export async function orderedTopics() {
  const entries = (await getCollection('topics')).sort((a, b) => a.data.figure - b.data.figure);
  if (entries.length !== 4 || entries.some((e, i) => e.data.figure !== i + 1))
    throw new Error('Each research figure needs a distinct topic.');
  return entries;
}
