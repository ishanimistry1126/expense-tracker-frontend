import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMoon, FiSun, FiDollarSign, FiCalendar, FiUser } from 'react-icons/fi';
import { getPreferences, savePreferences } from '../utils/preferences';

const currencyNames = {
  INR: 'Indian Rupee (₹)',
  USD: 'US Dollar ($)',
  EUR: 'Euro (€)',
  GBP: 'British Pound (£)'
};

export default function Settings() {
  const [preferences, setPreferences] = useState(getPreferences);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', preferences.theme === 'dark');
  }, [preferences.theme]);

  const update = (key, value) => {
    const next = { ...preferences, [key]: value };
    setPreferences(next);
    savePreferences(next);
    setSaved(true);
  };

  return (
    <div>
      <div className="page-heading"><div><h1>Settings</h1><p>Customize how ExpenseTracker looks and displays your data</p></div></div>
      {saved && <div className="alert success" role="status">Your preferences have been saved on this device.</div>}
      <div className="settings-options">
        <section className="panel settings-option">
          <div className="settings-option-icon">{preferences.theme === 'dark' ? <FiMoon /> : <FiSun />}</div>
          <div className="settings-option-content">
            <h3>Appearance</h3><p>Choose a light or dark interface.</p>
            <select aria-label="Appearance theme" value={preferences.theme} onChange={(event) => update('theme', event.target.value)}>
              <option value="light">Light mode</option><option value="dark">Dark mode</option>
            </select>
          </div>
        </section>
        <section className="panel settings-option">
          <div className="settings-option-icon"><FiDollarSign /></div>
          <div className="settings-option-content">
            <h3>Currency</h3><p>Used for amounts across dashboards, budgets, and reports.</p>
            <select aria-label="Currency" value={preferences.currency} onChange={(event) => update('currency', event.target.value)}>
              {Object.entries(currencyNames).map(([code, label]) => <option value={code} key={code}>{label}</option>)}
            </select>
          </div>
        </section>
        <section className="panel settings-option">
          <div className="settings-option-icon"><FiCalendar /></div>
          <div className="settings-option-content">
            <h3>Date format</h3><p>Controls how dates are shown throughout the application.</p>
            <select aria-label="Date format" value={preferences.dateFormat} onChange={(event) => update('dateFormat', event.target.value)}>
              <option value="en-IN">Day / Month / Year</option>
              <option value="en-US">Month / Day / Year</option>
              <option value="en-CA">Year / Month / Day</option>
            </select>
          </div>
        </section>
        <section className="panel settings-option">
          <div className="settings-option-icon"><FiUser /></div>
          <div className="settings-option-content">
            <h3>Account & security</h3><p>Update your profile details or change your password.</p>
            <Link className="btn secondary" to="/profile">Manage profile</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
