import { Sparkles } from 'lucide-react';
export const EmptyState = ({ title = 'Nothing here yet', message, action, icon }) => (
  <div className="card flex flex-col items-center gap-3 p-10 text-center">
    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-900/50 dark:text-brand-300">
      {icon || <Sparkles className="h-6 w-6" />}
    </div>
    <h3 className="font-display text-lg font-semibold">{title}</h3>
    {message && <p className="max-w-md text-sm text-slate-500">{message}</p>}
    {action}
  </div>
);
