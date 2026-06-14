import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { EmptyState } from '../../components/EmptyState';

const MyLearning = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/enrollments/me')
      .then(({ data }) => setItems(data.enrollments || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold">My learning</h1>
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton aspect-[5/4]" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No courses yet"
          message="Enroll in your first course to start learning."
          action={
            <Link to="/courses" className="btn-primary">
              Browse courses
            </Link>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((e) => (
            <Link
              key={e._id}
              to={`/learn/${e.course.slug}`}
              className="card overflow-hidden hover:shadow-soft"
            >
              <div className="aspect-video bg-gradient-to-br from-brand-300 to-brand-700">
                {e.course?.thumbnail?.url && (
                  <img src={e.course.thumbnail.url} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="p-4 space-y-2">
                <div className="font-semibold line-clamp-2">{e.course.title}</div>
                <div className="text-xs text-slate-500">{e.course.instructor?.name}</div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-brand-500" style={{ width: `${e.progress || 0}%` }} />
                </div>
                <div className="text-xs text-slate-500">{e.progress || 0}% complete</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyLearning;
