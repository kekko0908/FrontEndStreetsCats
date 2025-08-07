import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon, LatLngTuple } from 'leaflet';
import { Post } from '../../types';
import { Link } from 'react-router-dom';
import { Calendar, User, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';

import 'leaflet/dist/leaflet.css';

interface InteractiveMapProps {
  posts: Post[];
  selectedPost?: Post | null;
  onMarkerClick?: (post: Post) => void;
  height?: string;
  center?: LatLngTuple;
  zoom?: number;
}

const markerIcon = new Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="15" fill="#F97316" stroke="#fff" stroke-width="2"/>
      <path d="M12 14c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm6 0c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2z" fill="white"/>
      <path d="M16 20c-2.2 0-4-1.8-4-4h8c0 2.2-1.8 4-4 4z" fill="white"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const MapController: React.FC<{ center: LatLngTuple; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [map, center, zoom]);
  return null;
};

const InteractiveMap: React.FC<InteractiveMapProps> = ({
  posts,
  selectedPost,
  onMarkerClick,
  height = '500px',
  center = [41.8719, 12.5674],
  zoom = 6
}) => {
  const [mapCenter, setMapCenter] = useState<LatLngTuple>(center);
  const [mapZoom, setMapZoom] = useState(zoom);

  useEffect(() => {
    if (selectedPost) {
      setMapCenter([selectedPost.location.lat, selectedPost.location.lng]);
      setMapZoom(15);
    }
  }, [selectedPost]);

  return (
    <div className="relative z-0 " style={{ height }}>
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        style={{ height: '100%', width: '100%' }}
        className="rounded-lg shadow-lg"
      >
        <MapController center={mapCenter} zoom={mapZoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {posts.map((post) => (
          <Marker
            key={post.id}
            position={[post.location.lat, post.location.lng]}
            icon={markerIcon}
            eventHandlers={{
              click: () => onMarkerClick?.(post),
            }}
          >
            <Popup className="custom-popup" maxWidth={320}>
              <div className="p-2">
                <div className="flex items-start space-x-3">
                  <img
                    src={post.photoUrl}
                    alt={post.title}
                    className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate mb-1">
                      {post.title}
                    </h3>
                    <div className="flex items-center text-xs text-gray-500 mb-1">
                      <User className="h-3 w-3 mr-1" />
                      <span>{post.username}</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-500 mb-2">
                      <Calendar className="h-3 w-3 mr-1" />
                      <span>{format(new Date(post.createdAt), 'dd MMM yyyy', { locale: it })}</span>
                    </div>
                    {post.location.address && (
                      <div className="flex items-center text-xs text-gray-500 mb-2">
                        <MapPin className="h-3 w-3 mr-1" />
                        <span className="truncate">{post.location.address}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-3">
                  <Link
                    to={`/post/${post.id}`}
                    className="inline-block w-full text-center bg-orange-600 hover:bg-orange-700 !text-white text-sm font-medium py-2 px-3 rounded-lg transition-colors"
                  >
                    Vedi Dettagli
                  </Link>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default InteractiveMap;
