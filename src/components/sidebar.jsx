
import { NavLink } from 'react-router-dom';

export default function Sidebar({ aberto, fechar }) {
  const links = [
    { nome: 'Dashboard', caminho: '/dashboard', icone: '📊' },
    { nome: 'Clientes', caminho: '/clientes', icone: '👥' },
    { nome: 'Pedidos', caminho: '/pedidos', icone: '📦' },
    { nome: 'Serviços', caminho: '/servicos', icone: '🧺' },
  ];

  return (
    <>
      {aberto && (
        <div className="sidebar-overlay" onClick={fechar} />
      )}

      <aside className={`sidebar ${aberto ? 'aberto' : ''}`}>
        <h2>Menu</h2>

        <nav>
          {links.map((link) => (
            <NavLink
              key={link.caminho}
              to={link.caminho}
              onClick={fechar}
              className={({ isActive }) =>
                isActive ? 'nav-link ativo' : 'nav-link'
              }
            >
              <span>{link.icone}</span>
              {link.nome}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
