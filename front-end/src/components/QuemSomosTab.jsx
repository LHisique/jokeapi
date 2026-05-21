import React from 'react';
export default function QuemSomosTab() {
  return (
    <div className="space-y-8 animate-in fade-in duration-300 text-center py-6">
      <h3 className="text-2xl font-bold text-white tracking-tight">Equipe de Desenvolvimento</h3>
      <p className="text-white/50 text-sm">Criadores do projeto final integrando front-end e back-end</p>
      <div className="flex justify-center">
        <div className="w-full max-w-sm glass-panel p-6 rounded-3xl border border-white/10 hover:border-violet-500/30 transition-all text-center relative overflow-hidden group shadow-2xl">
          <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 rounded-full filter blur-xl group-hover:bg-violet-600/20 transition-all"></div>
          <div className="w-24 h-24 mx-auto bg-gradient-to-tr from-violet-600 to-indigo-500 rounded-full flex items-center justify-center font-bold text-3xl text-white shadow-xl shadow-violet-500/20 border border-white/10 mb-5 relative group-hover:scale-105 transition-transform duration-300">🧑‍💻</div>
          <h4 className="text-lg font-bold text-white mb-1">Desenvolvedor</h4>
          <p className="text-sm text-violet-400 font-semibold mb-3">Estudante de Tecnologia</p>
          <div className="bg-black/30 p-3.5 rounded-xl border border-white/5 text-xs text-white/70 space-y-2 mt-4 text-left">
            <div className="flex justify-between"><span>Nome:</span><span className="font-bold text-white">Seu Nome Aqui</span></div>
            <div className="flex justify-between"><span>RA:</span><span className="font-bold text-emerald-400">123456789</span></div>
          </div>
          <p className="text-[10px] text-white/35 mt-6 leading-relaxed">Projeto acadêmico B2 - Consumo de API via Axios e Banco de Dados com PHP PDO estruturado.</p>
        </div>
      </div>
    </div>
  );
}
