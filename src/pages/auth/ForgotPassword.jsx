import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail } from 'lucide-react';
import { api } from '../../lib/api';

const ForgotPassword = () => {
  const { register, handleSubmit } = useForm();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', values);
      setSent(true);
      toast.success('If the email exists, a reset token was sent.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page grid place-items-center py-16">
      <div className="card w-full max-w-md p-8">
        <h1 className="font-display text-2xl font-bold">Forgot your password?</h1>
        <p className="text-sm text-slate-500 mt-1">
          We’ll send a reset token to your email.
        </p>
        {sent ? (
          <div className="mt-6 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 p-4 text-sm text-emerald-700 dark:text-emerald-200">
            Check your inbox. Then{' '}
            <Link to="/reset-password" className="font-semibold underline">
              reset your password
            </Link>
            .
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="label">Email</label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  className="input pl-9"
                  {...register('email', { required: true })}
                />
              </div>
            </div>
            <button disabled={loading} className="btn-primary w-full">
              {loading ? 'Sending…' : 'Send reset token'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
