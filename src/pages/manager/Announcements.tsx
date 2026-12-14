import { useState } from 'react';
import toast from 'react-hot-toast';
import { Megaphone, Plus } from 'lucide-react';
import PageTransition from '@components/Common/PageTransition';
import Card from '@components/Common/Card';
import Button from '@components/Common/Button';
import Modal from '@components/Common/Modal';
import AnnouncementForm from '@components/Manager/announcements/AnnouncementForm';
import ManagerAnnouncementCard from '@components/Manager/announcements/ManagerAnnouncementCard';
import ConfirmDeleteModal from '@components/Manager/ConfirmDeleteModal';
import { useManagerAnnouncements } from '@hooks/useAnnouncements';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { Announcement } from '../../types/announcement';
import { AnnouncementFormValues } from '@services/announcementSchemas';

type Tab = 'active' | 'expired';

const toForm = (a: Announcement): AnnouncementFormValues => ({
  title: a.title, content: a.content, isPinned: a.isPinned, expiresOn: a.expiresOn ?? '',
  audience: a.audience === 'people' ? 'people' : 'team', recipientIds: a.audience === 'people' ? a.recipientIds ?? [] : [],
});

const ManagerAnnouncements = () => {
  useDocumentTitle('Team Announcements');
  const { active, expired, save, togglePin, remove } = useManagerAnnouncements();
  const [tab, setTab] = useState<Tab>('active');
  const [editing, setEditing] = useState<Announcement | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Announcement | null>(null);
  const list = tab === 'active' ? active : expired;

  const submit = (v: AnnouncementFormValues) => {
    const id = editing && editing !== 'new' ? editing.id : undefined;
    const r = save(v, id);
    if (!r.ok) { toast.error(r.error); return false; }
    toast.success(id ? 'Announcement updated' : 'Announcement published and team notified');
    setEditing(null);
    if (!id) setTab('active');
    return true;
  };

  return (
    <PageTransition>
      <div className="space-y-5 pb-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Announcements</h1>
            <p className="text-sm text-gray-500 mt-1">Post updates to your whole team or to selected people. Pinned posts show first.</p>
          </div>
          <Button onClick={() => setEditing('new')} className="text-[12px] gap-1.5"><Plus size={14} aria-hidden="true" /> New announcement</Button>
        </div>

        <div role="tablist" aria-label="Announcements" className="inline-flex rounded-lg border border-gray-200 overflow-hidden">
          {(['active', 'expired'] as const).map((t) => (
            <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)}
              className={`px-3 py-1.5 text-[12px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-primary ${tab === t ? 'bg-teal-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>
              {t === 'active' ? `Active (${active.length})` : `Expired (${expired.length})`}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <Card className="!p-8 text-center">
            <Megaphone size={28} className="mx-auto text-gray-300 mb-2" aria-hidden="true" />
            <p className="text-[13px] text-gray-600">{tab === 'active' ? 'No active announcements. Post one to reach your team.' : 'No expired announcements.'}</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {list.map((a) => (
              <ManagerAnnouncementCard key={a.id} a={a} expired={tab === 'expired'} onEdit={() => setEditing(a)} onDelete={() => setDeleting(a)}
                onTogglePin={() => { const r = togglePin(a.id); if (!r.ok) toast.error(r.error); else toast.success(a.isPinned ? 'Unpinned' : 'Pinned'); }} />
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'New announcement' : 'Edit announcement'} maxWidth="max-w-lg">
        {editing && (
          <AnnouncementForm key={editing === 'new' ? 'new' : editing.id} initial={editing === 'new' ? undefined : toForm(editing)}
            submitLabel={editing === 'new' ? 'Publish' : 'Save changes'} onCancel={() => setEditing(null)} onSubmit={submit} />
        )}
      </Modal>
      <ConfirmDeleteModal isOpen={!!deleting} title="Delete announcement?" message={`"${deleting?.title ?? ''}" will be removed for everyone.`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => { if (!deleting) return; const r = remove(deleting.id); if (!r.ok) toast.error(r.error); else { toast.success('Announcement deleted'); setDeleting(null); } }} />
    </PageTransition>
  );
};

export default ManagerAnnouncements;
