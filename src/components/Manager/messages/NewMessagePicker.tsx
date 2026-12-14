import { useState } from 'react';
import { Search } from 'lucide-react';
import Modal from '@components/Common/Modal';
import Avatar from '@components/Common/Avatar';
import { findPerson } from '@utils/people';

interface Props { isOpen: boolean; contacts: string[]; onClose: () => void; onPick: (personId: string) => void }

/** Choose a team member or the founder to message. */
const NewMessagePicker = ({ isOpen, contacts, onClose, onPick }: Props) => {
  const [q, setQ] = useState('');
  const people = contacts
    .map((id) => ({ id, p: findPerson(id) }))
    .filter(({ p }) => p && (!q.trim() || `${p.name} ${p.role}`.toLowerCase().includes(q.trim().toLowerCase())));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New message" maxWidth="max-w-sm">
      <div className="p-4">
        <div className="relative mb-3">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search people"
            aria-label="Search people"
            className="w-full pl-8 pr-3 py-2 text-[13px] rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-primary"
          />
        </div>
        {people.length === 0 ? (
          <p className="text-[12px] text-gray-500 text-center py-6">No one matches.</p>
        ) : (
          <ul className="max-h-80 overflow-y-auto divide-y divide-gray-50">
            {people.map(({ id, p }) => (
              <li key={id}>
                <button type="button" onClick={() => { onPick(id); setQ(''); }} className="w-full flex items-center gap-2.5 px-2 py-2 text-left rounded-lg hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
                  <Avatar initials={p!.initials} size="sm" className="bg-teal-primary/10 text-teal-hover font-bold" />
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-gray-900 truncate">{p!.name}</span>
                    <span className="block text-[11px] text-gray-500 truncate">{p!.role}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
};

export default NewMessagePicker;
