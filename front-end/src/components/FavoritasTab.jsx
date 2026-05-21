import React from 'react';
import { Heart, Send, Trash2 } from 'lucide-react';

export default function FavoritasTab({ favoritesList, setFavoritesList, handleUpdateComment, toggleFavorite, setActiveTab }) {
  if (favoritesList.length === 0) return <div className="glass-panel p-12 rounded-2xl border border-white/5 text-center text-white/50"><Heart className="w-10 h-10 text-rose-500/40 mx-auto mb-3 animate-pulse" /><p className="text-sm">Você ainda não favoritou nenhuma piada da API.</p><button onClick={() => setActiveTab('inicio')} className="text-violet-400 font-semibold text-xs mt-2 hover:underline cursor-pointer">Voltar ao início para explorar</button></div>;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5">
        {favoritesList.map((fav) => (
          <div key={fav.id} className="glass-panel p-6 rounded-2xl border border-white/10 hover:border-violet-500/20 transition-all flex flex-col justify-between gap-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full filter blur-xl"></div>
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="bg-rose-500/10 text-rose-300 text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full border border-rose-500/20">{fav.categoria}</span>
                <span className="text-[10px] text-white/30">Externa • ID #{fav.joke_id}</span>
              </div>
              {fav.tipo === 'single' ? <p className="text-sm text-white font-medium leading-relaxed whitespace-pre-wrap">{fav.piada}</p> : (
                <div className="space-y-2">
                  <p className="text-sm text-violet-100 font-bold leading-relaxed">🗣️ {fav.setup}</p>
                  <p className="text-sm text-emerald-300 font-medium leading-relaxed pl-3 border-l border-emerald-500/30">💡 {fav.delivery}</p>
                </div>
              )}
            </div>
            <div className="p-4 rounded-xl bg-black/30 border border-white/5 space-y-2 relative z-10">
              <label className="block text-[10px] uppercase font-bold tracking-widest text-violet-400">Minha Nota / Comentário Pessoal (CRUD)</label>
              <div className="flex gap-2 items-end">
                <textarea rows="1" placeholder="Escreva um comentário..." className="flex-1 px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-violet-500 min-h-[36px]" value={fav.comentario || ''} onChange={(e) => {
                  const val = e.target.value;
                  setFavoritesList(prev => prev.map(item => item.id === fav.id ? { ...item, comentario: val } : item));
                }} />
                <button onClick={() => handleUpdateComment(fav.id, fav.comentario)} className="px-3.5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-md flex items-center justify-center flex-shrink-0"><Send className="w-3.5 h-3.5" /></button>
              </div>
            </div>
            <div className="flex justify-end pt-3 border-t border-white/5 relative z-10">
              <button onClick={() => toggleFavorite({ id: fav.joke_id })} className="flex items-center gap-1.5 px-3 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/15 text-rose-400 hover:text-rose-300 text-xs font-bold rounded-lg cursor-pointer"><Trash2 className="w-3.5 h-3.5" /><span>Remover dos Favoritos</span></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
