import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { SEED_MATERIALS, SEED_QUIZZES } from './data/seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3001;
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const DB_PATH = path.join(DATA_DIR, 'db.json');
const DIST_DIR = path.join(__dirname, 'dist');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = {
      materials: SEED_MATERIALS,
      quizzes: SEED_QUIZZES,
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      materials: Array.isArray(parsed.materials) ? parsed.materials : SEED_MATERIALS,
      quizzes: Array.isArray(parsed.quizzes) ? parsed.quizzes : SEED_QUIZZES,
    };
  } catch {
    return { materials: SEED_MATERIALS, quizzes: SEED_QUIZZES };
  }
}

function saveDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '1 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function detectFormat(filename = '', mimetype = '') {
  const ext = path.extname(filename).toLowerCase().replace('.', '');
  if (ext === 'pdf' || mimetype.includes('pdf')) return 'PDF';
  if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext) || mimetype.startsWith('image/')) return 'IMG';
  if (['ppt', 'pptx'].includes(ext)) return 'PPT';
  if (['doc', 'docx'].includes(ext)) return 'DOC';
  if (['md', 'txt', 'csv'].includes(ext) || mimetype.startsWith('text/')) return 'NOTE';
  return ext ? ext.toUpperCase() : 'FILE';
}

const ALLOWED_EXTS = new Set([
  '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.txt', '.md', '.doc', '.docx', '.ppt', '.pptx', '.csv',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .slice(0, 48);
    cb(null, `${Date.now()}-${base || 'study-file'}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) {
      cb(new Error(`Unsupported file type (${ext || 'unknown'}). Allowed: PDF, Images, TXT, MD, DOC, PPT.`));
      return;
    }
    cb(null, true);
  },
});

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'notes-point' });
});

app.get('/api/stats', (_req, res) => {
  const db = loadDb();
  const totalFiles = db.materials.length;
  const totalDownloads = db.materials.reduce((acc, m) => acc + (m.downloads || 0), 0);
  const totalLikes = db.materials.reduce((acc, m) => acc + (m.likes || 0), 0);
  const contributorsMap = new Map();

  for (const m of db.materials) {
    const name = (m.contributor || 'Student Contributor').trim();
    const existing = contributorsMap.get(name) || {
      name,
      role: m.contributorRole || `${m.stream} Contributor`,
      subject: m.subject,
      uploads: 0,
      downloads: 0,
      likes: 0,
    };
    existing.uploads += 1;
    existing.downloads += m.downloads || 0;
    existing.likes += m.likes || 0;
    contributorsMap.set(name, existing);
  }

  const contributors = [...contributorsMap.values()].sort(
    (a, b) => b.downloads + b.uploads * 200 - (a.downloads + a.uploads * 200)
  );

  const streams = {};
  for (const m of db.materials) {
    streams[m.stream] = (streams[m.stream] || 0) + 1;
  }

  res.json({
    totalFiles,
    totalDownloads,
    totalLikes,
    totalContributors: contributors.length,
    totalQuizzes: db.quizzes.length,
    streams,
    contributors,
  });
});

app.get('/api/materials', (req, res) => {
  const db = loadDb();
  const {
    q = '',
    stream = 'All',
    subject = 'All',
    type = 'All',
    language = 'All',
    contributor = '',
    sort = 'newest',
  } = req.query;

  const query = String(q).trim().toLowerCase();
  let items = [...db.materials];

  if (stream && stream !== 'All') {
    items = items.filter((m) => m.stream === stream);
  }
  if (subject && subject !== 'All') {
    items = items.filter((m) => m.subject === subject);
  }
  if (type && type !== 'All') {
    items = items.filter((m) => m.contentType === type);
  }
  if (language && language !== 'All') {
    items = items.filter((m) => m.language === language);
  }
  if (contributor) {
    const target = String(contributor).trim().toLowerCase();
    items = items.filter((m) => (m.contributor || '').toLowerCase() === target);
  }
  if (query) {
    items = items.filter((m) => {
      const hay = [
        m.title,
        m.description,
        m.stream,
        m.subject,
        m.semester,
        m.contentType,
        m.contributor,
        ...(m.tags || []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(query);
    });
  }

  if (sort === 'downloads') {
    items.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
  } else if (sort === 'likes') {
    items.sort((a, b) => (b.likes || 0) - (a.likes || 0));
  } else {
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  res.json({ items, total: items.length });
});

app.post('/api/materials', upload.single('file'), (req, res) => {
  const {
    title,
    description = '',
    stream = 'B.Tech / Engineering',
    subject = 'Computer Science',
    semester = 'General',
    contentType = 'Handwritten Notes',
    language = 'English',
    contributor = 'Guest Scholar',
    contributorRole = 'Student Contributor',
    tags = '',
    uploadMode = 'file',
    noteContent = '',
    externalUrl = '',
    pages = '',
  } = req.body;

  if (!title || !String(title).trim()) {
    if (req.file) fs.unlink(req.file.path, () => {});
    return res.status(400).json({ error: 'Title is required.' });
  }

  if (uploadMode === 'file' && !req.file) {
    return res.status(400).json({ error: 'Please select or drop a study file to upload.' });
  }
  if (uploadMode === 'note' && !String(noteContent).trim()) {
    return res.status(400).json({ error: 'Please write or paste study note content.' });
  }
  if (uploadMode === 'link' && !String(externalUrl).trim()) {
    return res.status(400).json({ error: 'Please provide a valid lecture or resource URL.' });
  }

  const parsedTags = String(tags)
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 8);

  const id = `mat-${uuidv4().slice(0, 8)}`;
  const isFile = Boolean(req.file);

  const newMaterial = {
    id,
    title: String(title).trim(),
    description:
      String(description).trim() ||
      `${contentType} for ${stream} (${subject}) shared by ${contributor}.`,
    stream,
    subject,
    semester: String(semester).trim() || 'General',
    contentType,
    language,
    contributor: String(contributor).trim() || 'Student Contributor',
    contributorRole: String(contributorRole).trim() || `${stream} Contributor`,
    tags: parsedTags.length ? parsedTags : [subject, contentType],
    uploadMode,
    format: isFile
      ? detectFormat(req.file.originalname, req.file.mimetype)
      : uploadMode === 'link'
      ? 'VIDEO'
      : 'NOTE',
    fileUrl: isFile ? `/uploads/${req.file.filename}` : null,
    fileName: isFile ? req.file.originalname : null,
    mimeType: isFile ? req.file.mimetype : null,
    fileSize: isFile
      ? formatBytes(req.file.size)
      : uploadMode === 'note'
      ? formatBytes(Buffer.byteLength(String(noteContent), 'utf8'))
      : 'Stream Link',
    pages: pages ? Number(pages) : uploadMode === 'note' ? Math.max(1, Math.ceil(String(noteContent).length / 700)) : null,
    noteContent: uploadMode === 'note' ? String(noteContent) : '',
    externalUrl: uploadMode === 'link' ? String(externalUrl).trim() : '',
    downloads: 0,
    likes: 1,
    isUserUpload: true,
    createdAt: new Date().toISOString(),
    comments: [],
  };

  const db = loadDb();
  db.materials.unshift(newMaterial);
  saveDb(db);

  return res.status(201).json(newMaterial);
});

app.get('/api/materials/:id/download', (req, res) => {
  const db = loadDb();
  const item = db.materials.find((m) => m.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Study material not found.' });

  item.downloads = (item.downloads || 0) + 1;
  saveDb(db);

  if (item.fileUrl) {
    const filePath = path.join(__dirname, item.fileUrl.replace(/^\//, ''));
    if (fs.existsSync(filePath)) {
      return res.download(filePath, item.fileName || path.basename(filePath));
    }
  }

  if (item.noteContent) {
    const safeName = `${item.title.replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 60)}.md`;
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    return res.send(item.noteContent);
  }

  if (item.externalUrl) {
    return res.redirect(item.externalUrl);
  }

  return res.status(404).json({ error: 'No downloadable file attached.' });
});

app.post('/api/materials/:id/like', (req, res) => {
  const db = loadDb();
  const item = db.materials.find((m) => m.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Study material not found.' });

  const delta = req.body?.liked === false ? -1 : 1;
  item.likes = Math.max(0, (item.likes || 0) + delta);
  saveDb(db);
  return res.json({ id: item.id, likes: item.likes });
});

app.post('/api/materials/:id/comments', (req, res) => {
  const db = loadDb();
  const item = db.materials.find((m) => m.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Study material not found.' });

  const author = String(req.body?.author || 'Student').trim() || 'Student';
  const text = String(req.body?.text || '').trim();
  if (!text) return res.status(400).json({ error: 'Comment text is required.' });

  const comment = {
    id: `c-${uuidv4().slice(0, 8)}`,
    author,
    text,
    createdAt: new Date().toISOString(),
  };
  item.comments = item.comments || [];
  item.comments.push(comment);
  saveDb(db);
  return res.status(201).json(comment);
});

app.delete('/api/materials/:id', (req, res) => {
  const db = loadDb();
  const idx = db.materials.findIndex((m) => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Study material not found.' });

  const [removed] = db.materials.splice(idx, 1);
  if (removed.fileUrl) {
    const filePath = path.join(__dirname, removed.fileUrl.replace(/^\//, ''));
    if (fs.existsSync(filePath)) fs.unlink(filePath, () => {});
  }
  saveDb(db);
  return res.json({ deleted: true, id: removed.id });
});

app.get('/api/quizzes', (req, res) => {
  const db = loadDb();
  const { stream = 'All' } = req.query;
  const items =
    stream && stream !== 'All'
      ? db.quizzes.filter((q) => q.stream === stream)
      : db.quizzes;
  res.json({ items });
});

app.post('/api/quizzes', (req, res) => {
  const { stream, subject, question, options, correctIndex, explanation = '', author = 'Student' } = req.body;
  if (!question || !Array.isArray(options) || options.length < 2) {
    return res.status(400).json({ error: 'Question and at least 2 options are required.' });
  }
  const newQuiz = {
    id: `q-${uuidv4().slice(0, 8)}`,
    stream: stream || 'B.Tech / Engineering',
    subject: subject || 'General',
    question: String(question).trim(),
    options: options.map((o) => String(o).trim()).filter(Boolean),
    correctIndex: Number(correctIndex) || 0,
    explanation: String(explanation).trim() || 'Community-contributed practice MCQ.',
    author: String(author).trim() || 'Student',
  };
  const db = loadDb();
  db.quizzes.unshift(newQuiz);
  saveDb(db);
  res.status(201).json(newQuiz);
});

app.use((err, _req, res, _next) => {
  if (err) {
    return res.status(400).json({ error: err.message || 'Upload failed.' });
  }
  return res.status(500).json({ error: 'Unexpected server error.' });
});

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Notes Point server listening on http://localhost:${PORT}`);
});
