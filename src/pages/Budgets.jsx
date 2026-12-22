import { useEffect, useState } from 'react';
import { FiTrash2, FiEdit2 } from 'react-icons/fi';
import api from '../services/api';
import { formatCurrency } from '../utils/preferences';

const categories = ['Food','Shopping','Transportation','Education','Healthcare','Entertainment','Rent','Electricity','Internet','Travel','Other'];

export default function Budgets() {
  const now = new Date();
  const [month,setMonth] = useState(now.getMonth()+1);
  const [year,setYear] = useState(now.getFullYear());
  const [budgets,setBudgets] = useState([]);
  const [form,setForm] = useState({category:'Food',amount:''});
  const [editing,setEditing] = useState(null);
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(true);
  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const {data} = await api.get('/budgets',{params:{month,year}});
      setBudgets(data.budgets);
    } catch (err) {
      setError(err.message || 'Unable to load budgets');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); },[month,year]);

  const save = async e => {
    e.preventDefault(); setError('');
    try {
      if (editing) await api.put(`/budgets/${editing}`,{...form,month,year});
      else await api.post('/budgets',{...form,month,year});
      setForm({category:'Food',amount:''}); setEditing(null); await load();
    } catch (err) { setError(err.message); }
  };
  const remove = async id => {
    if (!window.confirm('Delete this budget?')) return;
    setError('');
    try {
      await api.delete(`/budgets/${id}`);
      await load();
    } catch (err) {
      setError(err.message || 'Unable to delete budget');
    }
  };

  return <div><div className="page-heading"><div><h1>Budgets</h1><p>Plan monthly spending by category</p></div>
    <div className="period-controls"><select value={month} onChange={e=>setMonth(Number(e.target.value))}>{Array.from({length:12},(_,i)=><option value={i+1} key={i}>{new Date(2020,i).toLocaleString('default',{month:'long'})}</option>)}</select><input type="number" min="2020" value={year} onChange={e=>setYear(Number(e.target.value))}/></div></div>
    {error&&<div className="alert error" role="alert">{error}<button className="btn secondary" onClick={load}>Retry</button></div>}
    <div className="budget-layout"><section className="panel"><div className="panel-title"><h3>{editing?'Update Budget':'Create Budget'}</h3></div><form onSubmit={save} className="budget-form"><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label>Monthly limit<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></label><button className="btn primary">{editing?'Update':'Create Budget'}</button>{editing&&<button type="button" className="btn secondary" onClick={()=>{setEditing(null);setForm({category:'Food',amount:''})}}>Cancel edit</button>}</form></section>
    <section className="budget-list">{loading?<div className="empty">Loading budgets...</div>:budgets.length?budgets.map(b=><article className={`budget-card ${b.status}`} key={b._id}><div className="budget-card-head"><h3>{b.category}</h3><div><button onClick={()=>{setEditing(b._id);setForm({category:b.category,amount:b.amount})}} aria-label={`Edit ${b.category} budget`}><FiEdit2/></button><button onClick={()=>remove(b._id)} aria-label={`Delete ${b.category} budget`}><FiTrash2/></button></div></div><div className="budget-values"><strong>{formatCurrency(b.spent)}</strong><span>of {formatCurrency(b.amount)}</span></div><div className="progress"><span style={{width:`${Math.min(b.percentage,100)}%`}}/></div><p>{b.status==='exceeded'?`Exceeded by ${formatCurrency(-b.remaining)}`:`${b.percentage}% used · ${formatCurrency(b.remaining)} remaining`}</p></article>):<div className="empty">No budgets for this month yet. Create one to start tracking category spending.</div>}</section></div>
  </div>
}
