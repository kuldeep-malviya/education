import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Users } from 'lucide-react';
import { api } from '../lib/api';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';

const Courses = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  useEffect(() => {
    api
      .get('/courses/instructors')
      .then(({ data }) => setTeachers(data.teachers || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = teachers.filter((t) =>
    t.name?.toLowerCase().includes(q.trim().toLowerCase())
  );

  return (
    <div className="container-page py-10">
      <div className="flex flex-col gap-2 mb-6">
        <h1 className="font-display text-3xl font-bold">Browse teachers</h1>
        <p className="text-slate-500">
          Pick a teacher to see their courses.
        </p>
      </div>

      <div className="card p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="input pl-9"
            placeholder="Search teachers by name…"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton aspect-square rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No teachers found"
          message="Once teachers publish courses, they’ll show up here."
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {filtered.map((t) => (
            <Link
              key={t._id}
              to={`/courses/teacher/${t._id}`}
              className="card p-6 flex flex-col items-center text-center hover:shadow-soft transition-shadow"
            >
              <Avatar size={88} name={t.name} src={t.avatar?.url} />
              <h3 className="font-display font-semibold mt-4 line-clamp-1">{t.name}</h3>
              {t.subject && (
                <span className="badge mt-1 bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">
                  {t.subject}
                </span>
              )}
              <p className="text-xs text-slate-500 mt-2">
                {t.courseCount} {t.courseCount === 1 ? 'course' : 'courses'}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Courses;
