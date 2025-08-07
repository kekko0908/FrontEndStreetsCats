import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, User, MapPin, Eye } from 'lucide-react';
import { usePosts } from '../hooks/usePosts';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';
import { marked } from 'marked';
import { sanitizeHtml } from '../utils/security';
import InteractiveMap from '../components/Map/InteractiveMap';
import CommentSection from '../components/Comments/CommentSection';


const PostDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { posts } = usePosts();
  const post = posts.find(p => p.id === id);
  

  const [parsedDescription, setParsedDescription] = useState<string>('');


useEffect(() => {
  if (post?.description) {
    const parse = async () => {
      const html = await marked(post.description);
      setParsedDescription(sanitizeHtml(html));
    };
    parse();
  }
}, [post]);




  if (!post) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Post non trovato</h1>
        <p className="text-gray-600 mb-6">Il post che stai cercando non esiste.</p>
        <Link
          to="/"
          className="inline-flex items-center space-x-2 bg-orange-600 hover:bg-orange-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Torna alla Mappa</span>
        </Link>
      </div>
    );
  }

return (
  <div className="space-y-8">
    {/* Link di navigazione per tornare alla home */}
    <Link
      to="/"
      className="inline-flex items-center space-x-2 text-gray-600 hover:text-orange-600 transition-colors"
    >
      <ArrowLeft className="h-4 w-4" />
      <span>Torna alla Home</span>
    </Link>

    {/* Card principale che contiene immagine + dettagli del post */}
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="md:flex md:min-h-[400px]">
        {/* Colonna immagine */}
        <div className="md:w-1/2 h-[300px] md:h-auto">
          <img
            src={post.photoUrl}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Colonna destra: informazioni del post */}
        <div className="md:w-1/2 p-8 flex flex-col justify-start space-y-6">
          {/* Titolo del post */}
          <h1 className="text-3xl font-bold text-gray-900">{post.title}</h1>

          {/* Info autore, data, posizione */}
          <div className="space-y-3">
            <div className="flex items-center text-gray-600">
              <User className="h-5 w-5 mr-3" />
              <span>Segnalato da <strong>{post.username}</strong></span>
            </div>

            <div className="flex items-center text-gray-600">
              <Calendar className="h-5 w-5 mr-3" />
              <span>{format(new Date(post.createdAt), 'dd MMMM yyyy', { locale: it })}</span>
            </div>

            {post.location.address && (
              <div className="flex items-center text-gray-600">
                <MapPin className="h-5 w-5 mr-3" />
                <span>{post.location.address}</span>
              </div>
            )}
          </div>

          {/* Sezione descrizione del post */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 text-orange-700 mb-2">
              <Eye className="h-4 w-4" />
              <span className="font-medium">Descrizione</span>
            </div>
            <div
              className="prose prose-sm max-w-none text-gray-700"
              dangerouslySetInnerHTML={{ __html: parsedDescription }}
            />
          </div>
        </div>
      </div>
    </div>

    {/* Mappa con posizione del post */}
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Posizione</h2>
      <InteractiveMap
        posts={[post]}
        selectedPost={post}
        height="300px"
        center={[post.location.lat, post.location.lng]}
        zoom={15}
      />
    </div>

    {/* Sezione commenti */}
    <CommentSection postId={post.id} />
  </div>
);



};

export default PostDetailPage;
