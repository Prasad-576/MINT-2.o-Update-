export type DocumentFolder = 'Policies' | 'Templates' | 'Brand' | 'Reports' | 'Other';
export const DOCUMENT_FOLDERS: DocumentFolder[] = ['Policies', 'Templates', 'Brand', 'Reports', 'Other'];

/** Metadata only: a link or a text note. Real file upload needs the backend. */
export interface DepartmentDocument {
  id: string;
  departmentId: string;
  ownerId: string;
  title: string;
  folder: DocumentFolder;
  description: string;
  tags: string[];
  kind: 'link' | 'note';
  link?: string;
  note?: string;
  /** Shared documents show on team members' dashboards (read-only). */
  shared: boolean;
  createdAt: string; // ISO string
  updatedAt?: string; // ISO string
}
