import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Smile, RefreshCw, CheckCircle2, AlertCircle, Settings } from 'lucide-react';
import Sidebar from './components/Sidebar';
import InicioTab from './components/InicioTab';
import PesquisarTab from './components/PesquisarTab';
import MinhasTab from './components/MinhasTab';
import FavoritasTab from './components/FavoritasTab';
import QuemSomosTab from './components/QuemSomosTab';

const DEFAULT_API_URL = "http://localhost/jokeapi/back-end/api.php";

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('jokeapi_user')));
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ nome: '', email: '', senha: '' });
  const [apiUrl, setApiUrl] = useState(() => localStorage.getItem('jokeapi_url') || DEFAULT_API_URL);
  const [showSettings, setShowSettings] = useState(false);
  const [apiConnected, setApiConnected] = useState(null);
  const [activeTab, setActiveTab] = useState('inicio');
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const [randomJoke, setRandomJoke] = useState(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoritesList, setFavoritesList] = useState([]);
  const [myJokes, setMyJokes] = useState([]);
  const [showJokeModal, setShowJokeModal] = useState(false);
  const [jokeForm, setJokeForm] = useState({ id: null, titulo: '', texto: '', categoria: 'Geral' });
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResult, setSearchResult] = useState(null);

  useEffect(() => { localStorage.setItem('jokeapi_url', apiUrl); checkApiConnection(); }, [apiUrl]);
  useEffect(() => {
    if (user) { fetchCustomJokes(); fetchFavoriteJokes(); if (!randomJoke) fetchRandomJoke(); }
  }, [user]);
  useEffect(() => { if (alert) { const t = setTimeout(() => setAlert(null), 5000); return () => clearTimeout(t); } }, [alert]);

  const showAlert = (type, message) => setAlert({ type, message });
  const checkApiConnection = async () => {
    try { const r = await axios.get(`${apiUrl}?action=status`); setApiConnected(r.data?.status === 'ok'); } catch { setApiConnected(false); }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      if (authMode === 'register') {
        await axios.post(`${apiUrl}?action=register`, authForm);
        showAlert('success', 'Cadastro realizado! Faça login.'); setAuthMode('login');
      } else {
        const r = await axios.post(`${apiUrl}?action=login`, authForm);
        if (r.data?.status === 'success') {
          setUser(r.data.data); localStorage.setItem('jokeapi_user', JSON.stringify(r.data.data));
          showAlert('success', `Bem-vindo, ${r.data.data.nome}!`);
        }
      }
    } catch (err) { showAlert('error', err.response?.data?.message || "Erro na autenticação."); }
    setLoading(false);
  };

  const handleLogout = () => {
    setUser(null); localStorage.removeItem('jokeapi_user');
    setRandomJoke(null); setFavoritesList([]); setMyJokes([]); setSearchResult(null); setSearchTerm(''); setActiveTab('inicio');
    showAlert('success', 'Você saiu da conta.');
  };

  const fetchRandomJoke = async () => {
    setLoading(true);
    try {
      const r = await axios.get("https://v2.jokeapi.dev/joke/Any?blacklistFlags=nsfw,racist,sexist,explicit");
      if (r.data && !r.data.error) { setRandomJoke(r.data); setIsFavorited(favoritesList.some(f => f.joke_id === r.data.id)); }
    } catch { showAlert('error', 'Falha ao buscar piada externa.'); }
    setLoading(false);
  };

  const searchJokes = async (e) => {
    if (e) e.preventDefault(); if (!searchTerm.trim()) return;
    setLoading(true);
    try {
      const r = await axios.get(`https://v2.jokeapi.dev/joke/Any?blacklistFlags=nsfw,racist,sexist,explicit&contains=${encodeURIComponent(searchTerm)}&amount=10`);
      setSearchResult(r.data?.error ? [] : r.data?.jokes || [r.data]);
    } catch { setSearchResult([]); showAlert('error', 'Falha ao pesquisar.'); }
    setLoading(false);
  };

  const fetchFavoriteJokes = async () => {
    try { const r = await axios.get(`${apiUrl}?action=list_favorite_jokes&usuario_id=${user.id}`); if (r.data?.status === 'success') setFavoritesList(r.data.data); } catch (e) { console.error(e); }
  };

  const toggleFavorite = async (jToFav) => {
    const exist = favoritesList.find(f => f.joke_id === jToFav.id);
    if (exist) {
      try {
        await axios.delete(`${apiUrl}?action=remove_favorite_joke&id=${exist.id}&usuario_id=${user.id}`);
        showAlert('success', 'Removida dos favoritos.'); setFavoritesList(p => p.filter(f => f.id !== exist.id)); setIsFavorited(false);
      } catch { showAlert('error', 'Erro ao remover.'); }
      return;
    }
    const pay = {
      usuario_id: user.id, joke_id: jToFav.id, tipo: jToFav.type, categoria: jToFav.category,
      setup: jToFav.type === 'twopart' ? jToFav.setup : null, delivery: jToFav.type === 'twopart' ? jToFav.delivery : null,
      piada: jToFav.type === 'single' ? jToFav.joke : null, comentario: ''
    };
    try {
      const r = await axios.post(`${apiUrl}?action=add_favorite_joke`, pay);
      if (r.data?.status === 'success') { showAlert('success', 'Salva nos favoritos!'); fetchFavoriteJokes(); setIsFavorited(true); }
    } catch (err) { showAlert('error', err.response?.data?.message || 'Erro ao favoritar.'); }
  };

  const handleUpdateComment = async (favId, comment) => {
    try {
      const r = await axios.put(`${apiUrl}?action=update_favorite_comment`, { id: favId, usuario_id: user.id, comentario: comment });
      if (r.data?.status === 'success') { showAlert('success', 'Nota salva!'); setFavoritesList(p => p.map(f => f.id === favId ? { ...f, comentario: comment } : f)); }
    } catch { showAlert('error', 'Erro ao salvar.'); }
  };

  const fetchCustomJokes = async () => {
    try { const r = await axios.get(`${apiUrl}?action=list_custom_jokes&usuario_id=${user.id}`); if (r.data?.status === 'success') setMyJokes(r.data.data); } catch (e) { console.error(e); }
  };

  const handleJokeSubmit = async (e) => {
    e.preventDefault(); if (!jokeForm.titulo.trim() || !jokeForm.texto.trim()) return showAlert('error', 'Preencha todos os campos.');
    setLoading(true);
    try {
      if (jokeForm.id) {
        await axios.put(`${apiUrl}?action=update_custom_joke`, { ...jokeForm, usuario_id: user.id });
        showAlert('success', 'Piada atualizada!'); setMyJokes(p => p.map(j => j.id === jokeForm.id ? { ...j, ...jokeForm } : j));
      } else {
        await axios.post(`${apiUrl}?action=create_custom_joke`, { ...jokeForm, usuario_id: user.id });
        showAlert('success', 'Piada criada!'); fetchCustomJokes();
      }
      setShowJokeModal(false);
    } catch { showAlert('error', 'Erro ao salvar.'); }
    setLoading(false);
  };

  const handleEditJokeClick = (j) => {
    setJokeForm({ id: j.id, titulo: j.titulo, texto: j.texto, categoria: j.categoria || 'Geral' }); setShowJokeModal(true);
  };

  const handleDeleteJoke = async (id) => {
    if (!window.confirm("Excluir piada?")) return;
    try {
      await axios.delete(`${apiUrl}?action=delete_custom_joke&id=${id}&usuario_id=${user.id}`);
      showAlert('success', 'Piada excluída.'); setMyJokes(p => p.filter(j => j.id !== id));
    } catch { showAlert('error', 'Erro ao excluir.'); }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden bg-radial from-[#1e1035] via-[#0b0f19] to-[#0b0f19]">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full filter blur-3xl opacity-50 animate-pulse"></div>
        {alert && (
          <div className={`fixed top-5 right-5 max-w-sm flex items-center gap-3 p-4 rounded-xl border shadow-2xl z-50 transition-all ${alert.type === 'success' ? 'bg-emerald-950/90 text-emerald-200 border-emerald-500/50' : 'bg-rose-950/90 text-rose-200 border-rose-500/50'}`}>
            {alert.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="text-sm font-medium">{alert.message}</span>
          </div>
        )}
        <div className="w-full max-w-md glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl relative z-10">
          <div className="text-center mb-8">
            <div className="inline-flex p-4 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-500 text-white mb-4"><Smile className="w-8 h-8" /></div>
            <h1 className="text-3xl font-extrabold text-white bg-gradient-to-r from-white via-violet-200 to-indigo-300 bg-clip-text text-transparent">JokeAPI Portal</h1>
            <p className="text-white/60 text-sm mt-2">{authMode === 'login' ? 'Faça login para dar boas risadas' : 'Crie sua conta para começar'}</p>
          </div>
          <form onSubmit={handleAuthSubmit} className="space-y-5">
            {authMode === 'register' && (
              <div>
                <label className="block text-white/70 text-xs font-semibold uppercase mb-2">Nome Completo</label>
                <input type="text" required placeholder="Seu nome" className="w-full px-4 py-3 rounded-xl glass-input text-sm" value={authForm.nome} onChange={(e) => setAuthForm({ ...authForm, nome: e.target.value })} />
              </div>
            )}
            <div>
              <label className="block text-white/70 text-xs font-semibold uppercase mb-2">Endereço de E-mail</label>
              <input type="email" required placeholder="nome@exemplo.com" className="w-full px-4 py-3 rounded-xl glass-input text-sm" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} />
            </div>
            <div>
              <label className="block text-white/70 text-xs font-semibold uppercase mb-2">Senha</label>
              <input type="password" required placeholder="••••••••" className="w-full px-4 py-3 rounded-xl glass-input text-sm" value={authForm.senha} onChange={(e) => setAuthForm({ ...authForm, senha: e.target.value })} />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all">
              {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
              {authMode === 'login' ? 'Entrar na Conta' : 'Criar minha Conta'}
            </button>
          </form>
          <div className="mt-6 text-center text-sm text-white/50">
            {authMode === 'login' ? <p>Não tem uma conta? <button onClick={() => setAuthMode('register')} className="text-violet-400 font-semibold cursor-pointer underline">Cadastre-se</button></p> : <p>Já tem cadastro? <button onClick={() => setAuthMode('login')} className="text-violet-400 font-semibold cursor-pointer underline">Fazer Login</button></p>}
          </div>
          <div className="mt-8 pt-6 border-t border-white/5 flex flex-col items-center">
            <button onClick={() => setShowSettings(!showSettings)} className="flex items-center gap-2 text-xs text-white/40 hover:text-white/70 transition-colors"><Settings className="w-3.5 h-3.5" /><span>Configurações do Servidor Backend</span></button>
            {showSettings && (
              <div className="w-full mt-3 p-3 bg-black/30 rounded-xl border border-white/5 space-y-3">
                <input type="text" className="w-full text-xs px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white/80 focus:outline-none" value={apiUrl} onChange={(e) => setApiUrl(e.target.value)} />
                <button onClick={checkApiConnection} className="w-full py-1.5 text-xs bg-white/5 hover:bg-white/10 text-white rounded-lg transition-all">Testar Conexão</button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#0b0f19]">
      {alert && (
        <div className={`fixed top-5 right-5 max-w-sm flex items-center gap-3 p-4 rounded-xl border shadow-2xl z-50 transition-all ${alert.type === 'success' ? 'bg-emerald-950/90 text-emerald-200 border-emerald-500/50' : 'bg-rose-950/90 text-rose-200 border-rose-500/50'}`}>
          {alert.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="text-sm font-medium">{alert.message}</span>
        </div>
      )}
      <Sidebar user={user} activeTab={activeTab} setActiveTab={setActiveTab} favoritesCount={favoritesList.length} apiConnected={apiConnected} handleLogout={handleLogout} />
      <main className="flex-1 flex flex-col min-h-screen relative z-10 overflow-x-hidden">
        <header className="p-6 md:p-8 flex items-center justify-between border-b border-white/10 bg-[#0d1222]/80 backdrop-blur-md sticky top-0 z-20">
          <h1 className="text-xl md:text-2xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
            {activeTab === 'inicio' && '🎭 Piada do Dia'}
            {activeTab === 'pesquisar' && '🔍 Pesquisar na JokeAPI'}
            {activeTab === 'minhas' && '📝 Minhas Piadas (CRUD)'}
            {activeTab === 'favoritas' && '❤️ Piadas Favoritas (CRUD)'}
            {activeTab === 'quemsomos' && '👥 Quem Somos'}
          </h1>
          {loading && <div className="flex items-center gap-2 bg-violet-600/20 border border-violet-500/30 text-violet-300 px-3 py-1.5 rounded-full text-xs font-semibold animate-pulse"><RefreshCw className="w-3.5 h-3.5 animate-spin" /><span>Carregando...</span></div>}
        </header>
        <div className="flex-1 p-6 md:p-8 relative z-10 max-w-5xl w-full mx-auto">
          {activeTab === 'inicio' && <InicioTab randomJoke={randomJoke} isFavorited={isFavorited} toggleFavorite={toggleFavorite} fetchRandomJoke={fetchRandomJoke} loading={loading} />}
          {activeTab === 'pesquisar' && <PesquisarTab searchTerm={searchTerm} setSearchTerm={setSearchTerm} searchResult={searchResult} searchJokes={searchJokes} favoritesList={favoritesList} toggleFavorite={toggleFavorite} loading={loading} />}
          {activeTab === 'minhas' && <MinhasTab myJokes={myJokes} showJokeModal={showJokeModal} setShowJokeModal={setShowJokeModal} jokeForm={jokeForm} setJokeForm={setJokeForm} handleJokeSubmit={handleJokeSubmit} handleEditJokeClick={handleEditJokeClick} handleDeleteJoke={handleDeleteJoke} loading={loading} />}
          {activeTab === 'favoritas' && <FavoritasTab favoritesList={favoritesList} setFavoritesList={setFavoritesList} handleUpdateComment={handleUpdateComment} toggleFavorite={toggleFavorite} setActiveTab={setActiveTab} />}
          {activeTab === 'quemsomos' && <QuemSomosTab />}
        </div>
        <footer className="py-6 border-t border-white/10 text-center text-xs text-white/30 relative z-10 bg-slate-950/20"><p>© {new Date().getFullYear()} JokeAPI - Todos os direitos reservados. Feito com ❤️ usando React & PHP.</p></footer>
      </main>
    </div>
  );
}
