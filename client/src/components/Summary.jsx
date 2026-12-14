import { inr } from '../utils';

export default function Summary({ totals, children }) {
  return (
    <aside className="card summary">
      <h3>Order summary</h3>
      <p className="row between"><span>Items</span><span>{inr(totals.itemsTotal)}</span></p>
      <p className="row between"><span>Shipping</span><span>{totals.shipping ? inr(totals.shipping) : 'Free'}</span></p>
      <p className="row between"><span>GST (18%)</span><span>{inr(totals.tax)}</span></p>
      <hr />
      <p className="row between"><strong>Total</strong><strong>{inr(totals.grandTotal)}</strong></p>
      {children}
    </aside>
  );
}
