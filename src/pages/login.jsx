
import { useState } from 'react';
import { Mail, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { supabase, supabaseConfigured } from '../lib/supabase';

export default function Login({ onLogin }) {
  const [modoCadastro, setModoCadastro] = useState(false);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  function trocarModo(cadastro) {
    setModoCadastro(cadastro);
    setMensagem('');
    setErro('');
    setSenha('');
    setConfirmarSenha('');
  }

  async function enviarFormulario(e) {
    e.preventDefault();
    setErro('');
    setMensagem('');

    if (!supabaseConfigured || !supabase) {
      setErro('Configure o Supabase no arquivo .env.');
      return;
    }

    if (modoCadastro && senha !== confirmarSenha) {
      setErro('As senhas não são iguais.');
      return;
    }

    if (senha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setCarregando(true);

    try {
      if (modoCadastro) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: senha
        });

        if (error) throw error;

        if (data.session) {
          onLogin(data.session);
        } else {
          setMensagem('Conta criada! Verifique seu e-mail para confirmar o cadastro.');
          setModoCadastro(false);
          setSenha('');
          setConfirmarSenha('');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password: senha
        });

        if (error) throw error;
        onLogin(data.session);
      }
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-premium">

        <aside className="login-brand">
          <div className="login-brand-top">
            <div className="login-brand-icon">🧺</div>
            <div>
              <h1>Lavanderia <span>Pro</span></h1>
              <p>Sistema de Gestão</p>
            </div>
          </div>

          <div className="login-brand-message">
            <h2>
              Sua lavanderia<br />
              mais organizada<br />
              e eficiente.
            </h2>

            <ul>
              <li><CheckCircle2 size={19} /> Gerencie clientes</li>
              <li><CheckCircle2 size={19} /> Acompanhe pedidos</li>
              <li><CheckCircle2 size={19} /> Controle seu negócio</li>
            </ul>
          </div>

          <div className="login-brand-footer">
            Gestão simples, resultados melhores.
          </div>

          <div className="brand-decoration brand-decoration-one" />
          <div className="brand-decoration brand-decoration-two" />
        </aside>

        <section className="login-form-side">
          <div className="login-card">

            <div className="login-tabs">
              <button
                type="button"
                className={!modoCadastro ? 'tab active' : 'tab'}
                onClick={() => trocarModo(false)}
              >
                Entrar
              </button>

              <button
                type="button"
                className={modoCadastro ? 'tab active' : 'tab'}
                onClick={() => trocarModo(true)}
              >
                Criar Conta
              </button>
            </div>

            <div className="login-content">
              <h2>
                {modoCadastro ? 'Crie sua conta' : 'Bem-vindo de volta!'}
              </h2>

              <p className="login-description">
                {modoCadastro
                  ? 'Preencha seus dados para começar.'
                  : 'Faça login para acessar seu painel.'}
              </p>

              <form onSubmit={enviarFormulario} className="login-form">

                <label className="login-field">
                  <span>E-mail</span>
                  <div className="login-input-wrap">
                    <Mail size={18} />
                    <input
                      type="email"
                      placeholder="Digite seu e-mail"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </label>

                <label className="login-field">
                  <span>Senha</span>
                  <div className="login-input-wrap">
                    <Lock size={18} />
                    <input
                      type="password"
                      placeholder="Digite sua senha"
                      value={senha}
                      onChange={e => setSenha(e.target.value)}
                      minLength={6}
                      required
                    />
                  </div>
                </label>

                {modoCadastro && (
                  <label className="login-field">
                    <span>Confirmar senha</span>
                    <div className="login-input-wrap">
                      <Lock size={18} />
                      <input
                        type="password"
                        placeholder="Digite a senha novamente"
                        value={confirmarSenha}
                        onChange={e => setConfirmarSenha(e.target.value)}
                        minLength={6}
                        required
                      />
                    </div>
                  </label>
                )}

                {erro && <div className="login-error">{erro}</div>}
                {mensagem && <div className="login-success">{mensagem}</div>}

                <button
                  type="submit"
                  className="login-submit"
                  disabled={carregando}
                >
                  {carregando
                    ? 'Aguarde...'
                    : modoCadastro
                      ? 'Criar Conta'
                      : 'Entrar'}
                  <ArrowRight size={18} />
                </button>
              </form>

              <div className="login-footer">
                <p>
                  {modoCadastro ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'}
                  <button onClick={() => trocarModo(!modoCadastro)}>
                    {modoCadastro ? 'Fazer login' : 'Criar conta'}
                  </button>
                </p>
              </div>

              <p className="login-copyright">
                © 2026 Lavanderia Pro — Todos os direitos reservados.
              </p>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}
