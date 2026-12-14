import { useState } from 'react';
import toast from 'react-hot-toast';
import PageTransition from '@components/Common/PageTransition';
import { AvatarUpload } from '@components/Dashboard/Profile/AvatarUpload';
import ManagerProfileForm from '@components/Manager/profile/ManagerProfileForm';
import { useAuth } from '@hooks/useAuth';
import { useAppData } from '@hooks/useAppData';
import { useTeam } from '@hooks/useTeam';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { saveManagerProfile, ManagerProfileValues } from '@services/managerProfileService';
import { formatDate } from '@utils/date';

/** /manager/profile: reuses the employee photo upload and profile layout with manager fields. */
const ManagerProfile = () => {
  useDocumentTitle('Manager Profile');
  const { user, updateProfile } = useAuth();
  const { state, commitServiceResult } = useAppData();
  const { currentManager, currentDepartment, teamMembersCount } = useTeam();
  const [avatar, setAvatar] = useState<string | undefined>(user?.avatar);

  if (!user) return null;
  // The title is only ever set by saving this form.
  const savedBefore = user.title !== undefined;

  const save = (values: ManagerProfileValues) => {
    const r = saveManagerProfile(state, user, values);
    if (!r.ok) {
      toast.error(r.error);
      return;
    }
    commitServiceResult(r.data);
    updateProfile({ ...values, avatar });
    toast.success('Profile saved');
  };

  return (
    <PageTransition>
      <div className="space-y-6 pb-12 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Profile</h1>
          <p className="text-sm text-gray-500 mt-1">How your team sees you: name, title, contact details and working hours.</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200/80 p-6 shadow-xs space-y-6">
          <div className="pb-6 border-b border-gray-100">
            <h2 className="text-sm font-bold text-gray-900 mb-4">Profile photo</h2>
            <AvatarUpload currentAvatar={avatar} name={user.name} onAvatarChange={setAvatar} />
          </div>

          <ManagerProfileForm
            initial={
              savedBefore
                ? { name: user.name, title: user.title ?? '', phone: user.phone ?? '', workingHours: user.workingHours ?? '', bio: user.bio ?? '' }
                : // First visit: the session holds employee-style demo extras, so start from the roster record.
                  { name: user.name, title: currentManager?.title ?? '', phone: currentManager?.phone ?? '', workingHours: 'Mon–Fri, 9:00–17:30', bio: '' }
            }
            department={currentDepartment?.name ?? user.department ?? '—'}
            joinDate={currentManager?.joinDate ? formatDate(`${currentManager.joinDate}T00:00:00`) : '—'}
            teamSize={teamMembersCount}
            onSave={save}
          />
        </div>
      </div>
    </PageTransition>
  );
};

export default ManagerProfile;
