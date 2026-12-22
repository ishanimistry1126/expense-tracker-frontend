import { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const {user,setUser}=useAuth();
  const [profile,setProfile]=useState({name:user?.name||'',email:user?.email||''});
  const [password,setPassword]=useState({currentPassword:'',newPassword:''});
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  const updateProfile=async e=>{
    e.preventDefault();setError('');setMessage('');
    try{const {data}=await api.put('/auth/profile',profile);setUser(data.user);setMessage('Profile updated successfully');}
    catch(err){setError(err.message);}
  };
  const changePassword=async e=>{
    e.preventDefault();setError('');setMessage('');
    try{const {data}=await api.put('/auth/change-password',password);setPassword({currentPassword:'',newPassword:''});setMessage(data.message);}
    catch(err){setError(err.message);}
  };
  return <div><div className="page-heading"><div><h1>Profile</h1><p>Manage account information and password</p></div></div>
    {message&&<div className="alert success">{message}</div>}{error&&<div className="alert error">{error}</div>}
    <div className="settings-grid"><section className="panel"><div className="panel-title"><h3>Personal Details</h3></div><form className="settings-form" onSubmit={updateProfile}><label>Full name<input value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})}/></label><label>Email address<input type="email" value={profile.email} onChange={e=>setProfile({...profile,email:e.target.value})}/></label><button className="btn primary">Save Changes</button></form></section>
    <section className="panel"><div className="panel-title"><h3>Change Password</h3></div><form className="settings-form" onSubmit={changePassword}><label>Current password<input type="password" value={password.currentPassword} onChange={e=>setPassword({...password,currentPassword:e.target.value})}/></label><label>New password<input type="password" minLength="6" value={password.newPassword} onChange={e=>setPassword({...password,newPassword:e.target.value})}/></label><button className="btn primary">Change Password</button></form></section></div>
  </div>
}
