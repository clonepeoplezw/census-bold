import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Insights articles. To publish a new one, add a Markdown file to
 * src/content/insights/ with this frontmatter. The filename becomes the URL.
 */
const insights = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/insights' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    category: z.enum([
      'Digital Marketing', 'Marketing Strategy', 'Creative Thinking', 'AI and Marketing',
      'Automation', 'Industry Commentary', 'Business Growth', 'Advertising Analysis',
    ]),
    author: z.string().default('Census Bold'),
    draft: z.boolean().default(false),
  }),
});

export const collections = { insights };
