import { useEffect, useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { FiDownload } from 'react-icons/fi';
import api from '../services/api';
import { formatCurrency, formatDate } from '../utils/preferences';

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

function csvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

export default function Reports() {
  const [period, setPeriod] = useState('monthly');
  const [date, setDate] = useState(today);
  const [rows, setRows] = useState([]);
  const [range, setRange] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/reports/period', { params: { period, date } });
      setRows(data.rows);
      setRange(data);
    } catch (requestError) {
      setRows([]);
      setRange(null);
      setError(requestError.message || 'Unable to load this report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [period, date]);

  const expensesByCategory = useMemo(() => {
    const groups = new Map();
    rows.filter((row) => row.type === 'expense').forEach((row) => {
      groups.set(row.category, (groups.get(row.category) || 0) + row.amount);
    });
    return Array.from(groups, ([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [rows]);

  const totals = useMemo(() => rows.reduce((result, row) => {
    result[row.type] += row.amount;
    return result;
  }, { income: 0, expense: 0 }), [rows]);

  const downloadCsv = () => {
    const data = [
      ['Description', 'Category', 'Type', 'Amount', 'Date', 'Payment method'].map(csvCell).join(','),
      ...rows.map((row) => [
        row.description, row.category, row.type, row.amount, formatDate(row.date), row.paymentMethod
      ].map(csvCell).join(','))
    ].join('\r\n');
    const blob = new Blob(['\uFEFF', data], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `expense-report-${period}-${date}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-heading">
        <div><h1>Reports & Analytics</h1><p>Review and export your financial activity</p></div>
        <button className="btn primary" onClick={downloadCsv} disabled={loading || rows.length === 0}>
          <FiDownload /> Download CSV
        </button>
      </div>
      <div className="report-controls">
        <label>Report period
          <select value={period} onChange={(event) => setPeriod(event.target.value)}>
            <option value="daily">Daily</option><option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option><option value="yearly">Yearly</option>
          </select>
        </label>
        <label>Reference date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
      </div>
      {error && <div className="alert error report-error" role="alert">{error}<button className="btn secondary" onClick={load}>Retry</button></div>}
      {range && <p className="period-caption">Showing {formatDate(range.startDate)} – {formatDate(new Date(new Date(range.endDate).getTime() - 1))}</p>}
      <div className="stat-grid report-stats">
        <div className="stat-card"><div><p>Income in period</p><h2>{formatCurrency(totals.income)}</h2></div></div>
        <div className="stat-card"><div><p>Expenses in period</p><h2>{formatCurrency(totals.expense)}</h2></div></div>
        <div className="stat-card"><div><p>Net in period</p><h2>{formatCurrency(totals.income - totals.expense)}</h2></div></div>
      </div>
      <section className="panel">
        <div className="panel-title"><h3>Expense Categories</h3></div>
        {loading ? <div className="empty">Loading report...</div> : expensesByCategory.length ? (
          <div className="chart"><ResponsiveContainer><BarChart data={expensesByCategory}>
            <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="category" /><YAxis />
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Bar dataKey="amount" fill="#2563eb" radius={[5, 5, 0, 0]} />
          </BarChart></ResponsiveContainer></div>
        ) : !error && <div className="empty">No expenses in this period</div>}
      </section>
      <section className="panel report-table">
        <div className="panel-title"><h3>Transactions in Period</h3></div>
        {loading ? <div className="empty">Loading report...</div> : rows.length ? (
          <div className="table-wrap"><table><thead><tr><th>Description</th><th>Category</th><th>Type</th><th>Date</th><th className="right">Amount</th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row._id}>
              <td>{row.description}</td><td>{row.category}</td>
              <td><span className={`badge ${row.type}`}>{row.type}</span></td>
              <td>{formatDate(row.date)}</td>
              <td className={`right ${row.type}`}>{formatCurrency(row.amount)}</td>
            </tr>)}</tbody>
          </table></div>
        ) : !error && <div className="empty">No transactions in this period</div>}
      </section>
    </div>
  );
}
