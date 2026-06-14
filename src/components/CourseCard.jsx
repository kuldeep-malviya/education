import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Users, PlayCircle, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { Avatar } from './Avatar';

export const CourseCard = ({ course, wishlisted = false }) => {
  const { user } = useAuth();
  const [saved, setSaved] = useState(wishlisted);
  const [busy, setBusy] = useState(false);

  const toggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error('Sign in to save courses');
      return;
    }
    setBusy(true);
    const next = !saved;
    setSaved(next);
    try {
      await api.post(`/users/wishlist/${course._id}`);
      toast.success(next ? 'Added to wishlist' : 'Removed from wishlist');
    } catch {
      setSaved(!next);
      toast.error('Could not update wishlist');
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 250, damping: 20 }}
      className="card overflow-hidden flex flex-col"
    >
      <Link to={`/courses/${course.slug}`} className="block">
        <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-brand-100 to-brand-300 dark:from-brand-900 dark:to-slate-800">
          {course.thumbnail?.url ? (
            <img
              src={course.thumbnail.url}
              alt={course.title}
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />
          ) : (
            <div className="grid h-full place-items-center">
              <PlayCircle className="h-12 w-12 text-white/70" />
            </div>
          )}
          {course.isFeatured && (
            <span className="absolute left-3 top-3 badge bg-white/95 text-brand-700">Featured</span>
          )}
          {user && (
            <button
              onClick={toggleWishlist}
              disabled={busy}
              aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
              className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-slate-700 shadow-sm hover:bg-white"
            >
              <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          )}
        </div>
      </Link>
      <div className="p-4 flex flex-col gap-3 flex-1">
        <div className="text-xs uppercase tracking-widest text-brand-600 dark:text-brand-300 font-semibold">
          {course.category?.name}
        </div>
        <Link to={`/courses/${course.slug}`} className="block">
          <h3 className="font-display text-base font-semibold leading-snug line-clamp-2">
            {course.title}
          </h3>
        </Link>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Avatar size={24} name={course.instructor?.name} src={course.instructor?.avatar?.url} />
          <span>{course.instructor?.name}</span>
        </div>
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {course.rating?.average?.toFixed(1) || '—'}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {course.enrollmentCount || 0}
            </span>
          </div>
          <span className="text-sm font-semibold text-emerald-600">Free</span>
        </div>
      </div>
    </motion.div>
  );
};
