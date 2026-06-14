import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { CourseCard } from '../../components/CourseCard';
import { EmptyState } from '../../components/EmptyState';

const Wishlist = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/users/me/wishlist')
      .then(({ data }) => setItems(data.wishlist || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold">Wishlist</h1>
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton aspect-[5/4]" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          message="Save courses you’d like to take later."
          action={
            <Link to="/courses" className="btn-primary">
              Browse
            </Link>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((c) => (
            <CourseCard key={c._id} course={c} wishlisted />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
