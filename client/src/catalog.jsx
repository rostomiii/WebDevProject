import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, ActionForm, Load } from './api';

export function SongRows({ songs }) {
  if (!songs.length) return <p>No songs in the catalog yet.</p>;
  return <ul>{songs.map(song => <li key={song._id}><Link to={'/songs/' + song._id}>{song.title}</Link><span>{song.artists.join(', ') || 'Artist unlisted'}</span></li>)}</ul>;
}

export function Home({ signedIn }) {
  return <><section className="hero"><div><h1>Daytime Radio</h1><p>Listen live and build your own playlists.</p>
    <label htmlFor="stream">Live radio · Radio Paradise</label><audio id="stream" controls preload="none" src="https://stream.radioparadise.com/mp3-128" /></div>
    <img src="/team-logo.png" alt="Stack Syndicate team logo" /></section>
    <div className="heading"><h2>Song catalog</h2>{signedIn && <Link to="/songs/new">Add song</Link>}</div>
    <Load path="/songs">{songs => <SongRows songs={songs} />}</Load></>;
}

export function SongForm({ song, done }) {
  async function save(fields) {
    fields.artists = fields.artists.split(',').map(s => s.trim()).filter(Boolean);
    const result = await api(song ? '/songs/' + song._id : '/songs', { method: song ? 'PUT' : 'POST', body: fields });
    done(result);
  }
  return <ActionForm label={song ? 'Save song' : 'Create song'} submit={save}>
    <label>Title<input name="title" defaultValue={song?.title} required /></label>
    <label>Artists (comma-separated)<input name="artists" defaultValue={song?.artists.join(', ')} /></label>
    <label>Album<input name="album" defaultValue={song?.album} /></label></ActionForm>;
}

export function NewSong() {
  const navigate = useNavigate();
  return <section className="panel"><h1>Add song</h1><SongForm done={song => navigate('/songs/' + song._id)} /></section>;
}

export function SongDetail({ signedIn }) {
  const { id } = useParams();
  const navigate = useNavigate();
  return <Load path={'/songs/' + id}>{(song, reload) => <><h1>{song.title}</h1><p>{song.artists.join(', ') || 'Artist unlisted'} · {song.album || 'Album unlisted'}</p>
    {signedIn && <section className="panel"><h2>Edit song</h2><SongForm song={song} done={reload} />
      <ActionForm label="Delete song" confirmText={'Delete “' + song.title + '” from the shared catalog?'} submit={async () => {
        await api('/songs/' + id, { method: 'DELETE' }); navigate('/');
      }} /></section>}<Link to="/">Back to catalog</Link></>}</Load>;
}
