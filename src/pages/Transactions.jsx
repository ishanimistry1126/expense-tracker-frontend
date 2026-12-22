import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import api from '../services/api';
import TransactionModal from '../components/TransactionModal';
import { formatCurrency, formatDate } from '../utils/preferences';

export default function Transactions({ fixedType }) {
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({ search: '', category: '', paymentMethod: '', startDate: '', endDate: '', sortBy: 'date', sortOrder: 'desc' });
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async (page = 1) => {
    setLoading(true);
    const params = { ...filters, page, limit: 10, ...(fixedType ? { type: fixedType } : {}) };
    try { const { data } = await api.get('/transactions', { params }); setRows(data.transactions); setPagination(data.pagination); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(1); }, [fixedType]);

  const remove = async (row) => {
    if (!window.confirm(`Delete "${row.description}"?`)) return;
    await api.delete(`/transactions/${row._id}`);
    load(pagination.page);
  };

  const title = fixedType ? (fixedType === 'income' ? 'Income' : 'Expenses') : 'Transactions';
  return (
    <div>
      <div className="page-heading"><div><h1>{title}</h1><p>{fixedType ? `Manage your ${fixedType} records` : 'Search and manage all financial activity'}</p></div>
        <button className="btn primary" onClick={() => setModal({ type: fixedType || 'expense' })}><FiPlus /> Add {fixedType || 'Transaction'}</button></div>
      <section className="panel">
        <div className="filters">
          <label className="search-box"><FiSearch /><input placeholder="Search..." value={filters.search} onChange={(e) => setFilters({...filters, search:e.target.value})} /></label>
          <select value={filters.category} onChange={(e) => setFilters({...filters,category:e.target.value})}><option value="">All categories</option>{['Salary','Freelancing','Business','Investment','Other Income','Food','Shopping','Transportation','Education','Healthcare','Entertainment','Rent','Electricity','Internet','Travel','Other'].map(v => <option key={v}>{v}</option>)}</select>
          {!fixedType && <select value={filters.sortBy} onChange={(e) => setFilters({...filters,sortBy:e.target.value})}><option value="date">Sort by date</option><option value="amount">Sort by amount</option><option value="category">Sort by category</option></select>}
          <select value={filters.sortOrder} onChange={(e) => setFilters({...filters,sortOrder:e.target.value})}><option value="desc">Newest / High</option><option value="asc">Oldest / Low</option></select>
          <input aria-label="Start date" type="date" value={filters.startDate} onChange={(e) => setFilters({...filters,startDate:e.target.value})} />
          <input aria-label="End date" type="date" value={filters.endDate} onChange={(e) => setFilters({...filters,endDate:e.target.value})} />
          <button className="btn secondary" onClick={() => load(1)}>Apply</button>
        </div>
        {loading ? <div className="empty">Loading...</div> : rows.length ? <div className="table-wrap"><table><thead><tr><th>Description</th><th>Category</th><th>Date</th><th>Payment</th><th>Type</th><th className="right">Amount</th><th></th></tr></thead><tbody>
          {rows.map(row => <tr key={row._id}><td><strong>{row.description}</strong>{row.notes && <small>{row.notes}</small>}</td><td>{row.category}</td><td>{formatDate(row.date)}</td><td>{row.paymentMethod}</td><td><span className={`badge ${row.type}`}>{row.type}</span></td><td className={`right ${row.type}`}>{row.type==='income'?'+':'-'}{formatCurrency(row.amount)}</td><td className="actions"><button onClick={() => setModal(row)} aria-label="Edit"><FiEdit2 /></button><button onClick={() => remove(row)} aria-label="Delete"><FiTrash2 /></button></td></tr>)}
        </tbody></table></div> : <div className="empty">No transactions found</div>}
        {pagination.pages > 1 && <div className="pagination">{Array.from({length:pagination.pages},(_,i) => i+1).map(page => <button key={page} className={page===pagination.page?'active':''} onClick={() => load(page)}>{page}</button>)}</div>}
      </section>
      {modal && <TransactionModal transaction={typeof modal === 'object' && modal._id ? modal : null} type={typeof modal === 'object' ? modal.type : fixedType} onClose={() => setModal(null)} onSaved={() => { setModal(null); load(pagination.page || 1); }} />}
    </div>
  );
}
