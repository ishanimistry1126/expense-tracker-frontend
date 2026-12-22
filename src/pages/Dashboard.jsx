import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { FiArrowUpRight, FiArrowDownRight, FiCreditCard } from 'react-icons/fi';
import api from '../services/api';
import { formatCurrency, formatDate } from '../utils/preferences';

const COLORS = ['#2563eb','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#ec4899'];

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [charts, setCharts] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([api.get('/dashboard/summary'), api.get('/dashboard/charts')])
      .then(([summaryRes, chartsRes]) => { setSummary(summaryRes.data); setCharts(chartsRes.data); })
      .catch((requestError) => setError(requestError.message || 'Unable to load dashboard data'))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
  }, []);
  if (loading) return <div className="loading-page">Loading dashboard...</div>;
  if (error) return <div><div className="page-heading"><div><h1>Dashboard</h1></div></div><div className="alert error" role="alert">{error}<button className="btn secondary" onClick={load}>Retry</button></div></div>;
  if (!summary || !charts) return <div className="loading-page">Dashboard data is unavailable.</div>;

  const cards = [
    ['Total Income', summary.totalIncome, FiArrowUpRight, 'green'],
    ['Total Expenses', summary.totalExpenses, FiArrowDownRight, 'red'],
    ['Current Balance', summary.balance, FiCreditCard, 'blue'],
    ['Monthly Expenses', summary.monthlyExpenses, FiArrowDownRight, 'orange']
  ];

  return (
    <div>
      <div className="page-heading"><div><h1>Dashboard</h1><p>Here is your financial overview</p></div></div>
      <div className="stat-grid">{cards.map(([title, value, Icon, color]) => (
        <div className="stat-card" key={title}><div className={`stat-icon ${color}`}><Icon /></div><div><p>{title}</p><h2>{formatCurrency(value)}</h2></div></div>
      ))}</div>
      <div className="chart-grid">
        <section className="panel"><div className="panel-title"><h3>Monthly Overview</h3></div><div className="chart"><ResponsiveContainer>
          <BarChart data={charts.monthly}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis /><Tooltip formatter={(v) => formatCurrency(v)} /><Bar dataKey="income" fill="#10b981" radius={[4,4,0,0]} /><Bar dataKey="expense" fill="#ef4444" radius={[4,4,0,0]} /></BarChart>
        </ResponsiveContainer></div></section>
        <section className="panel"><div className="panel-title"><h3>Expense Categories</h3></div><div className="chart"><ResponsiveContainer>
          <PieChart><Pie data={charts.categoryBreakdown} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85}>
            {charts.categoryBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie><Tooltip formatter={(v) => formatCurrency(v)} /></PieChart>
        </ResponsiveContainer></div></section>
      </div>
      <section className="panel"><div className="panel-title"><h3>Recent Transactions</h3></div>
        {summary.recentTransactions.length ? <div className="table-wrap"><table><thead><tr><th>Description</th><th>Category</th><th>Date</th><th>Type</th><th className="right">Amount</th></tr></thead><tbody>
          {summary.recentTransactions.map((row) => <tr key={row._id}><td>{row.description}</td><td>{row.category}</td><td>{formatDate(row.date)}</td><td><span className={`badge ${row.type}`}>{row.type}</span></td><td className={`right ${row.type}`}>{row.type === 'income' ? '+' : '-'}{formatCurrency(row.amount)}</td></tr>)}
        </tbody></table></div> : <div className="empty">No transactions yet</div>}
      </section>
    </div>
  );
}
