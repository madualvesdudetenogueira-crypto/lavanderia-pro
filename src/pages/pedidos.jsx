
import { useEffect, useState } from 'react';
import { ClipboardList, Plus, Search, RefreshCw } from 'lucide-react';
import { supabase, supabaseConfigured } from '../lib/supabase';

export default function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [busca, setBusca] = useState('');
  const [modal, setModal] = useState(false);
  const [clienteId, setClienteId] = useState('');
  const [servico, setServico] = useState('Lavagem comum');
  const [valor, setValor] = useState('');
  const [status, setStatus] = useState('Pendente');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function carregarDados() {
    if (!supabaseConfigured) return;

    const [pedidosResp, clientesResp] = await Promise.all([
      supabase.from('pedidos').select('*').order('created_at', { ascending: false }),
      supabase.from('clientes').select('*').order('nome')
    ]);

    if (pedidosResp.error) setErro(pedidosResp.error.message);
    else setPedidos(pedidosResp.data || []);

    if (clientesResp.error) setErro(clientesResp.error.message);
    else setClientes(clientesResp.data || []);
  }

  useEffect(() => {
    carregarDados();
  }, []);

  async function salvarPedido(e) {
    e.preventDefault();
    setErro('');

    if (!clienteId) {
      setErro('Selecione um cliente.');
      return;
    }

    setSalvando(true);

    const { error } = await supabase.from('pedidos').insert([{
      cliente_id: Number(clienteId),
      servico,
      valor: Number(valor),
      status
    }]);

    setSalvando(false);

    if (error) {
      setErro(error.message);
      return;
    }

    setModal(false);
    setClienteId('');
    setServico('Lavagem comum');
    setValor('');
    setStatus('Pendente');
    carregarDados();
  }

  async function atualizarStatus(id, novoStatus) {
    const { error } = await supabase
      .from('pedidos')
      .update({ status: novoStatus })
      .eq('id', id);

    if (error) setErro(error.message);
    else carregarDados();
  }

  const formatarValor = valor =>
    Number(valor || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });

  const filtrados = pedidos.filter(p =>
    `${p.id} ${p.servico || ''} ${p.status || ''}`
      .toLowerCase()
      .includes(busca.toLowerCase())
  );

  const statusClasse = status => {
    const s = String(status || '').toLowerCase();
    if (s.includes('conclu')) return 'status-concluido';
    if (s.includes('andamento')) return 'status-andamento';
    return 'status-pendente';
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">OPERAÇÃO</span>
          <h1>Pedidos</h1>
          <p>Gerencie os serviços e acompanhe cada pedido.</p>
        </div>
        <button className="btn-primary" onClick={() => {
          setErro('');
          setModal(true);
        }}>
          <Plus size={18} /> Novo pedido
        </button>
      </div>

      {!supabaseConfigured && (
        <div className="notice">Configure o Supabase no arquivo .env.</div>
      )}

      {erro && <div className="notice notice-error">{erro}</div>}

      <div className="stats-grid stats-grid-small">
        <div className="stat-card">
          <div className="stat-icon purple"><ClipboardList /></div>
          <span className="stat-label">Todos os pedidos</span>
          <strong>{pedidos.length}</strong>
          <small>Pedidos registrados</small>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange"><ClipboardList /></div>
          <span className="stat-label">Pendentes</span>
          <strong>{pedidos.filter(p => p.status === 'Pendente').length}</strong>
          <small>Aguardando atendimento</small>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><ClipboardList /></div>
          <span className="stat-label">Concluídos</span>
          <strong>{pedidos.filter(p => p.status === 'Concluído').length}</strong>
          <small>Serviços finalizados</small>
        </div>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Todos os pedidos</h2>
            <p>Consulte e atualize os pedidos cadastrados.</p>
          </div>
          <div className="search-box">
            <Search size={18} />
            <input
              value={busca}
              onChange={e => setBusca(e.target.value)}
              placeholder="Buscar pedido..."
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Cliente</th>
                <th>Serviço</th>
                <th>Data</th>
                <th>Valor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map(p => {
                const cliente = clientes.find(c => c.id === p.cliente_id);

                return (
                  <tr key={p.id}>
                    <td><strong>#{p.id}</strong></td>
                    <td>{cliente?.nome || `Cliente #${p.cliente_id}`}</td>
                    <td>{p.servico}</td>
                    <td>{p.created_at ? new Date(p.created_at).toLocaleDateString('pt-BR') : '—'}</td>
                    <td>{formatarValor(p.valor)}</td>
                    <td>
                      <select
                        className={`status-select ${statusClasse(p.status)}`}
                        value={p.status || 'Pendente'}
                        onChange={e => atualizarStatus(p.id, e.target.value)}
                      >
                        <option value="Pendente">Pendente</option>
                        <option value="Em andamento">Em andamento</option>
                        <option value="Concluído">Concluído</option>
                      </select>
                    </td>
                  </tr>
                );
              })}

              {filtrados.length === 0 && (
                <tr>
                  <td colSpan="6" className="empty-state">
                    Nenhum pedido encontrado.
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
                <h2>Registrar pedido</h2>
                <p>Informe os dados do novo serviço.</p>
              </div>
              <button className="icon-button" onClick={() => setModal(false)}>×</button>
            </div>

            <form onSubmit={salvarPedido} className="form-grid">
              <label>Cliente
                <select value={clienteId} onChange={e => setClienteId(e.target.value)} required>
                  <option value="">Selecione um cliente</option>
                  {clientes.map(c => (
                    <option key={c.id} value={c.id}>{c.nome}</option>
                  ))}
                </select>
              </label>

              <label>Serviço
                <select value={servico} onChange={e => setServico(e.target.value)}>
                  <option>Lavagem comum</option>
                  <option>Lavagem a seco</option>
                  <option>Passadoria</option>
                  <option>Lavagem de edredom</option>
                  <option>Lavagem delicada</option>
                </select>
              </label>

              <label>Valor (R$)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={valor}
                  onChange={e => setValor(e.target.value)}
                  placeholder="0,00"
                  required
                />
              </label>

              <label>Status
                <select value={status} onChange={e => setStatus(e.target.value)}>
                  <option>Pendente</option>
                  <option>Em andamento</option>
                  <option>Concluído</option>
                </select>
              </label>

              {clientes.length === 0 && (
                <div className="notice notice-error">
                  Cadastre um cliente antes de registrar um pedido.
                </div>
              )}

              {erro && <div className="notice notice-error">{erro}</div>}

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setModal(false)}>Cancelar</button>
                <button className="btn-primary" disabled={salvando || clientes.length === 0}>
                  {salvando ? 'Salvando...' : 'Salvar pedido'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
