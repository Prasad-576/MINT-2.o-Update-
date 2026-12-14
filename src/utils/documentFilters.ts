import { DepartmentDocument, DOCUMENT_FOLDERS, DocumentFolder } from '../types/document';

export type DocumentSort = 'newest' | 'title';

export const folderCounts = (docs: DepartmentDocument[]): Record<DocumentFolder | 'All', number> => {
  const counts = Object.fromEntries([['All', docs.length], ...DOCUMENT_FOLDERS.map((f) => [f, 0])]) as Record<DocumentFolder | 'All', number>;
  docs.forEach((d) => { counts[d.folder] += 1; });
  return counts;
};

export const allTags = (docs: DepartmentDocument[]): string[] =>
  Array.from(new Set(docs.flatMap((d) => d.tags.map((t) => t.toLowerCase())))).sort();

/** Folder, then every selected tag (AND), then free text over title, description, tags and note. */
export const filterDocuments = (
  docs: DepartmentDocument[],
  { folder, tags, query, sort }: { folder: DocumentFolder | 'All'; tags: string[]; query: string; sort: DocumentSort }
): DepartmentDocument[] => {
  const q = query.trim().toLowerCase();
  return docs
    .filter((d) => folder === 'All' || d.folder === folder)
    .filter((d) => tags.every((t) => d.tags.some((x) => x.toLowerCase() === t)))
    .filter((d) => !q || [d.title, d.description, d.note ?? '', ...d.tags].join(' ').toLowerCase().includes(q))
    .sort((a, b) => (sort === 'title' ? a.title.localeCompare(b.title) : (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt)));
};
