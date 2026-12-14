import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useCart } from '../context/CartContext';
import Summary from '../components/Summary';

const FIELDS = [
  ['fullName', 'Full name'], ['phone', 'Phone (10 digits)'], ['line1', 'Address'],
  ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode'],
];

export default function Checkout() {
  const { cart, refresh } = useCart();
  const navigate = useNavigate();
  const [addr, setAddr] = useState(Object.fromEntries(FIELDS.map(([k]) => [k, ''])));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const placeOrder = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { data } = await api.post('/orders', { shippingAddress: addr });
      await api.post(`/orders/${data.order._id}/pay`); // mock payment step
      await refresh();
      navigate('/orders?placed=1');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="two-col" onSubmit={placeOrder}>
      <div className="card form">
        <h2>Shipping address</h2>
        {FIELDS.map(([k, label]) => (
          <input key={k} placeholder={label} value={addr[k]} onChange={(e) => setAddr({ ...addr, [k]: e.target.value })} required />
        ))}
        {error && <p className="error">{error}</p>}
      </div>
      <Summary totals={cart}>
        <button className="btn block" disabled={busy || !cart.items.length}>{busy ? 'Placing order...' : 'Place order & pay (mock)'}</button>
      </Summary>
    </form>
  );
}
