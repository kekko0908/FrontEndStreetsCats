import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePosts } from '../hooks/usePosts';
import { useAuth } from '../hooks/useAuth';
import InteractiveMap from '../components/Map/InteractiveMap';
import PostCard from '../components/Post/Postcard';
import { Post } from '../types';

const HomePage: React.FC = () => {
  const { posts } = usePosts();
  const { user } = useAuth();
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'grid'>('grid');

  const handleMarkerClick = (post: Post) => {
    setSelectedPost(post);
  };

return (
  <div className="space-y-8">
    {/* Hero centrale: benvenuto + bottone */}
    <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-2xl py-10 px-6 md:py-12 md:px-10 text-center max-w-4xl mx-auto">
      <h1 className="text-3xl md:text-4xl font-bold mb-4">
        Benvenuto su STREETCATS
      </h1>
      <p className="text-lg md:text-xl mb-6 opacity-90">
        La piattaforma per condividere avvistamenti di gatti randagi e aiutare la community felina
      </p>

      {/* Bottone Aggiungi Post o Registrazione */}
      {user ? (
        <Link
          to="/add-post"
          className="inline-flex items-center justify-center space-x-2 bg-white text-orange-600 font-semibold py-3 px-6 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <Plus className="h-5 w-5" />
          <span>Aggiungi Posto</span>
        </Link>
      ) : (
        <Link
          to="/register"
          className="inline-flex items-center justify-center space-x-2 bg-white text-orange-600 font-semibold py-3 px-6 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <span>Registrati per Contribuire</span>
        </Link>
      )}
    </div>

    {/* Intestazione + toggle vista */}
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold text-gray-900">
        Gatti Avvistati ({posts.length})
      </h2>
      <div className="flex bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => setViewMode('grid')}
          className={`px-4 py-2 rounded-md font-medium transition-colors ${
            viewMode === 'grid'
              ? 'bg-white text-orange-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Griglia
        </button>
        <button
          onClick={() => setViewMode('map')}
          className={`px-4 py-2 rounded-md font-medium transition-colors ${
            viewMode === 'map'
              ? 'bg-white text-orange-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Mappa
        </button>
      </div>
    </div>

    {/* Contenuto dinamico: mappa o griglia */}
    {viewMode === 'map' ? (
      <InteractiveMap
        posts={posts}
        selectedPost={selectedPost}
        onMarkerClick={handleMarkerClick}
        height="600px"
      />
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    )}

    {/* Messaggio in caso di nessun post */}
    {posts.length === 0 && (
      <div className="text-center py-12">
        <p className="text-gray-600 text-lg mb-4">
          Nessun post disponibile al momento.
        </p>
        {user && (
          <Link
            to="/add-post"
            className="inline-flex items-center space-x-2 bg-orange-600 hover:bg-orange-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Aggiungi il Primo Post</span>
          </Link>
        )}
      </div>
    )}
  </div>
);

};

export default HomePage;
