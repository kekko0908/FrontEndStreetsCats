import React from 'react';
import { usePosts } from '../hooks/usePosts';
import InteractiveMap from '../components/Map/InteractiveMap';

const MapFullPage: React.FC = () => {
  const { posts } = usePosts();

  return (
    <div className="pt-6 px-4 z-0">
      <h1 className="text-2xl font-semibold mb-4 text-gray-800 z-10">
        Mappa degli Avvistamenti
      </h1>
      <InteractiveMap posts={posts} height="80vh" zoom={6} />
    </div>
  );
};

export default MapFullPage;
