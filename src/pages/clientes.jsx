
import { useEffect, useState } from 'react';
import { Users, Plus, Search, Trash2 } from 'lucide-react';
import { supabase, supabaseConfigured } from '../lib/supabase';

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [busca, setBusca] = useState('');
  const [modal, setModal] = useState(false);
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function carregarClientes() {
    if (!supabaseConfigured) return;

    const { data, error } = await supabase
      .from('clientes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) setErro(error.message);
    else setClientes(data || []);
  }

  useEffect(() => {
    carregarClientes();
  }, []);

  async function salvarCliente(e) {
    e.preventDefault();
    setErro('');
    setSalvando(true);

    const { error } = await supabase
      .from('clientes')
      .insert([{ nome, telefone, email }]);

    setSalvando(false);

    if (error) {
      setErro(error.message);
      return;
    }

    setNome('');
    setTelefone('');
    setEmail('');
    setModal(false);
    carregarClientes();
  }

  async function excluirCliente(id) {
    if (!window.confirm('Deseja realmente excluir este cliente?')) return;

    const { error } = await supabase
      .from('clientes')
      .delete()
      .eq('id', id);

    if (error) setErro(error.message);
    else carregarClientes();
  }

  const filtrados = clientes.filter(c =>
    `${c.nome || ''} ${c.email || ''} ${c.telefone || ''}`
      .toLowerCase()
      .includes(busca.toLowerCase())
  );

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">RELACIONAMENTO</span>
          <h1>Clientes</h1>
          <p>Cadastre e organize os clientes da sua lavanderia.</p>
        </div>

        <button
          className="btn-primary"
          onClick={() => {
            setErro('');
            setModal(true);
          }}
        >
          <Plus size={18} /> Novo cliente
        </button>
      </div>

      {!supabaseConfigured && (
        <div className="notice">
          Configure o Supabase no arquivo .env.
        </div>
      )}

      {erro && <div className="notice notice-error">{erro}</div>}

      <div className="stats-grid stats-grid-small">
        <div className="stat-card">
          <div className="stat-icon blue"><Users size={22} /></div>
          <span className="stat-label">Clientes cadastrados</span>
          <strong>{clientes.length}</strong>
          <small>Na sua base de clientes</small>
        </div>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">CADASTROS</span>
            <h2>Lista de clientes</h2>
            <p>{filtrados.length} cliente(s) encontrado(s)</p>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              value={busca}
              onChange={e => setBusca(e.target.value)}
              placeholder="Buscar cliente..."
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>E-mail</th>
                <th>Telefone</th>
                <th>Cadastro</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {filtrados.map(c => (
                <tr key={c.id}>
                  <td>
                    <div className="client-cell">
                      <div className="avatar">
                        {(c.nome || '?').charAt(0).toUpperCase()}
                      </div>
                      <strong>{c.nome}</strong>
                    </div>
                  </td>
                  <td>{c.email || '—'}</td>
                  <td>{c.telefone || '—'}</td>
                  <td>
                    {c.created_at
                      ? new Date(c.created_at).toLocaleDateString('pt-BR')
                      : '—'}
                  </td>
                  <td>
                    <button
                      className="icon-button danger"
                      title="Excluir cliente"
                      onClick={() => excluirCliente(c.id)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </td>
                </tr>
              ))}

              {filtrados.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-state">
                    Nenhum cliente encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <h2>Novo cliente</h2>
                <p>Preencha os dados para cadastrar.</p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={salvarCliente} className="form-grid">
              <label>
                Nome completo
                <input
                  value={nome}
                  onChange={e => setNome(e.target.value)}
                  required
                  placeholder="Nome do cliente"
                />
              </label>

              <label>
                Telefone
                <input
                  value={telefone}
                  onChange={e => setTelefone(e.target.value)}
                  placeholder="(00) 00000-0000"
                />
              </label>

              <label>
                E-mail
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="cliente@email.com"
                />
              </label>

              {erro && <div className="notice notice-error">{erro}</div>}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setModal(false)}
                >
                  Cancelar
                </button>

                <button className="btn-primary" disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Salvar cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
