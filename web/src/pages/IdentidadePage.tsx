/**
 * Style guide vivo — a pagina de referencia da identidade visual.
 *
 * Serve para tres coisas:
 *  1. o grupo inteiro ver a paleta e os componentes sem abrir o CSS;
 *  2. quem for codar uma tela nova copiar daqui em vez de inventar;
 *  3. render bonito na apresentacao, quando a banca perguntar
 *     "por que essas cores?".
 *
 * Se um estilo nao aparece aqui, ele provavelmente nao deveria existir.
 */

import { Logo } from '../components/Logo';
import { Botao, Card, CardCabecalho, CardCorpo, Campo, Entrada, Indicador, Selo, Seletor } from '../components/common';
import { Icone } from '../components/Icone';
import type { NomeIcone } from '../components/Icone';

const CORES_MARCA = [
  { nome: 'Primaria', hex: '#B4571F', uso: 'Botao principal, links, item ativo' },
  { nome: 'Primaria escura', hex: '#8F4318', uso: 'Hover do botao principal' },
  { nome: 'Primaria clara', hex: '#F4E3D6', uso: 'Fundo de selo, destaque suave' },
  { nome: 'Acento', hex: '#E0A64A', uso: 'Graficos, "sem nota", detalhes' },
  { nome: 'Acento claro', hex: '#FBF0DA', uso: 'Fundo de aviso' },
];

const CORES_NEUTRAS = [
  { nome: 'Fundo', hex: '#FDF9F3', uso: 'Fundo da pagina' },
  { nome: 'Superficie', hex: '#FFFFFF', uso: 'Cards e tabelas' },
  { nome: 'Superficie alt', hex: '#F7F1E7', uso: 'Cabecalho de tabela' },
  { nome: 'Borda', hex: '#E8DDCD', uso: 'Divisorias' },
  { nome: 'Texto', hex: '#2B2118', uso: 'Texto principal, sidebar' },
  { nome: 'Texto suave', hex: '#7A6A58', uso: 'Rotulos e legendas' },
];

const CORES_SEMANTICAS = [
  { nome: 'Sucesso', hex: '#4C7A34', uso: 'Compra COM nota, ativo' },
  { nome: 'Aviso', hex: '#B8822F', uso: 'Compra SEM nota' },
  { nome: 'Alerta', hex: '#C4482A', uso: 'Erro, acao destrutiva' },
  { nome: 'Info', hex: '#2F6F8F', uso: 'Mensagem neutra' },
];

const ICONES: NomeIcone[] = [
  'compras',
  'fornecedores',
  'segmentos',
  'relatorios',
  'identidade',
  'mais',
  'busca',
  'filtro',
  'editar',
  'lixeira',
  'sair',
  'esquerda',
  'direita',
];

