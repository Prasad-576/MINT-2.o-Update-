import { Clock, AlertTriangle } from 'lucide-react';
import { waitingInfo, WaitingLevel } from '@utils/reviewStatus';
import { useManagerSettings } from '@hooks/useManagerSettings';

const levelStyles: Record<WaitingLevel, string> = {
  neutral: 'bg-gray-100 text-gray-600',
  warn: 'bg-amber-100 text-amber-800',
  alert: 'bg-red-100 text-red-700',
};

/** "Waiting 2 days" with colour and icon; amber and red thresholds come from the manager's settings. */
const WaitingTimeBadge = ({ submittedAt }: { submittedAt: string }) => {
  const { settings } = useManagerSettings();
  const { label, level } = waitingInfo(submittedAt, settings);
  const Icon = level === 'neutral' ? Clock : AlertTriangle;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold whitespace-nowrap ${levelStyles[level]}`}
    >
      <Icon size={11} aria-hidden="true" />
      {label}
    </span>
  );
};

export default WaitingTimeBadge;
