import React from 'react';
import { RefreshCw } from 'lucide-react';
import './PiadaAleatoria.css';

export default function PiadaAleatoria({ randomJoke, fetchRandomJoke, loading }) {
  if (!randomJoke) return <div className="text-center py-16"><RefreshCw className="w-12 h-12 text-violet-500 animate-spin mx-auto mb-4" /><p className="text-white/60">Carregando piada...</p></div>;
  
  const isSingle = randomJoke.type === 'single';
  
  return (
    <div className="space-y-6">
      <div className="joke-card-hero">
        <div className="joke-card-hero-blur"></div>
        <div className="flex justify-between items-center mb-6">
          <span className="badge-purple">{randomJoke.category}</span>
          <span className="joke-id">Externa • ID #{randomJoke.id}</span>
        </div>
        
        {isSingle ? (
          <p className="joke-single-text">{randomJoke.joke}</p>
        ) : (
          <div className="space-y-4 mb-6">
            <p className="joke-setup">🗣️ {randomJoke.setup}</p>
            <p className="joke-delivery">💡 {randomJoke.delivery}</p>
          </div>
        )}
        
        <div className="flex justify-center pt-6 border-t border-white/5 relative z-10">
          <button onClick={fetchRandomJoke} disabled={loading} className="btn-primary-inline">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Buscar Outra Piada Aleatória</span>
          </button>
        </div>
      </div>
    </div>
  );
}
