
import React, { useState } from 'react';
import { COLORS } from '../../constants';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '0907') {
      onLogin();
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#0A1E29]">
      <div className="w-full max-w-md bg-[#112D3A] p-10 rounded-[2rem] border border-[#1A3E50] shadow-2xl animate-fadeIn">
        <div className="text-center mb-8">
          <div className="w-24 h-24 mx-auto mb-6 flex items-center justify-center">
             <img 
               src="https://i.ibb.co/kVnsZZdy/cone-calend-rio-azul.png" 
               alt="Easy Agenda Logo" 
               className="w-full h-full object-contain drop-shadow-[0_0_15px_rgba(0,207,255,0.3)]"
             />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Easy Agenda</h1>
          <p className="text-gray-400 text-sm">Insira a senha de acesso para continuar</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Digite a senha"
              className={`w-full bg-[#0A1E29] border ${error ? 'border-red-500' : 'border-[#1A3E50]'} rounded-xl px-4 py-4 text-center text-xl tracking-widest text-white focus:outline-none focus:ring-2 focus:ring-[#00CFFF] transition-all`}
              autoFocus
            />
            {error && <p className="text-red-500 text-xs text-center mt-2 animate-bounce">Senha incorreta</p>}
          </div>

          <button
            type="submit"
            className="w-full bg-[#00CFFF] text-black font-bold py-4 rounded-xl hover:scale-105 transition active:scale-95 shadow-lg shadow-[#00CFFF]/20 uppercase tracking-widest text-sm"
          >
            Entrar no Painel
          </button>
        </form>
        
        <p className="text-center mt-10 text-xs text-gray-600 font-mono">
          EASY AGENDA v1.0.5
        </p>
      </div>
    </div>
  );
};

export default Login;
