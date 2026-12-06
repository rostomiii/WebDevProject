import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, ActionForm, Load } from './api';

function PlaylistFields({ playlist }) {
  return <><label>Playlist name<input name="name" defaultValue={playlist?.name} required /></label>
    <label>Description<textarea name="description" defaultValue={playlist?.description} /></label></>;
}

export function Playlists() {
  const navigate = useNavigate();
  return <><h1>My playlists</h1>
    <Load path="/playlists">{items => items.length ? <ul>{items.map(p => <li key={p._id}>
      <Link to={'/playlists/' + p._id}>{p.name}</Link><span>{p.description}</span></li>)}</ul> : <p>Your playlists will appear here.</p>}</Load>
    <section className="panel"><h2>Create playlist</h2><ActionForm label="Create playlist" submit={async fields => {
      const p = await api('/playlists', { method: 'POST', body: fields }); navigate('/playlists/' + p._id);
    }}><PlaylistFields /></ActionForm></section></>;
}

export function PlaylistDetail() {
  const { id } = useParams();
  const path = '/playlists/' + id;
  const navigate = useNavigate();
  return <Load path={path}>{(p, reload) => <><h1>{p.name}</h1><p>{p.description}</p>
    <h2>Songs in this playlist</h2>{p.songs.length ? <ul>{p.songs.map(song => <li key={song._id}>
      <Link to={'/songs/' + song._id}>{song.title}</Link>
      <ActionForm label="Remove" submit={async () => {
        await api(path + '/songs/' + song._id, { method: 'DELETE' }); reload();
      }} /></li>)}</ul> : <p>This playlist is empty.</p>}
    <Load path="/songs">{songs => {
      const available = songs.filter(song => !p.songs.some(item => item._id === song._id));
      return available.length ? <ActionForm label="Add to playlist" submit={async fields => {
        await api(path + '/songs', { method: 'POST', body: fields }); reload();
      }}><label>Catalog song<select name="songId">{available.map(song => <option key={song._id} value={song._id}>{song.title} — {song.artists.join(', ')}</option>)}</select></label></ActionForm>
        : <p><Link to="/songs/new">Add a song to the catalog</Link></p>;
    }}</Load>
    <section className="panel"><h2>Edit playlist</h2><ActionForm label="Save playlist" submit={async fields => {
      await api(path, { method: 'PATCH', body: fields }); reload();
    }}><PlaylistFields playlist={p} /></ActionForm>
    <ActionForm label="Delete playlist" confirmText={'Delete “' + p.name + '”?'} submit={async () => {
      await api(path, { method: 'DELETE' }); navigate('/playlists');
    }} /></section></>}</Load>;
}
