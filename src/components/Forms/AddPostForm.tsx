// Aggiornato per supportare Markdown nella descrizione con barra strumenti
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, MapPin, Save, X, MessageCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { usePosts } from '../../hooks/usePosts';
import { sanitizeText, validateCoordinates } from '../../utils/security';
import LocationPicker from './LocationPicker';
import { supabase } from '../../utils/supabaseClient';
import ReactMarkdown from 'react-markdown';

interface FormData {
  lng: number;
  lat: number;
  title: string;
  description: string;
  photoFile: File | null;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
}

const AddPostForm: React.FC = () => {
  const { user } = useAuth();
  const { addPost, loading } = usePosts();
  const navigate = useNavigate();
const [formData, setFormData] = useState<FormData>({
  title: '',
  description: '',
  photoFile: null,
  lat: 41.8719,
  lng: 12.5674,
  location: {
    lat: 41.8719,
    lng: 12.5674,
    address: '',
  },
});


  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const wrapSelection = (wrapper: string) => {
    const textarea = document.getElementById('description') as HTMLTextAreaElement | null;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = formData.description.slice(start, end);

    const before = formData.description.slice(0, start);
    const after = formData.description.slice(end);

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
    setFormData(prev => ({ ...prev, description: updated }));

    setTimeout(() => {
      textarea.selectionStart = start + wrapper.length;
      textarea.selectionEnd = end + wrapper.length;
      textarea.focus();
    }, 0);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = 'Il titolo è obbligatorio';
    if (!formData.description.trim()) newErrors.description = 'La descrizione è obbligatoria';
    if (!formData.photoFile) newErrors.photoFile = 'La foto è obbligatoria';
    if (!validateCoordinates(formData.location.lat, formData.location.lng)) {
      newErrors.location = 'Posizione non valida';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFormData(prev => ({ ...prev, photoFile: file }));
    if (file) setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !validateForm() || !formData.photoFile) return;

    const sanitize = (str: string) =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]/gi, '-')  // rimpiazza tutto tranne lettere/numeri con `-`
    .replace(/-+/g, '-')          // rimuove sequenze multiple di `-`
    .slice(0, 50);                // limita lunghezza per sicurezza

const fileExt = formData.photoFile.name.split('.').pop();
const username = sanitize(user.username);
const title = sanitize(formData.title);
const address = sanitize(formData.location.address || '');
const timestamp = Date.now();

const fileName = `public/${username}_${title}_${address}_${timestamp}.${fileExt}`;

    const { data: uploadData, error } = await supabase.storage
      .from('fotogatti')
      .upload(fileName, formData.photoFile, { upsert: true });

    if (error || !uploadData) {
      alert("Errore durante l'upload della foto");
      return;
    }

    const { data: publicUrlData } = supabase.storage
      .from('fotogatti')
      .getPublicUrl(fileName);

    const photoUrl = publicUrlData?.publicUrl;
    if (!photoUrl) {
      alert("Errore nel recupero dell'URL pubblico");
      return;
    }

const sanitizedData = {
  title: sanitizeText(formData.title),
  description: sanitizeText(formData.description),
  lat: formData.lat,
  lng: formData.lng,
  photoUrl,
  userId: user.id,
  userName: user.username,
  address: formData.location.address 
};


    const success = await addPost(sanitizedData);
    if (success) {
      navigate('/');
    } else {
      alert("Errore durante l'aggiunta del gatto. Riprova.");
    }
  };

  const handleLocationSelect = (lat: number, lng: number, address: string) => {
    setFormData(prev => ({
      ...prev,
      lat,
      lng,
      location: { lat, lng, address }
    }));
    setShowLocationPicker(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mt-8">
      <div className="flex items-center space-x-2 mb-6">
        <MessageCircle className="h-6 w-6 text-orange-600" />
        <h2 className="text-xl font-semibold text-gray-900">
          Aggiungi Nuovo Gatto
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">Titolo *</label>
          <input
            type="text"
            id="title"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${errors.title ? 'border-red-500' : 'border-gray-300'}`}
            maxLength={100}
            placeholder="es. Gatto tigrato amichevole"
          />
          {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">Descrizione *</label>
          <div className="flex space-x-2 mb-2 text-sm">
            <button type="button" onClick={() => wrapSelection('**')} className="px-2 py-1 border rounded hover:bg-gray-100 font-bold">B</button>
            <button type="button" onClick={() => wrapSelection('*')} className="px-2 py-1 border rounded hover:bg-gray-100 italic">I</button>
            <button type="button" onClick={() => wrapSelection('`')} className="px-2 py-1 border rounded hover:bg-gray-100">Code</button>
            <button type="button" onClick={() => wrapSelection('> ')} className="px-2 py-1 border rounded hover:bg-gray-100">Quote</button>
          </div>

          <textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            rows={5}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-vertical ${errors.description ? 'border-red-500' : 'border-gray-300'}`}
            maxLength={1000}
            placeholder="Puoi usare **grassetto**, *corsivo* e [link](url)"
          />

          {formData.description.trim() && (
            <div className="mt-4 p-3 border rounded bg-gray-50">
              <span className="text-xs font-semibold text-gray-400">Anteprima:</span>
              <div className="prose prose-sm max-w-full">
                <ReactMarkdown>{formData.description}</ReactMarkdown>
              </div>
            </div>
          )}

          {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Foto del gatto *</label>
          <div className={`flex flex-col items-center justify-center border-2 border-dashed rounded-lg h-48 cursor-pointer transition ${errors.photoFile ? 'border-red-500' : 'border-gray-300'} hover:border-orange-400 bg-white`}>
            <input type="file" accept="image/*" onChange={handleFileChange} className="p-4" />
            <UploadCloud className="h-8 w-8 text-gray-400" />
            <span className="text-sm text-gray-500">Trascina o clicca per selezionare</span>
          </div>
          {errors.photoFile && <p className="text-red-500 text-sm mt-1">{errors.photoFile}</p>}
          {previewUrl && (
            <div className="mt-4 relative w-fit mx-auto">
              <button
                type="button"
                onClick={() => {
                  setFormData(prev => ({ ...prev, photoFile: null }));
                  setPreviewUrl(null);
                }}
                className="absolute -top-3 -right-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-full border-4 border-white shadow-lg w-8 h-8 flex items-center justify-center"
              >
                ×
              </button>
              <img src={previewUrl} alt="Anteprima" className="w-32 h-32 object-cover rounded-lg border" />
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Posizione *</label>
          <button
            type="button"
            onClick={() => setShowLocationPicker(true)}
            className="flex items-center space-x-2 w-full px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-orange-500 focus:border-transparent text-left"
          >
            <MapPin className="h-5 w-5 text-gray-400" />
            <span className="text-gray-700">
              {formData.location.address || 'Seleziona posizione sulla mappa'}
            </span>
          </button>
          {errors.location && <p className="text-red-500 text-sm mt-1">{errors.location}</p>}
        </div>

        <div className="flex space-x-4 pt-6">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 flex items-center justify-center space-x-2 bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-medium py-3 px-6 rounded-lg transition-colors"
          >
            <Save className="h-5 w-5" />
            <span>{loading ? 'Salvando...' : 'Salva Gatto'}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center justify-center space-x-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
            <span>Annulla</span>
          </button>
        </div>
      </form>

      {showLocationPicker && (
        <LocationPicker
          onLocationSelect={handleLocationSelect}
          onClose={() => setShowLocationPicker(false)}
          initialLocation={formData.location}
        />
      )}
    </div>
  );
};

export default AddPostForm;