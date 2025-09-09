import React, { useState } from 'react';
import { Post, Rating as RatingType } from '../types';
import { useAuth } from '../hooks/useAuth';
import * as sheetService from '../services/sheetService';
import * as geminiService from '../services/geminiService';
import ConfirmModal from './ConfirmModal';
import Spinner from './Spinner';

interface KnowledgePostProps {
  post: Post;
  ratings: RatingType[];
  onRatingChange: (newRating: RatingType) => void;
  onPostUpdated: (updatedPost: Post) => void;
  onPostDeleted: (postId: number) => void;
}

const KnowledgePost: React.FC<KnowledgePostProps> = ({ post, ratings, onRatingChange, onPostUpdated, onPostDeleted }) => {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(post.judul);
  const [editedContent, setEditedContent] = useState(post.konten);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const isAuthor = user?.email === post.penulis_email;
  const needsTruncation = post.konten.length > 300;
  const userRatingObj = ratings.find(r => r.user_email === user?.email);
  const userRating = userRatingObj?.rating || 0;

  const handleRating = async (newRatingValue: number) => {
    if (!user || newRatingValue === userRating) return;
    try {
      const newRating = await sheetService.addRating({
        post_id: post.id,
        user_email: user.email,
        rating: newRatingValue,
      });
      onRatingChange(newRating);
    } catch (error) {
      console.error("Failed to submit rating:", error);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedTitle(post.judul);
    setEditedContent(post.konten);
  };

  const handleSaveEdit = async () => {
    if (!editedTitle.trim() || !editedContent.trim()) return;
    setIsSaving(true);
    try {
      const newScore = await geminiService.getQualityScore(editedContent);
      const updatedPostData = {
        id: post.id,
        judul: editedTitle,
        konten: editedContent,
        kategori: post.kategori,
        ai_score: newScore,
      };
      const updatedPost = await sheetService.editPost(updatedPostData);
      onPostUpdated(updatedPost);
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to save post:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await sheetService.deletePost(post.id);
      onPostDeleted(post.id);
    } catch (error) {
      console.error("Failed to delete post:", error);
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };
  
  const getScoreLevel = (score: number) => {
    if (score >= 85) return 'high';
    if (score >= 70) return 'mid';
    return 'low';
  };
  
  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length > 1) {
        return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const scoreLevel = getScoreLevel(post.ai_score);

  return (
    <article className="card" data-category={post.kategori.toLowerCase()}>
      <div className="author">
        <div className="avatar">{getInitials(post.penulis)}</div>
        <div>
          <div style={{ fontWeight: 600 }}>{post.penulis}</div>
          <div className="meta">
            {new Date(post.tanggal).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })} • {post.kategori}
          </div>
        </div>
        {isAuthor && !isEditing && (
            <div className="author-actions">
                <button onClick={() => setIsEditing(true)} className="btn-icon" title="Edit Post">✏️</button>
                <button onClick={() => setIsDeleteModalOpen(true)} className="btn-icon" title="Delete Post">🗑️</button>
            </div>
        )}
      </div>

      {isEditing ? (
        <div className="edit-form">
            <div className="field">
                <label htmlFor={`edit-title-${post.id}`}>Judul</label>
                <input id={`edit-title-${post.id}`} className="input" value={editedTitle} onChange={e => setEditedTitle(e.target.value)} />
            </div>
            <div className="field">
                <label htmlFor={`edit-content-${post.id}`}>Konten</label>
                <textarea id={`edit-content-${post.id}`} className="input" style={{minHeight: '160px'}} value={editedContent} onChange={e => setEditedContent(e.target.value)}></textarea>
            </div>
            <div className="actions">
                <button onClick={handleCancelEdit} className="btn btn-ghost" disabled={isSaving}>Cancel</button>
                <button onClick={handleSaveEdit} className="btn btn-primary" disabled={isSaving} style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
                    {isSaving && <Spinner size="sm" />}
                    <span>Save</span>
                </button>
            </div>
        </div>
      ) : (
        <>
          <h3 className="title">{post.judul}</h3>
          
          <p className={`excerpt ${needsTruncation && !isExpanded ? 'collapsed' : ''}`}>
            {post.konten}
          </p>

          {needsTruncation && (
            <button className="btn-link" onClick={() => setIsExpanded(!isExpanded)} aria-expanded={isExpanded}>
              {isExpanded ? 'Lihat lebih sedikit' : 'Lihat selengkapnya'}
            </button>
          )}

          <div className="row">
            <div className="ai-badge" data-score={scoreLevel} title="Penilaian AI terhadap kualitas konten">
              <div className="ai-dot"></div>
              <div>AI Quality</div>
              <div className="ai-score-pill">{post.ai_score}</div>
            </div>
            <div className="rate-box">
              <div className="stars" aria-label="Beri rating">
                {[5, 4, 3, 2, 1].map(n => (
                  <React.Fragment key={n}>
                    <input
                      type="radio"
                      id={`star-${n}-${post.id}`}
                      name={`rate-${post.id}`}
                      value={n}
                      checked={userRating === n}
                      onChange={() => handleRating(n)}
                    />
                    <label htmlFor={`star-${n}-${post.id}`}>★</label>
                  </React.Fragment>
                ))}
              </div>
              <span className="pill" data-score="user">Rating kamu: <b>{userRating}</b>/5</span>
            </div>
          </div>
        </>
      )}

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Hapus Postingan"
        message="Apakah Anda yakin ingin menghapus postingan ini? Tindakan ini tidak dapat dibatalkan."
        confirmText="Hapus"
        isConfirming={isDeleting}
      />
    </article>
  );
};

export default KnowledgePost;