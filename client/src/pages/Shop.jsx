import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import ProductCard from '../components/ProductCard';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ products: [], categories: [], page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState(params.get('q') || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get('/products', { params: Object.fromEntries(params) })
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, [params]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  return (
    <>
      <div className="row filters">
        <form onSubmit={(e) => { e.preventDefault(); update('q', search); }} className="row">
          <input placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <button className="btn">Search</button>
        </form>
        <select value={params.get('category') || ''} onChange={(e) => update('category', e.target.value)}>
          <option value="">All categories</option>
          {data.categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={params.get('sort') || ''} onChange={(e) => update('sort', e.target.value)}>
          <option value="">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="name">Name</option>
        </select>
        <span className="muted small">{data.total} products</span>
      </div>

      {loading ? <p className="center">Loading...</p> : (
        <div className="grid">
          {data.products.map((p) => <ProductCard key={p._id} product={p} />)}
          {!data.products.length && <p className="muted">No products match your filters.</p>}
        </div>
      )}

      {data.pages > 1 && (
        <div className="row pagination">
          {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
            <button key={n} className={`btn ${n === data.page ? '' : 'ghost'}`} onClick={() => update('page', String(n))}>{n}</button>
          ))}
        </div>
      )}
    </>
  );
}
