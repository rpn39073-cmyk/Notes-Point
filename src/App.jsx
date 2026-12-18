import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Calculator,
  ChevronDown,
  Download,
  Eye,
  FileCheck2,
  FileText,
  GraduationCap,
  Heart,
  HelpCircle,
  Image as ImageIcon,
  Laptop,
  Layers,
  PenLine,
  PlayCircle,
  Search,
  Sparkles,
  UploadCloud,
  Video,
  X,
} from 'lucide-react';
import Navbar from './components/Navbar';
import UploadModal from './components/UploadModal';
import PreviewModal from './components/PreviewModal';
import QuizModal from './components/QuizModal';
import {
  CONTENT_TYPES,
  FAQ_ITEMS,
  LANGUAGES,
  STREAMS,
  SUBJECTS,
  getInitials,
} from './constants';

function FormatIcon({ format }) {
  if (format === 'IMG') return <ImageIcon size={13} />;
  if (format === 'VIDEO') return <Video size={13} />;
  if (format === 'NOTE') return <PenLine size={13} />;
  return <FileText size={13} />;
}

export default function App() {
  const heroFileRef = useRef(null);

  const [dark, setDark] = useState(() => localStorage.getItem('vg_dark') === '1');
  const [contributorName, setContributorName] = useState(
    () => localStorage.getItem('vg_user') || 'Aditi Verma'
  );
  const [likedIds, setLikedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('vg_likes') || '[]');
    } catch {
      return [];
    }
  });
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('vg_saved') || '[]');
    } catch {
      return [];
    }
  });

  const [materials, setMaterials] = useState([]);
  const [stats, setStats] = useState({
    totalFiles: 0,
    totalDownloads: 0,
    totalContributors: 0,
    totalQuizzes: 0,
    contributors: [],
  });
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [stream, setStream] = useState('All');
  const [subject, setSubject] = useState('All');
  const [contentType, setContentType] = useState('All');
  const [language, setLanguage] = useState('All');
  const [sort, setSort] = useState('newest');
  const [contributorFilter, setContributorFilter] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);

  // Modals & UI
  const [uploadOpen, setUploadOpen] = useState(false);
  const [droppedFile, setDroppedFile] = useState(null);
  const [heroDragging, setHeroDragging] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3400);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('vg_dark', dark ? '1' : '0');
  }, [dark]);

  const handleContributorChange = (name) => {
    setContributorName(name);
    localStorage.setItem('vg_user', name);
    showToast(`Profile updated to "${name}"`);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [matRes, statsRes, quizRes] = await Promise.all([
        fetch('/api/materials'),
        fetch('/api/stats'),
        fetch('/api/quizzes'),
      ]);
      const matData = await matRes.json();
      const statsData = await statsRes.json();
      const quizData = await quizRes.json();
      setMaterials(matData.items || []);
      setStats(statsData);
      setQuizzes(quizData.items || []);
    } catch {
      showToast('Could not connect to local API server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const top3 = useMemo(() => {
    return [...materials]
      .sort((a, b) => (b.downloads || 0) - (a.downloads || 0))
      .slice(0, 3);
  }, [materials]);

  const filteredMaterials = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = [...materials];
    if (stream !== 'All') list = list.filter((m) => m.stream === stream);
    if (subject !== 'All') list = list.filter((m) => m.subject === subject);
    if (contentType !== 'All') list = list.filter((m) => m.contentType === contentType);
    if (language !== 'All') list = list.filter((m) => m.language === language);
    if (contributorFilter) {
      list = list.filter(
        (m) => (m.contributor || '').toLowerCase() === contributorFilter.toLowerCase()
      );
    }
    if (savedOnly) {
      list = list.filter((m) => savedIds.includes(m.id));
    }
    if (q) {
      list = list.filter((m) =>
        [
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
          .toLowerCase()
          .includes(q)
      );
    }
    if (sort === 'downloads') {
      list.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
    } else if (sort === 'likes') {
      list.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    } else {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return list;
  }, [
    materials,
    search,
    stream,
    subject,
    contentType,
    language,
    contributorFilter,
    savedOnly,
    savedIds,
    sort,
  ]);

  const handleDownload = async (item) => {
    if (item.externalUrl) {
      window.open(item.externalUrl, '_blank', 'noopener,noreferrer');
    } else {
      window.open(`/api/materials/${item.id}/download`, '_blank');
    }
    setMaterials((prev) =>
      prev.map((m) => (m.id === item.id ? { ...m, downloads: (m.downloads || 0) + 1 } : m))
    );
    setStats((prev) => ({ ...prev, totalDownloads: (prev.totalDownloads || 0) + 1 }));
    if (previewItem?.id === item.id) {
      setPreviewItem((p) => (p ? { ...p, downloads: (p.downloads || 0) + 1 } : p));
    }
  };

  const handleLike = async (id) => {
    const alreadyLiked = likedIds.includes(id);
    const nextLikes = alreadyLiked ? likedIds.filter((x) => x !== id) : [...likedIds, id];
    setLikedIds(nextLikes);
    localStorage.setItem('vg_likes', JSON.stringify(nextLikes));

    const res = await fetch(`/api/materials/${id}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ liked: !alreadyLiked }),
    });
    if (res.ok) {
      const data = await res.json();
      setMaterials((prev) =>
        prev.map((m) => (m.id === id ? { ...m, likes: data.likes } : m))
      );
      if (previewItem?.id === id) {
        setPreviewItem((p) => (p ? { ...p, likes: data.likes } : p));
      }
    }
  };

  const handleToggleSave = (id) => {
    const exists = savedIds.includes(id);
    const next = exists ? savedIds.filter((x) => x !== id) : [...savedIds, id];
    setSavedIds(next);
    localStorage.setItem('vg_saved', JSON.stringify(next));
    showToast(exists ? 'Removed from Saved Notes' : 'Saved to your quick-revision shelf');
  };

  const handleAddComment = async (id, author, text) => {
    const res = await fetch(`/api/materials/${id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author, text }),
    });
    if (res.ok) {
      const comment = await res.json();
      setMaterials((prev) =>
        prev.map((m) =>
          m.id === id ? { ...m, comments: [...(m.comments || []), comment] } : m
        )
      );
      setPreviewItem((p) =>
        p && p.id === id ? { ...p, comments: [...(p.comments || []), comment] } : p
      );
      showToast('Comment posted');
    }
  };

  const handleDelete = async (id) => {
    const res = await fetch(`/api/materials/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setMaterials((prev) => prev.filter((m) => m.id !== id));
      setPreviewItem(null);
      showToast('Upload removed from library');
      fetchAll();
    }
  };

  const handleUploaded = (created) => {
    setMaterials((prev) => [created, ...prev]);
    setDroppedFile(null);
    showToast(`Published "${created.title}" to the Study Library!`);
    fetchAll();
    document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetFilters = () => {
    setSearch('');
    setStream('All');
    setSubject('All');
    setContentType('All');
    setLanguage('All');
    setContributorFilter('');
    setSavedOnly(false);
    setSort('newest');
  };

  return (
    <div id="top">
      <Navbar
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
        onOpenUpload={(file = null) => {
          setDroppedFile(file);
          setUploadOpen(true);
        }}
        onOpenQuiz={() => setQuizOpen(true)}
        onFilterType={(type) => setContentType(type)}
        contributorName={contributorName}
        onChangeContributorName={handleContributorChange}
      />

      {/* HERO SECTION */}
      <section className="vg-hero">
        <div className="vg-container vg-hero-grid">
          <div>
            <div className="vg-eyebrow">
              <Sparkles size={14} />
              <span>ज्ञान बाँटने से बढ़ता है · College &amp; School Study Portal</span>
            </div>

            <h1 className="vg-hero-title">
              Share Notes, PYQs &amp; <span>Study Material</span>
            </h1>

            <p className="vg-hero-sub">
              Upload handwritten PDFs, semester PYQs, board formula sheets &amp; lab manuals —
              explore verified study resources built by toppers, seniors &amp; educators.
            </p>

            {/* Search Bar */}
            <div className="vg-search-box">
              <Search size={19} color="var(--mute)" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                placeholder="Search notes, PYQ papers, subjects, semester or contributor..."
              />
              {search && (
                <button
                  className="vg-icon-btn"
                  style={{ width: 32, height: 32 }}
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
              <button
                className="vg-btn-primary"
                onClick={() =>
                  document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                Explore
              </button>
            </div>

            {/* Stream Pills */}
            <div className="vg-stream-pills">
              {STREAMS.map((st) => (
                <button
                  key={st}
                  className={`vg-pill ${stream === st ? 'active' : ''}`}
                  onClick={() => {
                    setStream(st);
                    document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Live Stats */}
            <div className="vg-stats-row">
              <div className="vg-stat-box">
                <b>{stats.totalFiles}+</b>
                <span>Study Uploads</span>
              </div>
              <div className="vg-stat-box">
                <b>{stats.totalDownloads.toLocaleString()}+</b>
                <span>Downloads</span>
              </div>
              <div className="vg-stat-box">
                <b>{stats.totalContributors}+</b>
                <span>Contributors</span>
              </div>
              <div className="vg-stat-box">
                <b>{stats.totalQuizzes}+</b>
                <span>Practice MCQs</span>
              </div>
            </div>
          </div>

          {/* Right Column: Instant Drag & Drop Upload Studio Card */}
          <div className="vg-hero-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <div>
                <span className="vg-section-kicker" style={{ marginBottom: 2 }}>
                  Quick Upload Studio
                </span>
                <div style={{ fontWeight: 800, fontSize: 18 }}>
                  Contribute Your Notes in 20s
                </div>
              </div>
              <span className="vg-format-badge">PDF · IMG · MD</span>
            </div>

            <div
              className={`vg-dropzone ${heroDragging ? 'dragging' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setHeroDragging(true);
              }}
              onDragLeave={() => setHeroDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setHeroDragging(false);
                const f = e.dataTransfer.files?.[0];
                if (f) {
                  setDroppedFile(f);
                  setUploadOpen(true);
                }
              }}
              onClick={() => heroFileRef.current?.click()}
            >
              <input
                ref={heroFileRef}
                type="file"
                hidden
                accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.doc,.docx,.ppt,.pptx,.csv"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setDroppedFile(f);
                    setUploadOpen(true);
                    e.target.value = '';
                  }
                }}
              />
              <div className="vg-drop-icon">
                <UploadCloud size={26} />
              </div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>
                Drag &amp; drop PDF, Handwritten Scan or PPT
              </div>
              <div style={{ fontSize: 13, color: 'var(--mute)', marginTop: 6 }}>
                Or click here to browse files from your device
              </div>
            </div>

            <div className="vg-hero-mini-actions">
              <button
                className="vg-btn-primary"
                style={{ justifyContent: 'center' }}
                onClick={() => {
                  setDroppedFile(null);
                  setUploadOpen(true);
                }}
              >
                <PenLine size={16} />
                <span>Write / Upload Note</span>
              </button>
              <button
                className="vg-btn-secondary"
                style={{ justifyContent: 'center' }}
                onClick={() => setQuizOpen(true)}
              >
                <GraduationCap size={16} />
                <span>Take Daily Quiz</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* TOP 3 STUDENTS' CHOICE */}
      <section className="vg-section">
        <div className="vg-container">
          <div className="vg-section-head">
            <div>
              <span className="vg-section-kicker">Most Downloaded This Week</span>
              <h2 className="vg-section-title">
                Students&apos; Choice <span>Top 3</span>
              </h2>
            </div>
            <button
              className="vg-btn-secondary"
              onClick={() => {
                setSort('downloads');
                document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <span>View Full Ranking</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="vg-top3-grid">
            {top3.map((item, idx) => (
              <div key={item.id} className="vg-top3-card">
                <div className="vg-rank-num">{idx + 1}</div>
                <div className="vg-tag-row" style={{ paddingRight: 42 }}>
                  <span className="vg-format-badge">
                    <FormatIcon format={item.format} />
                    {item.format}
                  </span>
                  <span className="vg-chip">{item.stream}</span>
                  <span className="vg-chip">{item.language}</span>
                </div>
                <h3 className="vg-card-title">{item.title}</h3>
                <p className="vg-card-desc">{item.description}</p>
                <div style={{ fontSize: 12.5, color: 'var(--mute)' }}>
                  By <strong>{item.contributor}</strong> · {item.downloads.toLocaleString()} downloads
                </div>
                <div className="vg-card-actions" style={{ marginTop: 'auto' }}>
                  <button
                    className="vg-mini-btn primary"
                    onClick={() => setPreviewItem(item)}
                  >
                    <Eye size={14} /> Read Online
                  </button>
                  <button className="vg-mini-btn" onClick={() => handleDownload(item)}>
                    <Download size={14} /> Download
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FREE FOR YOU 6-CARD RESOURCE HUB */}
      <section className="vg-section" style={{ paddingTop: 12 }}>
        <div className="vg-container">
          <div className="vg-section-head">
            <div>
              <span className="vg-section-kicker">100% Free · Forever</span>
              <h2 className="vg-section-title">
                Free <span>for you</span>
              </h2>
            </div>
          </div>

          <div className="vg-free-grid">
            {[
              {
                title: 'Handwritten Notes',
                sub: 'Class & toppers’ PDFs',
                icon: PenLine,
                action: () => {
                  setContentType('Handwritten Notes');
                  document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
                },
              },
              {
                title: 'PYQ Papers',
                sub: 'Board & semester solved',
                icon: FileCheck2,
                action: () => {
                  setContentType('PYQ Paper');
                  document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
                },
              },
              {
                title: 'Formula E-Books',
                sub: 'One-night revision',
                icon: Calculator,
                action: () => {
                  setContentType('Formula Sheet');
                  document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
                },
              },
              {
                title: 'Daily Quiz',
                sub: 'MCQ practice & add',
                icon: Sparkles,
                action: () => setQuizOpen(true),
              },
              {
                title: 'Video Lectures',
                sub: 'Curated study links',
                icon: PlayCircle,
                action: () => {
                  setContentType('Video Lecture');
                  document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
                },
              },
              {
                title: 'Upload Studio',
                sub: 'Share your notes now',
                icon: UploadCloud,
                action: () => {
                  setDroppedFile(null);
                  setUploadOpen(true);
                },
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <button key={card.title} className="vg-free-card" onClick={card.action}>
                  <div className="vg-free-icon">
                    <Icon size={20} />
                  </div>
                  <b>{card.title}</b>
                  <span>{card.sub}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* INTERACTIVE STUDY LIBRARY */}
      <section id="library" className="vg-section">
        <div className="vg-container">
          <div className="vg-section-head">
            <div>
              <span className="vg-section-kicker">Open Repository</span>
              <h2 className="vg-section-title">
                Explore Study <span>Library</span>
              </h2>
            </div>

            <button
              className="vg-btn-primary"
              onClick={() => {
                setDroppedFile(null);
                setUploadOpen(true);
              }}
            >
              <UploadCloud size={17} />
              <span>Upload Study Material</span>
            </button>
          </div>

          {/* Filter Toolbar */}
          <div className="vg-filter-bar">
            <div className="vg-filter-controls">
              <select
                className="vg-select"
                value={stream}
                onChange={(e) => setStream(e.target.value)}
                aria-label="Filter by stream"
              >
                {STREAMS.map((s) => (
                  <option key={s} value={s}>
                    Stream: {s}
                  </option>
                ))}
              </select>

              <select
                className="vg-select"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                aria-label="Filter by subject"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    Subject: {s}
                  </option>
                ))}
              </select>

              <select
                className="vg-select"
                value={contentType}
                onChange={(e) => setContentType(e.target.value)}
                aria-label="Filter by content type"
              >
                {CONTENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    Type: {t}
                  </option>
                ))}
              </select>

              <select
                className="vg-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Filter by language"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    Language: {l}
                  </option>
                ))}
              </select>
            </div>

            <div className="vg-filter-controls">
              <button
                className={`vg-pill ${savedOnly ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={() => setSavedOnly((v) => !v)}
              >
                <Bookmark size={14} /> Saved ({savedIds.length})
              </button>

              <select
                className="vg-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort study materials"
              >
                <option value="newest">Sort: Newest First</option>
                <option value="downloads">Sort: Most Downloaded</option>
                <option value="likes">Sort: Most Helpful</option>
              </select>
            </div>
          </div>

          {contributorFilter && (
            <div style={{ marginBottom: 18, display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="vg-chip" style={{ padding: '6px 12px', fontSize: 13 }}>
                Filtering by contributor: <strong>{contributorFilter}</strong>
              </span>
              <button className="vg-mini-btn" onClick={() => setContributorFilter('')}>
                Clear
              </button>
            </div>
          )}

          {loading ? (
            <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--mute)' }}>
              Loading study library...
            </div>
          ) : filteredMaterials.length === 0 ? (
            <div
              style={{
                background: 'var(--surface)',
                border: '1.5px dashed var(--gold-line)',
                borderRadius: 22,
                padding: '44px 20px',
                textAlign: 'center',
              }}
            >
              <h3 style={{ margin: '0 0 8px' }}>No matching study material found</h3>
              <p style={{ margin: '0 0 18px', color: 'var(--mute)' }}>
                Try clearing filters or be the first to upload notes for this topic!
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button className="vg-btn-secondary" onClick={resetFilters}>
                  Reset All Filters
                </button>
                <button className="vg-btn-primary" onClick={() => setUploadOpen(true)}>
                  + Upload Notes Now
                </button>
              </div>
            </div>
          ) : (
            <div className="vg-library-grid">
              {filteredMaterials.map((item) => {
                const isLiked = likedIds.includes(item.id);
                const isSaved = savedIds.includes(item.id);
                return (
                  <article key={item.id} className="vg-study-card">
                    <div className="vg-card-top">
                      <span className="vg-format-badge">
                        <FormatIcon format={item.format} />
                        {item.format} · {item.fileSize}
                      </span>
                      <span className="vg-chip">{item.language}</span>
                    </div>

                    <div className="vg-tag-row">
                      <span className="vg-chip">{item.stream}</span>
                      <span className="vg-chip">{item.subject}</span>
                      <span className="vg-chip">{item.semester}</span>
                    </div>

                    <h3 className="vg-card-title">{item.title}</h3>
                    <p className="vg-card-desc">{item.description}</p>

                    <div className="vg-card-meta">
                      <span>
                        By <strong>{item.contributor}</strong>
                      </span>
                      <span>
                        {item.downloads} downloads · {item.comments?.length || 0} doubts
                      </span>
                    </div>

                    <div className="vg-card-actions">
                      <button
                        className="vg-mini-btn primary"
                        onClick={() => setPreviewItem(item)}
                      >
                        <Eye size={14} /> Preview
                      </button>

                      <button
                        className="vg-mini-btn"
                        onClick={() => handleDownload(item)}
                        title="Download"
                      >
                        <Download size={14} />
                      </button>

                      <button
                        className={`vg-mini-btn ${isLiked ? 'active' : ''}`}
                        onClick={() => handleLike(item.id)}
                        title="Mark helpful"
                      >
                        <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} />
                        {item.likes || 0}
                      </button>

                      <button
                        className={`vg-mini-btn ${isSaved ? 'active' : ''}`}
                        onClick={() => handleToggleSave(item.id)}
                        title="Save for later"
                      >
                        <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* TOP CONTRIBUTORS (Vidyagram signature 3D gold-framed cards) */}
      <section id="contributors" className="vg-section">
        <div className="vg-container">
          <div className="vg-section-head">
            <div>
              <span className="vg-section-kicker">Educators &amp; Student Toppers</span>
              <h2 className="vg-section-title">
                Leading <span>Contributors</span>
              </h2>
            </div>
            <button
              className="vg-btn-secondary"
              onClick={() => {
                setContributorFilter('');
                document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              All contributors <ArrowRight size={15} />
            </button>
          </div>

          <div className="vg-contrib-grid">
            {(stats.contributors || []).slice(0, 6).map((c) => (
              <button
                key={c.name}
                className="vg-contrib-card"
                onClick={() => {
                  setContributorFilter(c.name);
                  document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <div className="vg-contrib-frame">{getInitials(c.name)}</div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16.5 }}>{c.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--gold)', fontWeight: 700, marginTop: 2 }}>
                    {c.subject} · {c.uploads} {c.uploads === 1 ? 'upload' : 'uploads'}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--mute)', marginTop: 4 }}>
                    {c.downloads.toLocaleString()} total downloads
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* STUDY ANYWHERE PANEL */}
      <section className="vg-section" style={{ paddingTop: 10 }}>
        <div className="vg-container">
          <div className="vg-anywhere-panel">
            <div>
              <span className="vg-section-kicker">Open Learning Ecosystem</span>
              <h2 className="vg-section-title">
                Study anywhere, <span>on any device</span>
              </h2>
              <p style={{ color: 'var(--mute)', marginTop: 10 }}>
                Upload notes once from your laptop or phone and let classmates read PDFs online,
                ask chapter doubts, and download solved PYQs seamlessly.
              </p>

              <div className="vg-feature-list">
                <div className="vg-feature-item">
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Layers size={16} color="var(--gold)" /> Multi-Format Uploads
                  </strong>
                  <div style={{ fontSize: 13, color: 'var(--mute)', marginTop: 4 }}>
                    PDFs, handwritten scans, PPT slides, Markdown notes &amp; YouTube lectures.
                  </div>
                </div>
                <div className="vg-feature-item">
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Laptop size={16} color="var(--gold)" /> Built-in Online Reader
                  </strong>
                  <div style={{ fontSize: 13, color: 'var(--mute)', marginTop: 4 }}>
                    Preview PDFs, zoom images &amp; read revision sheets without leaving the page.
                  </div>
                </div>
              </div>
            </div>

            <div
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--gold-line)',
                borderRadius: 22,
                padding: 24,
                display: 'grid',
                gap: 14,
              }}
            >
              <div style={{ fontWeight: 800, fontSize: 18 }}>
                Ready to share your semester notes or board PYQs?
              </div>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--mute)' }}>
                Help juniors and classmates prepare faster. Publish a study resource or contribute
                an MCQ to the Daily Quiz bank.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  className="vg-btn-primary"
                  onClick={() => {
                    setDroppedFile(null);
                    setUploadOpen(true);
                  }}
                >
                  <UploadCloud size={17} /> Upload Study Content
                </button>
                <button className="vg-btn-secondary" onClick={() => setQuizOpen(true)}>
                  Open Daily Quiz
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="vg-section">
        <div className="vg-container">
          <div className="vg-section-head">
            <div>
              <span className="vg-section-kicker">Help &amp; Guidelines</span>
              <h2 className="vg-section-title">
                Frequently asked <span>questions</span>
              </h2>
            </div>
          </div>

          <div className="vg-faq-list">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="vg-faq-item">
                  <button
                    className="vg-faq-q"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <HelpCircle size={18} color="var(--gold)" />
                      {faq.q}
                    </span>
                    <ChevronDown
                      size={18}
                      style={{
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s',
                      }}
                    />
                  </button>
                  {isOpen && <div className="vg-faq-a">{faq.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="vg-footer">
        <div className="vg-container vg-footer-grid">
          <div>
            <div className="vg-brand" style={{ marginBottom: 12 }}>
              <div className="vg-brand-mark">
                <BookOpen size={20} />
              </div>
              <div className="vg-brand-text">
                <b>Notes Point</b>
                <small>Village of Knowledge</small>
              </div>
            </div>
            <p style={{ margin: 0, color: 'var(--mute)', fontSize: 14, maxWidth: '42ch' }}>
              Open college &amp; school study portal — built for uploading, previewing, and
              sharing handwritten notes, solved PYQs, and formula sheets.
            </p>
          </div>

          <div>
            <h4 style={{ margin: '0 0 12px', fontSize: 15 }}>Study Vault</h4>
            <div style={{ display: 'grid', gap: 8, fontSize: 14, color: 'var(--mute)' }}>
              {CONTENT_TYPES.filter((t) => t !== 'All').map((t) => (
                <a
                  key={t}
                  href="#library"
                  onClick={(e) => {
                    e.preventDefault();
                    setContentType(t);
                    document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  {t}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 12px', fontSize: 15 }}>Quick Actions</h4>
            <div style={{ display: 'grid', gap: 8, fontSize: 14, color: 'var(--mute)' }}>
              <button
                className="vg-link-btn"
                style={{ padding: 0, justifyContent: 'flex-start' }}
                onClick={() => setUploadOpen(true)}
              >
                Upload Study Material
              </button>
              <button
                className="vg-link-btn"
                style={{ padding: 0, justifyContent: 'flex-start' }}
                onClick={() => setQuizOpen(true)}
              >
                Daily Practice Quiz
              </button>
              <button
                className="vg-link-btn"
                style={{ padding: 0, justifyContent: 'flex-start' }}
                onClick={() => setDark((d) => !d)}
              >
                Toggle {dark ? 'Light' : 'Dark'} Mode
              </button>
            </div>
          </div>
        </div>

        <div
          className="vg-container"
          style={{
            marginTop: 28,
            paddingTop: 18,
            borderTop: '1px solid var(--line)',
            fontSize: 13,
            color: 'var(--mute)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <span>© 2026 Notes Point. Village of Knowledge.</span>
          <span>Free Open Study Content Platform</span>
        </div>
      </footer>

      <UploadModal
        open={uploadOpen}
        initialFile={droppedFile}
        contributorName={contributorName}
        onClose={() => {
          setUploadOpen(false);
          setDroppedFile(null);
        }}
        onUploaded={handleUploaded}
      />

      <PreviewModal
        item={previewItem}
        liked={previewItem ? likedIds.includes(previewItem.id) : false}
        saved={previewItem ? savedIds.includes(previewItem.id) : false}
        contributorName={contributorName}
        onClose={() => setPreviewItem(null)}
        onDownload={handleDownload}
        onLike={handleLike}
        onToggleSave={handleToggleSave}
        onAddComment={handleAddComment}
        onDelete={handleDelete}
      />

      <QuizModal
        open={quizOpen}
        quizzes={quizzes}
        contributorName={contributorName}
        onClose={() => setQuizOpen(false)}
        onQuizAdded={(newQuiz) => {
          setQuizzes((prev) => [newQuiz, ...prev]);
          setStats((prev) => ({ ...prev, totalQuizzes: (prev.totalQuizzes || 0) + 1 }));
          showToast('New MCQ added to Daily Quiz!');
        }}
      />

      {toast && <div className="vg-toast">{toast}</div>}
    </div>
  );
}
