/**
 * Tela de acesso — o primeiro contato com a identidade.
 *
 * Duas colunas: a esquerda escura e a "capa" da marca, a direita e o
 * formulario. Em telas estreitas a capa some e sobra so o formulario.
 *
 * O formulario tem dois modos, entrar e criar conta, no mesmo lugar: a
 * capa e a moldura sao as mesmas, so o miolo muda. Uma tela separada
 * duplicaria o layout inteiro para trocar tres campos.
 *
 * A validacao usa os schemas do shared — os MESMOS que a API roda ao
 * receber (CONTEXT.md 4.11). Validar aqui e so para o usuario ver o
 * erro sem esperar a ida ao servidor; quem manda continua sendo a API.
 */

import { useState } from 'react';
import type { SyntheticEvent } from 'react';
import { loginSchema, registrarSchema } from '@padaria/shared';
import type { Usuario } from '@padaria/shared';
import { Logo } from '../components/Logo';
import { Botao, Campo, Entrada } from '../components/common';
import { cadastrar, entrar } from '../services/auth';
import { ErroApi } from '../services/api';

type Modo = 'entrar' | 'cadastrar';

/** Erros de validacao por campo, no formato { email: 'E-mail invalido' }. */
type ErrosCampo = Partial<Record<'nome' | 'email' | 'senha', string>>;

export function LoginPage({ aoEntrar }: { aoEntrar: (usuario: Usuario) => void }) {
  const [modo, setModo] = useState<Modo>('entrar');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [errosCampo, setErrosCampo] = useState<ErrosCampo>({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cadastrando = modo === 'cadastrar';

  function trocarModo() {
    setModo(cadastrando ? 'entrar' : 'cadastrar');
    setErrosCampo({});
    setErroGeral('');
    setSenha('');
  }

  async function aoEnviar(evento: SyntheticEvent) {
    evento.preventDefault();
    setErrosCampo({});
    setErroGeral('');

    const schema = cadastrando ? registrarSchema : loginSchema;
    const conferido = schema.safeParse(cadastrando ? { nome, email, senha } : { email, senha });

    if (!conferido.success) {
      const encontrados: ErrosCampo = {};
      for (const problema of conferido.error.issues) {
        const campo = problema.path[0] as keyof ErrosCampo;
        // So a primeira mensagem de cada campo: o resto e ruido embaixo do input.
        if (campo && !encontrados[campo]) {
          encontrados[campo] = problema.message;
        }
      }
      setErrosCampo(encontrados);
      return;
    }

    setEnviando(true);

    try {
      const usuario = cadastrando
        ? await cadastrar(conferido.data as { nome: string; email: string; senha: string })
        : await entrar(conferido.data as { email: string; senha: string });

      aoEntrar(usuario);
    } catch (erro) {
      setErroGeral(
        erro instanceof ErroApi ? erro.message : 'Algo deu errado. Tente de novo.',
      );
      setEnviando(false);
    }
  }

  return (
    <div className="login">
      <section className="login__arte">
        <Logo tamanho={44} fundo="var(--cor-acento)" traco="var(--cor-texto)" />
        <div>
          <p className="login__frase">Toda compra no lugar certo.</p>
          <p className="login__apoio">
            Lance o que foi comprado durante o mes e descubra, no fim do periodo, para onde o dinheiro
            da padaria foi — por fornecedor, por segmento, com e sem nota fiscal.
          </p>
        </div>
        <p style={{ fontSize: 'var(--texto-xs)', color: 'rgba(255,253,249,0.45)' }}>
          Projeto academico · Sistema de controle de compras
        </p>
      </section>

      <section className="login__form">
        <form className="login__caixa" onSubmit={aoEnviar} noValidate>
          <div>
            <h1 style={{ fontSize: 'var(--texto-2xl)' }}>{cadastrando ? 'Criar conta' : 'Entrar'}</h1>
            <p className="pagina__descricao">
              {cadastrando
                ? 'Todos os usuarios enxergam as mesmas compras, fornecedores e segmentos.'
                : 'Use as credenciais cadastradas para acessar o sistema.'}
            </p>
          </div>

          {erroGeral ? (
            <p className="login__erro" role="alert">
              {erroGeral}
            </p>
          ) : null}

          {cadastrando ? (
            <Campo rotulo="Nome" erro={errosCampo.nome}>
              <Entrada
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Seu nome"
                autoComplete="name"
                erro={Boolean(errosCampo.nome)}
              />
            </Campo>
          ) : null}

          <Campo rotulo="E-mail" erro={errosCampo.email}>
            <Entrada
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@padaria.com"
              autoComplete="email"
              erro={Boolean(errosCampo.email)}
            />
          </Campo>

          <Campo
            rotulo="Senha"
            erro={errosCampo.senha}
            dica={cadastrando ? 'No minimo 8 caracteres.' : undefined}
          >
            <Entrada
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="********"
              autoComplete={cadastrando ? 'new-password' : 'current-password'}
              erro={Boolean(errosCampo.senha)}
            />
          </Campo>

          <Botao type="submit" bloco disabled={enviando}>
            {enviando ? 'Aguarde...' : cadastrando ? 'Criar conta' : 'Entrar'}
          </Botao>

          <p className="login__alternar">
            {cadastrando ? 'Ja tem conta?' : 'Ainda nao tem conta?'}{' '}
            <button type="button" className="login__link" onClick={trocarModo} disabled={enviando}>
              {cadastrando ? 'Entrar' : 'Criar uma agora'}
            </button>
          </p>
        </form>
      </section>
    </div>
  );
}
