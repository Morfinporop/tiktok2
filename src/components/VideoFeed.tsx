import { useState, useEffect, useRef, useCallback } from 'react';
import VideoCard from './VideoCard';
import Comments from './Comments';

interface Video {
  id: string;
  videoUrl: string;
  description: string;
  tags: string[];
  author: { id: string; username: string; avatar: string };
  likes: number;
  comments: number;
  views: number;
  isLiked: boolean;
  duration: number;
}

const API = '/api';

export default function VideoFeed() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [commentsOpen, setCommentsOpen] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);
  const isAnimating = useRef(false);

  const loadVideos = useCallback(async () => {
    try {
      const res = await fetch(`${API}/videos`);
      const data = await res.json();
      setVideos(data);
    } catch (err) {
      console.error('Load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  // Отметить просмотр
  useEffect(() => {
    if (videos[current]) {
      fetch(`${API}/videos/${videos[current].id}/view`, { method: 'POST' });
    }
  }, [current, videos]);

  const goTo = useCallback((index: number) => {
    if (isAnimating.current) return;
    if (index < 0 || index >= videos.length) return;
    
    isAnimating.current = true;
    setCurrent(index);
    setTimeout(() => { isAnimating.current = false; }, 400);
  }, [videos.length]);

  const handleLike = async (videoId: string) => {
    try {
      const res = await fetch(`${API}/videos/${videoId}/like`, { method: 'POST' });
      const data = await res.json();
      
      setVideos(prev => prev.map(v => 
        v.id === videoId ? { ...v, likes: data.likes, isLiked: data.isLiked } : v
      ));
    } catch (err) {
      console.error('Like error:', err);
    }
  };

  // Touch события
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const deltaY = touchStartY.current - e.changedTouches[0].clientY;
    if (Math.abs(deltaY) > 50) {
      goTo(deltaY > 0 ? current + 1 : current - 1);
    }
  };

  // Колесо мыши
  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    if (Math.abs(e.deltaY) > 30) {
      goTo(e.deltaY > 0 ? current + 1 : current - 1);
    }
  }, [current, goTo]);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: false });
      return () => container.removeEventListener('wheel', handleWheel);
    }
  }, [handleWheel]);

  // Клавиши
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') goTo(current + 1);
      if (e.key === 'ArrowUp') goTo(current - 1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [current, goTo]);

  if (loading) {
    return (
      <div className="feed-loading">
        <div className="loader"></div>
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🎬</div>
        <h3>Пока нет видео</h3>
        <p>Будьте первым — загрузите видео!</p>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="video-feed"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Видео */}
      <div 
        className="video-slider"
        style={{ transform: `translateY(-${current * 100}%)` }}
      >
        {videos.map((video, index) => (
          <VideoCard
            key={video.id}
            video={video}
            isActive={index === current}
            onLike={() => handleLike(video.id)}
            onComment={() => setCommentsOpen(video.id)}
          />
        ))}
      </div>

      {/* Индикатор */}
      <div className="feed-indicator">
        {videos.map((_, i) => (
          <div 
            key={i} 
            className={`indicator-dot ${i === current ? 'active' : ''}`}
            onClick={() => goTo(i)}
          />
        ))}
      </div>

      {/* Комментарии */}
      {commentsOpen && (
        <Comments 
          videoId={commentsOpen} 
          onClose={() => setCommentsOpen(null)} 
        />
      )}
    </div>
  );
}
