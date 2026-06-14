import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../../lib/api';

const ResetPassword = () => {
  const { register, handleSubmit } = useForm();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      await api.post('/auth/reset-password', values);
      toast.success('Password updated — please log in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page grid place-items-center py-16">
      <div className="card w-full max-w-md p-8">
        <h1 className="font-display text-2xl font-bold">Reset password</h1>
        <p className="text-sm text-slate-500 mt-1">
          Paste the token you received and choose a new password.
        </p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="label">Reset token</label>
            <input className="input mt-1" {...register('token', { required: true })} />
          </div>
          <div>
            <label className="label">New password</label>
            <input
              type="password"
              className="input mt-1"
              {...register('password', { required: true, minLength: 8 })}
            />
          </div>
          <button disabled={loading} className="btn-primary w-full">
            {loading ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
