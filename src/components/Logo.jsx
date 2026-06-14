import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export const Logo = ({ to = '/', className = '' }) => (
  <Link to={to} className={`flex items-center gap-2.5 ${className}`}>
    <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-white shadow-soft">
      <GraduationCap className="h-5 w-5" />
    </div>
    <div className="leading-tight">
      <div className="font-display text-lg font-bold tracking-tight">StudyPath</div>
      <div className="text-[10px] uppercase tracking-widest text-slate-400">Learn. Build. Ship.</div>
    </div>
  </Link>
);
