import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-6">
      <div className="text-center">
        <p className="text-sm font-semibold text-orange-600">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
          Pagina non trovata
        </h1>
        <p className="mt-2 text-gray-600">
          La risorsa che stai cercando non esiste o è stata spostata.
        </p>

        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center rounded-lg bg-orange-600 px-4 py-2 text-white hover:bg-orange-700"
          >
            Torna alla Home
          </Link>
        </div>
      </div>
    </div>
  );
}
