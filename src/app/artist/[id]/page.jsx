'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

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
      console.log(data);
    };

    fetchArtist();
  }, [id, token]);

  if (!artist) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>جاري تحميل بيانات الفنان...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-green-900 text-white p-6">
      <div className="max-w-3xl mx-auto text-center">
        <Link href="/" className="text-green-400 hover:underline block mb-4">
          ← رجوع إلى البحث
        </Link>

        <img
          src={artist.images[0]?.url}
          alt={artist.name}
          className="w-48 h-48 rounded-full mx-auto mb-6 object-cover border border-green-500 shadow-lg shadow-green-700/30"
        />
        <h1 className="text-4xl font-bold mb-2 drop-shadow-md">{artist.name}</h1>
        <p className="text-green-400 mb-4 text-sm">
          {artist.followers.total.toLocaleString()} متابع
        </p>
        <p className="mb-4 text-sm text-gray-300">🎧 الشعبية: {artist.popularity} / 100</p>
        <div className="mb-6">
          <p className="font-semibold mb-2 text-lg">الأنواع الموسيقية:</p>
          <div className="flex flex-wrap justify-center gap-2">
            {artist.genres.map((genre, i) => (
              <span
                key={i}
                className="bg-green-700/60 px-3 py-1 rounded-full text-xs tracking-wide uppercase shadow shadow-green-900/30"
              >
                {genre}
              </span>
            ))}
          </div>
        </div>
        <a
          href={artist.external_urls.spotify}
          target="_blank"
          rel="noopener noreferrer"
          className="text-green-300 hover:text-green-400 transition duration-200"
        >
          افتح صفحة الفنان على Spotify ↗
        </a>
      </div>
    </div>
  );
}
