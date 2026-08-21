/**
 * Tela de lancamento de compras — a tela mais usada do sistema.
 *
 * Formulario em cima, lista embaixo. O usuario lanca varias compras em
 * sequencia; nao faz sentido esconder o formulario atras de um modal.
 *
 * Demonstra as regras visuais que valem para o sistema todo:
 *  - valor digitado em pt-BR, com virgula (utils/formato.ts)
 *  - "numero da nota" so aparece quando a compra tem nota
 *  - com nota = verde, sem nota = ambar, em qualquer lugar
 */

import { useMemo, useState } from 'react';
import {
  Botao,
  Campo,
  Card,
  CardCabecalho,
  CardCorpo,
  Entrada,
  Indicador,
  Opcoes,
  Selo,
  SeloNota,
  Seletor,
  Vazio,
} from '../components/common';
import { Icone } from '../components/Icone';
import type { FiltroNota } from '@padaria/shared';
import { compras as comprasMock, fornecedores, segmentos, resumo } from '../mocks/dados';
import { formatarBRL, formatarData, hojeISO, mascararValorBR } from '../utils/formato';


export function ComprasPage() {
  const [valor, setValor] = useState('');
  const [comNota, setComNota] = useState<'sim' | 'nao'>('sim');
  const [filtro, setFiltro] = useState<FiltroNota>('todas');
  const [busca, setBusca] = useState('');

  const lista = useMemo(() => {
    return comprasMock.filter((c) => {
      const passaNota = filtro === 'todas' || (filtro === 'com' ? c.comNota : !c.comNota);
      const alvo = `${c.fornecedor} ${c.segmento}`.toLowerCase();
      return passaNota && alvo.includes(busca.trim().toLowerCase());
    });
  }, [filtro, busca]);

  return (
    <>
      <div className="pagina__cabecalho">
        <div>
          <h1>Compras de agosto</h1>
          <p className="pagina__descricao">
            Lance aqui cada compra feita junto aos fornecedores. Um lancamento guarda o valor total da
            compra — o sistema nao controla produto a produto.
          </p>
        </div>
      </div>

      <div className="indicadores">
        <Indicador
          rotulo="Total no periodo"
          valor={formatarBRL(resumo.total)}
          nota={`${resumo.quantidadeCompras} lancamentos`}
        />
        <Indicador
          rotulo="Com nota fiscal"
          valor={formatarBRL(resumo.totalComNota)}
          nota={`${((resumo.totalComNota / resumo.total) * 100).toFixed(1)}% do total`}
          cor="var(--cor-sucesso)"
        />
        <Indicador
          rotulo="Sem nota fiscal"
          valor={formatarBRL(resumo.totalSemNota)}
          nota={`${((resumo.totalSemNota / resumo.total) * 100).toFixed(1)}% do total`}
          cor="var(--cor-aviso)"
        />
        <Indicador
          rotulo="Ticket medio"
          valor={formatarBRL(resumo.total / resumo.quantidadeCompras)}
          nota="Por lancamento"
        />
      </div>

      <Card>
        <CardCabecalho titulo="Novo lancamento" />
        <CardCorpo>
          <form className="formulario" onSubmit={(e) => e.preventDefault()}>
            <div className="formulario formulario--2col">
              <Campo rotulo="Fornecedor">
                <Seletor defaultValue="">
                  <option value="" disabled>
                    Selecione...
                  </option>
                  {/* Fornecedor inativo nao entra no dropdown (CONTEXT.md 4.1) */}
                  {fornecedores
                    .filter((f) => f.ativo)
                    .map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.nome}
                      </option>
                    ))}
                </Seletor>
              </Campo>

              <Campo rotulo="Segmento">
                <Seletor defaultValue="">
                  <option value="" disabled>
                    Selecione...
                  </option>
                  {segmentos
                    .filter((s) => s.ativo)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nome}
                      </option>
                    ))}
                </Seletor>
              </Campo>

              <Campo rotulo="Valor total (R$)" dica="Digite no formato brasileiro: 1.234,56">
                <Entrada
                  className="entrada--dinheiro"
                  inputMode="numeric"
                  placeholder="0,00"
                  value={valor}
                  onChange={(e) => setValor(mascararValorBR(e.target.value))}
                />
              </Campo>

              <Campo rotulo="Data da compra" dica="Nao pode ser uma data futura">
                <Entrada type="date" max={hojeISO()} defaultValue={hojeISO()} />
              </Campo>
            </div>

            <div className="linha" style={{ gap: 'var(--esp-6)', alignItems: 'flex-end' }}>
              <div className="campo">
                <span className="campo__rotulo">Nota fiscal</span>
                <Opcoes
                  valor={comNota}
                  aoMudar={setComNota}
                  opcoes={[
                    { valor: 'sim', rotulo: 'Com nota' },
                    { valor: 'nao', rotulo: 'Sem nota' },
                  ]}
                />
              </div>

              {/* O numero da nota so existe quando ha nota — esconder o campo
                  evita o usuario preencher e o backend recusar. */}
              {comNota === 'sim' ? (
                <div className="campo" style={{ flex: 1, minWidth: 200 }}>
                  <span className="campo__rotulo">Numero da nota</span>
                  <Entrada placeholder="Ex.: 018342" />
                </div>
              ) : (
                <p className="campo__dica" style={{ paddingBottom: 'var(--esp-3)' }}>
                  Compras sem nota entram no relatorio marcadas em ambar.
                </p>
              )}
            </div>

            <Campo rotulo="Observacao" dica="Opcional">
              <textarea className="entrada" placeholder="Ex.: entrega parcial, faltou 1 saco de farinha" />
            </Campo>

            <div className="linha" style={{ justifyContent: 'flex-end' }}>
              <Botao variante="secundario" type="reset">
                Limpar
              </Botao>
              <Botao icone="mais" type="submit">
                Lancar compra
              </Botao>
            </div>
          </form>
        </CardCorpo>
      </Card>

      <Card>
        <CardCabecalho
          titulo="Lancamentos"
          acao={
            <div className="filtros">
              <Opcoes
                valor={filtro}
                aoMudar={setFiltro}
                opcoes={[
                  { valor: 'todas', rotulo: 'Todas' },
                  { valor: 'com', rotulo: 'Com nota' },
                  { valor: 'sem', rotulo: 'Sem nota' },
                ]}
              />
              <Entrada
                placeholder="Buscar fornecedor ou segmento"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                style={{ width: 260 }}
              />
            </div>
          }
        />
        <CardCorpo liso>
          {lista.length === 0 ? (
            <Vazio titulo="Nenhuma compra encontrada" descricao="Ajuste o filtro ou a busca para ver os lancamentos." />
          ) : (
            <div className="tabela-wrap">
              <table className="tabela">
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Fornecedor</th>
                    <th>Segmento</th>
                    <th>Nota</th>
                    <th className="num">Valor</th>
                    <th className="acoes">Acoes</th>
                  </tr>
                </thead>
                <tbody>
                  {lista.map((c) => (
                    <tr key={c.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>{formatarData(c.dataCompra)}</td>
                      <td>
                        <div className="celula-principal">{c.fornecedor}</div>
                        <div className="celula-sub">lancado por {c.lancadoPor}</div>
                      </td>
                      <td>
                        <Selo tom="marca">{c.segmento}</Selo>
                      </td>
                      <td>
                        <SeloNota comNota={c.comNota} numero={c.numeroNota} />
                      </td>
                      <td className="num">{formatarBRL(c.valor)}</td>
                      <td className="acoes">
                        <button type="button" className="btn btn--fantasma btn--pequeno" aria-label="Editar">
                          <Icone nome="editar" tamanho={15} />
                        </button>
                        <button type="button" className="btn btn--perigo btn--pequeno" aria-label="Excluir">
                          <Icone nome="lixeira" tamanho={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="paginacao">
            <span>
              Mostrando {lista.length} de {comprasMock.length} lancamentos
            </span>
            <div className="paginacao__controles">
              <Botao variante="secundario" pequeno icone="esquerda" disabled>
                Anterior
              </Botao>
              <span style={{ padding: '0 var(--esp-2)' }}>Pagina 1 de 1</span>
              <Botao variante="secundario" pequeno disabled>
                Proxima
              </Botao>
            </div>
          </div>
        </CardCorpo>
      </Card>
    </>
  );
}
