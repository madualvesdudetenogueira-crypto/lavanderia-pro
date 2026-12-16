
import { useEffect, useState } from 'react';
import {
  Package, Plus, Search, Trash2, Pencil, RefreshCw
} from 'lucide-react';
import { supabase, supabaseConfigured } from '../lib/supabase';

export default function Servicos() {
  const [servicos, setServicos] = useState([]);
  const [busca, setBusca] = useState('');
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [carregando, setCarregando] = useState(true);

  async function carregarServicos() {
    if (!supabaseConfigured) {
      setCarregando(false);
      return;
    }

    setCarregando(true);

    const { data, error } = await supabase
      .from('servicos')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) setErro(error.message);
    else setServicos(data || []);

    setCarregando(false);
  }

  useEffect(() => {
    carregarServicos();
  }, []);

  function abrirNovo() {
    setEditando(null);
    setNome('');
    setDescricao('');
    setValor('');
    setErro('');
    setModal(true);
  }

  function abrirEdicao(servico) {
    setEditando(servico);
    setNome(servico.nome || '');
    setDescricao(servico.descricao || '');
    setValor(String(servico.valor ?? ''));
    setErro('');
    setModal(true);
  }

  async function salvarServico(e) {
    e.preventDefault();
    setErro('');

    if (!nome.trim()) {
      setErro('Informe o nome do serviço.');
      return;
    }

    const valorNumerico = Number(valor);

    if (valor === '' || !Number.isFinite(valorNumerico) || valorNumerico < 0) {
      setErro('Informe um valor válido para o serviço.');
      return;
    }

    setSalvando(true);

    const dados = {
      nome: nome.trim(),
      descricao: descricao.trim(),
      valor: valorNumerico
    };

    const resultado = editando
      ? await supabase
          .from('servicos')
          .update(dados)
          .eq('id', editando.id)
      : await supabase
          .from('servicos')
          .insert([dados]);

    setSalvando(false);

    if (resultado.error) {
      setErro(resultado.error.message);
      return;
    }

    setModal(false);
    await carregarServicos();
  }

  async function excluirServico(id) {
    if (!window.confirm('Deseja realmente excluir este serviço?')) return;

    setErro('');

    const { error } = await supabase
      .from('servicos')
      .delete()
      .eq('id', id);

    if (error) {
      setErro(error.message);
    } else {
      await carregarServicos();
    }
  }

  const filtrados = servicos.filter(s =>
    `${s.nome || ''} ${s.descricao || ''}`
      .toLowerCase()
      .includes(busca.toLowerCase())
  );

  const formatarValor = valor =>
    Number(valor || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">GESTÃO DA LAVANDERIA</span>
          <h1>Serviços</h1>
          <p>Gerencie os serviços e preços da sua lavanderia.</p>
        </div>

        <button className="btn-primary" onClick={abrirNovo}>
          <Plus size={18} />
          Novo serviço
        </button>
      </div>

      {!supabaseConfigured && (
        <div className="notice">
          Configure o Supabase no arquivo .env.
        </div>
      )}

      {erro && !modal && (
        <div className="notice notice-error">{erro}</div>
      )}

      <div className="stats-grid stats-grid-small">
        <div className="stat-card">
          <div className="stat-icon blue">
            <Package size={22} />
          </div>
          <span className="stat-label">Serviços cadastrados</span>
          <strong>{servicos.length}</strong>
          <small>Serviços disponíveis</small>
        </div>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">CATÁLOGO</span>
            <h2>Lista de serviços</h2>
            <p>{filtrados.length} serviço(s) encontrado(s)</p>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              value={busca}
              onChange={e => setBusca(e.target.value)}
              placeholder="Buscar serviço..."
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Serviço</th>
                <th>Descrição</th>
                <th>Valor</th>
                <th>Cadastro</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {carregando ? (
                <tr>
                  <td colSpan="5" className="empty-state">
                    <RefreshCw size={18} />
                    Carregando serviços...
                  </td>
                </tr>
              ) : filtrados.map(s => (
                <tr key={s.id}>
                  <td>
                    <div className="client-cell">
                      <div className="stat-icon blue">
                        <Package size={18} />
                      </div>
                      <strong>{s.nome}</strong>
                    </div>
                  </td>

                  <td>{s.descricao || '—'}</td>
                  <td>
                    <strong className="order-value">
                      {formatarValor(s.valor)}
                    </strong>
                  </td>

                  <td>
                    {s.created_at
                      ? new Date(s.created_at).toLocaleDateString('pt-BR')
                      : '—'}
                  </td>

                  <td>
                    <div className="service-toolbar">
                      <button
                        className="icon-button"
                        title="Editar serviço"
                        onClick={() => abrirEdicao(s)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="icon-button danger"
                        title="Excluir serviço"
                        onClick={() => excluirServico(s.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!carregando && filtrados.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-state">
                    Nenhum serviço encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <div
          className="modal-backdrop"
          onClick={() => !salvando && setModal(false)}
        >
          <div
            className="modal-card"
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">CATÁLOGO DE SERVIÇOS</span>
                <h2>{editando ? 'Editar serviço' : 'Novo serviço'}</h2>
                <p>Preencha as informações abaixo.</p>
              </div>

              <button
                type="button"
                className="icon-button"
                disabled={salvando}
                onClick={() => setModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={salvarServico} className="form-grid">
              <label>
                Nome do serviço
                <input
                  value={nome}
                  onChange={e => setNome(e.target.value)}
                  required
                  placeholder="Ex.: Lavagem comum"
                />
              </label>

              <label>
                Descrição
                <input
                  value={descricao}
                  onChange={e => setDescricao(e.target.value)}
                  placeholder="Descreva o serviço"
                />
              </label>

              <label>
                Valor (R$)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={valor}
                  onChange={e => setValor(e.target.value)}
                  required
                  placeholder="0,00"
                />
              </label>

              {erro && (
                <div className="notice notice-error">{erro}</div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={salvando}
                  onClick={() => setModal(false)}
                >
                  Cancelar
                </button>

                <button className="btn-primary" disabled={salvando}>
                  {salvando
                    ? 'Salvando...'
                    : editando
                      ? 'Salvar alterações'
                      : 'Cadastrar serviço'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
