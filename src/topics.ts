import { getCollection } from 'astro:content';
// Figure IDs order the research index independently from Home's fixed storyboard.
import { existsSync } from 'node:fs';
export async function orderedTopics() {
  const entries = (await getCollection('topics')).sort((a, b) => a.data.figure - b.data.figure);
  const figures = new Set(entries.map((entry) => entry.data.figure));
  if (!entries.length || figures.size !== entries.length)
    throw new Error('Each research figure needs a distinct topic.');
  for (const figure of figures) {
    for (const kind of ['strip', 'section']) {
      if (!existsSync('public/art/' + kind + '-' + figure + '.webp'))
        throw new Error('Missing ' + kind + ' illustration for research figure ' + figure);
    }
  }
  return entries;
}
