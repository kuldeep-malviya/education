import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { User, Mail, Lock, ArrowRight } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../store/auth';

const Register = () => {
  const { register, handleSubmit, watch } = useForm({ defaultValues: { role: 'student' } });
  const role = watch('role');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', values);
      useAuthStore.getState().setSession(data.user, data.accessToken);
      toast.success('Welcome to StudyPath!');
      navigate(data.user.role === 'teacher' ? '/teacher' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative grid place-items-center overflow-hidden px-4 py-20">
      <div className="orbs" aria-hidden>
        <div className="orb h-72 w-72 -top-10 left-1/4 bg-brand-400/30 animate-float" />
        <div
          className="orb h-72 w-72 bottom-0 right-1/4 bg-[#22d3ee]/25 animate-float"
          style={{ animationDelay: '-4s' }}
        />
      </div>
      <div className="card relative w-full max-w-md p-8">
        <h1 className="font-display text-2xl font-bold">Create your account</h1>
        <p className="text-sm text-slate-500 mt-1">Learn, teach, ship — all in one place.</p>

        <div className="mt-6 grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          {['student', 'teacher'].map((r) => (
            <label
              key={r}
              className={`cursor-pointer rounded-lg py-2 text-center text-sm font-semibold capitalize ${
                role === r ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              <input type="radio" value={r} {...register('role')} className="sr-only" />
              {r === 'student' ? 'I want to learn' : 'I want to teach'}
            </label>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="label">Full name</label>
            <div className="relative mt-1">
              <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input className="input pl-9" {...register('name', { required: true })} />
            </div>
          </div>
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
          <div>
            <label className="label">Password</label>
            <div className="relative mt-1">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                className="input pl-9"
                placeholder="Min 8 characters"
                {...register('password', { required: true, minLength: 8 })}
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating…' : 'Create account'} <ArrowRight className="h-4 w-4" />
          </button>
        </form>
        <p className="mt-6 text-sm text-slate-500 text-center">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-600 font-semibold">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
