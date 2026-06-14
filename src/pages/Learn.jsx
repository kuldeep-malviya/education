import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Check, PlayCircle, ChevronLeft, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../lib/api';

const Learn = () => {
  const { slug } = useParams();
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [active, setActive] = useState(null);

  const load = async () => {
    const { data: c } = await api.get(`/courses/${slug}`);
    setCourse(c.course);
    if (c.course?._id) {
      const { data: e } = await api.get(`/enrollments/course/${c.course._id}`);
      setEnrollment(e.enrollment);
      const first =
        c.course.sections?.flatMap((s) => s.lectures || [])[0];
      if (first) {
        const { data: lec } = await api.get(`/lectures/${first._id}`);
        setActive(lec.lecture);
      }
    }
  };

  useEffect(() => {
    load().catch(() => toast.error('Could not load course'));
  }, [slug]);

  const openLecture = async (id) => {
    const { data } = await api.get(`/lectures/${id}`);
    setActive(data.lecture);
  };

  const markComplete = async () => {
    if (!active) return;
    const { data } = await api.post(`/lectures/${active._id}/complete`);
    setEnrollment(data.enrollment);
    toast.success('Marked complete');
  };

  if (!course) return <div className="p-8">Loading…</div>;

  const completed = new Set(
    (enrollment?.completedLectures || []).map((id) => id.toString())
  );

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[1fr_360px] bg-slate-950 text-white">
      <main className="p-4 lg:p-8 flex flex-col gap-4">
        <Link
          to={`/courses/${slug}`}
          className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" /> Back to course
        </Link>
        <h1 className="font-display text-2xl font-bold">
          {active?.title || course.title}
        </h1>
        <div className="aspect-video rounded-2xl bg-black overflow-hidden">
          {active?.type === 'youtube' && active?.youtubeId ? (
            <iframe
              key={active._id}
              src={`https://www.youtube.com/embed/${active.youtubeId}`}
              className="h-full w-full"
              allowFullScreen
              title={active.title}
            />
          ) : active?.video?.url ? (
            <video src={active.video.url} controls className="h-full w-full" />
          ) : active?.type === 'pdf' && active?.attachments?.[0]?.url ? (
            <iframe
              key={active._id}
              src={active.attachments[0].url}
              className="h-full w-full bg-white"
              title={active.title}
            />
          ) : active?.type === 'article' ? (
            <div className="p-6 overflow-auto bg-slate-900 h-full">
              <article className="prose prose-invert max-w-none">
                {active.article}
              </article>
            </div>
          ) : (
            <div className="grid h-full place-items-center text-slate-500">
              Select a lecture to begin
            </div>
          )}
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm text-slate-400">
            Progress: <span className="text-white font-semibold">{enrollment?.progress || 0}%</span>
          </div>
          <button onClick={markComplete} className="btn-primary">
            <Check className="h-4 w-4" /> Mark complete
          </button>
        </div>
        {active?.attachments?.length > 0 && (
          <div className="card text-slate-900 dark:text-white p-4">
            <h3 className="font-semibold mb-2">Resources</h3>
            <ul className="space-y-2 text-sm">
              {active.attachments.map((a) => (
                <li key={a.url}>
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-brand-500"
                  >
                    <FileText className="h-4 w-4" /> {a.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>

      <aside className="border-l border-slate-800 bg-slate-900 overflow-y-auto">
        <div className="p-4 border-b border-slate-800">
          <div className="text-xs uppercase tracking-widest text-slate-400">Course</div>
          <div className="font-semibold truncate">{course.title}</div>
        </div>
        <div className="p-2 space-y-2">
          {course.sections?.map((s) => (
            <div key={s._id}>
              <div className="px-2 py-1 text-xs uppercase text-slate-500 font-semibold">
                {s.title}
              </div>
              <ul className="space-y-1">
                {s.lectures?.map((l) => {
                  const isActive = active?._id === l._id;
                  const done = completed.has(l._id?.toString());
                  return (
                    <li key={l._id}>
                      <button
                        onClick={() => openLecture(l._id)}
                        className={`w-full flex items-center gap-2 rounded-lg px-2 py-2 text-left text-sm ${
                          isActive
                            ? 'bg-brand-600/20 text-white'
                            : 'hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        {done ? (
                          <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                        ) : (
                          <PlayCircle className="h-4 w-4 text-slate-500 shrink-0" />
                        )}
                        <span className="truncate">{l.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
};

export default Learn;
