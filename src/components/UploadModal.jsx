import React, { useEffect, useRef, useState } from 'react';
import { FileText, Link2, PenLine, UploadCloud, X } from 'lucide-react';
import { CONTENT_TYPES, LANGUAGES, STREAMS, SUBJECTS } from '../constants';

const NOTE_TEMPLATE = `# Chapter / Unit Title

## Key Definitions & Concepts
- Concept 1: 
- Concept 2: 

## Important Formulas / Rules
- \`Formula 1\`

## Previous Year Exam Questions (PYQs)
1. 
2. `;

export default function UploadModal({
  open,
  initialFile,
  contributorName,
  onClose,
  onUploaded,
}) {
  const fileInputRef = useRef(null);
  const [uploadMode, setUploadMode] = useState('file'); // 'file' | 'note' | 'link'
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);

  const [title, setTitle] = useState('');
  const [stream, setStream] = useState('B.Tech / Engineering');
  const [subject, setSubject] = useState('Computer Science');
  const [semester, setSemester] = useState('Sem 4');
  const [contentType, setContentType] = useState('Handwritten Notes');
  const [language, setLanguage] = useState('English');
  const [contributor, setContributor] = useState(contributorName || 'Student Scholar');
  const [tags, setTags] = useState('');
  const [description, setDescription] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setContributor(contributorName || 'Student Scholar');
  }, [contributorName]);

  useEffect(() => {
    if (initialFile) {
      setUploadMode('file');
      setFile(initialFile);
      if (!title) {
        setTitle(initialFile.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
      }
    }
  }, [initialFile]);

  if (!open) return null;

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      setFile(dropped);
      setUploadMode('file');
      if (!title) {
        setTitle(dropped.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Please enter a clear title for your study material.');
      return;
    }
    if (uploadMode === 'file' && !file) {
      setError('Please choose or drag a file (PDF, image, doc, ppt, txt/md).');
      return;
    }
    if (uploadMode === 'note' && !noteContent.trim()) {
      setError('Please write or paste your study notes before publishing.');
      return;
    }
    if (uploadMode === 'link' && !externalUrl.trim()) {
      setError('Please paste a valid YouTube or resource link.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('stream', stream);
      formData.append('subject', subject);
      formData.append('semester', semester.trim() || 'General');
      formData.append('contentType', contentType);
      formData.append('language', language);
      formData.append('contributor', contributor.trim() || 'Student Scholar');
      formData.append('tags', tags);
      formData.append('description', description.trim());
      formData.append('uploadMode', uploadMode);
      if (uploadMode === 'file' && file) formData.append('file', file);
      if (uploadMode === 'note') formData.append('noteContent', noteContent);
      if (uploadMode === 'link') formData.append('externalUrl', externalUrl.trim());

      const res = await fetch('/api/materials', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      onUploaded(data);
      setFile(null);
      setTitle('');
      setTags('');
      setDescription('');
      setNoteContent('');
      setExternalUrl('');
      onClose();
    } catch (err) {
      setError(err.message || 'Could not upload material.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="vg-modal-backdrop" onClick={onClose}>
      <div className="vg-modal" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div>
            <span className="vg-section-kicker" style={{ marginBottom: 2 }}>
              Upload Studio
            </span>
            <h2 style={{ margin: 0, fontSize: 24 }}>Share Study Content</h2>
          </div>
          <button className="vg-icon-btn" onClick={onClose} aria-label="Close upload modal">
            <X size={18} />
          </button>
        </div>

        {/* Mode Switcher */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
          {[
            { id: 'file', label: 'Upload File (PDF / Img / Doc)', icon: UploadCloud },
            { id: 'note', label: 'Write Study Note', icon: PenLine },
            { id: 'link', label: 'Lecture / Video Link', icon: Link2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = uploadMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`vg-pill ${active ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                onClick={() => setUploadMode(tab.id)}
              >
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
          {uploadMode === 'file' && (
            <div
              className={`vg-dropzone ${dragging ? 'dragging' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                hidden
                accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.doc,.docx,.ppt,.pptx,.csv"
                onChange={(e) => {
                  const chosen = e.target.files?.[0];
                  if (chosen) {
                    setFile(chosen);
                    if (!title) {
                      setTitle(chosen.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
                    }
                  }
                }}
              />
              <div className="vg-drop-icon">
                {file ? <FileText size={24} /> : <UploadCloud size={24} />}
              </div>
              {file ? (
                <>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{file.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--mute)', marginTop: 4 }}>
                    {(file.size / 1024).toFixed(1)} KB · Click to replace file
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>
                    Drop your PDF, Handwritten Scan, PPT or Doc here
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--mute)', marginTop: 4 }}>
                    Supports PDF, PNG, JPG, WEBP, MD, TXT, DOCX, PPTX up to 25 MB
                  </div>
                </>
              )}
            </div>
          )}

          {uploadMode === 'note' && (
            <div className="vg-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label>Write / Paste Study Notes (Markdown supported) *</label>
                <button
                  type="button"
                  className="vg-mini-btn"
                  onClick={() => setNoteContent(NOTE_TEMPLATE)}
                >
                  Insert Study Template
                </button>
              </div>
              <textarea
                className="vg-textarea"
                rows={7}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Write chapter summaries, formulas, solved PYQ answers, or code snippets..."
              />
            </div>
          )}

          {uploadMode === 'link' && (
            <div className="vg-field">
              <label>YouTube Lecture or Study Resource URL *</label>
              <input
                className="vg-input"
                type="url"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
              />
            </div>
          )}

          <div className="vg-field">
            <label>Resource Title *</label>
            <input
              className="vg-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Operating Systems Unit 3 — Deadlocks & Memory Paging Notes"
              required
            />
          </div>

          <div className="vg-form-grid">
            <div className="vg-field">
              <label>Stream / Class</label>
              <select
                className="vg-select"
                value={stream}
                onChange={(e) => setStream(e.target.value)}
              >
                {STREAMS.filter((s) => s !== 'All').map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="vg-field">
              <label>Subject</label>
              <select
                className="vg-select"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              >
                {SUBJECTS.filter((s) => s !== 'All').map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="vg-field">
              <label>Content Type</label>
              <select
                className="vg-select"
                value={contentType}
                onChange={(e) => setContentType(e.target.value)}
              >
                {CONTENT_TYPES.filter((t) => t !== 'All').map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="vg-field">
              <label>Semester / Grade</label>
              <input
                className="vg-input"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                placeholder="e.g., Sem 4, Class 12 Boards"
              />
            </div>

            <div className="vg-field">
              <label>Language</label>
              <select
                className="vg-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                {LANGUAGES.filter((l) => l !== 'All').map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div className="vg-field">
              <label>Your Name (Contributor)</label>
              <input
                className="vg-input"
                value={contributor}
                onChange={(e) => setContributor(e.target.value)}
                placeholder="Your name"
              />
            </div>
          </div>

          <div className="vg-field">
            <label>Tags (comma separated)</label>
            <input
              className="vg-input"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g., PYQ, EndSem, Handwritten, FormulaSheet"
            />
          </div>

          <div className="vg-field">
            <label>Short Description</label>
            <textarea
              className="vg-textarea"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What chapters, exam year, or topics are covered?"
            />
          </div>

          {error && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                background: 'rgba(220, 38, 38, 0.1)',
                color: '#ef4444',
                fontSize: 13.5,
                fontWeight: 600,
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
            <button type="button" className="vg-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="vg-btn-primary" disabled={submitting}>
              <UploadCloud size={17} />
              <span>{submitting ? 'Publishing...' : 'Publish Study Material'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
