import React, { useState } from 'react';
import { MessageCircle, Send, User as UserIcon, Trash2, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useComments } from '../../hooks/useComments';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';
import { sanitizeText } from '../../utils/security';
import ReactMarkdown from 'react-markdown';
import { Link } from 'react-router-dom';

interface CommentSectionProps {
  postId: string;
}

const CommentSection: React.FC<CommentSectionProps> = ({ postId }) => {
  const { user } = useAuth();
  const { comments, addComment, removeComment } = useComments(postId);

  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  
  // 👇 QUI inserisci il nuovo stato per la modale
  const [confirmCmt, setConfirmCmt] = useState<{
    open: boolean;
    id: string | null;
    text: string;
    busy: boolean;
  }>({ open: false, id: null, text: '', busy: false });

  const openConfirmComment = (id: string, text: string) =>
    setConfirmCmt({ open: true, id, text, busy: false });

  const closeConfirmComment = () =>
    setConfirmCmt(s => ({ ...s, open: false, id: null, text: '', busy: false }));

  const onConfirmDeleteComment = async () => {
    if (!confirmCmt.id) return;
    setConfirmCmt(s => ({ ...s, busy: true }));
    const ok = await removeComment(confirmCmt.id);   // usa il tuo hook
    if (!ok) alert('Errore durante l’eliminazione del commento.');
    closeConfirmComment();
  };

  // invio nuovo commento
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim()) return;
    setIsSubmitting(true);
    const sanitizedContent = sanitizeText(newComment);
    const success = await addComment(sanitizedContent);
    if (success) setNewComment('');
    setIsSubmitting(false);
  };

  // toolbar formatting (B, I, Code, Quote)
  const wrapSelection = (wrapper: string) => {
    const textarea = document.querySelector('textarea') as HTMLTextAreaElement | null;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = newComment.slice(start, end);

    const before = newComment.slice(0, start);
    const after = newComment.slice(end);

    let wrapped = '';
    if (wrapper === '> ') {
      wrapped = selectedText
        .split('\n')
        .map((line) => `${wrapper}${line}`)
        .join('\n');
    } else {
      wrapped = `${wrapper}${selectedText}${wrapper}`;
    }

    const updated = before + wrapped + after;
    setNewComment(updated);

    // riposiziona cursore
    setTimeout(() => {
      textarea.selectionStart = start + wrapper.length;
      textarea.selectionEnd = end + wrapper.length;
      textarea.focus();
    }, 0);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mt-8">
      <div className="flex items-center space-x-2 mb-6">
        <MessageCircle className="h-6 w-6 text-orange-600" />
        <h2 className="text-xl font-semibold text-gray-900">
          Commenti ({comments.length})
        </h2>
      </div>

      {user ? (
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="flex space-x-4">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <UserIcon className="h-5 w-5 text-orange-600" />
              </div>
            </div>

            <div className="flex-1">
              {/* Toolbar markdown */}
              <div className="flex space-x-2 mb-2 text-sm">
                <button
                  type="button"
                  onClick={() => wrapSelection('**')}
                  className="px-2 py-1 border rounded hover:bg-gray-100"
                >
                  <b>B</b>
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelection('*')}
                  className="px-2 py-1 border rounded hover:bg-gray-100 italic"
                >
                  I
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelection('`')}
                  className="px-2 py-1 border rounded hover:bg-gray-100"
                >
                  Code
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelection('> ')}
                  className="px-2 py-1 border rounded hover:bg-gray-100"
                >
                  Quote
                </button>
              </div>

              {/* Textarea */}
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Aggiungi un commento..."
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                maxLength={500}
              />

              {/* Anteprima */}
              {newComment.trim() && (
                <div className="mt-4 p-3 border rounded bg-gray-50">
                  <span className="text-xs font-semibold text-gray-400">Anteprima:</span>
                  <div className="prose prose-sm max-w-full">
                    <ReactMarkdown>{newComment}</ReactMarkdown>
                  </div>
                </div>
              )}

              {/* Footer */}
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-gray-500">
                  {newComment.length}/500 caratteri
                </span>
                <button
                  type="submit"
                  disabled={!newComment.trim() || isSubmitting}
                  className="flex items-center space-x-2 bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  <Send className="h-4 w-4" />
                  <span>{isSubmitting ? 'Invio...' : 'Invia'}</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg text-center">
          <p className="text-gray-600">
            <Link to="/login" className="text-orange-600 font-semibold hover:underline">
              Accedi
            </Link>{' '}
            per lasciare un commento
          </p>
        </div>
      )}

      {/* Lista commenti */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            Nessun commento ancora. Sii il primo a commentare!
          </p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                  <UserIcon className="h-5 w-5 text-teal-600" />
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">{comment.username}</span>
                    <span className="text-xs text-gray-500">
                      {format(new Date(comment.created_at), 'dd MMM yyyy, HH:mm', { locale: it })}
                    </span>
                  </div>
                  {user && user.username === comment.username && (
                    <button
                      type="button"
                      onClick={() =>  openConfirmComment(comment.id, comment.content)}  
                      className="inline-flex items-center px-2 py-1 border rounded hover:bg-gray-100 text-red-600 disabled:opacity-50"
                      title="Elimina Commento"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      <span className="text-sm">Elimina</span>
                    </button>
                  )}
                </div>
                <div className="prose prose-sm text-gray-700">
                  <ReactMarkdown>{comment.content}</ReactMarkdown>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      {/* Modale conferma rimozione commento */}
{confirmCmt.open && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center"
    role="dialog"
    aria-modal="true"
    aria-labelledby="confirm-cmt-title"
  >
    {/* Overlay */}
    <div className="absolute inset-0 bg-black/40" onClick={closeConfirmComment} />

    {/* Card */}
    <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-6 space-y-4">
      <button
        onClick={closeConfirmComment}
        className="absolute right-3 top-3 p-1 rounded-full hover:bg-gray-100"
        aria-label="Chiudi"
        type="button"
      >
        <X className="h-5 w-5" />
      </button>

      <h2 id="confirm-cmt-title" className="text-lg font-semibold text-gray-900">
        Confermi l’eliminazione?
      </h2>

      <div className="text-sm text-gray-600">
        Stai per rimuovere questo commento:
        <div className="mt-2 rounded-md bg-gray-50 p-3 text-gray-800 line-clamp-3">
          {confirmCmt.text}
        </div>
        <p className="mt-2">L’operazione è irreversibile.</p>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onConfirmDeleteComment}
          disabled={confirmCmt.busy}
          className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg disabled:opacity-70"
        >
          {confirmCmt.busy ? 'Elimino…' : 'Elimina'}
        </button>
        <button
          type="button"
          onClick={closeConfirmComment}
          disabled={confirmCmt.busy}
          className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-900 font-medium py-2 px-4 rounded-lg disabled:opacity-70"
        >
          Annulla
        </button>
      </div>
    </div>
  </div>
)}

    </div>


  );};

export default CommentSection;
