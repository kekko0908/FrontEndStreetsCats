import { useState, useEffect } from 'react';
import { Post, PostApiResponse } from '../types';


export const usePosts = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);


  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const res = await fetch('http://localhost:3000/post/all-post');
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
      } catch (error) {
        console.error('Errore durante il fetch dei post:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);
 const token = localStorage.getItem('streetcats_token');
const addPost = async (postData: {
  title: string;
  description: string;
  photoUrl: string;
   lat: number;
  lng: number;
  address : string;
  userId: string;
  userName: string;
}): Promise<boolean> => {

    try {
     
      const res = await fetch('http://localhost:3000/post/create-post', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          title: postData.title,
          description: postData.description,
          latitude: postData.lat,
          longitude: postData.lng,
          image_url: postData.photoUrl,
          address : postData.address
        })
      });
      console.log('Dati inviati al backend:', postData);


      if (!res.ok) {
        throw new Error('Errore durante la creazione del post');
      }
      return true;
    } catch (error) {
      console.error('Errore addPost:', error);
      return false;
    }
  };
  const deletePost = async (postId: string): Promise<boolean> => {
    try {
      const res = await fetch(`http://localhost:3000/post/delete-post/${postId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error('Errore durante la rimozione del post');

      // Aggiorno stato localmente (optimistic update)
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      return true;
    } catch (err) {
      console.error('Errore deletePost:', err);
      return false;
    }
  };

  return { posts, loading, addPost , deletePost  };
};
