import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Post, Rating } from '../types';
import * as sheetService from '../services/sheetService';
import KnowledgePost from './KnowledgePost';
import NewPostForm from './NewPostForm';
import Spinner from './Spinner';

const CATEGORIES = ['all', 'frontend', 'backend', 'productivity', 'design'];

const Toast: React.FC<{ message: string; show: boolean }> = ({ message, show }) => {
  if (!message) return null;
  return <div className={`toast ${show ? 'show' : ''}`}>{message}</div>;
};

const Dashboard: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [toast, setToast] = useState({ message: '', show: false });

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError('');
      const [postsData, ratingsData] = await Promise.all([
        sheetService.getPosts(),
        sheetService.getRatings(),
      ]);
      setPosts(postsData);
      setRatings(ratingsData);
    } catch (err) {
      setError('Failed to load data. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const showToast = (message: string) => {
    setToast({ message, show: true });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 2000);
  };

  const handlePostAdded = (newPost: Post) => {
    setPosts(prevPosts => [newPost, ...prevPosts]);
    showToast('✅ Posting berhasil ditambahkan');
  };

  const handleRatingChange = (newRating: Rating) => {
    setRatings(prevRatings => {
        const existingRatingIndex = prevRatings.findIndex(r => r.post_id === newRating.post_id && r.user_email === newRating.user_email);
        if (existingRatingIndex > -1) {
            const updatedRatings = [...prevRatings];
            updatedRatings[existingRatingIndex] = newRating;
            return updatedRatings;
        }
        return [...prevRatings, newRating];
    });
    showToast(`⭐ Terima kasih! Kamu memberi ${newRating.rating}/5`);
  };

  const handlePostUpdated = (updatedPost: Post) => {
    setPosts(prevPosts =>
      prevPosts.map(p =>
        p.id === updatedPost.id ? { ...p, ...updatedPost } : p
      )
    );
    showToast('✅ Postingan berhasil diperbarui');
  };

  const handlePostDeleted = (postId: number) => {
    setPosts(prevPosts => prevPosts.filter(p => p.id !== postId));
    showToast('🗑️ Postingan berhasil dihapus');
  };

  const filteredPosts = useMemo(() => {
    if (activeFilter === 'all') {
      return posts;
    }
    return posts.filter(p => p.kategori.toLowerCase() === activeFilter);
  }, [posts, activeFilter]);

  if (isLoading) {
    return (
      <div className="loading-overlay">
        <Spinner size="lg" />
        <p>Loading knowledge base...</p>
      </div>
    );
  }

  if (error) {
    return <p style={{textAlign: 'center', color: 'var(--danger)'}}>{error}</p>;
  }

  return (
    <main className="container">
       <div className="topbar">
          <div className="chips">
            {CATEGORIES.map(filter => (
                 <button 
                    key={filter}
                    className={`chip ${activeFilter === filter ? 'active' : ''}`} 
                    data-filter={filter}
                    onClick={() => setActiveFilter(filter)}
                >
                    {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </button>
            ))}
          </div>
          <div style={{fontSize: '12.5px', color: 'var(--muted)'}}>
            💡 Tips: klik bintang untuk beri rating. Indikator 🤖 menunjukkan penilaian AI.
          </div>
      </div>

      <section className="grid">
        <div className="col-main">
          {filteredPosts.map(post => (
            <KnowledgePost 
                key={post.id} 
                post={post} 
                ratings={ratings.filter(r => r.post_id === post.id)}
                onRatingChange={handleRatingChange}
                onPostUpdated={handlePostUpdated}
                onPostDeleted={handlePostDeleted}
            />
          ))}
        </div>
        <aside className="col-side">
          <div style={{position: 'sticky', top: '90px'}}>
            <NewPostForm onPostAdded={handlePostAdded} />
          </div>
        </aside>
      </section>
      <Toast message={toast.message} show={toast.show} />
    </main>
  );
};

export default Dashboard;