import { Inbox } from 'lucide-react';

const EmptyList = ({ title, hint }: { title: string; hint?: string }) => (
  <div className="py-12 text-center text-gray-500">
    <Inbox size={28} className="mx-auto mb-2 text-gray-300" aria-hidden="true" />
    <p className="text-[13px] font-semibold">{title}</p>
    {hint && <p className="text-[11px] text-gray-400 mt-1">{hint}</p>}
  </div>
);

export default EmptyList;
