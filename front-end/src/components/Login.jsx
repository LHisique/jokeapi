import React, { useState } from 'react';
import axios from 'axios';
import { Smile, RefreshCw, Settings } from 'lucide-react';
import './Login.css';

export default function Login({ setUser, apiUrl, setApiUrl, checkApiConnection }) {
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ nome: '', email: '', senha: '' });
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (authMode === 'register') {
        await axios.post(`${apiUrl}?action=register`, authForm);
        setAuthMode('login');
      } else {
        const r = await axios.post(`${apiUrl}?action=login`, authForm);
        if (r.data?.status === 'success') {
          setUser(r.data.data);
          localStorage.setItem('jokeapi_user', JSON.stringify(r.data.data));
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || "Erro na autenticação.");
    }
    setLoading(false);
  };

  return (
    <div className="login-card">
      <div className="text-center mb-8">
        <div className="login-icon-box"><Smile className="w-8 h-8" /></div>
        <h1 className="login-title">JokeAPI Portal</h1>
        <p className="text-white/60 text-sm mt-2">{authMode === 'login' ? 'Faça login para dar boas risadas' : 'Crie sua conta para começar'}</p>
      </div>
      <form onSubmit={handleAuthSubmit} className="space-y-5">
        {authMode === 'register' && (
          <div>
            <label className="form-label">Nome Completo</label>
            <input type="text" required placeholder="Seu nome" className="glass-input" value={authForm.nome} onChange={(e) => setAuthForm({ ...authForm, nome: e.target.value })} />
          </div>
        )}
        <div>
          <label className="form-label">Endereço de E-mail</label>
          <input type="email" required placeholder="nome@exemplo.com" className="glass-input" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} />
        </div>
        <div>
          <label className="form-label">Senha</label>
          <input type="password" required placeholder="••••••••" className="glass-input" value={authForm.senha} onChange={(e) => setAuthForm({ ...authForm, senha: e.target.value })} />
        </div>
        <button type="submit" disabled={loading} className="btn-primary">
          {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
          {authMode === 'login' ? 'Entrar na Conta' : 'Criar minha Conta'}
        </button>
      </form>
      <div className="mt-6 text-center text-sm text-white/50">
        {authMode === 'login'
          ? <p>Não tem uma conta? <button onClick={() => setAuthMode('register')} className="btn-link">Cadastre-se</button></p>
          : <p>Já tem cadastro? <button onClick={() => setAuthMode('login')} className="btn-link">Fazer Login</button></p>
        }
      </div>
      <div className="mt-8 pt-6 border-t border-white/5 flex flex-col items-center">
        <button onClick={() => setShowSettings(!showSettings)} className="flex items-center gap-2 text-xs text-white/40 hover:text-white/70 transition-colors"><Settings className="w-3.5 h-3.5" /><span>Configurações do Servidor Backend</span></button>
        {showSettings && (
          <div className="w-full mt-3 p-3 bg-black/30 rounded-xl border border-white/5 space-y-3">
            <input type="text" className="glass-input" value={apiUrl} onChange={(e) => setApiUrl(e.target.value)} />
            <button onClick={checkApiConnection} className="btn-secondary">Testar Conexão</button>
          </div>
        )}
      </div>
    </div>
  );
}
