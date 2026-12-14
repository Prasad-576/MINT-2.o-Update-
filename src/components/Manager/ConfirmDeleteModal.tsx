import Modal from '@components/Common/Modal';
import Button from '@components/Common/Button';

interface Props { isOpen: boolean; title: string; message: string; onCancel: () => void; onConfirm: () => void }

/** Shared delete confirmation (never window.confirm). */
const ConfirmDeleteModal = ({ isOpen, title, message, onCancel, onConfirm }: Props) => (
  <Modal isOpen={isOpen} onClose={onCancel} title={title} maxWidth="max-w-sm">
    <div className="p-5">
      <p className="text-[13px] text-gray-700 mb-4">{message}</p>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel} className="text-[12px]">Cancel</Button>
        <Button onClick={onConfirm} className="text-[12px] bg-red-600 hover:bg-red-700 text-white">Delete</Button>
      </div>
    </div>
  </Modal>
);

export default ConfirmDeleteModal;
