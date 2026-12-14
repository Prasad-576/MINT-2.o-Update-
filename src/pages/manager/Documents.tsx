import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FileText, Plus, Search } from 'lucide-react';
import PageTransition from '@components/Common/PageTransition';
import Card from '@components/Common/Card';
import Button from '@components/Common/Button';
import Modal from '@components/Common/Modal';
import DocumentForm from '@components/Manager/documents/DocumentForm';
import DocumentCard from '@components/Manager/documents/DocumentCard';
import FolderSidebar, { FolderFilter } from '@components/Manager/documents/FolderSidebar';
import ConfirmDeleteModal from '@components/Manager/ConfirmDeleteModal';
import { useManagerDocuments } from '@hooks/useDocuments';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { DepartmentDocument } from '../../types/document';
import { DocumentFormValues } from '@services/documentSchemas';
import { allTags, DocumentSort, filterDocuments, folderCounts } from '@utils/documentFilters';

const toForm = (d: DepartmentDocument): DocumentFormValues => ({
  title: d.title, folder: d.folder, description: d.description, tags: d.tags.join(', '),
  kind: d.kind, link: d.link ?? '', note: d.note ?? '', shared: d.shared,
});

const ManagerDocuments = () => {
  useDocumentTitle('Department Documents');
  const { documents, save, toggleShared, remove } = useManagerDocuments();
  const [folder, setFolder] = useState<FolderFilter>('All');
  const [tags, setTags] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<DocumentSort>('newest');
  const [editing, setEditing] = useState<DepartmentDocument | 'new' | null>(null);
  const [deleting, setDeleting] = useState<DepartmentDocument | null>(null);
  // ?open=<documentId> (from header search) opens that document.
  const [params, setParams] = useSearchParams();
  const linked = documents.find((d) => d.id === params.get('open'));
  const current: DepartmentDocument | 'new' | null = editing ?? linked ?? null;
  const closeEditor = () => {
    setEditing(null);
    if (params.has('open')) setParams({}, { replace: true });
  };

  const counts = useMemo(() => folderCounts(documents), [documents]);
  const tagOptions = useMemo(() => allTags(documents), [documents]);
  const visible = useMemo(() => filterDocuments(documents, { folder, tags, query, sort }), [documents, folder, tags, query, sort]);
  const filtering = folder !== 'All' || tags.length > 0 || !!query.trim();

  const submit = (v: DocumentFormValues) => {
    const id = current && current !== 'new' ? current.id : undefined;
    const r = save(v, id);
    if (!r.ok) { toast.error(r.error); return; }
    toast.success(id ? 'Document updated' : 'Document added');
    closeEditor();
  };

  return (
    <PageTransition>
      <div className="space-y-5 pb-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Documents</h1>
            <p className="text-sm text-gray-500 mt-1">Links and notes for your department. Shared ones appear on your team's dashboard.</p>
          </div>
          <Button onClick={() => setEditing('new')} className="text-[12px] gap-1.5"><Plus size={14} aria-hidden="true" /> Add document</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-5">
          <FolderSidebar active={folder} counts={counts} onChange={setFolder} />
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search documents" aria-label="Search documents"
                  className="w-full pl-8 pr-3 py-2 text-[13px] rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-primary" />
              </div>
              <label className="text-[12px] text-gray-600 flex items-center gap-1.5">Sort
                <select value={sort} onChange={(e) => setSort(e.target.value as DocumentSort)} className="text-[12px] rounded-lg border border-gray-200 bg-white px-2 py-2 focus:outline-none focus:ring-2 focus:ring-teal-primary">
                  <option value="newest">Newest</option>
                  <option value="title">Title</option>
                </select>
              </label>
            </div>
            {tagOptions.length > 0 && (
              <div role="group" aria-label="Filter by tag" className="flex flex-wrap gap-1.5">
                {tagOptions.map((t) => {
                  const on = tags.includes(t);
                  return (
                    <button key={t} type="button" aria-pressed={on} onClick={() => setTags(on ? tags.filter((x) => x !== t) : [...tags, t])}
                      className={`text-[11px] px-2 py-1 rounded-full border focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${on ? 'bg-teal-primary text-white border-teal-primary' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}>
                      #{t}{on && <span aria-hidden="true"> ✓</span>}
                    </button>
                  );
                })}
                {tags.length > 0 && <button type="button" onClick={() => setTags([])} className="text-[11px] text-gray-500 underline px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary rounded">Clear tags</button>}
              </div>
            )}
            {visible.length === 0 ? (
              <Card className="!p-8 text-center">
                <FileText size={28} className="mx-auto text-gray-300 mb-2" aria-hidden="true" />
                <p className="text-[13px] text-gray-600">{filtering ? 'No documents match these filters.' : 'No documents yet. Add a link or a note to get started.'}</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {visible.map((d) => (
                  <DocumentCard key={d.id} doc={d} onEdit={() => setEditing(d)} onDelete={() => setDeleting(d)}
                    onToggleShared={() => { const r = toggleShared(d.id); if (!r.ok) toast.error(r.error); else toast.success(d.shared ? 'Now private' : 'Shared with team'); }} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal isOpen={!!current} onClose={closeEditor} title={current === 'new' ? 'Add document' : 'Edit document'} maxWidth="max-w-lg">
        {current && <DocumentForm key={current === 'new' ? 'new' : current.id} initial={current === 'new' ? undefined : toForm(current)} submitLabel={current === 'new' ? 'Add document' : 'Save changes'} onCancel={closeEditor} onSubmit={submit} />}
      </Modal>
      <ConfirmDeleteModal isOpen={!!deleting} title="Delete document?" message={`"${deleting?.title ?? ''}" will be removed${deleting?.shared ? ' and disappear from your team’s dashboards' : ''}.`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => { if (!deleting) return; const r = remove(deleting.id); if (!r.ok) toast.error(r.error); else { toast.success('Document deleted'); setDeleting(null); } }} />
    </PageTransition>
  );
};

export default ManagerDocuments;
