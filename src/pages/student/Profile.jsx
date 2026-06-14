import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Camera } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../lib/api';
import { useAuthStore } from '../../store/auth';
import { Avatar } from '../../components/Avatar';

const Profile = () => {
  const { user } = useAuth();
  const { register, handleSubmit } = useForm({
    defaultValues: {
      name: user?.name,
      headline: user?.headline,
      subject: user?.subject,
      bio: user?.bio,
      website: user?.socials?.website,
      twitter: user?.socials?.twitter,
      linkedin: user?.socials?.linkedin,
    },
  });
  const pwForm = useForm();
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const uploadAvatar = async (file) => {
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await api.post('/uploads/image', fd);
      const { data: res } = await api.patch('/users/me', {
        avatar: { url: data.file.url, publicId: data.file.publicId },
      });
      useAuthStore.getState().setUser(res.user);
      toast.success('Photo updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const save = async (values) => {
    try {
      const { data } = await api.patch('/users/me', {
        name: values.name,
        headline: values.headline,
        subject: values.subject,
        bio: values.bio,
        socials: {
          website: values.website,
          twitter: values.twitter,
          linkedin: values.linkedin,
        },
      });
      useAuthStore.getState().setUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const changePassword = async (values) => {
    try {
      await api.post('/users/me/password', values);
      toast.success('Password changed — please sign in again.');
      useAuthStore.getState().clear();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change password');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="card p-6 flex flex-col items-center text-center">
        <div className="relative">
          <Avatar size={88} name={user?.name} src={user?.avatar?.url} />
          <label
            className="absolute -bottom-1 -right-1 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-brand-600 text-white shadow-sm hover:bg-brand-700"
            title="Upload photo"
          >
            <Camera className="h-4 w-4" />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => uploadAvatar(e.target.files?.[0])}
            />
          </label>
        </div>
        {uploadingAvatar && <p className="text-xs text-slate-500 mt-2">Uploading…</p>}
        <h2 className="font-display text-lg font-bold mt-3">{user?.name}</h2>
        <p className="text-sm text-slate-500">{user?.email}</p>
        <span className="badge mt-2 bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200 capitalize">
          {user?.role}
        </span>
      </div>

      <form onSubmit={handleSubmit(save)} className="card p-6 space-y-4 lg:col-span-2">
        <h3 className="font-display text-lg font-bold">Profile details</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Full name</label>
            <input className="input mt-1" {...register('name')} />
          </div>
          <div>
            <label className="label">Headline</label>
            <input className="input mt-1" {...register('headline')} />
          </div>
        </div>
        {user?.role === 'teacher' && (
          <div>
            <label className="label">Subject / Specialty</label>
            <input
              className="input mt-1"
              placeholder="e.g. Communication"
              {...register('subject')}
            />
            <p className="text-[11px] text-slate-500 mt-1">
              New courses you create will be listed under this subject.
            </p>
          </div>
        )}
        <div>
          <label className="label">Bio</label>
          <textarea rows={3} className="input mt-1 resize-none" {...register('bio')} />
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="label">Website</label>
            <input className="input mt-1" {...register('website')} />
          </div>
          <div>
            <label className="label">Twitter / X</label>
            <input className="input mt-1" {...register('twitter')} />
          </div>
          <div>
            <label className="label">LinkedIn</label>
            <input className="input mt-1" {...register('linkedin')} />
          </div>
        </div>
        <button className="btn-primary">Save changes</button>
      </form>

      <form
        onSubmit={pwForm.handleSubmit(changePassword)}
        className="card p-6 space-y-4 lg:col-span-3"
      >
        <h3 className="font-display text-lg font-bold">Change password</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Current password</label>
            <input
              type="password"
              className="input mt-1"
              {...pwForm.register('current', { required: true })}
            />
          </div>
          <div>
            <label className="label">New password</label>
            <input
              type="password"
              className="input mt-1"
              {...pwForm.register('next', { required: true, minLength: 8 })}
            />
          </div>
        </div>
        <button className="btn-secondary">Update password</button>
      </form>
    </div>
  );
};

export default Profile;
