import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Download,
  ExternalLink,
  Heart,
  MessageSquare,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { extractYouTubeId } from '../constants';
import { resolvePreviewUrl } from '../lib/studyApi';

export default function PreviewModal({
  item,
  liked,
  saved,
  contributorName,
  onClose,
  onDownload,
  onLike,
  onToggleSave,
  onAddComment,
  onDelete,
}) {
  const [commentText, setCommentText] = useState('');
  const [posting, setPosting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    let active = true;
    setPreviewUrl(item?.fileUrl || null);
    if (item && !item.fileUrl && item.localBlobId) {
      resolvePreviewUrl(item).then((url) => {
        if (active) setPreviewUrl(url);
      });
    }
    return () => {
      active = false;
    };
  }, [item]);

  if (!item) return null;

  const ytId = item.externalUrl ? extractYouTubeId(item.externalUrl) : null;

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setPosting(true);
    try {
      await onAddComment(item.id, contributorName, commentText.trim());
      setCommentText('');
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="vg-modal-backdrop" onClick={onClose}>
      <div className="vg-modal wide" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 14,
            marginBottom: 14,
          }}
        >
          <div>
            <div className="vg-tag-row" style={{ marginBottom: 8 }}>
              <span className="vg-format-badge">{item.format}</span>
              <span className="vg-chip">{item.stream}</span>
              <span className="vg-chip">{item.subject}</span>
              <span className="vg-chip">{item.semester}</span>
              <span className="vg-chip">{item.language}</span>
            </div>
            <h2 style={{ margin: 0, fontSize: 22, lineHeight: 1.25 }}>{item.title}</h2>
            <div style={{ fontSize: 13, color: 'var(--mute)', marginTop: 6 }}>
              Uploaded by <strong>{item.contributor}</strong> · {item.fileSize}
              {item.pages ? ` · ${item.pages} pages` : ''} · {item.downloads} downloads
            </div>
          </div>
          <button className="vg-icon-btn" onClick={onClose} aria-label="Close preview">
            <X size={18} />
          </button>
        </div>

        <p style={{ margin: '0 0 16px', color: 'var(--ink-soft)', fontSize: 14.5 }}>
          {item.description}
        </p>

        {/* Action Bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
          <button className="vg-btn-primary" onClick={() => onDownload(item)}>
            <Download size={16} />
            <span>{item.externalUrl ? 'Open Resource' : 'Download Material'}</span>
          </button>

          <button
            className={`vg-btn-secondary ${liked ? 'active' : ''}`}
            onClick={() => onLike(item.id)}
          >
            <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
            <span>Helpful ({item.likes || 0})</span>
          </button>

          <button
            className={`vg-btn-secondary ${saved ? 'active' : ''}`}
            onClick={() => onToggleSave(item.id)}
          >
            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>

          {item.isUserUpload && (
            <button
              className="vg-btn-secondary"
              style={{ marginLeft: 'auto', color: '#ef4444' }}
              onClick={() => onDelete(item.id)}
            >
              <Trash2 size={16} />
              <span>Delete Upload</span>
            </button>
          )}
        </div>

        {/* Viewer Area */}
        <div style={{ marginBottom: 22 }}>
          {previewUrl && item.format === 'PDF' && (
            <iframe
              title={item.title}
              src={previewUrl}
              style={{
                width: '100%',
                height: 440,
                border: '1px solid var(--line)',
                borderRadius: 16,
                background: '#fff',
              }}
            />
          )}

          {previewUrl && item.format === 'IMG' && (
            <div
              style={{
                border: '1px solid var(--line)',
                borderRadius: 16,
                padding: 12,
                background: 'var(--bg)',
                textAlign: 'center',
              }}
            >
              <img
                src={previewUrl}
                alt={item.title}
                style={{ maxWidth: '100%', maxHeight: 480, borderRadius: 10 }}
              />
            </div>
          )}

          {(previewUrl || item.localBlobId) && item.format !== 'PDF' && item.format !== 'IMG' && (
            <div className="vg-markdown-view" style={{ textAlign: 'center', padding: 28 }}>
              <p style={{ margin: '0 0 12px' }}>
                Attached file: <strong>{item.fileName}</strong> ({item.fileSize})
              </p>
              <button className="vg-btn-primary" onClick={() => onDownload(item)}>
                <Download size={16} />
                <span>Download {item.format} File</span>
              </button>
            </div>
          )}

          {item.noteContent && (
            <div className="vg-markdown-view">{item.noteContent}</div>
          )}

          {item.externalUrl && ytId && (
            <iframe
              title={item.title}
              src={`https://www.youtube.com/embed/${ytId}`}
              allowFullScreen
              style={{
                width: '100%',
                height: 400,
                border: '1px solid var(--line)',
                borderRadius: 16,
              }}
            />
          )}

          {item.externalUrl && !ytId && (
            <div className="vg-markdown-view" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ wordBreak: 'break-all' }}>{item.externalUrl}</span>
              <a
                href={item.externalUrl}
                target="_blank"
                rel="noreferrer"
                className="vg-btn-primary"
              >
                <ExternalLink size={16} />
                <span>Open Link</span>
              </a>
            </div>
          )}
        </div>

        {/* Doubts & Comments */}
        <div style={{ borderTop: '1px solid var(--line)', paddingTop: 18 }}>
          <h4 style={{ margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <MessageSquare size={17} color="var(--gold)" />
            <span>Doubts &amp; Student Notes ({(item.comments || []).length})</span>
          </h4>

          <form
            onSubmit={handleCommentSubmit}
            style={{ display: 'flex', gap: 8, marginBottom: 14 }}
          >
            <input
              className="vg-input"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={`Ask a doubt or thank ${item.contributor}...`}
            />
            <button type="submit" className="vg-btn-primary" disabled={posting}>
              <Send size={15} />
              <span>Post</span>
            </button>
          </form>

          <div style={{ display: 'grid', gap: 8 }}>
            {(item.comments || []).length === 0 ? (
              <div style={{ fontSize: 13.5, color: 'var(--mute)' }}>
                No doubts posted yet. Start the discussion!
              </div>
            ) : (
              item.comments.map((c) => (
                <div
                  key={c.id}
                  style={{
                    background: 'var(--bg)',
                    border: '1px solid var(--line)',
                    borderRadius: 12,
                    padding: '10px 14px',
                  }}
                >
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--gold)' }}>
                    {c.author}
                  </div>
                  <div style={{ fontSize: 14, marginTop: 2 }}>{c.text}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
