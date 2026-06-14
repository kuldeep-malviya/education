import { initials } from '../lib/format';
import { cn } from '../lib/cn';

export const Avatar = ({ name, src, size = 36, className }) => {
  const px = `${size}px`;
  if (src) {
    return (
      <img
        src={src}
        alt={name || 'avatar'}
        style={{ width: px, height: px }}
        className={cn('rounded-full object-cover ring-2 ring-white dark:ring-slate-800', className)}
      />
    );
  }
  return (
    <div
      style={{ width: px, height: px }}
      className={cn(
        'grid place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-white font-semibold ring-2 ring-white dark:ring-slate-800',
        className
      )}
    >
      <span style={{ fontSize: size * 0.4 }}>{initials(name) || '?'}</span>
    </div>
  );
};
