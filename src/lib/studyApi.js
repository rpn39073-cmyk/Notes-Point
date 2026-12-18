import { SEED_MATERIALS, SEED_QUIZZES } from '../../data/seed.js';

const LS_MATERIALS = 'np_materials_v1';
const LS_QUIZZES = 'np_quizzes_v1';
const IDB_NAME = 'notes_point_files_v1';
const IDB_STORE = 'blobs';

let serverModePromise = null;
const blobUrlCache = new Map();

async function isServerAvailable() {
  if (!serverModePromise) {
    serverModePromise = (async () => {
      try {
        const res = await fetch('/api/health', { cache: 'no-store' });
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) return false;
        const data = await res.json();
        return Boolean(data && data.ok);
      } catch {
        return false;
      }
    })();
  }
  return serverModePromise;
}

function openFileDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveBlob(id, blob) {
  const db = await openFileDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(blob, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getBlob(id) {
  const db = await openFileDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function deleteBlob(id) {
  const db = await openFileDb();
  return new Promise((resolve) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

function getLocalMaterials() {
  try {
    const raw = localStorage.getItem(LS_MATERIALS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  localStorage.setItem(LS_MATERIALS, JSON.stringify(SEED_MATERIALS));
  return [...SEED_MATERIALS];
}

function saveLocalMaterials(items) {
  localStorage.setItem(LS_MATERIALS, JSON.stringify(items));
}

function getLocalQuizzes() {
  try {
    const raw = localStorage.getItem(LS_QUIZZES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  localStorage.setItem(LS_QUIZZES, JSON.stringify(SEED_QUIZZES));
  return [...SEED_QUIZZES];
}

function saveLocalQuizzes(items) {
  localStorage.setItem(LS_QUIZZES, JSON.stringify(items));
}

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '1 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function detectFormat(filename = '', mimetype = '') {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  if (ext === 'pdf' || mimetype.includes('pdf')) return 'PDF';
  if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext) || mimetype.startsWith('image/')) return 'IMG';
  if (['ppt', 'pptx'].includes(ext)) return 'PPT';
  if (['doc', 'docx'].includes(ext)) return 'DOC';
  if (['md', 'txt', 'csv'].includes(ext) || mimetype.startsWith('text/')) return 'NOTE';
  return ext ? ext.toUpperCase() : 'FILE';
}

function computeStats(materials, quizzes) {
  const totalFiles = materials.length;
  const totalDownloads = materials.reduce((acc, m) => acc + (m.downloads || 0), 0);
  const totalLikes = materials.reduce((acc, m) => acc + (m.likes || 0), 0);
  const contributorsMap = new Map();

  for (const m of materials) {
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

  return {
    totalFiles,
    totalDownloads,
    totalLikes,
    totalContributors: contributors.length,
    totalQuizzes: quizzes.length,
    contributors,
  };
}

export async function fetchInitialData() {
  if (await isServerAvailable()) {
    const [matRes, statsRes, quizRes] = await Promise.all([
      fetch('/api/materials'),
      fetch('/api/stats'),
      fetch('/api/quizzes'),
    ]);
    const matData = await matRes.json();
    const statsData = await statsRes.json();
    const quizData = await quizRes.json();
    return {
      mode: 'server',
      materials: matData.items || [],
      stats: statsData,
      quizzes: quizData.items || [],
    };
  }

  const materials = getLocalMaterials();
  const quizzes = getLocalQuizzes();
  return {
    mode: 'browser',
    materials,
    stats: computeStats(materials, quizzes),
    quizzes,
  };
}

export async function createMaterial(payload) {
  if (await isServerAvailable()) {
    const formData = new FormData();
    formData.append('title', payload.title);
    formData.append('stream', payload.stream);
    formData.append('subject', payload.subject);
    formData.append('semester', payload.semester);
    formData.append('contentType', payload.contentType);
    formData.append('language', payload.language);
    formData.append('contributor', payload.contributor);
    formData.append('tags', payload.tags);
    formData.append('description', payload.description);
    formData.append('uploadMode', payload.uploadMode);
    if (payload.uploadMode === 'file' && payload.file) formData.append('file', payload.file);
    if (payload.uploadMode === 'note') formData.append('noteContent', payload.noteContent);
    if (payload.uploadMode === 'link') formData.append('externalUrl', payload.externalUrl);

    const res = await fetch('/api/materials', { method: 'POST', body: formData });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    return data;
  }

  const id = `mat-${Date.now().toString(36)}`;
  const isFile = payload.uploadMode === 'file' && Boolean(payload.file);
  if (isFile) {
    await saveBlob(id, payload.file);
  }

  const parsedTags = String(payload.tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 8);

  const newMaterial = {
    id,
    title: payload.title,
    description:
      payload.description ||
      `${payload.contentType} for ${payload.stream} (${payload.subject}) shared by ${payload.contributor}.`,
    stream: payload.stream,
    subject: payload.subject,
    semester: payload.semester || 'General',
    contentType: payload.contentType,
    language: payload.language,
    contributor: payload.contributor || 'Student Contributor',
    contributorRole: `${payload.stream} Contributor`,
    tags: parsedTags.length ? parsedTags : [payload.subject, payload.contentType],
    uploadMode: payload.uploadMode,
    format: isFile
      ? detectFormat(payload.file.name, payload.file.type)
      : payload.uploadMode === 'link'
      ? 'VIDEO'
      : 'NOTE',
    localBlobId: isFile ? id : null,
    fileUrl: null,
    fileName: isFile ? payload.file.name : null,
    mimeType: isFile ? payload.file.type : null,
    fileSize: isFile
      ? formatBytes(payload.file.size)
      : payload.uploadMode === 'note'
      ? formatBytes(new Blob([payload.noteContent]).size)
      : 'Stream Link',
    pages:
      payload.uploadMode === 'note'
        ? Math.max(1, Math.ceil(String(payload.noteContent).length / 700))
        : null,
    noteContent: payload.uploadMode === 'note' ? payload.noteContent : '',
    externalUrl: payload.uploadMode === 'link' ? payload.externalUrl : '',
    downloads: 0,
    likes: 1,
    isUserUpload: true,
    createdAt: new Date().toISOString(),
    comments: [],
  };

  const items = getLocalMaterials();
  items.unshift(newMaterial);
  saveLocalMaterials(items);
  return newMaterial;
}

export async function resolvePreviewUrl(item) {
  if (!item) return null;
  if (item.fileUrl) return item.fileUrl;
  if (!item.localBlobId) return null;
  if (blobUrlCache.has(item.localBlobId)) {
    return blobUrlCache.get(item.localBlobId);
  }
  const blob = await getBlob(item.localBlobId);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  blobUrlCache.set(item.localBlobId, url);
  return url;
}

export async function downloadMaterial(item) {
  if (await isServerAvailable()) {
    if (item.externalUrl) {
      window.open(item.externalUrl, '_blank', 'noopener,noreferrer');
    } else {
      window.open(`/api/materials/${item.id}/download`, '_blank');
    }
    return;
  }

  const items = getLocalMaterials();
  const idx = items.findIndex((m) => m.id === item.id);
  if (idx !== -1) {
    items[idx].downloads = (items[idx].downloads || 0) + 1;
    saveLocalMaterials(items);
  }

  if (item.externalUrl) {
    window.open(item.externalUrl, '_blank', 'noopener,noreferrer');
    return;
  }

  let blob = null;
  let filename = item.fileName || `${item.title.replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 60)}.md`;

  if (item.localBlobId) {
    blob = await getBlob(item.localBlobId);
  } else if (item.noteContent) {
    blob = new Blob([item.noteContent], { type: 'text/markdown;charset=utf-8' });
  }

  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function toggleLikeMaterial(id, liked) {
  if (await isServerAvailable()) {
    const res = await fetch(`/api/materials/${id}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ liked }),
    });
    if (res.ok) return res.json();
    return null;
  }

  const items = getLocalMaterials();
  const item = items.find((m) => m.id === id);
  if (!item) return null;
  item.likes = Math.max(0, (item.likes || 0) + (liked ? 1 : -1));
  saveLocalMaterials(items);
  return { id: item.id, likes: item.likes };
}

export async function postComment(id, author, text) {
  if (await isServerAvailable()) {
    const res = await fetch(`/api/materials/${id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author, text }),
    });
    if (!res.ok) throw new Error('Failed to post comment');
    return res.json();
  }

  const items = getLocalMaterials();
  const item = items.find((m) => m.id === id);
  if (!item) throw new Error('Material not found');
  const comment = {
    id: `c-${Date.now().toString(36)}`,
    author: author || 'Student',
    text,
    createdAt: new Date().toISOString(),
  };
  item.comments = item.comments || [];
  item.comments.push(comment);
  saveLocalMaterials(items);
  return comment;
}

export async function removeMaterial(id) {
  if (await isServerAvailable()) {
    const res = await fetch(`/api/materials/${id}`, { method: 'DELETE' });
    return res.ok;
  }

  const items = getLocalMaterials();
  const idx = items.findIndex((m) => m.id === id);
  if (idx === -1) return false;
  const [removed] = items.splice(idx, 1);
  saveLocalMaterials(items);
  if (removed.localBlobId) await deleteBlob(removed.localBlobId);
  return true;
}

export async function createQuiz(payload) {
  if (await isServerAvailable()) {
    const res = await fetch('/api/quizzes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to save quiz');
    return res.json();
  }

  const newQuiz = {
    id: `q-${Date.now().toString(36)}`,
    stream: payload.stream || 'B.Tech / Engineering',
    subject: payload.subject || 'General',
    question: payload.question,
    options: payload.options,
    correctIndex: Number(payload.correctIndex) || 0,
    explanation: payload.explanation || 'Community-contributed practice MCQ.',
    author: payload.author || 'Student',
  };
  const list = getLocalQuizzes();
  list.unshift(newQuiz);
  saveLocalQuizzes(list);
  return newQuiz;
}
