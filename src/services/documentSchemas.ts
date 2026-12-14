import { z } from 'zod';

export const documentFormSchema = z
  .object({
    title: z.string().trim().min(2, 'Title must be at least 2 characters.').max(120, 'Keep the title under 120 characters.'),
    folder: z.enum(['Policies', 'Templates', 'Brand', 'Reports', 'Other']),
    description: z.string().trim().max(500, 'Keep the description under 500 characters.'),
    tags: z.string().max(200, 'Too many tags.'),
    kind: z.enum(['link', 'note']),
    link: z.string().trim(),
    note: z.string().trim().max(4000, 'Keep the note under 4000 characters.'),
    shared: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.kind === 'link' && !z.string().url().safeParse(v.link).success) ctx.addIssue({ code: 'custom', path: ['link'], message: 'Enter a valid URL, e.g. https://drive.google.com/...' });
    if (v.kind === 'note' && v.note.length < 3) ctx.addIssue({ code: 'custom', path: ['note'], message: 'Write a note of at least 3 characters.' });
  });
export type DocumentFormValues = z.infer<typeof documentFormSchema>;

/** "brand, Q4 , logo" -> ["brand", "Q4", "logo"], de-duplicated, max 8. */
export const parseTags = (raw: string): string[] =>
  Array.from(new Set(raw.split(',').map((t) => t.trim()).filter(Boolean))).slice(0, 8);

export const EMPTY_DOCUMENT: DocumentFormValues = { title: '', folder: 'Other', description: '', tags: '', kind: 'link', link: '', note: '', shared: false };
