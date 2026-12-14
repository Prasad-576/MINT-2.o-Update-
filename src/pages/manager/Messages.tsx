import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SquarePen } from 'lucide-react';
import PageTransition from '@components/Common/PageTransition';
import MessagingPanel from '@components/Common/Messaging/MessagingPanel';
import NewMessagePicker from '@components/Manager/messages/NewMessagePicker';
import { useMessaging } from '@hooks/useMessaging';
import { useDocumentTitle } from '@hooks/useDocumentTitle';

/** Manager messages: team members and the founder. Replies are simulated (see messageService). */
const ManagerMessages = () => {
  useDocumentTitle('Team Messages');
  const [params, setParams] = useSearchParams();
  const { contacts } = useMessaging();
  const [picking, setPicking] = useState(false);
  const clearTo = useCallback(() => setParams({}, { replace: true }), [setParams]);

  return (
    <PageTransition>
      <div className="space-y-4 pb-12">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Messages</h1>
          <p className="text-sm text-gray-500 mt-1">Direct messages with your team and the founder.</p>
        </div>
        <MessagingPanel
          openWith={params.get('to')}
          onOpened={clearTo}
          headerAction={
            <button type="button" onClick={() => setPicking(true)} aria-label="New message" title="New message" className="p-1.5 rounded-lg text-teal-primary hover:bg-teal-primary/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
              <SquarePen size={16} />
            </button>
          }
        />
      </div>
      <NewMessagePicker
        isOpen={picking}
        contacts={contacts}
        onClose={() => setPicking(false)}
        onPick={(id) => { setPicking(false); setParams({ to: id }); }}
      />
    </PageTransition>
  );
};

export default ManagerMessages;
