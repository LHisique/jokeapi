import React from 'react';
import { Search, RefreshCw, Heart } from 'lucide-react';

export default function PesquisarTab({ searchTerm, setSearchTerm, searchResult, searchJokes, favoritesList, toggleFavorite, loading }) {
  return (
    <div className="space-y-6">
      <form onSubmit={searchJokes} className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
          <input type="text" required placeholder="Pesquise piadas... (ex: programmer, computer, etc.)" className="w-full pl-12 pr-4 py-3.5 rounded-2xl glass-input text-sm font-medium" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <button type="submit" disabled={loading} className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg cursor-pointer flex items-center gap-2">
          {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}<span>Pesquisar</span>
        </button>
      </form>
      {searchResult === null ? (
        <div className="glass-panel p-8 rounded-2xl border border-white/5 text-center text-white/50"><p className="text-sm">Digite uma palavra-chave para buscar piadas filtradas da JokeAPI externa.</p></div>
      ) : searchResult.length === 0 ? (
        <div className="glass-panel p-8 rounded-2xl border border-white/5 text-center text-white/50"><p className="text-sm font-semibold">Nenhuma piada encontrada.</p><p className="text-xs text-white/35 mt-1">Busque em inglês por termos como "programmer", "code", "cat" ou "music".</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {searchResult.map((joke, index) => {
            const isFav = favoritesList.some(fav => fav.joke_id === joke.id);
            return (
              <div key={index} className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-violet-500/20 transition-all flex flex-col justify-between group">
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="bg-violet-500/10 text-violet-300 text-[10px] uppercase font-bold px-2.5 py-1 rounded-full border border-violet-500/20">{joke.category}</span>
                    <span className="text-[10px] text-white/30">ID #{joke.id}</span>
                  </div>
                  {joke.type === 'single' ? <p className="text-sm text-white leading-relaxed font-medium mb-4">{joke.joke}</p> : (
                    <div className="space-y-2 mb-4">
                      <p className="text-sm text-violet-100 font-semibold">🗣️ {joke.setup}</p>
                      <p className="text-sm text-emerald-300 font-medium pl-3 border-l border-emerald-500/30">💡 {joke.delivery}</p>
                    </div>
                  )}
                </div>
                <button onClick={() => toggleFavorite(joke)} className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold border cursor-pointer ${isFav ? 'bg-rose-500/20 border-rose-500/30 text-rose-300' : 'bg-white/5 border-white/10 text-white/80'}`}><Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current text-rose-400' : ''}`} /><span>{isFav ? 'Remover' : 'Salvar nos Favoritos'}</span></button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
