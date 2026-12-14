import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useCart } from './context/CartContext';
import AuthPage from './pages/AuthPage';
import Shop from './pages/Shop';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import Admin from './pages/Admin';

function Private({ children, admin }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  return (
    <>
      <header className="topbar">
        <Link to="/" className="logo">ShopNest</Link>
        <nav className="row">
          {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
          {user && <Link to="/orders">My orders</Link>}
          <Link to="/cart" className="cart-link">Cart <span className="badge">{count}</span></Link>
          {user ? (
            <button className="btn ghost" onClick={logout}>Logout</button>
          ) : (
            <Link to="/login" className="btn">Login</Link>
          )}
        </nav>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Shop />} />
          <Route path="/p/:slug" element={<ProductPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/cart" element={<Private><CartPage /></Private>} />
          <Route path="/checkout" element={<Private><Checkout /></Private>} />
          <Route path="/orders" element={<Private><Orders /></Private>} />
          <Route path="/admin" element={<Private admin><Admin /></Private>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}
