import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Award } from 'lucide-react';
import Button from '@components/Common/Button';
import { Err } from '../tasks/FormBits';
import { inputCls, labelCls } from '../tasks/formStyles';
import { useTeamActions } from '@hooks/useTeamActions';
import { kudosSchema, KudosFormValues } from '@services/teamSchemas';
import { formatRelativeTime } from '@utils/date';
import { personName } from '@utils/people';
import { Employee } from '../../../types/people';

const KudosTab = ({ employee }: { employee: Employee }) => {
  const { kudosFor, sendKudos } = useTeamActions();
  const list = kudosFor(employee.id);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<KudosFormValues>({ resolver: zodResolver(kudosSchema), defaultValues: { message: '' } });

  const submit = (v: KudosFormValues) => {
    const r = sendKudos(employee.id, v.message);
    if (!r.ok) { toast.error(r.error); return; }
    toast.success(`Kudos sent to ${employee.name}`);
    reset({ message: '' });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-4">
      <form onSubmit={handleSubmit(submit)} noValidate className="rounded-xl border border-gray-100 p-4 space-y-2 h-fit">
        <label htmlFor="kudos-message" className={labelCls}>Send kudos to {employee.name}</label>
        <textarea id="kudos-message" {...register('message')} aria-invalid={!!errors.message} placeholder="What did they do well?" className={`${inputCls} min-h-[90px]`} />
        <Err msg={errors.message?.message} />
        <p className="text-[11px] text-gray-500">{employee.name} gets a notification and sees this on their dashboard.</p>
        <div className="flex justify-end"><Button type="submit" className="text-[12px] gap-1.5"><Award size={13} aria-hidden="true" /> Send kudos</Button></div>
      </form>
      <section className="rounded-xl border border-gray-100 p-4">
        <h3 className="text-[13px] font-bold text-gray-900 mb-3">Recognition received</h3>
        {list.length === 0 ? (
          <p className="text-[12px] text-gray-500 py-6 text-center">No kudos yet.</p>
        ) : (
          <ul className="space-y-2">
            {list.map((k) => (
              <li key={k.id} className="p-3 rounded-lg bg-amber-50/60 border border-amber-100">
                <p className="text-[12px] text-gray-800">{k.message}</p>
                <p className="text-[11px] text-gray-500 mt-1">From {personName(k.fromId)} · {formatRelativeTime(k.createdAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default KudosTab;
