import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Trophy,
  Layers,
  ShieldCheck,
  PlayCircle,
  Star,
  Quote,
  Check,
} from 'lucide-react';
import { api } from '../lib/api';
import { CourseCard } from '../components/CourseCard';

const features = [
  {
    icon: Sparkles,
    title: 'AI-personalised learning',
    body: 'Adaptive recommendations match your pace and goals so you never waste a minute.',
  },
  {
    icon: Layers,
    title: 'Bite-sized to deep dives',
    body: 'From 5-minute primers to multi-week bootcamps, in every subject worth knowing.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified instructors',
    body: 'Every teacher is reviewed by our team. Course quality is monitored continuously.',
  },
  {
    icon: Trophy,
    title: 'Industry-recognised certificates',
    body: 'Showcase what you’ve mastered with shareable, verifiable certificates.',
  },
];

const testimonials = [
  {
    name: 'Riya Mehta',
    role: 'Frontend Engineer @ Razorpay',
    quote:
      'StudyPath’s React course got me my first dev role within 3 months. The projects were exactly the kind of work I now do.',
  },
  {
    name: 'Arjun Verma',
    role: 'CS undergrad, IIT-BHU',
    quote:
      'The RGPV OS notes alone are worth it. Add the videos and the quizzes, and it’s the best resource I’ve found.',
  },
  {
    name: 'Sara Khan',
    role: 'Data Analyst',
    quote:
      'I switched careers from teaching to data — StudyPath was the only platform that felt premium without the premium price.',
  },
];

const faqs = [
  {
    q: 'Is StudyPath really free?',
    a: 'Yes — every course, video lecture and PDF note is completely free for students. No payment required.',
  },
  {
    q: 'Are certificates recognised?',
    a: 'Yes — every certificate is verifiable through a public link and uses a unique serial code.',
  },
  {
    q: 'Do I need to pay to teach?',
    a: 'No. Becoming a teacher is free — create a course, add your videos and notes, and it goes live for students.',
  },
  {
    q: 'Can I learn on mobile?',
    a: 'Yes. The platform is fully responsive and works on any device.',
  },
];

