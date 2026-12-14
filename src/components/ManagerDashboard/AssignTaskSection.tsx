import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import AssignTaskForm from '../Manager/AssignTaskForm';

/** Dashboard entry point for assigning work; the full page adds drafts. */
const AssignTaskSection = () => (
  <div className="mt-4 mb-6" id="assign-task">
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-base font-semibold text-gray-900">Assign new task</h2>
      <Link
        to="/manager/assign"
        className="inline-flex items-center gap-1 text-[12px] font-semibold text-teal-primary hover:text-teal-hover rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
      >
        Drafts and templates <ArrowRight size={13} aria-hidden="true" />
      </Link>
    </div>
    <AssignTaskForm />
  </div>
);

export default AssignTaskSection;
