import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));

// Папка для данных
const DATA_DIR = join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_FILE = join(DATA_DIR, 'database.json');

// Инициализация базы данных
const initDB = () => {
  const defaultDB = {
    videos: [],
    users: [{ id: 'user1', username: 'Вы', avatar: '', followers: 0, following: 0 }],
    likes: {},
    follows: {},
    comments: {},
    views: {}
  };
  
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultDB, null, 2));
    return defaultDB;
  }
  
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (e) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultDB, null, 2));
    return defaultDB;
  }
};

let db = initDB();

const saveDB = () => {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
};

// Раздача статики
app.use(express.static(join(__dirname, 'dist')));

// Health check - ОБЯЗАТЕЛЬНО для Railway
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

// === API ===

// Получить все видео
app.get('/api/videos', (req, res) => {
  try {
    const videos = db.videos.map(video => ({
      ...video,
      likes: db.likes[video.id]?.length || 0,
      comments: db.comments[video.id]?.length || 0,
      views: db.views[video.id] || 0,
      isLiked: db.likes[video.id]?.includes('user1') || false
    }));
    res.json(videos.reverse());
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Загрузить видео
app.post('/api/videos', (req, res) => {
  try {
    const { videoData, description, tags, duration } = req.body;
    
    const video = {
      id: `vid_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      videoUrl: videoData,
      description: description || '',
      tags: tags || [],
      author: { id: 'user1', username: 'Вы', avatar: '' },
      duration: duration || 0,
      createdAt: new Date().toISOString()
    };
    
    db.videos.push(video);
    db.likes[video.id] = [];
    db.comments[video.id] = [];
    db.views[video.id] = 0;
    saveDB();
    
    res.json({ success: true, video: { ...video, likes: 0, comments: 0, views: 0 } });
  } catch (err) {
    res.status(500).json({ error: 'Upload failed' });
  }
});

// Лайк видео
app.post('/api/videos/:id/like', (req, res) => {
  try {
    const { id } = req.params;
    
    if (!db.likes[id]) db.likes[id] = [];
    
    const idx = db.likes[id].indexOf('user1');
    if (idx === -1) {
      db.likes[id].push('user1');
    } else {
      db.likes[id].splice(idx, 1);
    }
    
    saveDB();
    res.json({ likes: db.likes[id].length, isLiked: db.likes[id].includes('user1') });
  } catch (err) {
    res.status(500).json({ error: 'Error' });
  }
});

// Просмотр видео
app.post('/api/videos/:id/view', (req, res) => {
  try {
    const { id } = req.params;
    if (!db.views[id]) db.views[id] = 0;
    db.views[id]++;
    saveDB();
    res.json({ views: db.views[id] });
  } catch (err) {
    res.status(500).json({ error: 'Error' });
  }
});

// Получить комментарии
app.get('/api/videos/:id/comments', (req, res) => {
  try {
    const comments = db.comments[req.params.id] || [];
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: 'Error' });
  }
});

// Добавить комментарий
app.post('/api/videos/:id/comments', (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    
    if (!db.comments[id]) db.comments[id] = [];
    
    const comment = {
      id: `com_${Date.now()}`,
      text,
      author: { id: 'user1', username: 'Вы', avatar: '' },
      createdAt: new Date().toISOString(),
      likes: 0
    };
    
    db.comments[id].push(comment);
    saveDB();
    
    res.json(comment);
  } catch (err) {
    res.status(500).json({ error: 'Error' });
  }
});

// Подписка
app.post('/api/users/:id/follow', (req, res) => {
  try {
    const { id } = req.params;
    
    if (!db.follows['user1']) db.follows['user1'] = [];
    
    const idx = db.follows['user1'].indexOf(id);
    if (idx === -1) {
      db.follows['user1'].push(id);
    } else {
      db.follows['user1'].splice(idx, 1);
    }
    
    saveDB();
    res.json({ isFollowing: db.follows['user1'].includes(id) });
  } catch (err) {
    res.status(500).json({ error: 'Error' });
  }
});

// Удалить видео
app.delete('/api/videos/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    db.videos = db.videos.filter(v => v.id !== id);
    delete db.likes[id];
    delete db.comments[id];
    delete db.views[id];
    
    saveDB();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Error' });
  }
});

// Профиль
app.get('/api/profile', (req, res) => {
  try {
    const user = db.users.find(u => u.id === 'user1') || db.users[0];
    const myVideos = db.videos.filter(v => v.author?.id === 'user1');
    const totalLikes = myVideos.reduce((sum, v) => sum + (db.likes[v.id]?.length || 0), 0);
    const totalViews = myVideos.reduce((sum, v) => sum + (db.views[v.id] || 0), 0);
    
    res.json({
      ...user,
      videosCount: myVideos.length,
      totalLikes,
      totalViews,
      followers: Object.values(db.follows).filter(f => f.includes('user1')).length,
      following: db.follows['user1']?.length || 0
    });
  } catch (err) {
    res.status(500).json({ error: 'Error' });
  }
});

// SPA fallback - ВАЖНО: должен быть последним
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});

// Запуск сервера
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`✓ Server running on http://0.0.0.0:${PORT}`);
  console.log(`✓ Health check: http://0.0.0.0:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
