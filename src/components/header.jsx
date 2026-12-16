
export default function Header({ usuario, onMenu, onSair }) {
  return (
    <header className="header">
      <button className="menu-button" onClick={onMenu}>
        ☰
      </button>

      <h2>Lavanderia Pro</h2>

      <div className="header-user">
        <span>{usuario}</span>
        <button onClick={onSair}>Sair</button>
      </div>
    </header>
  );
}
