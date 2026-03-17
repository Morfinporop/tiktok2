import { useState, useEffect } from 'react';

interface Video {
  id: string;
  videoUrl: string;
  description: string;
  tags: string[];
  author: { id: string; username: string; avatar: string };
  likes: number;
  views: number;
}

const API = '/api';

export default function Discover() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVideos();
  }, []);

  const loadVideos = async () => {
    try {
      const res = await fetch(`${API}/videos`);
      const data = await res.json();
      setVideos(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = videos.filter(v => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      v.description.toLowerCase().includes(q) ||
      v.tags.some(t => t.toLowerCase().includes(q)) ||
      v.author.username.toLowerCase().includes(q)
    );
  });

  const trendingTags = ['fyp', 'viral', 'funny', 'dance', 'music', 'trending'];

  const formatNumber = (n: number) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  };

  return (
    <div className="discover-screen">
      {/* Поиск */}
      <div className="search-bar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/>
          <path d="M21 21l-4.35-4.35"/>
        </svg>
        <input
          type="text"
          placeholder="Поиск видео, тегов, пользователей..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && (
          <button className="clear-search" onClick={() => setSearch('')}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        )}
      </div>

      {/* Популярные теги */}
      <div className="trending-tags">
        {trendingTags.map(tag => (
          <button 
            key={tag} 
            className={`trending-tag ${search === tag ? 'active' : ''}`}
            onClick={() => setSearch(search === tag ? '' : tag)}
          >
            #{tag}
          </button>
        ))}
      </div>

      {/* Контент */}
      {loading ? (
        <div className="discover-loading">
          <div className="loader"></div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="discover-empty">
          <p>Ничего не найдено</p>
        </div>
      ) : (
        <div className="discover-grid">
          {filtered.map(video => (
            <div key={video.id} className="discover-item">
              <video
                src={video.videoUrl}
                muted
                loop
                playsInline
                onMouseEnter={e => (e.target as HTMLVideoElement).play()}
                onMouseLeave={e => {
                  const v = e.target as HTMLVideoElement;
                  v.pause();
                  v.currentTime = 0;
                }}
              />
              <div className="discover-item-overlay">
                <div className="discover-stats">
                  <span>
                    <svg viewBox="0 0 24 24" fill="white" width="14" height="14">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                    </svg>
                    {formatNumber(video.likes)}
                  </span>
                  <span>
                    <svg viewBox="0 0 24 24" fill="white" width="14" height="14">
                      <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/>
                    </svg>
                    {formatNumber(video.views)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
