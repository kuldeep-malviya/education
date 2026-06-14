import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../store/auth';

const Login = () => {
  const { register, handleSubmit, formState } = useForm();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', values);
      useAuthStore.getState().setSession(data.user, data.accessToken);
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}!`);
      const from = params.get('from');
      navigate(
        from || (data.user.role === 'teacher' ? '/teacher' : '/dashboard'),
        { replace: true }
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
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
        <h1 className="font-display text-2xl font-bold">Welcome back</h1>
        <p className="text-sm text-slate-500 mt-1">Continue your learning journey.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="label">Email</label>
            <div className="relative mt-1">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                autoComplete="email"
                className="input pl-9"
                placeholder="you@studypath.app"
                {...register('email', { required: true })}
              />
            </div>
          </div>
          <div>
            <label className="label flex items-center justify-between">
              Password
              <Link to="/forgot-password" className="text-xs text-brand-600">
                Forgot?
              </Link>
            </label>
            <div className="relative mt-1">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                autoComplete="current-password"
                className="input pl-9"
                placeholder="••••••••"
                {...register('password', { required: true, minLength: 8 })}
              />
            </div>
            {formState.errors.password && (
              <p className="text-xs text-red-500 mt-1">Min 8 characters</p>
            )}
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing in…' : 'Sign in'} <ArrowRight className="h-4 w-4" />
          </button>
        </form>
        <p className="mt-6 text-sm text-slate-500 text-center">
          New here?{' '}
          <Link to="/register" className="text-brand-600 font-semibold">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
