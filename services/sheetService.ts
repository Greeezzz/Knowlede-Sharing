import { User, Post, Rating } from '../types';

// URL untuk Google Apps Script Web App yang telah di-deploy.
const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwx8E4OXoyYJG91N1JYULs0XfoQt7Px1HQLrNTspQ4tPrNmB5BbgUExMwiQWLMwlEJo/exec';

/**
 * Handles all API communication with the Google Apps Script backend using the POST method.
 * This approach is more reliable for bypassing CORS issues with Apps Script web apps.
 * @param action The name of the function to call in the Apps Script (e.g., 'getUsers', 'addPost').
 * @param data The payload for the action, if any.
 * @returns The data returned from the API.
 */
async function fetchFromSheet(action: string, data?: any) {
    const response = await fetch(WEB_APP_URL, {
        method: 'POST',
        mode: 'cors',
        headers: {
            'Content-Type': 'text/plain;charset=utf-8', // Using text/plain is a common workaround for Apps Script CORS
        },
        body: JSON.stringify({ action, data }),
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to execute action "${action}". Status: ${response.status}. Response: ${errorText}`);
    }

    try {
        const result = await response.json();
        if (!result.success) {
            throw new Error(result.message || `API error during action "${action}".`);
        }
        return result.data;
    } catch (e) {
        throw new Error(`Failed to parse JSON response for action "${action}".`);
    }
}


export const getUsers = async (): Promise<User[]> => {
  return fetchFromSheet('getUsers');
};

export const getPosts = async (): Promise<Post[]> => {
  const posts = await fetchFromSheet('getPosts');
  // Sort posts by date, newest first
  return posts.sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime());
};

export const getRatings = async (): Promise<Rating[]> => {
  return fetchFromSheet('getRatings');
};

export const addPost = async (postData: Omit<Post, 'id' | 'tanggal'>): Promise<Post> => {
    return fetchFromSheet('addPost', postData);
};

export const editPost = async (postData: Pick<Post, 'id' | 'judul' | 'konten' | 'kategori' | 'ai_score'>): Promise<Post> => {
    return fetchFromSheet('editPost', postData);
};

export const deletePost = async (postId: number): Promise<{ id: number }> => {
    return fetchFromSheet('deletePost', { id: postId });
};

export const addRating = async (ratingData: Omit<Rating, 'id'>): Promise<Rating> => {
    return fetchFromSheet('addRating', ratingData);
};