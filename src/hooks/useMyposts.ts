import { useEffect, useState } from 'react';
import { Post, PostApiResponse } from '../types';

export const useMyPosts = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('streetcats_token');

  const fetchMyPosts = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3000/post/my-post/${userId}', {
        headers: { Authorization: `Bearer ${token}` },
      });
       const data: PostApiResponse[] = await res.json();
        const formatted: Post[] = await Promise.all(
      data.map(async (post) => {
        const userId = post.utente?.id?.toString() ?? 'undefined';
        const username = post.utente?.username ?? 'Utente sconosciuto';
    
        return {
          id: post.id?.toString() ?? 'undefined-id',
          title: post.title,
          description: post.description,
          photoUrl: post.image_url,
          location: {
            lat: post.latitude,
            lng: post.longitude,
            address: post.address
          },
          createdAt: new Date(post.created_at),
          userId,
          username
        };
      })
    );
    
    
            setPosts(formatted);
    } catch (e) {
      console.error('Errore fetch my-posts:', e);
    } finally {
      setLoading(false);
    }
  };

  const deletePost = async (postId: string) => {
    if (!token) return false;
    try {
      const res = await fetch(`http://localhost:3000/post/delete-post/${postId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('DELETE failed');
      setPosts(prev => prev.filter(p => p.id !== postId));
      return true;
    } catch (e) {
      console.error('Errore delete post:', e);
      return false;
    }
  };

  useEffect(() => {
    fetchMyPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { posts, loading, fetchMyPosts, deletePost };
};
