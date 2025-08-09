import { useEffect, useState } from 'react';
import { PostComment } from '../types';

interface CommentApiResponse {
  id: number;
  content: string;
  created_at: string;
  username: string;
}

export const useComments = (postId: string) => {
  const [comments, setComments] = useState<PostComment[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchComments = async () => {
      setLoading(true);
      try {
        const res = await fetch(`http://localhost:3000/commenti/${postId}/get-all-comments`);
        const data: PostComment[] = await res.json();

        setComments(
          data.map((c) => ({
            id: c.id.toString(),
            content: c.content,
            created_at: new Date(c.created_at),
            username: c.username ?? 'Utente anonimo'
          }))
        );
      } catch (error) {
        console.error('Errore nel fetch dei commenti:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [postId]);
  const addComment = async (content: string): Promise<boolean> => {
     const token = localStorage.getItem('streetcats_token');
    try {
      const res = await fetch(`http://localhost:3000/commenti/${postId}/add-comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
       
         body: JSON.stringify({ content })
      });

      if (!res.ok) throw new Error('Errore durante l\'invio del commento');

      const created: CommentApiResponse = await res.json();
      setComments(prev => [
        ...prev,
        {
          id: created.id.toString(),
          content: created.content,
          created_at: new Date(created.created_at),
          username: created.username
        }
      ]);
      return true;
    } catch (error) {
      console.error('Errore addComment:', error);
      return false;
    }
  };

  return { comments, loading, addComment };
};
