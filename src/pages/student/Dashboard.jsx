import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Trophy, BookOpenCheck, Target } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';
import { CourseCard } from '../../components/CourseCard';

const StatCard = ({ icon: Icon, label, value, accent = 'brand' }) => (
  <div className="card p-5 flex items-center gap-4">
    <div
      className={`grid h-12 w-12 place-items-center rounded-xl bg-${accent}-100 text-${accent}-700
                  dark:bg-${accent}-900/40 dark:text-${accent}-300`}
    >
      <Icon className="h-5 w-5" />
    </div>
    <div>
      <div className="text-xs uppercase tracking-widest text-slate-500">{label}</div>
      <div className="font-display text-2xl font-bold">{value}</div>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [recommended, setRecommended] = useState([]);

  useEffect(() => {
    api.get('/enrollments/me').then(({ data }) => setEnrollments(data.enrollments || []));
    api
      .get('/courses', { params: { featured: 'true', limit: 6 } })
      .then(({ data }) => {
        if (data.data?.length) {
          setRecommended(data.data);
        } else {
          api
            .get('/courses', { params: { limit: 6, sort: '-enrollmentCount' } })
            .then(({ data: d }) => setRecommended(d.data || []));
        }
      });
  }, []);

  const inProgress = enrollments.filter((e) => e.progress < 100);
  const completed = enrollments.filter((e) => e.progress === 100).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-slate-500">Pick up where you left off.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Flame} label="Streak" value={`${user?.streak?.count || 0} days`} />
        <StatCard icon={BookOpenCheck} label="In progress" value={inProgress.length} />
        <StatCard icon={Trophy} label="Completed" value={completed} />
        <StatCard icon={Target} label="Goal this week" value="5h / 8h" />
      </div>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold">Continue learning</h2>
          <Link to="/my-learning" className="text-sm text-brand-600 font-semibold">
            View all
          </Link>
        </div>
        {inProgress.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-slate-500 mb-3">You’re not enrolled in any course yet.</p>
            <Link to="/courses" className="btn-primary inline-flex">
              Browse courses
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {inProgress.slice(0, 3).map((e) => (
              <Link
                key={e._id}
                to={`/learn/${e.course.slug}`}
                className="card overflow-hidden hover:shadow-soft transition-shadow"
              >
                <div className="aspect-video bg-gradient-to-br from-brand-300 to-brand-700">
                  {e.course?.thumbnail?.url && (
                    <img
                      src={e.course.thumbnail.url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="p-4">
                  <div className="font-semibold line-clamp-1">{e.course.title}</div>
                  <div className="mt-3 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-brand-500"
                      style={{ width: `${e.progress || 0}%` }}
                    />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{e.progress || 0}% complete</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-display text-xl font-bold mb-4">Recommended for you</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommended.map((c) => (
            <CourseCard key={c._id} course={c} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
