import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, Load, ActionForm } from './api';

export function Auth({ signup, login }) {
  const navigate = useNavigate();
  const title = signup ? 'Sign up' : 'Sign in';
  async function submit(fields) {
    if (signup) {
      await api('/users', { method: 'POST', body: fields });
      navigate('/signin', { state: { registered: true } });
    } else {
      login(await api('/auth/signin', { method: 'POST', body: fields }));
      navigate('/playlists');
    }
  }
  return <section className="panel"><h1>{title}</h1><ActionForm label={title} submit={submit}>
    {signup && <label>Name<input name="name" autoComplete="name" required /></label>}
    <label>Email<input name="email" type="email" autoComplete="email" required /></label>
    <label>Password<input name="password" type="password" minLength={signup ? 8 : undefined} autoComplete={signup ? 'new-password' : 'current-password'} required /></label>
    {signup && <small>Use at least 8 characters.</small>}
  </ActionForm><Link to={signup ? '/signin' : '/signup'}>{signup ? 'Already registered? Sign in' : 'Create an account'}</Link></section>;
}

export function Users() {
  return <><h1>Users</h1><Load path="/users">{users => <ul>{users.map(user => <li key={user._id}><strong>{user.name}</strong><span>{user.email}</span></li>)}</ul>}</Load></>;
}

export function Profile({ id, logout }) {
  const path = '/users/' + id;
  const [message, setMessage] = React.useState('');
  return <section className="panel"><h1>My Profile</h1><p role="status">{message}</p><Load path={path}>{(user, reload) => <>
    <ActionForm label="Save profile" submit={async fields => {
      if (!fields.password) delete fields.password;
      await api(path, { method: 'PUT', body: fields });
      setMessage('Profile saved.'); reload();
    }}>
      <label>Name<input name="name" defaultValue={user.name} required /></label>
      <label>Email<input name="email" type="email" defaultValue={user.email} required /></label>
      <label>New password (optional)<input type="password" name="password" minLength="8" autoComplete="new-password" /></label>
    </ActionForm><ActionForm label="Delete account" confirmText="Permanently delete your account?" submit={async () => {
      await api(path, { method: 'DELETE' }); logout('/signin');
    }} /></>}</Load></section>;
}
