import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, ActionForm, Load } from './api';

function SongPlaylistPicker({ songId }) {
  const [saved, setSaved] = React.useState(null);

  return <section className="panel">
    <h2>Your playlists</h2>
    {saved && <p role="status">Added to <Link to={'/playlists/' + saved._id}>{saved.name}</Link>.</p>}
    <Load path="/playlists">{(playlists, reload) => {
      if (!playlists.length) return <Link to="/playlists">Create your first playlist</Link>;
      const available = playlists.filter(playlist =>
        !playlist.songs.some(song => (song._id ?? song) === songId)
      );
      if (!available.length) return <p>This song is in all your playlists.</p>;

      async function add({ playlistId }) {
        setSaved(null);
        const updated = await api('/playlists/' + playlistId + '/songs', {
          method: 'POST',
          body: { songId }
        });
        setSaved(updated);
        reload();
      }

      return <ActionForm label="Add to playlist" submit={add}>
        <label>Choose playlist
          <select name="playlistId" required>
            {available.map(playlist => <option key={playlist._id} value={playlist._id}>{playlist.name}</option>)}
          </select>
        </label>
      </ActionForm>;
    }}</Load>
  </section>;
}

function CoverArt({ url }) {
  const [failedUrl, setFailedUrl] = React.useState(null);
  return <span className="catalog-cover" aria-hidden="true">
    {url && url !== failedUrl
      ? <img src={url} alt="" loading="lazy" onError={() => setFailedUrl(url)} />
      : '♪'}
  </span>;
}

export function SongRows({ songs }) {
  const [filter, setFilter] = React.useState('');
  if (!songs.length) return <p>No songs in the catalog yet.</p>;

  const query = filter.trim().toLowerCase();
  const matches = songs.filter(song =>
    [song.title, ...(song.artists ?? [])].some(value => value?.toLowerCase().includes(query))
  );

  return <>
    <label className="catalog-filter">Filter catalog by title or artist
      <input type="search" value={filter} onChange={event => setFilter(event.target.value)} />
    </label>
    {matches.length ? <ul className="catalog-list">{matches.map(song =>
      <li key={song._id}>
        <CoverArt url={song.imageUrl} />
        <div><Link to={'/songs/' + song._id}>{song.title}</Link>
          <span className="catalog-artist">{song.artists?.join(', ') || 'Artist unlisted'}</span>
        </div>
      </li>
    )}</ul> : <div><p role="status">No songs match “{filter.trim()}”.</p>
      <button type="button" onClick={() => setFilter('')}>Clear filter</button></div>}
  </>;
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

function SpotifyLink({ song }) {
  if (!/^[A-Za-z0-9]{22}$/.test(song.spotifyId || '')) return null;
  return <a href={'https://open.spotify.com/track/' + song.spotifyId} target="_blank" rel="noreferrer">Open in Spotify</a>;
}

function SpotifySearch({ done }) {
  const [query, setQuery] = React.useState('');
  return <section className="panel">
    <h2>Search Spotify</h2>
    <ActionForm label="Search" submit={({ term }) => {
      if (!term.trim()) throw new Error('Enter a song or artist.');
      setQuery(term.trim());
    }}>
      <label>Song or artist<input name="term" type="search" required /></label>
    </ActionForm>
    {query && <Load key={query} path={'/songs/search?q=' + encodeURIComponent(query)}>{tracks =>
      tracks.length ? <ul>{tracks.map(track => <li key={track.spotifyId}>
        <div><strong>{track.title}</strong><div>{track.artists.join(', ')} · {track.album}</div>
          <SpotifyLink song={track} /></div>
        <ActionForm label="Save to catalog" submit={async () => {
          const saved = await api('/songs', { method: 'POST', body: track });
          done(saved);
        }} />
      </li>)}</ul> : <p>No tracks found for “{query}”.</p>
    }</Load>}
  </section>;
}

export function NewSong() {
  const navigate = useNavigate();
  const openSong = song => navigate('/songs/' + song._id);
  return <><h1>Add song</h1><SpotifySearch done={openSong} />
    <section className="panel"><h2>Add manually</h2><SongForm done={openSong} /></section></>;
}

export function SongDetail({ signedIn }) {
  const { id } = useParams();
  const navigate = useNavigate();
  return <Load path={'/songs/' + id}>{(song, reload) => <><h1>{song.title}</h1><p>{song.artists.join(', ') || 'Artist unlisted'} · {song.album || 'Album unlisted'}</p>
    {/^[A-Za-z0-9]{22}$/.test(song.spotifyId || '') && (
      <iframe
        title={`Play ${song.title} on Spotify`}
        src={`https://open.spotify.com/embed/track/${song.spotifyId}`}
        width="100%"
        height="152"
        style={{ border: 0, borderRadius: 12 }}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
      />
    )}
    <SpotifyLink song={song} />
    {signedIn && <SongPlaylistPicker key={song._id} songId={song._id} />}
    {signedIn && <section className="panel"><h2>Edit song</h2><SongForm song={song} done={reload} />
      <ActionForm label="Delete song" confirmText={'Delete “' + song.title + '” from the shared catalog?'} submit={async () => {
        await api('/songs/' + id, { method: 'DELETE' }); navigate('/');
      }} /></section>}<Link to="/">Back to catalog</Link></>}</Load>;
}