function Paleta({ cores }: { cores: { nome: string; hex: string; uso: string }[] }) {
  return (
    <div className="paleta">
      {cores.map((c) => (
        <div className="amostra" key={c.hex + c.nome}>
          <div className="amostra__cor" style={{ background: c.hex }} />
          <div className="amostra__info">
            <div className="amostra__nome">{c.nome}</div>
            <div className="amostra__hex">{c.hex}</div>
            <div style={{ color: 'var(--cor-texto-suave)', marginTop: 4 }}>{c.uso}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function IdentidadePage() {
  return (
    <>
      <div className="pagina__cabecalho">
        <div>
          <h1>Identidade visual</h1>
          <p className="pagina__descricao">
            Direcao "padaria artesanal": tons de crosta de pao, ambar e creme, com layout limpo de
            sistema de gestao. Quente o bastante para lembrar padaria, sobrio o bastante para ler
            tabela de dinheiro por 20 minutos sem cansar.
          </p>
        </div>
      </div>

      <Card>
        <CardCabecalho titulo="Marca" />
        <CardCorpo>
          <div className="linha" style={{ gap: 'var(--esp-8)', alignItems: 'flex-start' }}>
            <div className="pilha" style={{ alignItems: 'center' }}>
              <Logo tamanho={88} />
              <span className="campo__dica">Sobre claro</span>
            </div>
            <div
              className="pilha"
              style={{
                alignItems: 'center',
                background: 'var(--cor-texto)',
                padding: 'var(--esp-5)',
                borderRadius: 'var(--raio-lg)',
              }}
            >
              <Logo tamanho={88} fundo="var(--cor-acento)" traco="var(--cor-texto)" />
              <span className="campo__dica" style={{ color: 'rgba(255,253,249,0.6)' }}>
                Sobre escuro
              </span>
            </div>
            <div className="pilha" style={{ alignItems: 'center' }}>
              <Logo tamanho={32} />
              <Logo tamanho={20} />
              <span className="campo__dica">Reducoes (favicon)</span>
            </div>
            <p style={{ flex: 1, minWidth: 260, color: 'var(--cor-texto-suave)', fontSize: 'var(--texto-sm)' }}>
              O simbolo e um pao com tres cortes na crosta. Poucas formas e traco grosso de proposito:
              continua legivel a 16px na aba do navegador.
              <br />
              <br />
              <strong style={{ color: 'var(--cor-texto)' }}>O nome do sistema ainda esta em aberto.</strong> Assim que
              o grupo decidir, ele entra ao lado do simbolo na sidebar e no login — o desenho ja foi
              feito prevendo esse encaixe.
            </p>
          </div>
        </CardCorpo>
      </Card>

      <Card>
        <CardCabecalho titulo="Cores de marca" />
        <CardCorpo>
          <Paleta cores={CORES_MARCA} />
        </CardCorpo>
      </Card>

      <Card>
        <CardCabecalho titulo="Neutros" />
        <CardCorpo>
          <Paleta cores={CORES_NEUTRAS} />
        </CardCorpo>
      </Card>

      <Card>
        <CardCabecalho titulo="Cores semanticas" />
        <CardCorpo>
          <p className="pagina__descricao" style={{ marginBottom: 'var(--esp-5)' }}>
            A dupla mais importante do sistema: <strong>verde = com nota</strong>,{' '}
            <strong>ambar = sem nota</strong>. Essa convencao vale em toda a aplicacao — selo, grafico,
            tabela, indicador. Nunca inverter.
          </p>
          <Paleta cores={CORES_SEMANTICAS} />
        </CardCorpo>
      </Card>

      <Card>
        <CardCabecalho titulo="Tipografia" />
        <CardCorpo>
          <div className="pilha">
            <div>
              <span className="campo__dica">Fraunces · titulos e marca</span>
              <p style={{ fontFamily: 'var(--fonte-titulo)', fontSize: 'var(--texto-3xl)', lineHeight: 1.15 }}>
                Toda compra no lugar certo
              </p>
            </div>
            <div>
              <span className="campo__dica">Inter · interface e dados</span>
              <p style={{ fontSize: 'var(--texto-base)' }}>
                O usuario alimenta a tela de compras ao longo do mes e extrai relatorios no fim do
                periodo.
              </p>
              <p style={{ fontSize: 'var(--texto-sm)', color: 'var(--cor-texto-suave)' }}>
                Texto de apoio, 14px — rotulos, legendas e descricoes.
              </p>
            </div>
            <div>
              <span className="campo__dica">Numeros · tabular-nums, sempre alinhados a direita</span>
              <p style={{ fontVariantNumeric: 'tabular-nums', fontSize: 'var(--texto-xl)', fontWeight: 600 }}>
                R$ 1.234,56 · R$ 98.700,00 · R$ 445,00
              </p>
            </div>
          </div>
        </CardCorpo>
      </Card>

      <Card>
        <CardCabecalho titulo="Botoes" />
        <CardCorpo>
          <div className="pilha">
            <div className="linha">
              <Botao>Primario</Botao>
              <Botao variante="secundario">Secundario</Botao>
              <Botao variante="fantasma">Fantasma</Botao>
              <Botao variante="perigo">Perigo</Botao>
              <Botao disabled>Desabilitado</Botao>
            </div>
            <div className="linha">
              <Botao icone="mais">Com icone</Botao>
              <Botao variante="secundario" pequeno icone="editar">
                Pequeno
              </Botao>
            </div>
          </div>
        </CardCorpo>
      </Card>

      <Card>
        <CardCabecalho titulo="Selos" />
        <CardCorpo>
          <div className="linha">
            <Selo tom="sucesso">NF 018342</Selo>
            <Selo tom="aviso">Sem nota</Selo>
            <Selo tom="alerta">Erro</Selo>
            <Selo tom="marca">Mercearia</Selo>
            <Selo tom="neutro">Inativo</Selo>
          </div>
        </CardCorpo>
      </Card>

      <Card>
        <CardCabecalho titulo="Campos de formulario" />
        <CardCorpo>
          <div className="formulario formulario--2col">
            <Campo rotulo="Texto" dica="Dica do campo">
              <Entrada placeholder="Digite aqui" />
            </Campo>
            <Campo rotulo="Selecao">
              <Seletor defaultValue="1">
                <option value="1">Mercearia</option>
                <option value="2">Embalagem</option>
              </Seletor>
            </Campo>
            <Campo rotulo="Valor em reais" dica="Sempre no formato brasileiro">
              <Entrada className="entrada--dinheiro" defaultValue="1.234,56" />
            </Campo>
            <Campo rotulo="Com erro" erro="Informe um valor maior que zero">
              <Entrada erro defaultValue="0,00" className="entrada--dinheiro" />
            </Campo>
          </div>
        </CardCorpo>
      </Card>

      <Card>
        <CardCabecalho titulo="Indicadores" />
        <CardCorpo>
          <div className="indicadores">
            <Indicador rotulo="Total no periodo" valor="R$ 23.593,65" nota="12 lancamentos" />
            <Indicador rotulo="Com nota" valor="R$ 20.609,10" cor="var(--cor-sucesso)" />
            <Indicador rotulo="Sem nota" valor="R$ 2.984,55" cor="var(--cor-aviso)" />
          </div>
        </CardCorpo>
      </Card>

      <Card>
        <CardCabecalho titulo="Icones" />
        <CardCorpo>
          <div className="linha" style={{ gap: 'var(--esp-6)' }}>
            {ICONES.map((n) => (
              <div key={n} className="pilha" style={{ alignItems: 'center', gap: 'var(--esp-2)', minWidth: 68 }}>
                <Icone nome={n} tamanho={24} />
                <span className="campo__dica">{n}</span>
              </div>
            ))}
          </div>
        </CardCorpo>
      </Card>

      <Card>
        <CardCabecalho titulo="Regras que valem para toda tela nova" />
        <CardCorpo>
          <ul style={{ paddingLeft: 'var(--esp-5)', display: 'grid', gap: 'var(--esp-2)', fontSize: 'var(--texto-sm)' }}>
            <li>Nenhum valor de cor, fonte ou espaco escrito na mao — sempre um token de tokens.css.</li>
            <li>Dinheiro: alinhado a direita, tabular-nums, formatado com formatarBRL().</li>
            <li>Verde e com nota, ambar e sem nota. Em qualquer componente.</li>
            <li>Data aparece como dd/mm/aaaa; nunca passe data_compra por new Date().</li>
            <li>Toda tabela vive dentro de .tabela-wrap, para rolar sozinha em tela estreita.</li>
            <li>Todo botao so de icone precisa de aria-label.</li>
          </ul>
        </CardCorpo>
      </Card>
    </>
  );
}
