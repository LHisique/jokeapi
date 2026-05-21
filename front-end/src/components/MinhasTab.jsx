import React from 'react';
import { Plus, BookOpen, Edit2, Trash2, RefreshCw } from 'lucide-react';

export default function MinhasTab({ myJokes, showJokeModal, setShowJokeModal, jokeForm, setJokeForm, handleJokeSubmit, handleEditJokeClick, handleDeleteJoke, loading }) {
  const initJoke = () => setJokeForm({ id: null, titulo: '', texto: '', categoria: 'Geral' });
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-sm text-white/50">Você tem {myJokes.length} piadas criadas localmente.</p>
        <button onClick={() => { initJoke(); setShowJokeModal(true); }} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs shadow-lg cursor-pointer transition-all"><Plus className="w-4 h-4" /><span>Criar Nova Piada</span></button>
      </div>
      {myJokes.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl border border-white/5 text-center text-white/50">
          <BookOpen className="w-10 h-10 text-violet-500/40 mx-auto mb-3" />
          <p className="text-sm">Você ainda não criou nenhuma piada personalizada.</p>
          <button onClick={() => { initJoke(); setShowJokeModal(true); }} className="text-violet-400 font-semibold text-xs mt-2 hover:underline cursor-pointer">Clique aqui para começar</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myJokes.map((joke) => (
            <div key={joke.id} className="glass-panel p-5 rounded-2xl border border-white/10 hover:border-violet-500/20 transition-all flex flex-col justify-between relative overflow-hidden">
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="bg-emerald-500/10 text-emerald-300 text-[10px] uppercase font-bold px-2.5 py-1 rounded-full border border-emerald-500/20">{joke.categoria || 'Geral'}</span>
                  <span className="text-[10px] text-white/30">Local • #{joke.id}</span>
                </div>
                <h4 className="text-sm font-bold text-white mb-2">{joke.titulo}</h4>
                <p className="text-xs text-white/70 leading-relaxed mb-4 whitespace-pre-wrap">{joke.texto}</p>
              </div>
              <div className="flex gap-2 pt-3 border-t border-white/5 mt-auto relative z-10">
                <button onClick={() => handleEditJokeClick(joke)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-violet-600/10 hover:bg-violet-600/20 text-violet-300 text-xs font-semibold cursor-pointer"><Edit2 className="w-3.5 h-3.5" /><span>Editar</span></button>
                <button onClick={() => handleDeleteJoke(joke.id)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold cursor-pointer"><Trash2 className="w-3.5 h-3.5" /><span>Excluir</span></button>
              </div>
            </div>
          ))}
        </div>
      )}
      {showJokeModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex justify-center items-center p-4">
          <div className="w-full max-w-lg glass-panel rounded-3xl border border-white/10 p-6 md:p-8 relative">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><BookOpen className="w-5 h-5 text-violet-400" /><span>{jokeForm.id ? 'Editar Piada' : 'Criar Piada'}</span></h3>
            <form onSubmit={handleJokeSubmit} className="space-y-4">
              <div>
                <label className="block text-white/70 text-xs font-bold mb-2">Título</label>
                <input type="text" required placeholder="Título..." className="w-full px-4 py-3 rounded-xl glass-input text-sm" value={jokeForm.titulo} onChange={(e) => setJokeForm({ ...jokeForm, titulo: e.target.value })} />
              </div>
              <div>
                <label className="block text-white/70 text-xs font-bold mb-2">Categoria</label>
                <select className="w-full px-4 py-3 rounded-xl glass-input text-sm bg-[#0f1423]" value={jokeForm.categoria} onChange={(e) => setJokeForm({ ...jokeForm, categoria: e.target.value })}>
                  <option value="Geral">Geral</option><option value="Programador">Programador</option><option value="Animais">Animais</option><option value="Tiozão">Tiozão</option><option value="Outros">Outros</option>
                </select>
              </div>
              <div>
                <label className="block text-white/70 text-xs font-bold mb-2">Texto</label>
                <textarea required rows="4" placeholder="Corpo da piada..." className="w-full px-4 py-3 rounded-xl glass-input text-sm resize-none" value={jokeForm.texto} onChange={(e) => setJokeForm({ ...jokeForm, texto: e.target.value })} />
              </div>
              <div className="flex gap-3 pt-4 border-t border-white/5">
                <button type="button" onClick={() => setShowJokeModal(false)} className="flex-1 py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold text-sm cursor-pointer">Cancelar</button>
                <button type="submit" disabled={loading} className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm cursor-pointer flex items-center justify-center gap-1.5">{loading && <RefreshCw className="w-4 h-4 animate-spin" />}<span>Salvar</span></button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
