import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Summary from '../components/Summary';
import { inr } from '../utils';

export default function CartPage() {
  const { cart, setQty } = useCart();
  const change = (id, qty) => setQty(id, qty).catch((e) => alert(e.message));

  if (!cart.items.length) return <p className="center">Your cart is empty. <Link to="/">Start shopping</Link></p>;

  return (
    <div className="two-col">
      <div className="card">
        <h2>Cart</h2>
        {cart.items.map(({ product: p, qty }) => (
          <div key={p._id} className="cart-row">
            <img src={p.image} alt="" />
            <div className="grow">
              <Link to={`/p/${p.slug}`}>{p.name}</Link>
              <p className="muted small">{inr(p.price)} each</p>
            </div>
            <div className="row qty">
              <button className="btn ghost" onClick={() => change(p._id, qty - 1)}>−</button>
              <span>{qty}</span>
              <button className="btn ghost" onClick={() => change(p._id, qty + 1)}>+</button>
            </div>
            <strong>{inr(p.price * qty)}</strong>
            <button className="link danger" onClick={() => change(p._id, 0)}>Remove</button>
          </div>
        ))}
      </div>
      <Summary totals={cart}>
        <Link to="/checkout" className="btn block">Proceed to checkout</Link>
      </Summary>
    </div>
  );
}
