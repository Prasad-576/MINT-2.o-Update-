import { useCallback, useState } from 'react';
import PageTransition from '@components/Common/PageTransition';
import AssignTaskForm from '@components/Manager/AssignTaskForm';
import DraftsPanel from '@components/Manager/DraftsPanel';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { Task } from '../../types/task';

const AssignTasks = () => {
  useDocumentTitle('Assign Tasks');
  const [resumeDraft, setResumeDraft] = useState<Task | null>(null);
  const handleLoaded = useCallback(() => setResumeDraft(null), []);

  return (
    <PageTransition>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Assign tasks</h1>
        <p className="text-sm text-gray-500">Assign work to one or more people on your team, or start from a draft or template.</p>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6 items-start">
        <AssignTaskForm resumeDraft={resumeDraft} onDraftLoaded={handleLoaded} />
        <DraftsPanel onResume={(d) => { setResumeDraft(d); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
      </div>
    </PageTransition>
  );
};

export default AssignTasks;
