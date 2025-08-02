'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaBolt, FaCompactDisc, FaGuitar, FaHeadphones, FaMusic, FaSmile, FaSpotify } from 'react-icons/fa';

export default function TrackPage({ params }) {
  const { id } = params;

  const [token, setToken] = useState('');
  const [track, setTrack] = useState(null);
  const [features, setFeatures] = useState(null);
  const [genres, setGenres] = useState([]);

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

    const fetchTrackData = async () => {
      const trackRes = await fetch(`https://api.spotify.com/v1/tracks/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const trackData = await trackRes.json();
      setTrack(trackData);

      const featuresRes = await fetch(`https://api.spotify.com/v1/audio-features/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const featuresData = await featuresRes.json();
      setFeatures(featuresData);

      const artistId = trackData.artists[0].id;
      const artistRes = await fetch(`https://api.spotify.com/v1/artists/${artistId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const artistData = await artistRes.json();
      setGenres(artistData.genres);
    };

    fetchTrackData();
  }, [id, token]);

  const formatPercent = (value) =>
    typeof value === 'number' ? `${Math.round(value * 100)}%` : 'N/A';

  const formatNumber = (value) =>
    typeof value === 'number' ? `${Math.round(value)} BPM` : 'N/A';

  if (!track || !features) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>Loading track data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#191414] via-black to-[#1db954] text-white p-6 pb-24">
      <div className="max-w-3xl mx-auto text-center">
    <Link href="/" className="text-green-400 hover:underline block mb-6">
          ← Back to Search
        </Link>

        <div className="flex justify-center items-center gap-3 mb-4">
          <FaSpotify className="text-5xl text-green-500 animate-spin-slow" />
          <h1 className="text-4xl font-extrabold tracking-tight">Track Overview</h1>
        </div>

        <img
          src={track.album.images[0]?.url}
          alt={track.name}
          className="w-60 h-60 rounded-3xl mx-auto mb-6 object-cover shadow-[0_0_40px_#1db95499]"
        />

        <h2 className="text-3xl font-bold mb-1 drop-shadow-lg">{track.name}</h2>
        <p className="text-green-300 mb-4">
          <Link href={`/artist/${track.artists[0].id}`} className="hover:underline">
            {track.artists[0].name}
          </Link>
        </p>
        <audio controls src={track.preview_url} className="w-full mb-6 rounded-lg bg-black" />

        <div className="mb-6">
          <h3 className="font-semibold text-lg mb-2">Genres:</h3>
          <div className="flex flex-wrap justify-center gap-2">
            {genres.length > 0 ? (
              genres.map((genre, i) => (
                <span
                  key={i}
                  className="bg-green-700 bg-opacity-70 px-3 py-1 rounded-full text-sm shadow"
                >
                  {genre}
                </span>
              ))
            ) : (
              <span className="text-gray-400">No genres available</span>
            )}
          </div>
        </div>

        {/* <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 bg-black bg-opacity-20 p-6 rounded-xl shadow-xl">
          <Feature label="🎧 Tempo" value={formatNumber(features.tempo)} />
          <Feature label="⚡ Energy" value={formatPercent(features.energy)} />
          <Feature label="💃 Danceability" value={formatPercent(features.danceability)} />
          <Feature label="😊 Valence" value={formatPercent(features.valence)} />
          <Feature label="🎻 Acousticness" value={formatPercent(features.acousticness)} />
          <Feature label="🎼 Instrumentalness" value={formatPercent(features.instrumentalness)} />
        </div> */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 bg-black bg-opacity-20 p-6 rounded-xl shadow-xl">
          <Feature label={<><FaCompactDisc className="inline mr-1" /> Tempo</>} value={formatNumber(features.tempo)} />
          <Feature label={<><FaBolt className="inline mr-1" /> Energy</>} value={formatPercent(features.energy)} />
          <Feature label={<><FaHeadphones className="inline mr-1" /> Danceability</>} value={formatPercent(features.danceability)} />
          <Feature label={<><FaSmile className="inline mr-1" /> Valence</>} value={formatPercent(features.valence)} />
          <Feature label={<><FaGuitar className="inline mr-1" /> Acousticness</>} value={formatPercent(features.acousticness)} />
          <Feature label={<><FaMusic className="inline mr-1" /> Instrumentalness</>} value={formatPercent(features.instrumentalness)} />
        </div>

        <a
          href={track.external_urls.spotify}
          target="_blank"
          rel="noopener noreferrer"
          className="text-green-400 hover:underline mt-6 block text-sm"
        >
          Open track on Spotify ↗
        </a>
      </div>
    </div>
  );
}

function Feature({ label, value }) {
  return (
    <div className="text-left">
      <p className="font-semibold mb-1">{label}</p>
      <p>{value}</p>
    </div>
  );
}
