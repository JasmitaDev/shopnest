import { useEffect, useState } from 'react';
import api from '../api';
import { inr } from '../utils';

const EMPTY = { name: '', category: '', price: '', mrp: '', stock: '', image: '', description: '' };
const NEXT = { pending: ['paid', 'cancelled'], paid: ['shipped', 'cancelled'], shipped: ['delivered'], delivered: [], cancelled: [] };

export default function Admin() {
  const [tab, setTab] = useState('orders');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState({ revenue: 0, orders: 0 });
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const loadProducts = () => api.get('/products/admin/all').then((r) => setProducts(r.data.products));
  const loadOrders = () => api.get('/orders').then((r) => { setOrders(r.data.orders); setSummary(r.data.summary); });
  useEffect(() => { loadProducts(); loadOrders(); }, []);

  const saveProduct = async (e) => {
    e.preventDefault();
    setError('');
    const body = { ...form, price: Number(form.price), stock: Number(form.stock), mrp: form.mrp ? Number(form.mrp) : undefined };
    try {
      if (editId) await api.patch(`/products/${editId}`, body);
      else await api.post('/products', body);
      setForm(EMPTY);
      setEditId(null);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const edit = (p) => {
    setEditId(p._id);
    setForm({ name: p.name, category: p.category, price: p.price, mrp: p.mrp || '', stock: p.stock, image: p.image, description: p.description });
  };

  const toggleActive = (p) => api.patch(`/products/${p._id}`, { isActive: !p.isActive }).then(loadProducts);
  const setStatus = (id, status) => api.patch(`/orders/${id}/status`, { status }).then(loadOrders).catch((e) => alert(e.message));

  return (
    <>
      <div className="row stats">
        <div className="card"><p className="muted small">Revenue (paid orders)</p><h2>{inr(summary.revenue)}</h2></div>
        <div className="card"><p className="muted small">Paid orders</p><h2>{summary.orders}</h2></div>
        <div className="card"><p className="muted small">Products</p><h2>{products.length}</h2></div>
      </div>
      <div className="row">
        <button className={`btn ${tab === 'orders' ? '' : 'ghost'}`} onClick={() => setTab('orders')}>Orders</button>
        <button className={`btn ${tab === 'products' ? '' : 'ghost'}`} onClick={() => setTab('products')}>Products</button>
      </div>

      {tab === 'orders' ? (
        <table className="card table">
          <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td>#{o._id.slice(-8).toUpperCase()}</td>
                <td>{o.user?.name}<br /><span className="small muted">{o.user?.email}</span></td>
                <td>{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                <td>{inr(o.grandTotal)}</td>
                <td><span className={`status ${o.status}`}>{o.status}</span></td>
                <td>{NEXT[o.status].map((s) => <button key={s} className="link" onClick={() => setStatus(o._id, s)}>→ {s}</button>)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <>
          <form className="card form grid-form" onSubmit={saveProduct}>
            <h3>{editId ? 'Edit product' : 'Add product'}</h3>
            {Object.keys(EMPTY).map((k) => (
              <input key={k} placeholder={k} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                required={['name', 'category', 'price', 'stock'].includes(k)} type={['price', 'mrp', 'stock'].includes(k) ? 'number' : 'text'} />
            ))}
            {error && <p className="error">{error}</p>}
            <div className="row">
              <button className="btn">{editId ? 'Update' : 'Create'}</button>
              {editId && <button type="button" className="btn ghost" onClick={() => { setEditId(null); setForm(EMPTY); }}>Cancel</button>}
            </div>
          </form>
          <table className="card table">
            <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Active</th><th></th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id} className={p.isActive ? '' : 'inactive'}>
                  <td>{p.name}</td><td>{p.category}</td><td>{inr(p.price)}</td>
                  <td className={p.stock < 10 ? 'error' : ''}>{p.stock}</td>
                  <td><input type="checkbox" checked={p.isActive} onChange={() => toggleActive(p)} /></td>
                  <td><button className="link" onClick={() => edit(p)}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}
