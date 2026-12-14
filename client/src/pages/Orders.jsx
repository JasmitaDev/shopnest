import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import { inr } from '../utils';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [params] = useSearchParams();

  const load = () => api.get('/orders/mine').then((r) => setOrders(r.data.orders));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this order?')) return;
    await api.post(`/orders/${id}/cancel`).catch((e) => alert(e.message));
    load();
  };

  return (
    <>
      {params.get('placed') && <p className="card ok">Order placed successfully!</p>}
      <h2>My orders</h2>
      {!orders.length && <p className="muted">No orders yet.</p>}
      {orders.map((o) => (
        <div key={o._id} className="card order">
          <div className="row between">
            <span className="small muted">#{o._id.slice(-8).toUpperCase()} · {new Date(o.createdAt).toLocaleString()}</span>
            <span className={`status ${o.status}`}>{o.status}</span>
          </div>
          {o.items.map((i) => (
            <p key={i.product} className="row between small"><span>{i.name} × {i.qty}</span><span>{inr(i.price * i.qty)}</span></p>
          ))}
          <div className="row between">
            <strong>Total {inr(o.grandTotal)}</strong>
            {['pending', 'paid'].includes(o.status) && <button className="link danger" onClick={() => cancel(o._id)}>Cancel order</button>}
          </div>
        </div>
      ))}
    </>
  );
}
