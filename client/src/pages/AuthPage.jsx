import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="card auth" onSubmit={onSubmit}>
      <h2>{isLogin ? 'Login' : 'Create account'}</h2>
      {!isLogin && <input name="name" placeholder="Name" value={form.name} onChange={onChange} required />}
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={onChange} required />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={onChange} required minLength={6} />
      {error && <p className="error">{error}</p>}
      <button className="btn">{isLogin ? 'Login' : 'Register'}</button>
      <p className="muted">
        {isLogin ? 'New here? ' : 'Have an account? '}
        <Link to={isLogin ? '/register' : '/login'}>{isLogin ? 'Create an account' : 'Login'}</Link>
      </p>
      {isLogin && <p className="muted small">Demo: demo@shopnest.dev / demo123 · Admin: admin@shopnest.dev / admin123</p>}
    </form>
  );
}
