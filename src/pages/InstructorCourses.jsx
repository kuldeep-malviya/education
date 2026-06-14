import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { api } from '../lib/api';
import { Avatar } from '../components/Avatar';
import { CourseCard } from '../components/CourseCard';
import { EmptyState } from '../components/EmptyState';

const InstructorCourses = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    api
      .get(`/users/${id}`)
      .then(({ data: d }) => alive && setData(d))
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container-page py-10">
        <div className="skeleton h-32 w-full mb-6 rounded-2xl" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton aspect-[5/4]" />
          ))}
        </div>
      </div>
    );
  }

  const teacher = data?.user;
  const courses = data?.courses || [];

  return (
    <div className="container-page py-10">
      <Link
        to="/courses"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-600 mb-6"
      >
        <ChevronLeft className="h-4 w-4" /> All teachers
      </Link>

      <div className="card p-6 mb-8 flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
        <Avatar size={96} name={teacher?.name} src={teacher?.avatar?.url} />
        <div>
          <h1 className="font-display text-2xl font-bold">{teacher?.name}</h1>
          {teacher?.subject && (
            <span className="badge mt-1 bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">
              {teacher.subject}
            </span>
          )}
          {teacher?.headline && (
            <p className="text-sm text-slate-500 mt-2">{teacher.headline}</p>
          )}
          {teacher?.bio && (
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-2xl">
              {teacher.bio}
            </p>
          )}
        </div>
      </div>

      <h2 className="font-display text-xl font-bold mb-4">
        Courses by {teacher?.name?.split(' ')[0] || 'this teacher'}
      </h2>
      {courses.length === 0 ? (
        <EmptyState
          title="No courses yet"
          message="This teacher hasn’t published any courses yet."
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((c) => (
            <CourseCard key={c._id} course={c} />
          ))}
        </div>
      )}
    </div>
  );
};

export default InstructorCourses;
