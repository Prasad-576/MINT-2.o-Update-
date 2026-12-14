import React, { useState, useMemo } from 'react';
import PageTransition from '@components/Common/PageTransition';
import { useAuth } from '@hooks/useAuth';
import { useAppData } from '@hooks/useAppData';
import { useTasks } from '@hooks/useTasks';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { AvatarUpload } from '@components/Dashboard/Profile/AvatarUpload';
import { ProfileForm } from '@components/Dashboard/Profile/ProfileForm';
import { ProfileBadgesCard } from '@components/Dashboard/Profile/ProfileBadgesCard';
import { calculateBadges } from '@utils/metrics';

export const ProfilePage: React.FC = () => {
  useDocumentTitle('Employee Profile');
  const { user, updateProfile } = useAuth();
  const { state } = useAppData();
  const { myTasks } = useTasks();

  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(user?.avatar);

  const badges = useMemo(() => {
    return calculateBadges(
      myTasks,
      state.submissions,
      user?.employeeId || user?.id || 'emp-1'
    );
  }, [myTasks, state.submissions, user]);

  const handleSaveProfile = (data: {
    name: string;
    phone: string;
    bio: string;
    skills: string[];
    avatar?: string;
  }) => {
    updateProfile({
      name: data.name,
      phone: data.phone,
      bio: data.bio,
      skills: data.skills,
      avatar: avatarPreview,
    });
  };

  if (!user) return null;

  return (
    <PageTransition>
      <div className="space-y-6 pb-12 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Employee Profile</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your personal bio, contact info, skill tags, and inspect earned team badges.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200/80 p-6 shadow-xs space-y-6">
          {/* Avatar Section */}
          <div className="pb-6 border-b border-gray-100">
            <h3 className="text-sm font-bold text-gray-900 mb-4">Profile Photo & Identity</h3>
            <AvatarUpload
              currentAvatar={avatarPreview}
              name={user.name}
              onAvatarChange={setAvatarPreview}
            />
          </div>

          {/* Form Section */}
          <ProfileForm
            user={user}
            avatar={avatarPreview}
            onSave={handleSaveProfile}
          />
        </div>

        {/* Badges Section */}
        <ProfileBadgesCard badges={badges} />
      </div>
    </PageTransition>
  );
};

export default ProfilePage;

