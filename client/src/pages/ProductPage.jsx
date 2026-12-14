import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { inr } from '../utils';

export default function ProductPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { setQty, qtyOf } = useCart();
  const navigate = useNavigate();
  const [p, setP] = useState(null);
  const [qty, setLocalQty] = useState(1);
  const [msg, setMsg] = useState('');

  useEffect(() => { api.get(`/products/${slug}`).then((r) => setP(r.data.product)).catch((e) => setMsg(e.message)); }, [slug]);

  if (!p) return <p className="center">{msg || 'Loading...'}</p>;

  const add = async () => {
    if (!user) return navigate('/login');
    try {
      await setQty(p._id, qtyOf(p._id) + qty);
      setMsg('Added to cart');
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <div className="product-page card">
      <img src={p.image || 'https://placehold.co/600x450?text=No+image'} alt={p.name} />
      <div>
        <p className="muted">{p.category}</p>
        <h1>{p.name}</h1>
        <h2>{inr(p.price)} {p.mrp > p.price && <s className="muted small">{inr(p.mrp)}</s>}</h2>
        <p>{p.description}</p>
        <p className={p.stock ? 'ok' : 'error'}>{p.stock ? `${p.stock} in stock` : 'Out of stock'}</p>
        {p.stock > 0 && (
          <div className="row">
            <input type="number" min={1} max={Math.min(20, p.stock)} value={qty} onChange={(e) => setLocalQty(Number(e.target.value))} style={{ width: 80 }} />
            <button className="btn" onClick={add}>Add to cart</button>
          </div>
        )}
        {msg && <p className="muted">{msg}</p>}
      </div>
    </div>
  );
}
