import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { inr } from '../utils';

export default function ProductCard({ product: p }) {
  const { user } = useAuth();
  const { setQty, qtyOf } = useCart();
  const navigate = useNavigate();
  const inCart = qtyOf(p._id);

  const add = () => (user ? setQty(p._id, inCart + 1).catch((e) => alert(e.message)) : navigate('/login'));
  const off = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;

  return (
    <div className="card product">
      <Link to={`/p/${p.slug}`}>
        <img src={p.image || 'https://placehold.co/400x300?text=No+image'} alt={p.name} loading="lazy" />
        <h3>{p.name}</h3>
      </Link>
      <p className="muted small">{p.category}</p>
      <p>
        <strong>{inr(p.price)}</strong>{' '}
        {off > 0 && <><s className="muted small">{inr(p.mrp)}</s> <span className="off">{off}% off</span></>}
      </p>
      {p.stock === 0 ? (
        <button className="btn" disabled>Out of stock</button>
      ) : (
        <button className="btn" onClick={add}>{inCart ? `In cart (${inCart}) · Add more` : 'Add to cart'}</button>
      )}
    </div>
  );
}
