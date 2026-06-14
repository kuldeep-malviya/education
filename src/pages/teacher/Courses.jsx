import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';
import { useAuthStore } from '../../store/auth';

const TeacherCourses = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();
  const { register, handleSubmit, reset } = useForm();

  const load = () =>
    api.get('/courses/mine/list').then(({ data }) => setCourses(data.courses || []));

  useEffect(() => {
    load();
  }, []);

  const remove = async (e, course) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm(`Delete "${course.title}"? This removes all its videos and notes.`)) return;
    try {
      await api.delete(`/courses/${course._id}`);
      setCourses((list) => list.filter((c) => c._id !== course._id));
      toast.success('Course deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete');
    }
  };

  const submit = async (values) => {
    try {
      const { data } = await api.post('/courses', values);
      if (values.subject && values.subject !== user?.subject) {
        useAuthStore.getState().setUser({ ...user, subject: values.subject });
      }
      toast.success('Course created');
      reset();
      setCreating(false);
      navigate(`/teacher/courses/${data.course._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create course');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">My courses</h1>
        <button onClick={() => setCreating((v) => !v)} className="btn-primary">
          <Plus className="h-4 w-4" /> New course
        </button>
      </div>

      {creating && (
        <form onSubmit={handleSubmit(submit)} className="card p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Course title</label>
              <input className="input mt-1" {...register('title', { required: true })} />
            </div>
            <div>
              <label className="label">Subject</label>
              <input
                className="input mt-1"
                placeholder="e.g. Communication"
                defaultValue={user?.subject || ''}
                {...register('subject', { required: true })}
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Your courses will be listed under this subject.
              </p>
            </div>
          </div>
          <div>
            <label className="label">Subtitle</label>
            <input className="input mt-1" {...register('subtitle')} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              rows={4}
              className="input mt-1 resize-none"
              {...register('description', { required: true })}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Level</label>
              <select className="input mt-1" {...register('level')}>
                <option value="all">All</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="label">Language</label>
              <input defaultValue="English" className="input mt-1" {...register('language')} />
            </div>
          </div>
          <div className="rounded-xl bg-brand-50/70 dark:bg-brand-900/20 border border-brand-100 dark:border-brand-900/40 p-3 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-semibold">Step 1 of 2:</span> This just creates your course. On
            the next screen you’ll add a thumbnail, sections and your videos / PDF notes. All
            courses are free and go live for students right away.
          </div>
          <div className="flex gap-3">
            <button className="btn-primary">Create &amp; add videos</button>
            <button type="button" onClick={() => setCreating(false)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="card divide-y divide-slate-200 dark:divide-slate-800">
        {courses.length === 0 && (
          <div className="p-10 text-center text-slate-500">No courses yet.</div>
        )}
        {courses.map((c) => (
          <Link
            key={c._id}
            to={`/teacher/courses/${c._id}`}
            className="flex items-center justify-between gap-4 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50"
          >
            <div>
              <div className="font-semibold">{c.title}</div>
              <div className="text-xs text-slate-500">{c.category?.name}</div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`badge ${
                  c.isPublished
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {c.isPublished ? 'Live' : 'Draft'}
              </span>
              <button
                onClick={(e) => remove(e, c)}
                title="Delete course"
                className="grid h-8 w-8 place-items-center rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default TeacherCourses;
