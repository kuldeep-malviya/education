import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Clock,
  Users,
  Star,
  PlayCircle,
  Globe,
  Award,
  Heart,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { CourseCard } from '../components/CourseCard';
import { Avatar } from '../components/Avatar';
import { formatDuration } from '../lib/format';

const CourseDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [related, setRelated] = useState([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [openSection, setOpenSection] = useState(0);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [savingWishlist, setSavingWishlist] = useState(false);

  useEffect(() => {
    let alive = true;
    api.get(`/courses/${slug}`).then(({ data }) => {
      if (!alive) return;
      setCourse(data.course);
      setRelated(data.related || []);
      setIsEnrolled(!!data.isEnrolled);
      if (data.course?._id) {
        api.get(`/reviews/course/${data.course._id}`).then(({ data: r }) => {
          if (alive) setReviews(r.reviews || []);
        });
      }
    });
    return () => {
      alive = false;
    };
  }, [slug]);

  if (!course)
    return (
      <div className="container-page py-12">
        <div className="skeleton h-72 w-full mb-6" />
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="skeleton h-96 lg:col-span-2" />
          <div className="skeleton h-96" />
        </div>
      </div>
    );

  const enroll = async () => {
    if (!user) return navigate(`/login?from=/courses/${slug}`);
    setBusy(true);
    try {
      await api.post('/enrollments/free', { courseId: course._id });
      toast.success('Enrolled!');
      setIsEnrolled(true);
      navigate(`/learn/${slug}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Enrollment failed');
    } finally {
      setBusy(false);
    }
  };

  const toggleWishlist = async () => {
    if (!user) return navigate(`/login?from=/courses/${slug}`);
    setSavingWishlist(true);
    const next = !saved;
    setSaved(next);
    try {
      await api.post(`/users/wishlist/${course._id}`);
      toast.success(next ? 'Added to wishlist' : 'Removed from wishlist');
    } catch {
      setSaved(!next);
      toast.error('Could not update wishlist');
    } finally {
      setSavingWishlist(false);
    }
  };

  return (
    <>
      <section className="bg-slate-900 text-white">
        <div className="container-page py-12 grid lg:grid-cols-[2fr_1fr] gap-10">
          <div>
            <div className="text-xs uppercase tracking-widest text-brand-300 font-semibold">
              {course.category?.name}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold mt-2">
              {course.title}
            </h1>
            {course.subtitle && (
              <p className="text-slate-300 mt-2 text-lg max-w-2xl">{course.subtitle}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-slate-300">
              <span className="inline-flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {course.rating?.average?.toFixed(1) || '—'} ({course.rating?.count || 0})
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-4 w-4" /> {course.enrollmentCount || 0} students
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-4 w-4" /> {formatDuration(course.totalDuration)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Globe className="h-4 w-4" /> {course.language}
              </span>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <Avatar size={40} name={course.instructor?.name} src={course.instructor?.avatar?.url} />
              <div>
                <Link
                  to={`/courses/teacher/${course.instructor?._id}`}
                  className="text-sm font-semibold text-white"
                >
                  {course.instructor?.name}
                </Link>
                <div className="text-xs text-slate-400">{course.instructor?.headline}</div>
              </div>
            </div>
          </div>

          <aside className="card text-slate-900 dark:text-white p-5 h-fit lg:sticky lg:top-20">
            <div className="aspect-video rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 grid place-items-center text-white mb-4">
              {course.thumbnail?.url ? (
                <img
                  src={course.thumbnail.url}
                  alt=""
                  className="h-full w-full object-cover rounded-xl"
                />
              ) : (
                <PlayCircle className="h-14 w-14" />
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold text-emerald-600">Free</span>
            </div>
            {isEnrolled ? (
              <Link to={`/learn/${slug}`} className="btn-primary w-full mt-4">
                Continue learning
              </Link>
            ) : (
              <button onClick={enroll} disabled={busy} className="btn-primary w-full mt-4">
                {busy ? 'Processing…' : 'Enroll for free'}
              </button>
            )}
            <button
              onClick={toggleWishlist}
              disabled={savingWishlist}
              className="btn-secondary w-full mt-2"
            >
              <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
              {saved ? 'Saved to wishlist' : 'Add to wishlist'}
            </button>
            <ul className="mt-5 space-y-2 text-sm text-slate-500">
              <li className="flex items-center gap-2">
                <PlayCircle className="h-4 w-4" /> {course.totalLectures} on-demand lectures
              </li>
              <li className="flex items-center gap-2">
                <Award className="h-4 w-4" /> Certificate on completion
              </li>
              <li className="flex items-center gap-2">
                <Globe className="h-4 w-4" /> Full lifetime access
              </li>
            </ul>
          </aside>
        </div>
      </section>

      <section className="container-page py-12 grid lg:grid-cols-[2fr_1fr] gap-10">
        <div className="space-y-10">
          {course.outcomes?.length > 0 && (
            <div className="card p-6">
              <h2 className="font-display text-xl font-bold mb-3">What you’ll learn</h2>
              <ul className="grid sm:grid-cols-2 gap-2 text-sm">
                {course.outcomes.map((o) => (
                  <li key={o} className="flex gap-2">
                    <span className="text-emerald-500">✓</span> {o}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h2 className="font-display text-xl font-bold mb-3">Course content</h2>
            <div className="card divide-y divide-slate-200 dark:divide-slate-800">
              {course.sections?.map((s, i) => (
                <div key={s._id}>
                  <button
                    onClick={() => setOpenSection(openSection === i ? -1 : i)}
                    className="flex w-full items-center justify-between p-4 text-left"
                  >
                    <div>
                      <div className="font-semibold">{s.title}</div>
                      <div className="text-xs text-slate-500">
                        {s.lectures?.length || 0} lectures
                      </div>
                    </div>
                    {openSection === i ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                  {openSection === i && (
                    <ul className="px-4 pb-4 space-y-2 text-sm">
                      {s.lectures?.map((l) => (
                        <li
                          key={l._id}
                          className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        >
                          <span className="inline-flex items-center gap-2">
                            <PlayCircle className="h-4 w-4 text-brand-500" /> {l.title}
                            {l.isPreview && (
                              <span className="badge bg-brand-100 text-brand-700">Preview</span>
                            )}
                          </span>
                          <span className="text-xs text-slate-500">
                            {formatDuration(l.video?.duration)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-display text-xl font-bold mb-3">Description</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
              {course.description}
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold mb-3">Student reviews</h2>
            <div className="space-y-3">
              {reviews.length === 0 && (
                <p className="text-sm text-slate-500">No reviews yet.</p>
              )}
              {reviews.map((r) => (
                <div key={r._id} className="card p-4">
                  <div className="flex items-center gap-3">
                    <Avatar size={32} name={r.student?.name} src={r.student?.avatar?.url} />
                    <div>
                      <div className="text-sm font-semibold">{r.student?.name}</div>
                      <div className="flex gap-0.5 text-amber-400">
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star key={i} className="h-3 w-3 fill-amber-400" />
                        ))}
                      </div>
                    </div>
                  </div>
                  {r.comment && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-3">
                      {r.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          {course.requirements?.length > 0 && (
            <div className="card p-5">
              <h3 className="font-semibold mb-2">Requirements</h3>
              <ul className="text-sm space-y-1 text-slate-500 list-disc pl-4">
                {course.requirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          )}
          {related.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Related courses</h3>
              <div className="space-y-4">
                {related.slice(0, 3).map((c) => (
                  <CourseCard key={c._id} course={c} />
                ))}
              </div>
            </div>
          )}
        </aside>
      </section>
    </>
  );
};

export default CourseDetail;
