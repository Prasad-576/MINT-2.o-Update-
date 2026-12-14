import React, { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageTransition from '@components/Common/PageTransition';
import MessagingPanel from '@components/Common/Messaging/MessagingPanel';
import { useDocumentTitle } from '@hooks/useDocumentTitle';

/** Employee messages. Layout and behaviour unchanged; the list and thread are shared with managers. */
export const MessagesPage: React.FC = () => {
  useDocumentTitle('Messages');
  const [searchParams, setSearchParams] = useSearchParams();
  const clearTo = useCallback(() => setSearchParams({}, { replace: true }), [setSearchParams]);

  return (
    <PageTransition>
      <div className="space-y-4 pb-12">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Messages</h1>
          <p className="text-sm text-gray-500 mt-1">
            Real-time direct messages with department colleagues and managers.
          </p>
        </div>
        <MessagingPanel openWith={searchParams.get('to')} onOpened={clearTo} />
      </div>
    </PageTransition>
  );
};

export default MessagesPage;
