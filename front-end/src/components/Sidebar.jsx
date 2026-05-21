import React from 'react';
import { Smile, Search, BookOpen, Heart, User, LogOut, Database } from 'lucide-react';

export default function Sidebar({ user, activeTab, setActiveTab, favoritesCount, apiConnected, handleLogout }) {
  const menuItems = [
    { id: 'inicio', label: 'Início', icon: Smile },
    { id: 'pesquisar', label: 'Pesquisar API', icon: Search },
    { id: 'minhas', label: 'Minhas Piadas', icon: BookOpen },
    { id: 'favoritas', label: 'Favoritas', icon: Heart, badge: favoritesCount },
    { id: 'quemsomos', label: 'Quem Somos', icon: User }
  ];
  return (
    <aside className="w-full md:w-64 bg-slate-950/80 border-b md:border-b-0 md:border-r border-white/10 flex flex-col flex-shrink-0 relative z-30">
      <div className="p-6 flex items-center gap-3 border-b border-white/5">
        <div className="p-2 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-500 text-white"><Smile className="w-6 h-6 animate-pulse" /></div>
        <div><h2 className="text-lg font-bold text-white">JokeAPI</h2><p className="text-[10px] text-white/40 uppercase tracking-widest font-extrabold">Projeto B2</p></div>
      </div>
      <div className="px-6 py-4 flex items-center gap-3 border-b border-white/5 bg-white/[0.01]">
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-500 to-teal-400 flex items-center justify-center font-bold text-white uppercase text-sm border border-white/10">{user.nome.charAt(0)}</div>
        <div className="overflow-hidden"><p className="text-sm font-semibold text-white truncate">{user.nome}</p><p className="text-xs text-white/40 truncate">{user.email}</p></div>
      </div>
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {menuItems.map(({ id, label, icon: Icon, badge }) => (
          <button key={id} onClick={() => setActiveTab(id)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${activeTab === id ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/25' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>
            <Icon className="w-4 h-4" /><span>{label}</span>
            {badge > 0 && <span className="ml-auto bg-white/10 text-white text-xs font-semibold px-2 py-0.5 rounded-full border border-white/15">{badge}</span>}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-white/5 space-y-3">
        <div className="flex items-center justify-between text-xs text-white/40">
          <span className="flex items-center gap-1"><Database className="w-3.5 h-3.5" /><span>Conexão DB</span></span>
          <span className={`inline-flex w-2 h-2 rounded-full ${apiConnected ? 'bg-emerald-500' : 'bg-rose-500'}`} />
        </div>
        <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 transition-all border border-rose-500/10 cursor-pointer"><LogOut className="w-4 h-4" /><span>Sair do App</span></button>
      </div>
    </aside>
  );
}
