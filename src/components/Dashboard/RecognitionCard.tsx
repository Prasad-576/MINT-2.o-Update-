import { Award } from 'lucide-react';
import Card from '../Common/Card';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';
import { teamService } from '@services/teamService';
import { formatRelativeTime } from '@utils/date';
import { personName } from '@utils/people';

/** Kudos the signed-in employee has received. Reads kudos only; private notes never reach employee screens. */
const RecognitionCard = () => {
  const { state } = useAppData();
  const { user } = useAuth();
  const kudos = user?.employeeId ? teamService.kudosFor(state, user.employeeId).slice(0, 3) : [];

  return (
    <Card className="!p-4">
      <div className="flex items-center gap-2 mb-3">
        <Award size={16} className="text-amber-500" aria-hidden="true" />
        <h2 className="text-[14px] font-bold text-gray-900">Recognition</h2>
      </div>
      {kudos.length === 0 ? (
        <p className="text-[12px] text-gray-500">No kudos yet. Keep it up!</p>
      ) : (
        <ul className="space-y-2">
          {kudos.map((k) => (
            <li key={k.id} className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-100">
              <p className="text-[12px] text-gray-800">{k.message}</p>
              <p className="text-[10px] text-gray-500 mt-1">{personName(k.fromId)} · {formatRelativeTime(k.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};

export default RecognitionCard;
