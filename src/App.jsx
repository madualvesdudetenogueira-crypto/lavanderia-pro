
import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { supabase, supabaseConfigured } from './lib/supabase';

import Header from './components/header';
import Sidebar from './components/sidebar';

import Login from './pages/login';
import Dashboard from './pages/dashboard';
import Clientes from './pages/clientes';
import Pedidos from './pages/pedidos';
import Servicos from './pages/servicos';

import './App.css';

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [menuAberto, setMenuAberto] = useState(false);

  useEffect(() => {
    if (!supabaseConfigured) {
      setLoading(false);
      return;
    }

    async function verificarUsuario() {
      const { data, error } = await supabase.auth.getSession();

      if (!error) {
        setSession(data.session);
      }

      setLoading(false);
    }

    verificarUsuario();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, sessionAtual) => {
        setSession(sessionAtual);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  async function sair() {
    if (supabaseConfigured) {
      await supabase.auth.signOut();
    }

    setSession(null);
    setMenuAberto(false);
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-logo">L</div>
        <h2>Lavanderia Pro</h2>
        <p>Preparando seu sistema...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <Login onLogin={(novaSession) => setSession(novaSession)} />
    );
  }

  return (
    <div className="container">
      <Sidebar
        aberto={menuAberto}
        fechar={() => setMenuAberto(false)}
      />

      <div className="principal">
        <Header
          usuario={session.user.email}
          onMenu={() => setMenuAberto(!menuAberto)}
          onSair={sair}
        />

        <main
          className="conteudo"
          onClick={() => {
            if (menuAberto && window.innerWidth <= 800) {
              setMenuAberto(false);
            }
          }}
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/clientes" element={<Clientes />} />
            <Route path="/pedidos" element={<Pedidos />} />
            <Route path="/servicos" element={<Servicos />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <footer className="footer">
          <p>© 2026 Lavanderia Pro - Sistema de Gestão</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
