import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, IndianRupee, Star, Plus } from 'lucide-react';
import { api } from '../../lib/api';

const Stat = ({ icon: Icon, label, value }) => (
  <div className="card p-5 flex items-center gap-4">
    <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
      <Icon className="h-5 w-5" />
    </div>
    <div>
      <div className="text-xs uppercase tracking-widest text-slate-500">{label}</div>
      <div className="font-display text-2xl font-bold">{value}</div>
    </div>
  </div>
);

const TeacherDashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/courses/mine/analytics').then(({ data }) => setData(data));
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Instructor dashboard</h1>
          <p className="text-slate-500">Track your courses, students and earnings.</p>
        </div>
        <Link to="/teacher/courses" className="btn-primary">
          <Plus className="h-4 w-4" /> New course
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={BookOpen} label="Courses" value={data?.summary?.totalCourses ?? '—'} />
        <Stat icon={Users} label="Students" value={data?.summary?.totalStudents ?? '—'} />
        <Stat
          icon={IndianRupee}
          label="Revenue"
          value={
            data?.summary?.totalRevenue != null
              ? `₹${data.summary.totalRevenue.toLocaleString('en-IN')}`
              : '—'
          }
        />
        <Stat
          icon={Star}
          label="Avg rating"
          value={data?.summary?.averageRating?.toFixed(1) ?? '—'}
        />
      </div>

      <div className="card p-6">
        <h2 className="font-display text-lg font-bold mb-4">Course performance</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-slate-500">
              <tr>
                <th className="py-2">Course</th>
                <th className="py-2">Enrollments</th>
                <th className="py-2">Rating</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {data?.courses?.map((c) => (
                <tr key={c._id}>
                  <td className="py-3 font-medium">
                    <Link to={`/teacher/courses/${c._id}`} className="hover:text-brand-600">
                      {c.title}
                    </Link>
                  </td>
                  <td className="py-3">{c.enrollments}</td>
                  <td className="py-3">{c.rating?.average?.toFixed(1) || '—'}</td>
                  <td className="py-3">
                    <span
                      className={`badge ${
                        c.isPublished
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {c.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                </tr>
              ))}
              {(!data?.courses || data.courses.length === 0) && (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-slate-500">
                    No courses yet. Create your first one!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
