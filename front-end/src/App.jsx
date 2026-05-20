import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Smile, Search, BookOpen, Heart, User, LogOut, 
  Plus, Edit2, Trash2, RefreshCw, Send, CheckCircle2, 
  AlertCircle, ChevronRight, HelpCircle, Eye, Settings,
  Database
} from 'lucide-react';

// URL Padrão da API PHP (Apropriado para ambientes de desenvolvimento locais como XAMPP)
const DEFAULT_API_URL = "http://localhost/jokeapi/back-end/api.php";

export default function App() {
  // --- Estados do Usuário e Sessão ---
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('jokeapi_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [authMode, setAuthMode] = useState('login'); // 'login' ou 'register'
  const [authForm, setAuthForm] = useState({ nome: '', email: '', senha: '' });
  
  // --- Configurações da API ---
  const [apiUrl, setApiUrl] = useState(() => {
    return localStorage.getItem('jokeapi_url') || DEFAULT_API_URL;
  });
  const [showSettings, setShowSettings] = useState(false);
  const [apiConnected, setApiConnected] = useState(null); // null, true, false

  // --- Estados do App ---
  const [activeTab, setActiveTab] = useState('inicio');
  const [alert, setAlert] = useState(null); // { type: 'success'|'error', message: '' }
  const [loading, setLoading] = useState(false);

  // --- Estados da Aba Início (Piada Aleatória) ---
  const [randomJoke, setRandomJoke] = useState(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoritesList, setFavoritesList] = useState([]);

  // --- Estados da Aba Pesquisar ---
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResult, setSearchResult] = useState(null); // null (não buscado), [] (sem resultados) ou array
  
  // --- Estados da Aba Minhas Piadas (CRUD) ---
  const [myJokes, setMyJokes] = useState([]);
  const [showJokeModal, setShowJokeModal] = useState(false);
  const [jokeForm, setJokeForm] = useState({ id: null, titulo: '', texto: '', categoria: 'Geral' });

  // --- Efeitos Colaterais ---
  // Salvar URL da API no LocalStorage ao mudar
  useEffect(() => {
    localStorage.setItem('jokeapi_url', apiUrl);
    checkApiConnection();
  }, [apiUrl]);

  // Carregar dados iniciais quando logar
  useEffect(() => {
    if (user) {
      fetchCustomJokes();
      fetchFavoriteJokes();
      if (!randomJoke) {
        fetchRandomJoke();
      }
    }
  }, [user]);

  // Alerta temporário autodescartável
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  // --- Funções Auxiliares de Alerta ---
  const showAlert = (type, message) => {
    setAlert({ type, message });
  };

  // --- Conexão e Validação da API Backend ---
  const checkApiConnection = async () => {
    try {
      const response = await axios.get(`${apiUrl}?action=status`);
      if (response.data && response.data.status === 'ok') {
        setApiConnected(true);
      } else {
        setApiConnected(false);
      }
    } catch (err) {
      setApiConnected(false);
    }
  };

  // --- Funções de Autenticação ---
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (authMode === 'register') {
        // Registro
        const response = await axios.post(`${apiUrl}?action=register`, {
          nome: authForm.nome,
          email: authForm.email,
          senha: authForm.senha
        });
        
        showAlert('success', 'Cadastro realizado! Faça login com suas credenciais.');
        setAuthMode('login');
        setAuthForm(prev => ({ ...prev, senha: '' }));
      } else {
        // Login
        const response = await axios.post(`${apiUrl}?action=login`, {
          email: authForm.email,
          senha: authForm.senha
        });
        
        if (response.data && response.data.status === 'success') {
          const loggedUser = response.data.data;
          setUser(loggedUser);
          localStorage.setItem('jokeapi_user', JSON.stringify(loggedUser));
          showAlert('success', `Bem-vindo de volta, ${loggedUser.nome}!`);
        }
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Ocorreu um erro na autenticação. Verifique a URL do backend.";
      showAlert('error', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('jokeapi_user');
    setRandomJoke(null);
    setFavoritesList([]);
    setMyJokes([]);
    setSearchResult(null);
    setSearchTerm('');
    setActiveTab('inicio');
    showAlert('success', 'Você saiu da sua conta.');
  };

  // --- Consumo de API Externa (JokeAPI via Axios) ---
  const fetchRandomJoke = async () => {
    setLoading(true);
    try {
      // Endpoint da JokeAPI externa (com filtros)
      const response = await axios.get(
        "https://v2.jokeapi.dev/joke/Any?blacklistFlags=nsfw,racist,sexist,explicit"
      );
      
      if (response.data && !response.data.error) {
        setRandomJoke(response.data);
        // Verificar se essa piada já está favoritada
        const isFav = favoritesList.some(fav => fav.joke_id === response.data.id);
        setIsFavorited(isFav);
      } else {
        showAlert('error', 'Não foi possível buscar uma piada no momento.');
      }
    } catch (err) {
      showAlert('error', 'Falha ao conectar com a JokeAPI externa.');
    } finally {
      setLoading(false);
    }
  };

  const searchJokes = async (e) => {
    if (e) e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    try {
      // Endpoint com busca contendo palavra-chave (com filtros)
      const response = await axios.get(
        `https://v2.jokeapi.dev/joke/Any?blacklistFlags=nsfw,racist,sexist,explicit&contains=${encodeURIComponent(searchTerm)}&amount=10`
      );
      
      if (response.data) {
        if (response.data.error) {
          // Quando não encontra piadas que combinem, a API retorna erro = true
          setSearchResult([]);
        } else if (response.data.jokes) {
          setSearchResult(response.data.jokes);
        } else {
          // Se retornar apenas uma piada em vez de lista
          setSearchResult([response.data]);
        }
      }
    } catch (err) {
      setSearchResult([]);
      showAlert('error', 'Falha ao pesquisar na JokeAPI.');
    } finally {
      setLoading(false);
    }
  };

  // --- CRUD 1: Piadas Favoritas (MySQL via PDO no PHP) ---
  const fetchFavoriteJokes = async () => {
    if (!user) return;
    try {
      const response = await axios.get(`${apiUrl}?action=list_favorite_jokes&usuario_id=${user.id}`);
      if (response.data && response.data.status === 'success') {
        setFavoritesList(response.data.data);
      }
    } catch (err) {
      console.error("Erro ao carregar favoritas:", err);
    }
  };

  const toggleFavorite = async (jokeToFav) => {
    if (!user) return;

    // Se já estiver favoritada, remove
    const existingFav = favoritesList.find(fav => fav.joke_id === jokeToFav.id);
    if (existingFav) {
      try {
        await axios.delete(`${apiUrl}?action=remove_favorite_joke&id=${existingFav.id}&usuario_id=${user.id}`);
        showAlert('success', 'Piada removida dos favoritos.');
        setFavoritesList(prev => prev.filter(f => f.id !== existingFav.id));
        setIsFavorited(false);
      } catch (err) {
        showAlert('error', 'Erro ao remover dos favoritos.');
      }
      return;
    }

    // Caso contrário, adiciona aos favoritos
    const payload = {
      usuario_id: user.id,
      joke_id: jokeToFav.id,
      tipo: jokeToFav.type,
      categoria: jokeToFav.category,
      setup: jokeToFav.type === 'twopart' ? jokeToFav.setup : null,
      delivery: jokeToFav.type === 'twopart' ? jokeToFav.delivery : null,
      piada: jokeToFav.type === 'single' ? jokeToFav.joke : null,
      comentario: '' // Começa vazio, usuário pode editar na aba de favoritas
    };

    try {
      const response = await axios.post(`${apiUrl}?action=add_favorite_joke`, payload);
      if (response.data && response.data.status === 'success') {
        showAlert('success', 'Piada adicionada aos seus favoritos!');
        fetchFavoriteJokes();
        setIsFavorited(true);
      }
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Erro ao favoritar a piada.');
    }
  };

  const handleUpdateComment = async (favId, newComment) => {
    try {
      const response = await axios.put(`${apiUrl}?action=update_favorite_comment`, {
        id: favId,
        usuario_id: user.id,
        comentario: newComment
      });

      if (response.data && response.data.status === 'success') {
        showAlert('success', 'Nota da piada salva com sucesso!');
        setFavoritesList(prev => prev.map(f => f.id === favId ? { ...f, comentario: newComment } : f));
      }
    } catch (err) {
      showAlert('error', 'Erro ao atualizar nota.');
    }
  };

  // --- CRUD 2: Minhas Piadas Customizadas (MySQL via PDO no PHP) ---
  const fetchCustomJokes = async () => {
    if (!user) return;
    try {
      const response = await axios.get(`${apiUrl}?action=list_custom_jokes&usuario_id=${user.id}`);
      if (response.data && response.data.status === 'success') {
        setMyJokes(response.data.data);
      }
    } catch (err) {
      console.error("Erro ao carregar piadas customizadas:", err);
    }
  };

  const handleJokeSubmit = async (e) => {
    e.preventDefault();
    if (!jokeForm.titulo.trim() || !jokeForm.texto.trim()) {
      showAlert('error', 'Preencha o título e o texto da piada.');
      return;
    }

    setLoading(true);
    try {
      if (jokeForm.id) {
        // Atualizar (Update do CRUD)
        const response = await axios.put(`${apiUrl}?action=update_custom_joke`, {
          id: jokeForm.id,
          usuario_id: user.id,
          titulo: jokeForm.titulo,
          texto: jokeForm.texto,
          categoria: jokeForm.categoria
        });

        if (response.data && response.data.status === 'success') {
          showAlert('success', 'Sua piada foi atualizada!');
          setMyJokes(prev => prev.map(j => j.id === jokeForm.id ? { ...j, ...jokeForm } : j));
          setShowJokeModal(false);
        }
      } else {
        // Criar (Create do CRUD)
        const response = await axios.post(`${apiUrl}?action=create_custom_joke`, {
          usuario_id: user.id,
          titulo: jokeForm.titulo,
          texto: jokeForm.texto,
          categoria: jokeForm.categoria
        });

        if (response.data && response.data.status === 'success') {
          showAlert('success', 'Sua piada foi criada!');
          fetchCustomJokes();
          setShowJokeModal(false);
        }
      }
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Erro ao salvar piada.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditJokeClick = (joke) => {
    setJokeForm({
      id: joke.id,
      titulo: joke.titulo,
      texto: joke.texto,
      categoria: joke.categoria || 'Geral'
    });
    setShowJokeModal(true);
  };

  const handleDeleteJoke = async (jokeId) => {
    if (!window.confirm("Deseja realmente excluir esta piada personalizada?")) return;

    try {
      const response = await axios.delete(`${apiUrl}?action=delete_custom_joke&id=${jokeId}&usuario_id=${user.id}`);
      if (response.data && response.data.status === 'success') {
        showAlert('success', 'Piada excluída com sucesso.');
        setMyJokes(prev => prev.filter(j => j.id !== jokeId));
      }
    } catch (err) {
      showAlert('error', 'Erro ao excluir piada.');
    }
  };

  // --- RENDERIZADORES DE PIADA ---
  const renderJokeCard = (joke, index) => {
    if (!joke) return null;
    const isSingle = joke.type === 'single';
    return (
      <div key={index} className="glass-panel p-6 rounded-2xl border border-white/10 hover:border-violet-500/30 transition-all duration-300 shadow-xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 rounded-full filter blur-xl group-hover:bg-violet-600/20 transition-all"></div>
        <div className="flex justify-between items-center mb-4">
          <span className="bg-violet-500/10 text-violet-300 text-xs px-3 py-1 rounded-full border border-violet-500/20 font-medium">
            {joke.category || 'Geral'}
          </span>
          <span className="text-white/40 text-xs">ID: {joke.id}</span>
        </div>
        
        {isSingle ? (
          <p className="text-lg text-white font-medium leading-relaxed mb-4">{joke.joke}</p>
        ) : (
          <div className="space-y-3 mb-4">
            <p className="text-lg text-violet-200 font-semibold leading-relaxed">
              🗣️ {joke.setup}
            </p>
            <p className="text-lg text-emerald-300 font-medium leading-relaxed pl-4 border-l-2 border-emerald-500/30">
              💡 {joke.delivery}
            </p>
          </div>
        )}
      </div>
    );
  };

  // --- VIEW: TELA DE LOGIN/REGISTRO ---
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden bg-radial from-[#1e1035] via-[#0b0f19] to-[#0b0f19]">
        {/* Elementos Decorativos de Fundo */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full filter blur-3xl opacity-50 animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full filter blur-3xl opacity-50 animate-pulse delay-75"></div>

        {/* Notificações flutuantes */}
        {alert && (
          <div className={`fixed top-5 right-5 max-w-sm flex items-center gap-3 p-4 rounded-xl border shadow-2xl z-50 transition-all transform translate-y-0 animate-bounce ${
            alert.type === 'success' 
              ? 'bg-emerald-950/90 text-emerald-200 border-emerald-500/50' 
              : 'bg-rose-950/90 text-rose-200 border-rose-500/50'
          }`}>
            {alert.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
            <span className="text-sm font-medium">{alert.message}</span>
          </div>
        )}

        {/* Formulário Card */}
        <div className="w-full max-w-md glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl relative z-10">
          <div className="text-center mb-8">
            <div className="inline-flex p-4 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-500 shadow-lg shadow-violet-500/30 text-white mb-4">
              <Smile className="w-8 h-8 animate-spin-slow" />
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight bg-gradient-to-r from-white via-violet-200 to-indigo-300 bg-clip-text text-transparent">
              JokeAPI Portal
            </h1>
            <p className="text-white/60 text-sm mt-2">
              {authMode === 'login' ? 'Faça login para dar boas risadas' : 'Crie sua conta para começar'}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-5">
            {authMode === 'register' && (
              <div>
                <label className="block text-white/70 text-xs font-semibold uppercase tracking-wider mb-2">Nome Completo</label>
                <input 
                  type="text" 
                  required
                  placeholder="Seu nome"
                  className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                  value={authForm.nome}
                  onChange={(e) => setAuthForm({ ...authForm, nome: e.target.value })}
                />
              </div>
            )}

            <div>
              <label className="block text-white/70 text-xs font-semibold uppercase tracking-wider mb-2">Endereço de E-mail</label>
              <input 
                type="email" 
                required
                placeholder="nome@exemplo.com"
                className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-white/70 text-xs font-semibold uppercase tracking-wider mb-2">Senha</label>
              <input 
                type="password" 
                required
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                value={authForm.senha}
                onChange={(e) => setAuthForm({ ...authForm, senha: e.target.value })}
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-violet-500/25 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
              {authMode === 'login' ? 'Entrar na Conta' : 'Criar minha Conta'}
            </button>
          </form>

          {/* Toggle Modo Auth */}
          <div className="mt-6 text-center text-sm text-white/50">
            {authMode === 'login' ? (
              <p>
                Não tem uma conta?{' '}
                <button 
                  onClick={() => setAuthMode('register')} 
                  className="text-violet-400 hover:text-violet-300 font-semibold cursor-pointer underline decoration-violet-500/30 hover:decoration-violet-500"
                >
                  Cadastre-se
                </button>
              </p>
            ) : (
              <p>
                Já tem cadastro?{' '}
                <button 
                  onClick={() => setAuthMode('login')} 
                  className="text-violet-400 hover:text-violet-300 font-semibold cursor-pointer underline decoration-violet-500/30 hover:decoration-violet-500"
                >
                  Fazer Login
                </button>
              </p>
            )}
          </div>

          {/* Configuração Rápida da URL da API Backend */}
          <div className="mt-8 pt-6 border-t border-white/5 flex flex-col items-center">
            <button 
              onClick={() => setShowSettings(!showSettings)} 
              className="flex items-center gap-2 text-xs text-white/40 hover:text-white/70 transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Configurações do Servidor Backend</span>
            </button>

            {showSettings && (
              <div className="w-full mt-3 p-3 bg-black/30 rounded-xl border border-white/5 space-y-3">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] uppercase font-bold text-white/50 tracking-wider">URL do Endpoint api.php</span>
                    <span className={`inline-flex w-2.5 h-2.5 rounded-full ${apiConnected ? 'bg-emerald-500' : 'bg-rose-500'}`} title={apiConnected ? 'API Conectada' : 'Sem Conexão'} />
                  </div>
                  <input 
                    type="text" 
                    className="w-full text-xs px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white/80 focus:border-violet-500 focus:outline-none"
                    value={apiUrl}
                    onChange={(e) => setApiUrl(e.target.value)}
                  />
                  <p className="text-[10px] text-white/30 mt-1 leading-normal">
                    Se você usa XAMPP, coloque a URL correta do arquivo api.php do backend.
                  </p>
                </div>
                <button 
                  onClick={checkApiConnection} 
                  className="w-full py-1.5 text-xs bg-white/5 hover:bg-white/10 text-white rounded-lg transition-all"
                >
                  Testar Conexão
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- VIEW: APLICATIVO PRINCIPAL ---
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#0b0f19]">
      
      {/* Alertas Flutuantes */}
      {alert && (
        <div className={`fixed top-5 right-5 max-w-sm flex items-center gap-3 p-4 rounded-xl border shadow-2xl z-50 transition-all transform translate-y-0 animate-bounce ${
          alert.type === 'success' 
            ? 'bg-emerald-950/90 text-emerald-200 border-emerald-500/50' 
            : 'bg-rose-950/90 text-rose-200 border-rose-500/50'
        }`}>
          {alert.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
          <span className="text-sm font-medium">{alert.message}</span>
        </div>
      )}

      {/* --- MENU LATERAL (DESKTOP) & TOPBAR (MOBILE) --- */}
      <aside className="w-full md:w-64 bg-slate-950/80 border-b md:border-b-0 md:border-r border-white/10 flex flex-col flex-shrink-0 relative z-30">
        {/* Header da Marca */}
        <div className="p-6 flex items-center gap-3 border-b border-white/5">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-500 shadow-md shadow-violet-500/25 text-white">
            <Smile className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">JokeAPI</h2>
            <p className="text-[10px] text-white/40 uppercase tracking-widest font-extrabold">Projeto B2</p>
          </div>
        </div>

        {/* Perfil do Usuário Logado */}
        <div className="px-6 py-4 flex items-center gap-3 border-b border-white/5 bg-white/[0.01]">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-500 to-teal-400 flex items-center justify-center font-bold text-white uppercase text-sm border border-white/10">
            {user.nome.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-white truncate">{user.nome}</p>
            <p className="text-xs text-white/40 truncate">{user.email}</p>
          </div>
        </div>

        {/* Links de Navegação */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          <button 
            onClick={() => setActiveTab('inicio')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'inicio' 
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/25' 
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Smile className="w-4 h-4" />
            <span>Início (Aleatória)</span>
          </button>

          <button 
            onClick={() => setActiveTab('pesquisar')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'pesquisar' 
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/25' 
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Pesquisar API</span>
          </button>

          <button 
            onClick={() => setActiveTab('minhas')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'minhas' 
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/25' 
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Minhas Piadas (CRUD)</span>
          </button>

          <button 
            onClick={() => setActiveTab('favoritas')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'favoritas' 
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/25' 
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>Favoritas (CRUD)</span>
            {favoritesList.length > 0 && (
              <span className="ml-auto bg-white/10 text-white text-xs font-semibold px-2 py-0.5 rounded-full border border-white/15">
                {favoritesList.length}
              </span>
            )}
          </button>

          <button 
            onClick={() => setActiveTab('quemsomos')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'quemsomos' 
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/25' 
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Quem Somos</span>
          </button>
        </nav>

        {/* Rodapé do Menu */}
        <div className="p-4 border-t border-white/5 space-y-3">
          <div className="flex items-center justify-between text-xs text-white/40">
            <span className="flex items-center gap-1">
              <Database className="w-3.5 h-3.5" />
              <span>Conexão DB</span>
            </span>
            <span className={`inline-flex w-2 h-2 rounded-full ${apiConnected ? 'bg-emerald-500' : 'bg-rose-500'}`} />
          </div>
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 transition-all border border-rose-500/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair do App</span>
          </button>
        </div>
      </aside>

      {/* --- ÁREA PRINCIPAL DOS CONTEÚDOS --- */}
      <main className="flex-1 flex flex-col min-h-screen relative z-10 overflow-x-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/5 rounded-full filter blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-500/5 rounded-full filter blur-3xl pointer-events-none"></div>

        {/* Cabeçalho superior */}
        <header className="p-6 md:p-8 flex items-center justify-between border-b border-white/10 bg-[#0d1222]/80 backdrop-blur-md sticky top-0 z-20">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
              {activeTab === 'inicio' && '🎭 Piada do Dia'}
              {activeTab === 'pesquisar' && '🔍 Pesquisar na JokeAPI'}
              {activeTab === 'minhas' && '📝 Minhas Piadas (CRUD)'}
              {activeTab === 'favoritas' && '❤️ Piadas Favoritas (CRUD)'}
              {activeTab === 'quemsomos' && '👥 Quem Somos'}
            </h1>
            <p className="text-xs text-white/50 mt-1">
              {activeTab === 'inicio' && 'Jokes aleatórias limpas em tempo real via Axios'}
              {activeTab === 'pesquisar' && 'Busque piadas na API externa contendo termos específicos'}
              {activeTab === 'minhas' && 'Crie, visualize, atualize e exclua suas próprias piadas no banco relacional'}
              {activeTab === 'favoritas' && 'Adicione anotações pessoais às piadas favoritadas no MySQL'}
              {activeTab === 'quemsomos' && 'Integrantes do grupo, RA e informações do projeto'}
            </p>
          </div>
          
          {loading && (
            <div className="flex items-center gap-2 bg-violet-600/20 border border-violet-500/30 text-violet-300 px-3 py-1.5 rounded-full text-xs font-semibold animate-pulse">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Carregando...</span>
            </div>
          )}
        </header>

        {/* Conteúdo da Aba Ativa */}
        <div className="flex-1 p-6 md:p-8 relative z-10 max-w-5xl w-full mx-auto">
          
          {/* TAB 1: INÍCIO (Piada Aleatória da JokeAPI) */}
          {activeTab === 'inicio' && (
            <div className="space-y-6">
              {randomJoke ? (
                <div className="space-y-6">
                  {/* Piada Card */}
                  <div className="glass-panel p-8 md:p-10 rounded-3xl border border-white/10 hover:border-violet-500/20 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/10 rounded-full filter blur-3xl group-hover:bg-violet-600/20 transition-all duration-500"></div>
                    
                    <div className="flex justify-between items-center mb-6">
                      <span className="bg-violet-500/20 text-violet-300 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full border border-violet-500/30">
                        {randomJoke.category}
                      </span>
                      <span className="text-white/40 text-xs">Externa • ID #{randomJoke.id}</span>
                    </div>

                    {randomJoke.type === 'single' ? (
                      <p className="text-xl md:text-2xl text-white font-semibold leading-relaxed mb-6">
                        {randomJoke.joke}
                      </p>
                    ) : (
                      <div className="space-y-4 mb-6">
                        <p className="text-xl md:text-2xl text-violet-100 font-extrabold leading-relaxed flex gap-2">
                          🗣️ {randomJoke.setup}
                        </p>
                        <p className="text-xl md:text-2xl text-emerald-300 font-semibold leading-relaxed pl-5 border-l-3 border-emerald-500/40">
                          💡 {randomJoke.delivery}
                        </p>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-white/5">
                      <button 
                        onClick={() => toggleFavorite(randomJoke)}
                        className={`flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm border cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99] ${
                          isFavorited 
                            ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-600/25 hover:bg-rose-500' 
                            : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
                        <span>{isFavorited ? 'Remover dos Favoritos' : 'Salvar nos Favoritos'}</span>
                      </button>

                      <button 
                        onClick={fetchRandomJoke}
                        disabled={loading}
                        className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-violet-600/20 cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99]"
                      >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        <span>Buscar Outra Piada</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-16">
                  <RefreshCw className="w-12 h-12 text-violet-500 animate-spin mx-auto mb-4" />
                  <p className="text-white/60">Carregando primeira piada...</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PESQUISAR (Busca por termo na JokeAPI) */}
          {activeTab === 'pesquisar' && (
            <div className="space-y-6">
              {/* Barra de Pesquisa */}
              <form onSubmit={searchJokes} className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input 
                    type="text" 
                    required
                    placeholder="Pesquise piadas em português... (ex: programador, pato, etc.)"
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl glass-input text-sm font-medium"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg transition-all cursor-pointer flex items-center gap-2"
                >
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  <span>Pesquisar</span>
                </button>
              </form>

              {/* Resultados */}
              {searchResult === null ? (
                <div className="glass-panel p-8 rounded-2xl border border-white/5 text-center text-white/50">
                  <p className="text-sm">Digite uma palavra-chave para buscar piadas filtradas da JokeAPI externa.</p>
                </div>
              ) : searchResult.length === 0 ? (
                <div className="glass-panel p-8 rounded-2xl border border-white/5 text-center text-white/50">
                  <p className="text-sm font-semibold">Nenhuma piada encontrada com esse termo.</p>
                  <p className="text-xs text-white/35 mt-1">A JokeAPI ainda possui um catálogo limitado de piadas em português.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {searchResult.map((joke, index) => (
                    <div key={index} className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-violet-500/20 transition-all flex flex-col justify-between group">
                      <div>
                        <div className="flex justify-between items-center mb-3">
                          <span className="bg-violet-500/10 text-violet-300 text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full border border-violet-500/20">
                            {joke.category}
                          </span>
                          <span className="text-[10px] text-white/30">ID #{joke.id}</span>
                        </div>
                        {joke.type === 'single' ? (
                          <p className="text-sm text-white leading-relaxed font-medium mb-4">{joke.joke}</p>
                        ) : (
                          <div className="space-y-2 mb-4">
                            <p className="text-sm text-violet-100 font-semibold leading-relaxed">🗣️ {joke.setup}</p>
                            <p className="text-sm text-emerald-300 font-medium leading-relaxed pl-3 border-l border-emerald-500/30">💡 {joke.delivery}</p>
                          </div>
                        )}
                      </div>
                      
                      <button 
                        onClick={() => toggleFavorite(joke)}
                        className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                          favoritesList.some(fav => fav.joke_id === joke.id)
                            ? 'bg-rose-500/20 border-rose-500/30 text-rose-300 hover:bg-rose-500/30'
                            : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${favoritesList.some(fav => fav.joke_id === joke.id) ? 'fill-current text-rose-400' : ''}`} />
                        <span>
                          {favoritesList.some(fav => fav.joke_id === joke.id) ? 'Remover dos Favoritos' : 'Salvar nos Favoritos'}
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MINHAS PIADAS (CRUD) */}
          {activeTab === 'minhas' && (
            <div className="space-y-6">
              {/* Botão Adicionar */}
              <div className="flex justify-between items-center">
                <p className="text-sm text-white/50">Você tem {myJokes.length} piadas criadas no banco de dados.</p>
                <button 
                  onClick={() => {
                    setJokeForm({ id: null, titulo: '', texto: '', categoria: 'Geral' });
                    setShowJokeModal(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs shadow-lg shadow-violet-600/25 transition-all hover:scale-[1.02] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Criar Nova Piada</span>
                </button>
              </div>

              {/* Lista do CRUD */}
              {myJokes.length === 0 ? (
                <div className="glass-panel p-12 rounded-2xl border border-white/5 text-center text-white/50">
                  <BookOpen className="w-10 h-10 text-violet-500/40 mx-auto mb-3" />
                  <p className="text-sm">Você ainda não criou nenhuma piada personalizada.</p>
                  <button 
                    onClick={() => {
                      setJokeForm({ id: null, titulo: '', texto: '', categoria: 'Geral' });
                      setShowJokeModal(true);
                    }}
                    className="text-violet-400 font-semibold text-xs mt-2 hover:underline cursor-pointer"
                  >
                    Clique aqui para começar
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myJokes.map((joke) => (
                    <div key={joke.id} className="glass-panel p-5 rounded-2xl border border-white/10 hover:border-violet-500/20 transition-all flex flex-col justify-between group relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-white/2 rounded-full filter blur-lg"></div>
                      
                      <div>
                        <div className="flex justify-between items-center mb-3">
                          <span className="bg-emerald-500/10 text-emerald-300 text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full border border-emerald-500/20">
                            {joke.categoria || 'Geral'}
                          </span>
                          <span className="text-[10px] text-white/30">Local • #{joke.id}</span>
                        </div>
                        <h4 className="text-sm font-bold text-white mb-2">{joke.titulo}</h4>
                        <p className="text-xs text-white/70 leading-relaxed mb-4 whitespace-pre-wrap">{joke.texto}</p>
                      </div>

                      <div className="flex gap-2 pt-3 border-t border-white/5 mt-auto">
                        <button 
                          onClick={() => handleEditJokeClick(joke)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-violet-600/10 hover:bg-violet-600/20 border border-violet-500/15 text-violet-300 text-xs font-semibold cursor-pointer transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>
                        
                        <button 
                          onClick={() => handleDeleteJoke(joke.id)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/15 text-rose-400 text-xs font-semibold cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Excluir</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* MODAL DO CRUD (CRIAR E ATUALIZAR) */}
              {showJokeModal && (
                <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex justify-center items-center p-4">
                  <div className="w-full max-w-lg glass-panel rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden p-6 md:p-8 animate-in fade-in zoom-in duration-200">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 rounded-full filter blur-xl"></div>
                    
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-violet-400" />
                      <span>{jokeForm.id ? 'Editar Piada Personalizada' : 'Criar Nova Piada Personalizada'}</span>
                    </h3>

                    <form onSubmit={handleJokeSubmit} className="space-y-4">
                      <div>
                        <label className="block text-white/70 text-xs font-bold uppercase tracking-wider mb-2">Título da Piada</label>
                        <input 
                          type="text" 
                          required
                          placeholder="Ex: Por que a galinha atravessou a rua?"
                          className="w-full px-4 py-3 rounded-xl glass-input text-sm"
                          value={jokeForm.titulo}
                          onChange={(e) => setJokeForm({ ...jokeForm, titulo: e.target.value })}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-white/70 text-xs font-bold uppercase tracking-wider mb-2">Categoria</label>
                          <select 
                            className="w-full px-4 py-3 rounded-xl glass-input text-sm appearance-none"
                            value={jokeForm.categoria}
                            onChange={(e) => setJokeForm({ ...jokeForm, categoria: e.target.value })}
                          >
                            <option value="Geral">Geral</option>
                            <option value="Programador">Programador</option>
                            <option value="Animais">Animais</option>
                            <option value="Tiozão">Tiozão</option>
                            <option value="Outros">Outros</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-white/70 text-xs font-bold uppercase tracking-wider mb-2">Texto / Corpo da Piada</label>
                        <textarea 
                          required
                          rows="4"
                          placeholder="Digite aqui o texto da sua piada..."
                          className="w-full px-4 py-3 rounded-xl glass-input text-sm resize-none"
                          value={jokeForm.texto}
                          onChange={(e) => setJokeForm({ ...jokeForm, texto: e.target.value })}
                        />
                      </div>

                      <div className="flex gap-3 pt-4 border-t border-white/5">
                        <button 
                          type="button" 
                          onClick={() => setShowJokeModal(false)}
                          className="flex-1 py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold text-sm cursor-pointer transition-colors text-center"
                        >
                          Cancelar
                        </button>
                        
                        <button 
                          type="submit" 
                          disabled={loading}
                          className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                          <span>Salvar Piada</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PIADAS FAVORITAS (CRUD de Favoritas + Notas) */}
          {activeTab === 'favoritas' && (
            <div className="space-y-6">
              {favoritesList.length === 0 ? (
                <div className="glass-panel p-12 rounded-2xl border border-white/5 text-center text-white/50">
                  <Heart className="w-10 h-10 text-rose-500/40 mx-auto mb-3 animate-pulse" />
                  <p className="text-sm">Você ainda não favoritou nenhuma piada da API.</p>
                  <button 
                    onClick={() => setActiveTab('inicio')}
                    className="text-violet-400 font-semibold text-xs mt-2 hover:underline cursor-pointer"
                  >
                    Voltar ao início para explorar
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5">
                  {favoritesList.map((fav) => {
                    const isSingle = fav.tipo === 'single';
                    return (
                      <div key={fav.id} className="glass-panel p-6 rounded-2xl border border-white/10 hover:border-violet-500/20 transition-all flex flex-col justify-between gap-5 group relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full filter blur-xl"></div>
                        
                        {/* Conteúdo da Piada */}
                        <div>
                          <div className="flex justify-between items-center mb-3">
                            <span className="bg-rose-500/10 text-rose-300 text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full border border-rose-500/20">
                              {fav.categoria}
                            </span>
                            <span className="text-[10px] text-white/30">Externa • ID #{fav.joke_id}</span>
                          </div>
                          
                          {isSingle ? (
                            <p className="text-sm text-white font-medium leading-relaxed whitespace-pre-wrap">{fav.piada}</p>
                          ) : (
                            <div className="space-y-2">
                              <p className="text-sm text-violet-100 font-bold leading-relaxed">🗣️ {fav.setup}</p>
                              <p className="text-sm text-emerald-300 font-medium leading-relaxed pl-3 border-l border-emerald-500/30">💡 {fav.delivery}</p>
                            </div>
                          )}
                        </div>

                        {/* CRUD de Anotações Pessoais */}
                        <div className="p-4 rounded-xl bg-black/30 border border-white/5 space-y-2">
                          <label className="block text-[10px] uppercase font-bold tracking-widest text-violet-400">Minha Nota / Comentário Pessoal (CRUD)</label>
                          <div className="flex gap-2 items-end">
                            <textarea 
                              rows="1"
                              placeholder="Escreva um comentário ou lembrete para esta piada..."
                              className="flex-1 px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-violet-500 resize-y min-h-[36px]"
                              value={fav.comentario || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFavoritesList(prev => prev.map(item => item.id === fav.id ? { ...item, comentario: val } : item));
                              }}
                            />
                            <button 
                              onClick={() => handleUpdateComment(fav.id, fav.comentario)}
                              className="px-3.5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-md flex items-center justify-center flex-shrink-0"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Botão de Exclusão (Remoção do favorito) */}
                        <div className="flex justify-end pt-3 border-t border-white/5 mt-2">
                          <button 
                            onClick={() => toggleFavorite({ id: fav.joke_id })}
                            className="flex items-center gap-1.5 px-3 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/15 text-rose-400 hover:text-rose-300 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remover dos Favoritos</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: QUEM SOMOS */}
          {activeTab === 'quemsomos' && (
            <div className="space-y-8 animate-in fade-in duration-300">
              <div className="text-center py-6">
                <h3 className="text-2xl font-bold text-white tracking-tight">Equipe de Desenvolvimento</h3>
                <p className="text-white/50 text-sm mt-2">Criadores do projeto final integrando front-end e back-end</p>
              </div>

              <div className="flex justify-center">
                <div className="w-full max-w-sm glass-panel p-6 rounded-3xl border border-white/10 hover:border-violet-500/30 transition-all text-center relative overflow-hidden group shadow-2xl">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 rounded-full filter blur-xl group-hover:bg-violet-600/20 transition-all"></div>
                  
                  {/* Avatar */}
                  <div className="w-24 h-24 mx-auto bg-gradient-to-tr from-violet-600 to-indigo-500 rounded-full flex items-center justify-center font-bold text-3xl text-white shadow-xl shadow-violet-500/20 border border-white/10 mb-5 relative group-hover:scale-105 transition-transform duration-300">
                    🧑‍💻
                  </div>

                  {/* Nome e Registro */}
                  <h4 className="text-lg font-bold text-white mb-1">Desenvolvedor Individual / Dupla</h4>
                  <p className="text-sm text-violet-400 font-semibold mb-3">Estudante de Engenharia / Tecnologia</p>
                  
                  <div className="bg-black/30 p-3.5 rounded-xl border border-white/5 text-xs text-white/70 space-y-2 mt-4 text-left">
                    <div className="flex justify-between">
                      <span className="font-semibold text-white/50">Nome do Aluno:</span>
                      <span className="font-bold text-white">Seu Nome Aqui</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold text-white/50">RA do Aluno:</span>
                      <span className="font-bold text-emerald-400">123456789</span>
                    </div>
                  </div>

                  <p className="text-[10px] text-white/35 mt-6 leading-relaxed">
                    Projeto acadêmico B2 com foco em consumo de API via Axios, manipulação de banco de dados relacional com PHP PDO estruturado em Orientação a Objetos.
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Rodapé de Crédito */}
        <footer className="py-6 border-t border-white/10 text-center text-xs text-white/30 relative z-10 bg-slate-950/20">
          <p>© {new Date().getFullYear()} JokeAPI - Todos os direitos reservados. Feito com ❤️ usando React & PHP.</p>
        </footer>
      </main>
    </div>
  );
}
