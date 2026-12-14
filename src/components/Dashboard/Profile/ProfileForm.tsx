import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Save, Plus, X, AlertCircle, Building2, UserCheck, Calendar, Briefcase } from 'lucide-react';
import { User } from '../../../types/user';
import toast from 'react-hot-toast';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(7, 'Please enter a valid phone number'),
  bio: z.string().max(280, 'Bio cannot exceed 280 characters'),
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  user: User;
  avatar?: string;
  onSave: (data: { name: string; phone: string; bio: string; skills: string[]; avatar?: string }) => void;
}

export const ProfileForm: React.FC<ProfileFormProps> = ({ user, avatar, onSave }) => {
  const [skills, setSkills] = useState<string[]>(
    user.skills && user.skills.length > 0
      ? user.skills
      : ['UI/UX Design', 'React', 'TypeScript', 'Tailwind CSS']
  );
  const [newSkill, setNewSkill] = useState('');
  const [skillError, setSkillError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name || 'Alex Morgan',
      phone: user.phone || '+1 (555) 234-5678',
      bio: user.bio || 'Product Designer and Frontend Engineer specializing in team workflows and design systems.',
    },
  });

  const bioValue = watch('bio') || '';

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (skills.includes(trimmed)) {
      setSkillError('Skill already exists.');
      return;
    }
    setSkills([...skills, trimmed]);
    setNewSkill('');
    setSkillError(null);
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const onSubmit = (data: ProfileFormData) => {
    if (skills.length === 0) {
      setSkillError('Please add at least one skill tag.');
      return;
    }
    onSave({
      name: data.name.trim(),
      phone: data.phone.trim(),
      bio: data.bio.trim(),
      skills,
      avatar,
    });
    toast.success('Profile updated successfully!');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Read-Only Employment Information Card */}
      <div className="bg-gray-50/70 rounded-xl border border-gray-200/80 p-4">
        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
          Employment Record (Official)
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {[
            { icon: <Building2 size={16} className="text-teal-primary shrink-0" />, label: 'Department', value: user.department || 'Growth Marketing' },
            { icon: <UserCheck size={16} className="text-teal-primary shrink-0" />, label: 'Reporting Manager', value: user.managerName || 'Sarah Chen' },
            { icon: <Calendar size={16} className="text-teal-primary shrink-0" />, label: 'Join Date', value: user.joinDate || 'March 15, 2024' },
            { icon: <Briefcase size={16} className="text-teal-primary shrink-0" />, label: 'Role Designation', value: user.role },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              {item.icon}
              <div>
                <span className="text-gray-400 block text-[10px]">{item.label}</span>
                <strong className="text-gray-800 capitalize">{item.value}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Editable Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Full Name
          </label>
          <input
            type="text"
            {...register('name')}
            className="w-full text-xs rounded-lg border border-gray-300 p-2.5 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary focus:border-teal-primary"
          />
          {errors.name && (
            <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Phone Number
          </label>
          <input
            type="text"
            {...register('phone')}
            className="w-full text-xs rounded-lg border border-gray-300 p-2.5 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary focus:border-teal-primary"
          />
          {errors.phone && (
            <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      {/* Bio Textarea */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-semibold text-gray-700">
            Professional Bio
          </label>
          <span
            className={`text-[11px] ${
              bioValue.length > 280 ? 'text-rose-600 font-bold' : 'text-gray-400'
            }`}
          >
            {bioValue.length} / 280
          </span>
        </div>
        <textarea
          rows={3}
          maxLength={280}
          {...register('bio')}
          placeholder="Brief intro about your role, projects, and domain interests..."
          className="w-full text-xs rounded-lg border border-gray-300 p-2.5 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary focus:border-teal-primary"
        />
        {errors.bio && (
          <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
            <AlertCircle size={12} /> {errors.bio.message}
          </p>
        )}
      </div>

      {/* Skills Tag Section */}
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          Skills & Core Competencies (Removable Tags)
        </label>
        
        <div className="flex flex-wrap gap-2 mb-3 min-h-8 p-2 rounded-lg bg-gray-50 border border-gray-200">
          {skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-white border border-gray-200 text-teal-900 shadow-2xs"
            >
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => handleRemoveSkill(skill)}
                className="text-gray-400 hover:text-rose-600 transition"
                aria-label={`Remove skill ${skill}`}
              >
                <X size={12} />
              </button>
            </span>
          ))}
          {skills.length === 0 && (
            <span className="text-xs text-gray-400 italic">No skills added yet.</span>
          )}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => {
              setNewSkill(e.target.value);
              setSkillError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddSkill();
              }
            }}
            placeholder="Type a skill (e.g. Next.js, Figma, SQL) and press Enter..."
            className="flex-1 text-xs rounded-lg border border-gray-300 px-3 py-2 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary focus:border-teal-primary"
          />
          <button
            type="button"
            onClick={handleAddSkill}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
          >
            <Plus size={14} /> Add
          </button>
        </div>
        {skillError && (
          <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
            <AlertCircle size={12} /> {skillError}
          </p>
        )}
      </div>

      {/* Save Button */}
      <div className="pt-2 border-t border-gray-100 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold text-white bg-teal-primary hover:bg-teal-hover transition shadow-xs active:scale-[0.99]"
        >
          <Save size={14} />
          Save Profile Changes
        </button>
      </div>
    </form>
  );
};
