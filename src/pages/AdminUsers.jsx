import { useCallback, useEffect, useState } from 'react';
import { FiSearch, FiUserCheck, FiUserX, FiTrash2 } from 'react-icons/fi';
import api from '../services/api';
import { formatDate } from '../utils/preferences';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 0 });
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (page = 1, query = appliedSearch) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/users', {
        params: { page, limit: 10, search: query }
      });
      setUsers(data.users);
      setPagination(data.pagination);
    } catch (requestError) {
      setError(requestError.message || 'Unable to load user accounts');
    } finally {
      setLoading(false);
    }
  }, [appliedSearch]);

  useEffect(() => { load(1); }, [load]);

  const searchUsers = (event) => {
    event.preventDefault();
    setAppliedSearch(search.trim());
  };

  const toggleStatus = async (user) => {
    const action = user.isActive ? 'deactivate' : 'activate';
    if (!window.confirm(`Are you sure you want to ${action} ${user.name}'s account?`)) return;
    setError('');
    try {
      await api.patch(`/admin/users/${user._id}/status`, { isActive: !user.isActive });
      await load(pagination.page);
    } catch (requestError) {
      setError(requestError.message || `Unable to ${action} account`);
    }
  };

  const deleteUser = async (user) => {
    if (!window.confirm(`Permanently delete ${user.name}'s account and all their transactions and budgets? This cannot be undone.`)) return;
    setError('');
    try {
      await api.delete(`/admin/users/${user._id}`);
      await load(pagination.page);
    } catch (requestError) {
      setError(requestError.message || 'Unable to delete account');
    }
  };

  return (
    <div>
      <div className="page-heading">
        <div><h1>User Management</h1><p>Manage account access. Financial records are not visible to administrators.</p></div>
      </div>
      {error && <div className="alert error" role="alert">{error}<button className="btn secondary" onClick={() => load()}>Retry</button></div>}
      <section className="panel">
        <form className="filters" onSubmit={searchUsers}>
          <label className="search-box"><FiSearch /><input placeholder="Search name or email" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
          <button className="btn primary" type="submit">Search</button>
        </form>
        {loading ? <div className="empty">Loading user accounts...</div> : users.length ? (
          <div className="table-wrap">
            <table><thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Status</th><th className="right">Actions</th></tr></thead>
              <tbody>{users.map((user) => (
                <tr key={user._id}>
                  <td><strong>{user.name}</strong></td>
                  <td>{user.email}</td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td><span className={`badge ${user.isActive ? 'income' : 'expense'}`}>{user.isActive ? 'Active' : 'Deactivated'}</span></td>
                  <td className="actions">
                    <button onClick={() => toggleStatus(user)} aria-label={`${user.isActive ? 'Deactivate' : 'Activate'} ${user.name}`}>
                      {user.isActive ? <FiUserX /> : <FiUserCheck />}
                    </button>
                    <button onClick={() => deleteUser(user)} aria-label={`Delete ${user.name}`}><FiTrash2 /></button>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : !error ? <div className="empty">{appliedSearch ? 'No matching user accounts.' : 'No user accounts have registered yet.'}</div> : null}
        {pagination.pages > 1 && <div className="pagination">
          {Array.from({ length: pagination.pages }, (_, index) => index + 1).map((page) => (
            <button key={page} className={page === pagination.page ? 'active' : ''} onClick={() => load(page)}>{page}</button>
          ))}
        </div>}
      </section>
    </div>
  );
}
