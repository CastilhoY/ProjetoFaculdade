/**
 * Tela de login — o primeiro contato com a identidade.
 *
 * Duas colunas: a esquerda escura e a "capa" da marca, a direita e o
 * formulario. Em telas estreitas a capa some e sobra so o formulario.
 *
 * Ainda nao chama a API — o botao apenas entra na aplicacao.
 */

import { useState } from 'react';
import { Logo } from '../components/Logo';
import { Botao, Campo, Entrada } from '../components/common';

export function LoginPage({ aoEntrar }: { aoEntrar: () => void }) {
  const [email, setEmail] = useState('teste@padaria.com');
  const [senha, setSenha] = useState('123456');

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
        <form
          className="login__caixa"
          onSubmit={(e) => {
            e.preventDefault();
            aoEntrar();
          }}
        >
          <div>
            <h1 style={{ fontSize: 'var(--texto-2xl)' }}>Entrar</h1>
            <p className="pagina__descricao">Use as credenciais cadastradas para acessar o sistema.</p>
          </div>

          <Campo rotulo="E-mail">
            <Entrada
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@padaria.com"
              autoComplete="email"
            />
          </Campo>

          <Campo rotulo="Senha">
            <Entrada
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="********"
              autoComplete="current-password"
            />
          </Campo>

          <Botao type="submit" bloco>
            Entrar
          </Botao>

          <p className="login__aviso">
            <strong>Prototipo visual.</strong> A autenticacao real (bcrypt + JWT) entra quando a API
            estiver de pe. Qualquer clique em "Entrar" abre a aplicacao.
          </p>
        </form>
      </section>
    </div>
  );
}
