import React from 'react';
import { Plus, BookOpen, Edit2, Trash2, RefreshCw } from 'lucide-react';
import './MinhasPiadas.css';

const EMPTY_JOKE = { id: null, titulo: '', texto: '', categoria: 'Geral' };

export default function MinhasPiadas({ myJokes, showJokeModal, setShowJokeModal, jokeForm, setJokeForm, handleJokeSubmit, handleEditJokeClick, handleDeleteJoke, loading }) {
  const openNewJokeModal = () => {
    setJokeForm(EMPTY_JOKE);
    setShowJokeModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-sm text-white/50">Você tem {myJokes.length} piadas criadas localmente.</p>
        <button onClick={openNewJokeModal} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs shadow-lg cursor-pointer transition-all">
          <Plus className="w-4 h-4" /><span>Criar Nova Piada</span>
        </button>
      </div>

      {myJokes.length === 0 ? (
        <div className="empty-state">
          <BookOpen className="w-10 h-10 text-violet-500/40 mx-auto mb-3" />
          <p className="text-sm">Você ainda não criou nenhuma piada personalizada.</p>
          <button onClick={openNewJokeModal} className="btn-link text-xs mt-2">Clique aqui para começar</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myJokes.map((joke) => (
            <div key={joke.id} className="joke-card-sm">
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="badge-green">{joke.categoria || 'Geral'}</span>
                  <span className="joke-id">Local • #{joke.id}</span>
                </div>
                <h4 className="text-sm font-bold text-white mb-2">{joke.titulo}</h4>
                <p className="text-xs text-white/70 leading-relaxed mb-4 whitespace-pre-wrap">{joke.texto}</p>
              </div>
              <div className="flex gap-2 pt-3 border-t border-white/5 mt-auto relative z-10">
                <button onClick={() => handleEditJokeClick(joke)} className="btn-secondary">
                  <Edit2 className="w-3.5 h-3.5" /><span>Editar</span>
                </button>
                <button onClick={() => handleDeleteJoke(joke.id)} className="btn-danger-sm">
                  <Trash2 className="w-3.5 h-3.5" /><span>Excluir</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showJokeModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-violet-400" />
              <span>{jokeForm.id ? 'Editar Piada' : 'Criar Piada'}</span>
            </h3>
            <form onSubmit={handleJokeSubmit} className="space-y-4">
              <div>
                <label className="form-label">Título</label>
                <input type="text" required placeholder="Título..." className="glass-input" value={jokeForm.titulo} onChange={(e) => setJokeForm({ ...jokeForm, titulo: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Categoria</label>
                <select className="glass-input bg-[#0f1423]" value={jokeForm.categoria} onChange={(e) => setJokeForm({ ...jokeForm, categoria: e.target.value })}>
                  <option value="Geral">Geral</option>
                  <option value="Programador">Programador</option>
                  <option value="Animais">Animais</option>
                  <option value="Tiozão">Tiozão</option>
                  <option value="Outros">Outros</option>
                </select>
              </div>
              <div>
                <label className="form-label">Texto</label>
                <textarea required rows="4" placeholder="Corpo da piada..." className="glass-input resize-none" value={jokeForm.texto} onChange={(e) => setJokeForm({ ...jokeForm, texto: e.target.value })} />
              </div>
              <div className="flex gap-3 pt-4 border-t border-white/5">
                <button type="button" onClick={() => setShowJokeModal(false)} className="btn-cancel">Cancelar</button>
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading && <RefreshCw className="w-4 h-4 animate-spin" />}<span>Salvar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
