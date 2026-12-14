import Button from '@components/Common/Button';

export const Err = ({ msg }: { msg?: string }) =>
  msg ? <p role="alert" className="text-[11px] text-red-600 mt-1">{msg}</p> : null;

export const Actions = ({ onCancel, label, danger }: { onCancel: () => void; label: string; danger?: boolean }) => (
  <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
    <Button type="button" variant="ghost" onClick={onCancel} className="text-[12px]">Cancel</Button>
    <Button type="submit" className={`text-[12px] ${danger ? 'bg-red-600 hover:bg-red-700 text-white' : ''}`}>{label}</Button>
  </div>
);
