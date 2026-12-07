import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { api } from './api';
import { Auth, Profile, Users } from './account';
import { Home, NewSong, SongDetail } from './catalog';
import { PlaylistDetail, Playlists } from './playlists';
import './style.css';

function App() {
  const [id, setId] = useState(() => sessionStorage.getItem('radio.token') && sessionStorage.getItem('radio.user'));
  const navigate = useNavigate();
  const location = useLocation();
  function logout(destination = '/') {
    sessionStorage.removeItem('radio.token');
    sessionStorage.removeItem('radio.user');
    setId(null);
    navigate(destination, { replace: true });
  }
  useEffect(() => {
    const expire = () => logout('/signin');
    window.addEventListener('radio-expired', expire);
    return () => window.removeEventListener('radio-expired', expire);
  }, [navigate]);
  function login({ token, user }) {
    sessionStorage.setItem('radio.token', token);
    sessionStorage.setItem('radio.user', user._id);
    setId(user._id);
  }
  const protect = page => id ? page : <Navigate to="/signin" replace />;
  return <><header><Link className="brand" to="/">Daytime Radio</Link><nav aria-label="Main navigation">
    <NavLink to="/" end>Home</NavLink>
    {id ? <><NavLink to="/playlists">Playlists</NavLink><NavLink to="/songs/new">Add song</NavLink>
      <NavLink to="/users">Users</NavLink><NavLink to="/profile">My Profile</NavLink>
      <button onClick={async () => { try { await api('/auth/signout', { method: 'POST' }); } catch { /* Local sign-out still clears the session. */ } finally { logout(); } }}>Sign out</button></>
      : <><NavLink to="/signup">Sign up</NavLink><NavLink to="/signin">Sign in</NavLink></>}
    </nav></header>
    <section className="radio-bar" aria-labelledby="station-name">
      <strong id="station-name">Live radio · Radio Paradise</strong>
      <audio controls preload="none" aria-labelledby="station-name" src="https://stream.radioparadise.com/mp3-128" />
    </section>
    <main>
    {location.pathname === '/signin' && location.state?.registered && <p role="status">Account created. Sign in to create your first playlist.</p>}
    <Routes key={location.pathname}>
      <Route path="/" element={<Home signedIn={!!id} />} />
      <Route path="/signup" element={<Auth signup login={login} />} />
      <Route path="/signin" element={<Auth login={login} />} />
      <Route path="/users" element={protect(<Users />)} />
      <Route path="/profile" element={protect(<Profile id={id} logout={logout} />)} />
      <Route path="/songs/new" element={protect(<NewSong />)} />
      <Route path="/songs/:id" element={<SongDetail signedIn={!!id} />} />
      <Route path="/playlists" element={protect(<Playlists />)} />
      <Route path="/playlists/:id" element={protect(<PlaylistDetail />)} />
      <Route path="*" element={<><h1>Page not found</h1><NavLink to="/">Return home</NavLink></>} />
    </Routes></main></>;
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>);
