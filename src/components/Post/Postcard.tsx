import React, { useEffect } from 'react';
import { Post } from '../../types';
import { Calendar, MapPin, User } from 'lucide-react';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { useReverseGeocoding } from '../../hooks/useReverseGeocoding';

interface PostCardProps {
  post: Post;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { street, city, reverseGeocode } = useReverseGeocoding();

  useEffect(() => {
      if (!street && !city) {
    // Chiama SEMPRE reverse geocoding, anche se address è presente
    reverseGeocode(post.location.lat, post.location.lng);
      }
  }, [city, post.location.lat, post.location.lng, reverseGeocode, street]);

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
      <div className="aspect-w-16 aspect-h-10">
        <img
          src={post.photoUrl}
          alt={post.title}
          className="w-full h-48 object-cover"
        />
      </div>

      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
          {post.title}
        </h3>

        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
          {post.description.replace(/[*_`#]/g, '')}
        </p>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-xs text-gray-500">
            <User className="h-4 w-4 mr-2" />
            <span>{post.username}</span>
          </div>

          <div className="flex items-center text-xs text-gray-500">
            <Calendar className="h-4 w-4 mr-2" />
            <span>{format(new Date(post.createdAt), 'dd MMM yyyy', { locale: it })}</span>
          </div>

          {post.location.address && (
            <div className="flex items-center text-xs text-gray-500">
              <MapPin className="h-4 w-4 mr-2" />
              <span className="truncate">
                {post.location.address}
              </span>
            </div>
          )}
        </div>

        <Link
          to={`/post/${post.id}`}
          className="inline-block w-full text-center bg-orange-600 hover:bg-orange-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          Vedi Dettagli
        </Link>
      </div>
    </div>
  );
};

export default PostCard;
