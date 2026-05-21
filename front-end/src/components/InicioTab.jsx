import React from 'react';
import { Heart, RefreshCw } from 'lucide-react';

export default function InicioTab({ randomJoke, isFavorited, toggleFavorite, fetchRandomJoke, loading }) {
  if (!randomJoke) return <div className="text-center py-16"><RefreshCw className="w-12 h-12 text-violet-500 animate-spin mx-auto mb-4" /><p className="text-white/60">Carregando piada...</p></div>;
  const isSingle = randomJoke.type === 'single';
  return (
    <div className="space-y-6">
      <div className="glass-panel p-8 md:p-10 rounded-3xl border border-white/10 hover:border-violet-500/20 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/10 rounded-full filter blur-3xl group-hover:bg-violet-600/20 transition-all duration-500"></div>
        <div className="flex justify-between items-center mb-6">
          <span className="bg-violet-500/20 text-violet-300 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full border border-violet-500/30">{randomJoke.category}</span>
          <span className="text-white/40 text-xs">Externa • ID #{randomJoke.id}</span>
        </div>
        {isSingle ? (
          <p className="text-xl md:text-2xl text-white font-semibold leading-relaxed mb-6">{randomJoke.joke}</p>
        ) : (
          <div className="space-y-4 mb-6">
            <p className="text-xl md:text-2xl text-violet-100 font-extrabold leading-relaxed flex gap-2">🗣️ {randomJoke.setup}</p>
            <p className="text-xl md:text-2xl text-emerald-300 font-semibold leading-relaxed pl-5 border-l-3 border-emerald-500/40">💡 {randomJoke.delivery}</p>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-white/5 relative z-10">
          <button onClick={() => toggleFavorite(randomJoke)} className={`flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm border cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99] ${isFavorited ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-600/25 hover:bg-rose-500' : 'bg-white/5 border-white/10 text-white hover:bg-white/10'}`}><Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} /><span>{isFavorited ? 'Remover dos Favoritos' : 'Salvar nos Favoritos'}</span></button>
          <button onClick={fetchRandomJoke} disabled={loading} className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-violet-600/20 cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99]"><RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /><span>Buscar Outra Piada</span></button>
        </div>
      </div>
    </div>
  );
}
