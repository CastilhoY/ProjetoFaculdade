/**
 * Tela de relatorios.
 *
 * Os dois relatorios pedidos sao a mesma consulta variando o agrupamento
 * (CONTEXT.md, secao 6) — entao a tela tambem e uma so, com um alternador
 * "por fornecedor / por segmento". Um endpoint, uma tela, dois relatorios.
 *
 * Cada barra e dividida em verde (com nota) e ambar (sem nota): a
 * proporcao de gasto fora de nota fica visivel sem ler numero nenhum.
 */

import { useState } from 'react';
import {
  Botao,
  Campo,
  Card,
  CardCabecalho,
  CardCorpo,
  Entrada,
  Indicador,
  Opcoes,
  Vazio,
} from '../components/ui';
import { montarRelatorio } from '../mocks/dados';
import type { FiltroNota } from '../mocks/dados';
import { formatarBRL } from '../utils/formato';

type Agrupamento = 'fornecedor' | 'segmento';

export function RelatoriosPage() {
  const [agrupamento, setAgrupamento] = useState<Agrupamento>('fornecedor');
  const [filtroNota, setFiltroNota] = useState<FiltroNota>('todas');

  const { itens, resumo } = montarRelatorio(agrupamento, filtroNota);
  const maior = itens.length > 0 ? Math.max(...itens.map((i) => i.total)) : 0;

  return (
    <>
      <div className="pagina__cabecalho">
        <div>
          <h1>Para onde o dinheiro foi</h1>
          <p className="pagina__descricao">
            Total gasto no periodo, agrupado e ranqueado do maior para o menor. A divisao entre com e
            sem nota aparece em cada linha.
          </p>
        </div>
        <Botao variante="secundario">Exportar</Botao>
      </div>

      <Card>
        <CardCorpo>
          <div className="filtros">
            <div className="campo">
              <span className="campo__rotulo">Agrupar por</span>
              <Opcoes
                valor={agrupamento}
                aoMudar={setAgrupamento}
                opcoes={[
                  { valor: 'fornecedor', rotulo: 'Fornecedor' },
                  { valor: 'segmento', rotulo: 'Segmento' },
                ]}
              />
            </div>

            <Campo rotulo="Inicio">
              <Entrada type="date" defaultValue="2026-08-01" />
            </Campo>

            <Campo rotulo="Fim">
              <Entrada type="date" defaultValue="2026-08-31" />
            </Campo>

            <div className="campo">
              <span className="campo__rotulo">Nota fiscal</span>
              <Opcoes
                valor={filtroNota}
                aoMudar={setFiltroNota}
                opcoes={[
                  { valor: 'todas', rotulo: 'Ambas' },
                  { valor: 'com', rotulo: 'Com nota' },
                  { valor: 'sem', rotulo: 'Sem nota' },
                ]}
              />
            </div>

            <Botao icone="filtro">Aplicar</Botao>
          </div>
        </CardCorpo>
      </Card>

      <div className="indicadores">
        <Indicador rotulo="Total no periodo" valor={formatarBRL(resumo.total)} nota="01/08 a 31/08/2026" />
        <Indicador rotulo="Com nota" valor={formatarBRL(resumo.totalComNota)} cor="var(--cor-sucesso)" />
        <Indicador rotulo="Sem nota" valor={formatarBRL(resumo.totalSemNota)} cor="var(--cor-aviso)" />
        <Indicador rotulo="Compras" valor={String(resumo.quantidadeCompras)} nota="Lancamentos no periodo" />
      </div>

      <Card>
        <CardCabecalho
          titulo={agrupamento === 'fornecedor' ? 'Ranking por fornecedor' : 'Ranking por segmento'}
          acao={
            <div className="legenda">
              <span className="legenda__item">
                <span className="legenda__cor" style={{ background: 'var(--cor-sucesso)' }} />
                Com nota
              </span>
              <span className="legenda__item">
                <span className="legenda__cor" style={{ background: 'var(--cor-acento)' }} />
                Sem nota
              </span>
            </div>
          }
        />
        <CardCorpo>
          {itens.length === 0 ? (
            <Vazio titulo="Nenhuma compra no periodo" descricao="Ajuste as datas ou o filtro de nota fiscal." />
          ) : null}
          <div className="grafico">
            {itens.map((item) => {
              const larguraTotal = (item.total / maior) * 100;
              const fatiaComNota = item.total > 0 ? (item.totalComNota / item.total) * 100 : 0;

              return (
                <div className="barra-linha" key={item.id}>
                  <span className="barra-nome">{item.nome}</span>
                  <span className="barra-valor">{formatarBRL(item.total)}</span>

                  <div
                    className="barra-trilho"
                    role="img"
                    aria-label={`${item.nome}: ${formatarBRL(item.total)}, ${item.percentualDoTotal.toFixed(1)} por cento do total`}
                  >
                    <div style={{ width: `${larguraTotal}%`, display: 'flex', height: '100%' }}>
                      <div className="barra-parte barra-parte--com-nota" style={{ width: `${fatiaComNota}%` }} />
                      <div className="barra-parte barra-parte--sem-nota" style={{ width: `${100 - fatiaComNota}%` }} />
                    </div>
                  </div>

                  <div className="barra-legenda">
                    <span>{item.percentualDoTotal.toFixed(1)}% do total</span>
                    <span>
                      {item.quantidadeCompras} {item.quantidadeCompras === 1 ? 'compra' : 'compras'}
                    </span>
                    <span>com nota {formatarBRL(item.totalComNota)}</span>
                    <span>sem nota {formatarBRL(item.totalSemNota)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardCorpo>
      </Card>

      <Card>
        <CardCabecalho titulo="Detalhamento" />
        <CardCorpo liso>
          <div className="tabela-wrap">
            <table className="tabela">
              <thead>
                <tr>
                  <th>#</th>
                  <th>{agrupamento === 'fornecedor' ? 'Fornecedor' : 'Segmento'}</th>
                  <th className="num">Compras</th>
                  <th className="num">Com nota</th>
                  <th className="num">Sem nota</th>
                  <th className="num">Total</th>
                  <th className="num">% do total</th>
                </tr>
              </thead>
              <tbody>
                {itens.map((item, i) => (
                  <tr key={item.id}>
                    <td style={{ color: 'var(--cor-texto-suave)' }}>{i + 1}</td>
                    <td className="celula-principal">{item.nome}</td>
                    <td className="num">{item.quantidadeCompras}</td>
                    <td className="num" style={{ color: 'var(--cor-sucesso)' }}>
                      {formatarBRL(item.totalComNota)}
                    </td>
                    <td className="num" style={{ color: 'var(--cor-aviso)' }}>
                      {formatarBRL(item.totalSemNota)}
                    </td>
                    <td className="num">{formatarBRL(item.total)}</td>
                    <td className="num">{item.percentualDoTotal.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: 'var(--cor-superficie-alt)', fontWeight: 700 }}>
                  <td />
                  <td>Total</td>
                  <td className="num">{resumo.quantidadeCompras}</td>
                  <td className="num">{formatarBRL(resumo.totalComNota)}</td>
                  <td className="num">{formatarBRL(resumo.totalSemNota)}</td>
                  <td className="num">{formatarBRL(resumo.total)}</td>
                  <td className="num">100,0%</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardCorpo>
      </Card>
    </>
  );
}
