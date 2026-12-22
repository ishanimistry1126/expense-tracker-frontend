import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiTrendingUp } from 'react-icons/fi';

function AuthPage({ registerPage = false }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError('');
    try {
      if (registerPage) await register(form.name, form.email, form.password);
      else await login(form.email, form.password);
      navigate('/');
    } catch (err) { setError(err.message || 'Authentication failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <aside className="auth-brand"><FiTrendingUp /><h1>ExpenseTracker</h1><p>Know where your money goes.</p></aside>
      <main className="auth-card-wrap"><form className="auth-card" onSubmit={submit}>
        <h2>{registerPage ? 'Create account' : 'Welcome back'}</h2>
        <p>{registerPage ? 'Start managing your finances today' : 'Sign in to your dashboard'}</p>
        {error && <div className="alert error">{error}</div>}
        {registerPage && <label>Full name<input required value={form.name} onChange={(e) => setForm({...form,name:e.target.value})} /></label>}
        <label>Email address<input required type="email" value={form.email} onChange={(e) => setForm({...form,email:e.target.value})} /></label>
        <label>Password<input required minLength="6" type="password" value={form.password} onChange={(e) => setForm({...form,password:e.target.value})} /></label>
        <button className="btn primary full" disabled={loading}>{loading ? 'Please wait...' : registerPage ? 'Create Account' : 'Sign In'}</button>
        <p className="auth-switch">{registerPage ? 'Already have an account?' : 'New to ExpenseTracker?'} <Link to={registerPage ? '/login' : '/register'}>{registerPage ? 'Sign in' : 'Create account'}</Link></p>
      </form></main>
    </div>
  );
}

export const Login = () => <AuthPage />;
export const Register = () => <AuthPage registerPage />;
