import { useEffect, useState } from 'react';
import api from '../services/api';
import { getCurrencySymbol } from '../utils/preferences';

const incomeCategories = ['Salary', 'Freelancing', 'Business', 'Investment', 'Other Income'];
const expenseCategories = ['Food','Shopping','Transportation','Education','Healthcare','Entertainment','Rent','Electricity','Internet','Travel','Other'];

export default function TransactionModal({ transaction, type = 'expense', onClose, onSaved }) {
  const [form, setForm] = useState({
    type, amount: '', category: type === 'income' ? 'Salary' : 'Food',
    description: '', paymentMethod: 'UPI', date: new Date().toISOString().slice(0, 10), notes: ''
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (transaction) setForm({
      ...transaction,
      date: transaction.date ? new Date(transaction.date).toISOString().slice(0, 10) : ''
    });
  }, [transaction]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true); setError('');
    try {
      if (transaction) await api.put(`/transactions/${transaction._id}`, form);
      else await api.post('/transactions', form);
      onSaved();
    } catch (err) { setError(err.message || 'Unable to save transaction'); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal-card" role="dialog" aria-modal="true">
        <div className="modal-header"><h2>{transaction ? 'Edit' : 'Add'} {form.type}</h2><button onClick={onClose}>×</button></div>
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={submit} className="form-grid">
          <label>Amount ({getCurrencySymbol()})<input required min="0.01" step="0.01" type="number" value={form.amount} onChange={(e) => setForm({...form, amount: e.target.value})} /></label>
          <label>Category<select value={form.category} onChange={(e) => setForm({...form, category: e.target.value})}>
            {(form.type === 'income' ? incomeCategories : expenseCategories).map((item) => <option key={item}>{item}</option>)}
          </select></label>
          <label className="span-2">Description<input required value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} /></label>
          {form.type === 'expense' && <label>Payment Method<select value={form.paymentMethod} onChange={(e) => setForm({...form, paymentMethod: e.target.value})}>
            {['Cash','Card','UPI','Bank Transfer','Other'].map((item) => <option key={item}>{item}</option>)}
          </select></label>}
          <label>Date<input required type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} /></label>
          <label className="span-2">Notes<textarea value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} /></label>
          <div className="form-actions span-2"><button type="button" className="btn secondary" onClick={onClose}>Cancel</button><button className="btn primary" disabled={saving}>{saving ? 'Saving...' : 'Save Transaction'}</button></div>
        </form>
      </div>
    </div>
  );
}
