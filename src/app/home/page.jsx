'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FaPlay, FaSpotify } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function SpotifyPage() {
  const [query, setQuery] = useState('');
  const [tracks, setTracks] = useState([]);
  const [defaultTracks, setDefaultTracks] = useState([]);
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const tracksPerPage = 40;

  useEffect(() => {
    const fetchToken = async () => {
      const client_id = '6d999935b51349b28eac79b85843fcec';
      const client_secret = '68b164dcb0274ecfb5cd55d1a64ae6d0';
      const auth = btoa(`${client_id}:${client_secret}`);

      try {
        const res = await fetch('https://accounts.spotify.com/api/token', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: 'grant_type=client_credentials',
        });
        const data = await res.json();
        setToken(data.access_token);
      } catch (error) {
 
        toast.error('Failed to fetch token')
      }
    };

    fetchToken();
  }, []);

  useEffect(() => {
    if (!token) return;

    const fetchDefaultTracks = async () => {
      try {
        const res = await fetch(
          `https://api.spotify.com/v1/search?q=top&type=track&limit=50`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await res.json();
        setDefaultTracks(data.tracks?.items || []);
      } catch (error) {
        toast.error(error);
      }
    };

    fetchDefaultTracks();
  }, [token]);

  const handleSearch = async () => {
    if (!query.trim() || !token) return;
    setLoading(true);

    try {
      const res = await fetch(
        `https://api.spotify.com/v1/search?q=${encodeURIComponent(
          query
        )}&type=track&limit=50`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      setTracks(data.tracks?.items || []);
      setCurrentPage(1);
    } catch (error) {
      console.error('Search failed:', error);
      setTracks([]);
    } finally {
      setLoading(false);
    }
  };

  const allTracks = query.trim() ? tracks : defaultTracks;
  const totalPages = Math.ceil(allTracks.length / tracksPerPage);
  const paginatedTracks = allTracks.slice(
    (currentPage - 1) * tracksPerPage,
    currentPage * tracksPerPage
  );

  const renderPagination = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => setCurrentPage(i)}
          className={`px-3 py-1 rounded-md mx-1 text-sm font-semibold transition ${
            i === currentPage
              ? 'bg-green-600 text-white'
              : 'bg-zinc-700 text-white hover:bg-green-700'
          }`}
        >
          {i}
        </button>
      );
    }
    return <div className="flex justify-center mt-8">{pages}</div>;
  };

  return (
    <div className="min-h-screen bg-black text-white p-6 pb-32 font-sans">
      <h1 className="text-4xl font-extrabold mb-10 text-center text-green-500 flex items-center justify-center gap-3">
        <FaSpotify className="text-green-400 text-4xl" />
        <span className="relative inline-block">
          Spotify Explorer
          <span className="absolute -top-3 -right-6 bg-green-600 text-white text-[10px] px-2 py-0.5 rounded-full shadow-md">
            By Ziad
          </span>
        </span>
      </h1>
      <div className="flex flex-col sm:flex-row gap-4 mb-8 max-w-2xl mx-auto">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a track or artist..."
          className="bg-zinc-900  border border-zinc-700 text-white p-4 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <button
          onClick={handleSearch}
          className="bg-green-600 cursor-pointer hover:bg-green-700 transition px-6 py-3 rounded-lg text-white font-semibold"
        >
          Search
        </button>
      </div>

      {loading ? (
        <div className="text-center mt-10">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-green-500 mx-auto mb-4"></div>
          <p>Loading tracks...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {paginatedTracks.map((track) => (
              <div key={track.id} className="bg-zinc-900 hover:bg-zinc-800 transition transform hover:scale-105 p-4 rounded-xl shadow-xl flex flex-col justify-between">
                <Link href={`/artist/${track.artists[0].id}`} className="text-green-400 hover:underline text-lg font-bold">
                  <img src={track.album.images[0]?.url} alt={track.name} className="w-full h-52 object-cover rounded-xl mb-4"/></Link>
                <div className="flex flex-col gap-2">
                  <h2 className="text-xl font-bold line-clamp-1">{track.name}</h2>
                  <p className="text-sm text-zinc-400">
                    <Link href={`/artist/${track.artists[0].id}`} className="text-green-400 hover:underline text-lg font-bold" >
                      {track.artists[0].name}
                    </Link>
                  </p>

                  {track.preview_url ? (
                    <button onClick={() => setCurrentTrack(track)} className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 mt-2">
                      <FaPlay /> Play Preview
                    </button>
                  ) : (
                    <p className="text-red-400 text-sm mt-2">No preview available</p>
                  )}

                  <a href={track.external_urls.spotify} target="_blank" rel="noopener noreferrer" className="text-green-400 text-sm mt-2 hover:underline underline">
                    Open in Spotify
                  </a>

                  <Link
                    href={`/track/${track.id}`}
                    className="bg-green-700 hover:bg-green-800 text-white py-2 px-4 rounded-lg block text-center mt-2"
                  >
                    Track Analysis
                  </Link>
                </div>
              </div>
            ))}
          </div>
          {renderPagination()}
        </>
      )}

      {currentTrack && (
        <div className="fixed bottom-0 left-0 right-0 bg-zinc-950 text-white p-4 border-t border-green-500 flex items-center justify-between z-50">
          <div className="flex items-center gap-4">
            <img src={currentTrack.album.images[0]?.url} className="w-14 h-14 rounded-lg" alt={currentTrack.name} />
            <div>
              <p className="font-semibold text-lg">{currentTrack.name}</p>
              <p className="text-sm text-zinc-400">
                {currentTrack.artists.map((a) => a.name).join(', ')}
              </p>
            </div>
          </div>
          <audio controls autoPlay src={currentTrack.preview_url} className="w-1/2" />
        </div>
      )}
    </div>
  );
}
