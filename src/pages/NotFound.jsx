import { Link } from 'react-router-dom';
const NotFound = () => (
  <div className="container-page py-24 text-center">
    <div className="font-display text-7xl font-extrabold text-brand-600">404</div>
    <p className="text-slate-500 mt-2">The page you’re looking for doesn’t exist.</p>
    <Link to="/" className="btn-primary mt-6">
      Go home
    </Link>
  </div>
);
export default NotFound;
