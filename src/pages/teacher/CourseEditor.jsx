import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Trash2, ImagePlus, Upload, Youtube, PlayCircle, FileText, Info } from 'lucide-react';
import { api } from '../../lib/api';
import { parseYouTubeId } from '../../lib/format';

const LectureForm = ({ courseId, sectionId, onAdded }) => {
  const [title, setTitle] = useState('');
  const [mode, setMode] = useState('upload');
  const [youtube, setYoutube] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setTitle('');
    setYoutube('');
    setFile(null);
  };

  const add = async () => {
    if (!title.trim()) return toast.error('Enter a title');
    setBusy(true);
    try {
      let payload = { title: title.trim(), sectionId };
      if (mode === 'upload') {
        if (!file) return toast.error('Choose a video file');
        const fd = new FormData();
        fd.append('file', file);
        const { data } = await api.post('/uploads/video', fd);
        payload = { ...payload, type: 'video', video: { url: data.file.url } };
      } else if (mode === 'pdf') {
        if (!file) return toast.error('Choose a PDF file');
        const fd = new FormData();
        fd.append('file', file);
        const { data } = await api.post('/uploads/file', fd);
        payload = {
          ...payload,
          type: 'pdf',
          attachments: [{ name: title.trim(), url: data.file.url }],
        };
      } else {
        const youtubeId = parseYouTubeId(youtube);
        if (!youtubeId) return toast.error('Paste a valid YouTube link');
        payload = { ...payload, type: 'youtube', youtubeId };
      }
      await api.post(`/lectures/course/${courseId}`, payload);
      toast.success('Added');
      reset();
      onAdded();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add');
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (m) => {
    setMode(m);
    setFile(null);
  };

  return (
    <div className="p-3 space-y-3 bg-slate-50 dark:bg-slate-900/40">
      <p className="text-xs font-semibold text-slate-500">
        ② Add a video or PDF to this section
      </p>
      <input
        className="input"
        placeholder="Title (e.g. Introduction, or Important Questions)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <div className="grid grid-cols-3 gap-2">
        {[
          { key: 'upload', label: 'Upload video', icon: Upload },
          { key: 'youtube', label: 'YouTube link', icon: Youtube },
          { key: 'pdf', label: 'PDF notes', icon: FileText },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => switchMode(key)}
            className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold ${
              mode === key
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>
      {mode === 'youtube' ? (
        <input
          className="input"
          placeholder="https://www.youtube.com/watch?v=…"
          value={youtube}
          onChange={(e) => setYoutube(e.target.value)}
        />
      ) : (
        <input
          type="file"
          accept={mode === 'pdf' ? 'application/pdf' : 'video/*'}
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="block w-full text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-brand-700"
        />
      )}
      <button onClick={add} disabled={busy} className="btn-primary py-1.5 text-sm">
        <Plus className="h-4 w-4" /> {busy ? 'Adding…' : 'Add to section'}
      </button>
    </div>
  );
};

const CourseEditor = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [newSection, setNewSection] = useState('');
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const form = useForm();

  const load = async () => {
    const { data } = await api.get('/courses/mine/list');
    const found = (data.courses || []).find((c) => c._id === id);
    if (found) {
      setCourse(found);
      form.reset({
        title: found.title,
        subtitle: found.subtitle,
        description: found.description,
        level: found.level,
        language: found.language,
        tags: (found.tags || []).join(', '),
      });
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const save = async (values) => {
    try {
      const { data } = await api.patch(`/courses/${id}`, {
        ...values,
        tags: values.tags
          ?.split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      setCourse((c) => ({ ...c, ...data.course }));
      toast.success('Saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const uploadThumbnail = async (file) => {
    if (!file) return;
    setUploadingThumb(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await api.post('/uploads/image', fd);
      await api.patch(`/courses/${id}`, {
        thumbnail: { url: data.file.url, publicId: data.file.publicId },
      });
      toast.success('Thumbnail updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploadingThumb(false);
    }
  };

  const addSection = async () => {
    const title = newSection.trim();
    if (!title) return;
    const { data } = await api.post(`/courses/${id}/sections`, { title });
    setNewSection('');
    setCourse(data.course);
    load();
  };

  const deleteSection = async (sectionId) => {
    if (!window.confirm('Delete this section and all its videos?')) return;
    await api.delete(`/courses/${id}/sections/${sectionId}`);
    load();
  };

  const deleteLecture = async (lectureId) => {
    if (!window.confirm('Delete this video?')) return;
    await api.delete(`/lectures/${lectureId}`);
    load();
  };

  if (!course) return <div className="p-8 text-slate-500">Loading…</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link to="/teacher/courses" className="text-xs text-slate-500">
            ← Back to courses
          </Link>
          <h1 className="font-display text-2xl font-bold mt-1">{course.title}</h1>
          <div className="flex gap-2 mt-2">
            <span className="badge bg-emerald-100 text-emerald-700">Live</span>
            <span className="text-xs text-slate-500 self-center">
              Visible to students under “{course.category?.name}”
            </span>
          </div>
        </div>
      </div>

      <div className="card p-4 bg-brand-50/70 dark:bg-brand-900/20 border border-brand-100 dark:border-brand-900/40">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Info className="h-4 w-4 text-brand-600" /> How to build your course
        </p>
        <ol className="mt-2 text-sm text-slate-600 dark:text-slate-300 space-y-1 list-decimal pl-5">
          <li>Fill the course details and upload a thumbnail (Step 1 below).</li>
          <li>Create a section / module — e.g. “Module 1” or “Unit 2”.</li>
          <li>Inside each section, add videos (upload or YouTube) and PDF notes.</li>
          <li>That’s it — your course is already live for students.</li>
        </ol>
      </div>

      <form onSubmit={form.handleSubmit(save)} className="card p-6 space-y-4">
        <div>
          <h2 className="font-display font-bold">Step 1 · Course details</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Add a cover image and basic info, then save.
          </p>
        </div>

        <div>
          <label className="label">Thumbnail (cover image)</label>
          <div className="mt-1 flex items-center gap-4">
            <div className="aspect-video w-40 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800 grid place-items-center">
              {course.thumbnail?.url ? (
                <img src={course.thumbnail.url} alt="" className="h-full w-full object-cover" />
              ) : (
                <ImagePlus className="h-6 w-6 text-slate-400" />
              )}
            </div>
            <label className="btn-secondary cursor-pointer">
              <ImagePlus className="h-4 w-4" />
              {uploadingThumb ? 'Uploading…' : 'Upload image'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => uploadThumbnail(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Title</label>
            <input className="input mt-1" {...form.register('title')} />
          </div>
          <div>
            <label className="label">Subject</label>
            <input
              className="input mt-1 bg-slate-50 dark:bg-slate-800/60"
              value={course.category?.name || '—'}
              readOnly
            />
          </div>
        </div>
        <div>
          <label className="label">Subtitle</label>
          <input className="input mt-1" {...form.register('subtitle')} />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea rows={4} className="input mt-1 resize-none" {...form.register('description')} />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Level</label>
            <select className="input mt-1" {...form.register('level')}>
              <option value="all">All</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label className="label">Language</label>
            <input className="input mt-1" {...form.register('language')} />
          </div>
        </div>
        <div>
          <label className="label">Tags (comma separated)</label>
          <input className="input mt-1" {...form.register('tags')} />
        </div>
        <button className="btn-primary">Save details</button>
      </form>

      <div className="card p-6">
        <div className="mb-4">
          <h2 className="font-display font-bold">Step 2 · Add your videos &amp; notes</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            First create a section (a chapter/module). Then add videos and PDF notes inside it.
          </p>
        </div>

        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-3 mb-4">
          <p className="text-xs font-semibold text-slate-500 mb-2">① Create a section</p>
          <div className="flex gap-2">
            <input
              className="input"
              placeholder="Section name (e.g. Module 1, Basics, Important Questions)"
              value={newSection}
              onChange={(e) => setNewSection(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSection())}
            />
            <button onClick={addSection} className="btn-secondary shrink-0">
              <Plus className="h-4 w-4" /> Add section
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {course.sections?.length === 0 && (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-6 text-center">
              <p className="text-sm text-slate-500">
                No sections yet. Create your first section above 👆, then you can add videos inside it.
              </p>
            </div>
          )}
          {course.sections?.map((s, i) => (
            <div key={s._id} className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50">
                <div className="font-semibold">
                  {i + 1}. {s.title}
                </div>
                <button
                  onClick={() => deleteSection(s._id)}
                  className="btn-ghost py-1 text-xs text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {(!s.lectures || s.lectures.length === 0) && (
                  <li className="p-3 text-xs text-slate-500">No videos yet.</li>
                )}
                {s.lectures?.map((l) => (
                  <li key={l._id} className="flex items-center justify-between p-3 text-sm">
                    <span className="inline-flex items-center gap-2">
                      {l.type === 'youtube' ? (
                        <Youtube className="h-4 w-4 text-red-500" />
                      ) : l.type === 'pdf' ? (
                        <FileText className="h-4 w-4 text-amber-500" />
                      ) : (
                        <PlayCircle className="h-4 w-4 text-brand-500" />
                      )}
                      {l.title || 'Untitled'}
                    </span>
                    <button onClick={() => deleteLecture(l._id)} className="text-red-500">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
              <LectureForm courseId={id} sectionId={s._id} onAdded={load} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CourseEditor;
