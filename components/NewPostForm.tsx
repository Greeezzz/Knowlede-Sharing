import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import * as sheetService from '../services/sheetService';
import * as geminiService from '../services/geminiService';
import { Post } from '../types';
import Spinner from './Spinner';

interface NewPostFormProps {
  onPostAdded: (newPost: Post) => void;
}

const NewPostForm: React.FC<NewPostFormProps> = ({ onPostAdded }) => {
  const [judul, setJudul] = useState('');
  const [konten, setKonten] = useState('');
  const [kategori, setKategori] = useState('frontend');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();
  
  const [liveAiScore, setLiveAiScore] = useState<number | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [debounceTimeout, setDebounceTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }

    if (konten.trim().length < 50) {
      setLiveAiScore(null);
      return;
    }

    setIsAnalyzing(true);
    const newTimeout = setTimeout(async () => {
      try {
        const score = await geminiService.getQualityScore(konten);
        setLiveAiScore(score);
      } catch (err) {
        console.error("Live analysis failed:", err);
        setLiveAiScore(null);
      } finally {
        setIsAnalyzing(false);
      }
    }, 1500);

    setDebounceTimeout(newTimeout);
    
    return () => {
        if(newTimeout) clearTimeout(newTimeout);
    }

  }, [konten]);

  const handleReset = () => {
    setJudul('');
    setKonten('');
    setKategori('frontend');
    setError('');
    setLiveAiScore(null);
    if (debounceTimeout) clearTimeout(debounceTimeout);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul.trim() || !konten.trim() || !kategori.trim() || !user) {
      setError('Title, content, and category cannot be empty.');
      return;
    }
    
    setIsLoading(true);
    setError('');

    try {
      const ai_score = liveAiScore || (await geminiService.getQualityScore(konten));
      const newPostData = {
        penulis_email: user.email,
        penulis: user.nama,
        judul,
        konten,
        kategori: kategori.charAt(0).toUpperCase() + kategori.slice(1),
        ai_score,
      };
      const addedPost = await sheetService.addPost(newPostData);
      onPostAdded(addedPost);
      handleReset();
    } catch (err: any) {
      setError(err.message || 'Failed to submit post.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form id="createForm" onSubmit={handleSubmit} autoComplete="off">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '8px' }}>
        <h3 style={{ margin: 0 }}>Buat Sharing Baru</h3>
        <span className="pill">
          Live AI: <b>{isAnalyzing ? '...' : (liveAiScore ?? '-')}</b>/100
        </span>
      </div>
      <div className="field">
        <label htmlFor="title">Judul</label>
        <input className="input" id="title" placeholder="Contoh: Cara ngebut bikin UI pakai Flexbox" required value={judul} onChange={(e) => setJudul(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="category">Kategori</label>
        <select id="category" className="input" value={kategori} onChange={(e) => setKategori(e.target.value)}>
          <option value="frontend">Frontend</option>
          <option value="backend">Backend</option>
          <option value="productivity">Productivity</option>
          <option value="design">Design</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="content">Konten</label>
        <textarea id="content" placeholder="Tulis ringkasan/step by step terbaikmu di sini…" required value={konten} onChange={(e) => setKonten(e.target.value)}></textarea>
      </div>
      {error && <p style={{ fontSize: '14px', color: 'var(--danger)', margin: '0 0 12px 0' }}>{error}</p>}
      <div className="actions">
        <button type="button" className="btn btn-ghost" onClick={handleReset}>Reset</button>
        <button type="submit" className="btn btn-primary" disabled={isLoading} style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
          {isLoading && <Spinner size="sm"/>}
          <span>Publikasikan</span>
        </button>
      </div>
    </form>
  );
};

export default NewPostForm;
