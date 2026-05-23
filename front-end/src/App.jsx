import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { RefreshCw } from 'lucide-react';
import MenuLateral from './components/MenuLateral';
import PiadaAleatoria from './components/PiadaAleatoria';
import MinhasPiadas from './components/MinhasPiadas';
import Login from './components/Login';
import './App.css';

const DEFAULT_API_URL = "http://localhost/jokeapi/back-end/api.php";

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('jokeapi_user')));
  const [apiUrl, setApiUrl] = useState(() => localStorage.getItem('jokeapi_url') || DEFAULT_API_URL);
  const [apiConnected, setApiConnected] = useState(null);
  const [activeTab, setActiveTab] = useState('inicio');
  const [loading, setLoading] = useState(false);

  const [randomJoke, setRandomJoke] = useState(null);
  const [myJokes, setMyJokes] = useState([]);
  const [showJokeModal, setShowJokeModal] = useState(false);
  const [jokeForm, setJokeForm] = useState({ id: null, titulo: '', texto: '', categoria: 'Geral' });

  useEffect(() => {
    localStorage.setItem('jokeapi_url', apiUrl);
    checkApiConnection();
  }, [apiUrl]);

  const checkApiConnection = async () => {
    try {
      const r = await axios.get(`${apiUrl}?action=status`);
      setApiConnected(r.data?.status === 'ok');
    } catch {
      setApiConnected(false);
    }
  };

  const fetchRandomJoke = useCallback(async () => {
    setLoading(true);
    try {
      const r = await axios.get("https://v2.jokeapi.dev/joke/Any?blacklistFlags=nsfw,racist,sexist,explicit");
      if (r.data && !r.data.error) setRandomJoke(r.data);
    } catch {
      alert('Falha ao buscar piada externa.');
    }
    setLoading(false);
  }, []);

  const fetchCustomJokes = useCallback(async () => {
    if (!user) return;
    try {
      const r = await axios.get(`${apiUrl}?action=list_custom_jokes&usuario_id=${user.id}`);
      if (r.data?.status === 'success') setMyJokes(r.data.data);
    } catch (e) {
      console.error(e);
    }
  }, [user, apiUrl]);

  useEffect(() => {
    if (!user) return;
    fetchCustomJokes();
    fetchRandomJoke();
  }, [user, fetchCustomJokes, fetchRandomJoke]);

  const handleJokeSubmit = async (e) => {
    e.preventDefault();
    if (!jokeForm.titulo.trim() || !jokeForm.texto.trim()) return alert('Preencha todos os campos.');
    setLoading(true);
    try {
      if (jokeForm.id) {
        await axios.put(`${apiUrl}?action=update_custom_joke`, { ...jokeForm, usuario_id: user.id });
        setMyJokes(p => p.map(j => j.id === jokeForm.id ? { ...j, ...jokeForm } : j));
      } else {
        await axios.post(`${apiUrl}?action=create_custom_joke`, { ...jokeForm, usuario_id: user.id });
        fetchCustomJokes();
      }
      setShowJokeModal(false);
    } catch {
      alert('Erro ao salvar piada.');
    }
    setLoading(false);
  };

  const handleEditJokeClick = (j) => {
    setJokeForm({ id: j.id, titulo: j.titulo, texto: j.texto, categoria: j.categoria || 'Geral' });
    setShowJokeModal(true);
  };

  const handleDeleteJoke = async (id) => {
    if (!window.confirm("Excluir piada?")) return;
    try {
      await axios.delete(`${apiUrl}?action=delete_custom_joke&id=${id}&usuario_id=${user.id}`);
      setMyJokes(p => p.filter(j => j.id !== id));
    } catch {
      alert('Erro ao excluir piada.');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('jokeapi_user');
    setRandomJoke(null);
    setMyJokes([]);
    setActiveTab('inicio');
  };

  if (!user) {
    return (
      <div className="login-bg">
        <div className="login-blur"></div>
        <Login setUser={setUser} apiUrl={apiUrl} setApiUrl={setApiUrl} checkApiConnection={checkApiConnection} />
      </div>
    );
  }

  return (
    <div className="layout-root">
      <MenuLateral user={user} activeTab={activeTab} setActiveTab={setActiveTab} apiConnected={apiConnected} handleLogout={handleLogout} />
      <main className="main-area">
        <header className="top-header">
          <h1 className="page-title">
            {activeTab === 'inicio' && '🎭 Piada Aleatória'}
            {activeTab === 'minhas' && '📝 Minhas Piadas'}
          </h1>
          {loading && <div className="flex items-center gap-2 bg-violet-600/20 border border-violet-500/30 text-violet-300 px-3 py-1.5 rounded-full text-xs font-semibold animate-pulse"><RefreshCw className="w-3.5 h-3.5 animate-spin" /><span>Carregando...</span></div>}
        </header>
        <div className="content-wrapper">
          {activeTab === 'inicio' && <PiadaAleatoria randomJoke={randomJoke} fetchRandomJoke={fetchRandomJoke} loading={loading} />}
          {activeTab === 'minhas' && <MinhasPiadas myJokes={myJokes} showJokeModal={showJokeModal} setShowJokeModal={setShowJokeModal} jokeForm={jokeForm} setJokeForm={setJokeForm} handleJokeSubmit={handleJokeSubmit} handleEditJokeClick={handleEditJokeClick} handleDeleteJoke={handleDeleteJoke} loading={loading} />}
        </div>
        <footer className="footer-area"><p>© {new Date().getFullYear()} JokeAPI - Todos os direitos reservados. Feito com ❤️ usando React & PHP.</p></footer>
      </main>
    </div>
  );
}
