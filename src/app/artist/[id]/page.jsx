'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaSpotify, FaHeadphonesAlt, FaArrowLeft } from 'react-icons/fa';

export default function ArtistPage({ params }) {
  const { id } = params;

  const [artist, setArtist] = useState(null);
  const [token, setToken] = useState('');

  useEffect(() => {
    const fetchToken = async () => {
      const client_id = '6d999935b51349b28eac79b85843fcec';
      const client_secret = '68b164dcb0274ecfb5cd55d1a64ae6d0';
      const auth = btoa(`${client_id}:${client_secret}`);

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
    };

    fetchToken();
  }, []);

  useEffect(() => {
    if (!id || !token) return;

    const fetchArtist = async () => {
      const res = await fetch(`https://api.spotify.com/v1/artists/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      setArtist(data);
    };

    fetchArtist();
  }, [id, token]);

  if (!artist) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center animate-pulse">
        <p>Loading artist data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#000000] via-[#0f0f0f] to-[#1db954] text-white px-6 py-12">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="flex items-center gap-2 text-green-400 hover:text-green-300 mb-8 transition">
          <FaArrowLeft className="text-sm" /> <span>Back to search</span>
        </Link>

        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 bg-[#121212]/70 rounded-3xl p-8 shadow-lg shadow-green-700/20">
          <img
            src={artist.images[0]?.url}
            alt={artist.name}
            className="w-52 h-52 rounded-full object-cover border-4 border-green-600 shadow-md shadow-black/40"
          />

          <div className="text-center md:text-left">
            <h1 className="text-5xl font-extrabold text-white mb-2 drop-shadow-sm">
              {artist.name}
            </h1>

            <p className="text-sm text-gray-400 flex items-center gap-1 mb-2">
              <FaHeadphonesAlt /> {artist.followers.total.toLocaleString()} Followers
            </p>

            <p className="text-sm text-gray-400 mb-4">🔥 Popularity: {artist.popularity} / 100</p>

            <div className="mb-4">
              <p className="text-green-300 font-semibold mb-2 text-sm uppercase tracking-wider">Genres</p>
              <div className="flex flex-wrap gap-2">
                {artist.genres.map((genre, i) => (
                  <span key={i} className="bg-green-600/30 border border-green-400 px-3 py-1 rounded-full text-xs uppercase tracking-wide">
                    {genre}
                  </span>
                ))}
              </div>
            </div>

            <a
              href={artist.external_urls.spotify}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-green-300 hover:text-white font-medium mt-4 transition"
            >
              <FaSpotify /> View on Spotify  
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