const Landing = () => {
  const [featured, setFeatured] = useState([]);
  const [hero, setHero] = useState(null);
  useEffect(() => {
    api
      .get('/courses', { params: { featured: 'true', limit: 6 } })
      .then(({ data }) => setFeatured(data.data || []))
      .catch(() => {});
    api
      .get('/settings')
      .then(({ data }) => setHero(data.settings?.hero || null))
      .catch(() => {});
  }, []);

  const heroMedia = hero?.mediaType && hero.mediaType !== 'none' ? hero.mediaType : null;

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-glow" aria-hidden />
        <div className="orbs" aria-hidden>
          <div className="orb h-72 w-72 -left-16 -top-10 bg-brand-400/40 animate-float" />
          <div
            className="orb h-80 w-80 right-0 top-24 bg-[#22d3ee]/30 animate-float"
            style={{ animationDelay: '-3s' }}
          />
          <div
            className="orb h-64 w-64 bottom-0 left-1/3 bg-brand-300/30 animate-float"
            style={{ animationDelay: '-6s' }}
          />
        </div>
        <div className="container-page relative grid gap-12 py-20 lg:grid-cols-2 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col gap-6"
          >
           
            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl">
              {hero?.title ? (
                hero.title
              ) : (
                <>
                  Learn anything,
                  <span className="block bg-gradient-to-r from-brand-400 to-cyan-300 bg-clip-text text-transparent">
                    anytime, anywhere.
                  </span>
                </>
              )}
            </h1>
            <p className="max-w-xl text-lg text-slate-600 dark:text-slate-300">
              {hero?.subtitle ||
                'StudyPath is a free e-learning platform for students and teachers — video lectures, YouTube classes, notes and certificates, all in one place.'}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary text-base px-5 py-3">
                Start learning free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/courses" className="btn-secondary text-base px-5 py-3">
                <PlayCircle className="h-4 w-4" /> Browse courses
              </Link>
            </div>
            <dl className="grid grid-cols-3 gap-4 pt-4 max-w-md">
              {[
                ['10k+', 'Courses'],
                ['200k+', 'Learners'],
                ['98%', 'Satisfaction'],
              ].map(([n, l]) => (
                <div key={l}>
                  <dt className="font-display text-2xl font-bold">{n}</dt>
                  <dd className="text-xs text-slate-500">{l}</dd>
                </div>
              ))}
            </dl>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative [perspective:1400px]"
          >
            {heroMedia ? (
              <div className="mx-auto w-full max-w-lg overflow-hidden rounded-3xl bg-gradient-to-br from-brand-400 to-brand-700 p-2 shadow-soft transition-transform duration-700 will-change-transform lg:[transform:rotateY(-7deg)_rotateX(3deg)] lg:hover:[transform:rotateY(0deg)_rotateX(0deg)]">
                <div className="overflow-hidden rounded-2xl bg-black aspect-video">
                  {heroMedia === 'youtube' && hero.youtubeId ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${hero.youtubeId}`}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title="Intro video"
                    />
                  ) : heroMedia === 'video' && hero.videoUrl ? (
                    <video src={hero.videoUrl} controls className="h-full w-full" />
                  ) : heroMedia === 'image' && hero.imageUrl ? (
                    <img src={hero.imageUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full place-items-center text-white">
                      <PlayCircle className="h-14 w-14" />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="relative mx-auto aspect-[5/4] w-full max-w-lg rounded-3xl bg-gradient-to-br from-brand-400 to-brand-700 p-6 shadow-soft transition-transform duration-700 will-change-transform lg:[transform:rotateY(-7deg)_rotateX(3deg)] lg:hover:[transform:rotateY(0deg)_rotateX(0deg)]">
                <div className="card h-full p-5 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-red-400" />
                      <div className="h-3 w-3 rounded-full bg-amber-400" />
                      <div className="h-3 w-3 rounded-full bg-emerald-400" />
                    </div>
                    <span className="badge bg-slate-100 dark:bg-slate-800">Lecture 4 of 28</span>
                  </div>
                  <div className="rounded-xl bg-gradient-to-br from-slate-900 to-slate-700 aspect-video grid place-items-center text-white">
                    <PlayCircle className="h-14 w-14" />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">Building scalable APIs with Node.js</h3>
                      <p className="text-xs text-slate-500">Akanksha Dubey · 4.9 ★ (12k)</p>
                    </div>
                    <button className="btn-primary py-2 text-xs">Continue</button>
                  </div>
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-3 text-xs text-slate-500">
                    AI suggests: Try the <span className="text-brand-600 font-semibold">Mongoose
                    cheatsheet</span> right after this lecture.
                  </div>
                </div>
                <div className="absolute -bottom-6 -left-6 card hidden md:block p-3 w-44">
                  <div className="text-xs text-slate-500">Streak</div>
                  <div className="text-2xl font-display font-bold">🔥 12 days</div>
                </div>
                <div className="absolute -top-6 -right-6 card hidden md:block p-3 w-44">
                  <div className="text-xs text-slate-500">This week</div>
                  <div className="text-2xl font-display font-bold">+340 XP</div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-6">
          <div>
            <h2 className="font-display text-3xl font-bold">Featured courses</h2>
            <p className="text-slate-500">Hand-picked by our curation team this week.</p>
          </div>
          <Link to="/courses" className="text-sm font-semibold text-brand-600">
            View all →
          </Link>
        </div>
        {featured.length === 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton aspect-[5/4]" />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featured.map((c) => (
              <CourseCard key={c._id} course={c} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-white dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800">
        <div className="container-page py-16">
          <h2 className="font-display text-3xl font-bold text-center">Why StudyPath</h2>
          <p className="text-center text-slate-500 mt-2 mb-10">
            Premium experience, fair pricing, real outcomes.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map(({ icon: Icon, title, body }) => (
              <div key={title} className="card p-6 flex flex-col gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-slate-500">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <h2 className="font-display text-3xl font-bold text-center">Loved by 200,000+ learners</h2>
        <div className="grid sm:grid-cols-3 gap-5 mt-10">
          {testimonials.map((t) => (
            <div key={t.name} className="card p-6 flex flex-col gap-4">
              <div className="flex gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-400" />
                ))}
              </div>
              <Quote className="h-6 w-6 text-brand-400" />
              <p className="text-sm text-slate-600 dark:text-slate-300">{t.quote}</p>
              <div>
                <div className="text-sm font-semibold">{t.name}</div>
                <div className="text-xs text-slate-500">{t.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
        <div className="container-page py-16">
          <div className="mx-auto max-w-3xl text-center">
            <span className="badge bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
              100% Free
            </span>
            <h2 className="font-display text-3xl font-bold mt-3">Everything is free</h2>
            <p className="text-slate-500 mt-2">
              No subscriptions, no hidden fees. Every course, video and note is free for all students.
            </p>
            <ul className="grid sm:grid-cols-2 gap-3 text-sm text-left max-w-xl mx-auto mt-8">
              {[
                'All courses, free forever',
                'Video lectures + YouTube classes',
                'Downloadable PDF notes & important questions',
                'Certificates on completion',
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <Link to="/register" className="btn-primary mt-8 px-6 py-3 text-base">
              Create your free account <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <h2 className="font-display text-3xl font-bold text-center">Frequently asked</h2>
        <div className="max-w-2xl mx-auto mt-8 space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="card p-5">
              <summary className="cursor-pointer font-semibold">{f.q}</summary>
              <p className="mt-2 text-sm text-slate-500">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="container-page pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-brand-600 to-cyan-500 px-8 py-12 text-center text-white shadow-soft">
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            Ready to start your journey?
          </h2>
          <p className="mt-3 text-white/80">
            Join 200,000+ learners building the future, one lecture at a time.
          </p>
          <Link
            to="/register"
            className="btn bg-white text-brand-700 hover:bg-white/90 mt-6 px-6 py-3 text-base"
          >
            Create your free account <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
};

export default Landing;
