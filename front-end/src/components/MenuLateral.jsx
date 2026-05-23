import React from 'react';
import { Smile, BookOpen, Database, LogOut } from 'lucide-react';
import './MenuLateral.css';

export default function MenuLateral({ user, activeTab, setActiveTab, apiConnected, handleLogout }) {
  const menuItems = [
    { id: 'inicio', label: 'Início (Piada Aleatória)', icon: Smile },
    { id: 'minhas', label: 'Minhas Piadas', icon: BookOpen }
  ];
  return (
    <aside className="sidebar-container">
      <div className="sidebar-header">
        <div className="login-icon-box p-2 mb-0"><Smile className="w-6 h-6 animate-pulse" /></div>
        <div><h2 className="text-lg font-bold text-white">JokeAPI</h2><p className="text-[10px] text-white/40 uppercase tracking-widest font-extrabold">Projeto B2</p></div>
      </div>
      <div className="sidebar-user">
        <div className="sidebar-avatar">{user.nome.charAt(0)}</div>
        <div className="overflow-hidden"><p className="text-sm font-semibold text-white truncate">{user.nome}</p><p className="text-xs text-white/40 truncate">{user.email}</p></div>
      </div>
      <nav className="sidebar-nav">
        {menuItems.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setActiveTab(id)} className={`nav-item ${activeTab === id ? 'nav-item-active' : 'nav-item-inactive'}`}>
            <Icon className="w-4 h-4" /><span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="flex items-center justify-between text-xs text-white/40">
          <span className="flex items-center gap-1"><Database className="w-3.5 h-3.5" /><span>Conexão DB</span></span>
          <span className={`inline-flex w-2 h-2 rounded-full ${apiConnected ? 'bg-emerald-500' : 'bg-rose-500'}`} />
        </div>
        <button onClick={handleLogout} className="btn-danger"><LogOut className="w-4 h-4" /><span>Sair do App</span></button>
      </div>
    </aside>
  );
}
