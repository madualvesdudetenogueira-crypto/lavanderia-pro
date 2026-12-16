
import { useEffect, useState } from 'react';
import {
  Users, ClipboardList, DollarSign, Clock,
  TrendingUp, ArrowUpRight, RefreshCw,
  Package, CheckCircle2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase, supabaseConfigured } from '../lib/supabase';

export default function Dashboard() {
  const [clientes, setClientes] = useState(0);
  const [pedidos, setPedidos] = useState([]);
  const [totalPedidos, setTotalPedidos] = useState(0);
  const [faturamento, setFaturamento] = useState(0);
  const [emAndamento, setEmAndamento] = useState(0);
  const [concluidos, setConcluidos] = useState(0);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  async function carregarDados() {
    if (!supabaseConfigured) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErro('');

    const [clientesResp, pedidosResp] = await Promise.all([
      supabase.from('clientes').select('*', {
        count: 'exact',
        head: true
      }),
      supabase.from('pedidos')
        .select('*')
        .order('created_at', { ascending: false })
    ]);

    if (clientesResp.error) setErro(clientesResp.error.message);
    else setClientes(clientesResp.count || 0);

    if (pedidosResp.error) {
      setErro(pedidosResp.error.message);
    } else {
      const lista = pedidosResp.data || [];

      setPedidos(lista.slice(0, 5));
      setTotalPedidos(lista.length);

      const finalizados = lista.filter(p =>
        ['concluído', 'concluido'].includes(
          String(p.status).toLowerCase()
        )
      );

      const andamento = lista.filter(p =>
        String(p.status).toLowerCase().includes('andamento')
      );

      setConcluidos(finalizados.length);
      setEmAndamento(andamento.length);

      setFaturamento(
        finalizados.reduce(
          (soma, p) => soma + Number(p.valor || 0),
          0
        )
      );
    }

    setLoading(false);
  }

  useEffect(() => {
    carregarDados();
  }, []);

  const formatarValor = valor =>
    Number(valor || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });

  const formatarData = data =>
    data ? new Date(data).toLocaleDateString('pt-BR') : '—';

  const statusClasse = status => {
    const s = String(status || '').toLowerCase();
    if (s.includes('conclu')) return 'status-concluido';
    if (s.includes('andamento')) return 'status-andamento';
    return 'status-pendente';
  };

  return (
    <div className="page dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <span className="eyebrow">PAINEL DE CONTROLE</span>
          <h1>Olá! Bem-vindo à Lavanderia Pro 👋</h1>
          <p>Aqui está o resumo da sua lavanderia.</p>
        </div>

        <button
          className="btn-primary"
          onClick={carregarDados}
          disabled={loading}
        >
          <RefreshCw size={17} />
          {loading ? 'Carregando...' : 'Atualizar dados'}
        </button>
      </div>

      {!supabaseConfigured && (
        <div className="notice">
          Configure o Supabase no arquivo .env.
        </div>
      )}

      {erro && <div className="notice notice-error">{erro}</div>}

      <div className="dashboard-section-title">
        <div>
          <h2>Resumo geral</h2>
          <p>Indicadores da sua operação</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <div className="stat-icon blue"><Users size={23} /></div>
            <span className="stat-tag">Clientes</span>
          </div>
          <span className="stat-label">Total de clientes</span>
          <strong>{loading ? '...' : clientes}</strong>
          <small>Clientes cadastrados</small>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <div className="stat-icon purple"><ClipboardList size={23} /></div>
            <span className="stat-tag">Pedidos</span>
          </div>
          <span className="stat-label">Total de pedidos</span>
          <strong>{loading ? '...' : totalPedidos}</strong>
          <small>Pedidos registrados</small>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <div className="stat-icon green"><DollarSign size={23} /></div>
            <span className="stat-tag">Financeiro</span>
          </div>
          <span className="stat-label">Faturamento concluído</span>
          <strong className="stat-money">
            {loading ? '...' : formatarValor(faturamento)}
          </strong>
          <small>Valor dos pedidos concluídos</small>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <div className="stat-icon orange"><Clock size={23} /></div>
            <span className="stat-tag">Operação</span>
          </div>
          <span className="stat-label">Em andamento</span>
          <strong>{loading ? '...' : emAndamento}</strong>
          <small>Pedidos em andamento</small>
        </div>
      </div>

      <section className="panel dashboard-orders">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">MOVIMENTAÇÕES</span>
            <h2>Pedidos recentes</h2>
            <p>Confira os últimos pedidos registrados.</p>
          </div>

          <Link className="text-link" to="/pedidos">
            Ver todos <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Serviço</th>
                <th>Data</th>
                <th>Valor</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {pedidos.map(p => (
                <tr key={p.id}>
                  <td><strong>#{p.id}</strong></td>
                  <td>{p.servico || '—'}</td>
                  <td>{formatarData(p.created_at)}</td>
                  <td className="order-value">{formatarValor(p.valor)}</td>
                  <td>
                    <span className={`status ${statusClasse(p.status)}`}>
                      {p.status || 'Pendente'}
                    </span>
                  </td>
                </tr>
              ))}

              {!loading && pedidos.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-state">
                    <Package size={28} />
                    <p>Nenhum pedido encontrado.</p>
                    <small>Os novos pedidos aparecerão aqui.</small>
                  </td>
                </tr>
              )}

              {loading && (
                <tr>
                  <td colSpan="5" className="empty-state">
                    Carregando pedidos...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="dashboard-bottom">
        <div className="dashboard-info-card">
          <div className="bottom-icon green">
            <CheckCircle2 size={23} />
          </div>
          <div>
            <strong>{loading ? '...' : concluidos}</strong>
            <span>Pedidos concluídos</span>
          </div>
        </div>

        <div className="dashboard-info-card">
          <div className="bottom-icon blue">
            <TrendingUp size={23} />
          </div>
          <div>
            <strong>Sua lavanderia organizada</strong>
            <span>Gerencie clientes, pedidos e serviços em um só lugar.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
