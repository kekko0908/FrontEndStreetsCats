import React, { useState } from 'react';
import { useMyPosts } from '../hooks/useMyposts';
import { MapPin, Calendar, Trash2, X } from 'lucide-react';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';

const RimuoviPostPage: React.FC = () => {
  const { posts, loading, deletePost } = useMyPosts();

  // Stato per la modale di conferma
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    postId: string | null;
    title: string;
    busy: boolean;
  }>({ open: false, postId: null, title: '', busy: false });

  const openConfirm = (id: string, title: string) =>
    setConfirmState({ open: true, postId: id, title, busy: false });

  const closeConfirm = () =>
    setConfirmState((s) => ({ ...s, open: false, postId: null, title: '', busy: false }));

  const onConfirmDelete = async () => {
    if (!confirmState.postId) return;
    setConfirmState((s) => ({ ...s, busy: true }));
    const ok = await deletePost(confirmState.postId);
    if (!ok) {
      // piccolo feedback inline; puoi sostituire con un toast
      alert('Errore durante la rimozione del post.');
    }
    closeConfirm();
  };

  return (
    <div className="space-y-6">
      {/* Titolo + badge conteggio */}
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold text-gray-900">I miei post</h1>
        <span
          className="inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold"
          style={{ backgroundColor: '#F1F5F9', color: '#0F172A' }}
          aria-label={`Numero di post: ${posts.length}`}
          title="Numero di post"
        >
          {posts.length}
        </span>
      </div>

      {loading && <p className="text-gray-600">Caricamento…</p>}

      {!loading && posts.length === 0 && (
        <div className="text-gray-600">Non hai ancora pubblicato post.</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <div key={post.id} className="bg-white rounded-xl shadow-md overflow-hidden">
            <img src={post.photoUrl} alt={post.title} className="w-full h-44 object-cover" />
            <div className="p-4 space-y-2">
              <h3 className="font-semibold text-gray-900 line-clamp-2">{post.title}</h3>
              <div className="flex items-center text-xs text-gray-500">
                <Calendar className="h-4 w-4 mr-1" />
                {format(new Date(post.createdAt), 'dd MMM yyyy', { locale: it })}
              </div>
              {post.location.address && (
                <div className="flex items-center text-xs text-gray-500">
                  <MapPin className="h-4 w-4 mr-1" />
                  <span className="truncate">{post.location.address}</span>
                </div>
              )}

              {/* Bottone rosso Ferrari */}
              <button
                onClick={() => openConfirm(post.id, post.title)}
                className="mt-3 inline-flex items-center justify-center w-full text-white font-medium py-2 px-4 rounded-lg transition-colors"
                style={{ backgroundColor: '#ff2600ff' }}
                onMouseEnter={(e) => ((e.currentTarget.style.backgroundColor = '#c52909ff'))}
                onMouseLeave={(e) => ((e.currentTarget.style.backgroundColor = '#FF2800'))}
                title="Rimuovi post"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Rimuovi
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modale di conferma */}
      {confirmState.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
        >
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/40" onClick={closeConfirm} />

          {/* Card */}
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-6 space-y-4">
            <button
              onClick={closeConfirm}
              className="absolute right-3 top-3 p-1 rounded-full hover:bg-gray-100"
              aria-label="Chiudi"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 id="confirm-title" className="text-lg font-semibold text-gray-900">
              Confermi l’eliminazione?
            </h2>
            <p className="text-sm text-gray-600">
              Stai per rimuovere: <span className="font-medium">“{confirmState.title}”</span>.
              L’operazione è irreversibile.
            </p>

            <div className="flex gap-3 pt-2">
              <button
                onClick={onConfirmDelete}
                disabled={confirmState.busy}
                className="inline-flex items-center justify-center flex-1 text-white font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-70"
                style={{ backgroundColor: '#FF2800' }}
                onMouseEnter={(e) => ((e.currentTarget.style.backgroundColor = '#CC2200'))}
                onMouseLeave={(e) => ((e.currentTarget.style.backgroundColor = '#FF2800'))}
              >
                {confirmState.busy ? 'Rimozione…' : 'Elimina'}
              </button>
              <button
                onClick={closeConfirm}
                disabled={confirmState.busy}
                className="inline-flex items-center justify-center flex-1 bg-gray-100 hover:bg-gray-200 text-gray-900 font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-70"
              >
                Annulla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RimuoviPostPage;
