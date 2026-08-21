/**
 * Cadastros de fornecedores e segmentos.
 *
 * As duas telas sao gemeas — mesma estrutura, colunas diferentes — entao
 * moram no mesmo arquivo. Nao delete de verdade: o botao "Desativar"
 * corresponde ao soft delete (`ativo = false`) do CONTEXT.md 4.1. O
 * fornecedor inativo continua na tela, esmaecido, porque ele ainda
 * aparece nos relatorios de periodos passados.
 */

import { Botao, Card, CardCabecalho, CardCorpo, Selo } from '../components/common';
import { Icone } from '../components/Icone';
import { fornecedores, segmentos, compras } from '../mocks/dados';
import { formatarBRL } from '../utils/formato';

function totalDoFornecedor(nome: string) {
  return compras.filter((c) => c.fornecedor === nome).reduce((s, c) => s + c.valor, 0);
}

function totalDoSegmento(nome: string) {
  return compras.filter((c) => c.segmento === nome).reduce((s, c) => s + c.valor, 0);
}

export function FornecedoresPage() {
  return (
    <>
      <div className="pagina__cabecalho">
        <div>
          <h1>Fornecedores</h1>
          <p className="pagina__descricao">
            Fornecedor nunca e apagado de verdade: desativar tira ele do formulario de lancamento, mas
            mantem o historico intacto nos relatorios.
          </p>
        </div>
        <Botao icone="mais">Novo fornecedor</Botao>
      </div>

      <Card>
        <CardCabecalho titulo={`${fornecedores.length} cadastrados`} />
        <CardCorpo liso>
          <div className="tabela-wrap">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CNPJ / CPF</th>
                  <th>Telefone</th>
                  <th>Situacao</th>
                  <th className="num">Total comprado</th>
                  <th className="acoes">Acoes</th>
                </tr>
              </thead>
              <tbody>
                {fornecedores.map((f) => (
                  <tr key={f.id} style={f.ativo ? undefined : { opacity: 0.55 }}>
                    <td className="celula-principal">{f.nome}</td>
                    <td style={{ fontVariantNumeric: 'tabular-nums' }}>{f.documento}</td>
                    <td>{f.telefone}</td>
                    <td>
                      {f.ativo ? <Selo tom="sucesso">Ativo</Selo> : <Selo tom="neutro">Inativo</Selo>}
                    </td>
                    <td className="num">{formatarBRL(totalDoFornecedor(f.nome))}</td>
                    <td className="acoes">
                      <button type="button" className="btn btn--fantasma btn--pequeno" aria-label="Editar">
                        <Icone nome="editar" tamanho={15} />
                      </button>
                      <button type="button" className="btn btn--perigo btn--pequeno">
                        {f.ativo ? 'Desativar' : 'Reativar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardCorpo>
      </Card>
    </>
  );
}

export function SegmentosPage() {
  return (
    <>
      <div className="pagina__cabecalho">
        <div>
          <h1>Segmentos</h1>
          <p className="pagina__descricao">
            O segmento fica na compra, nao no fornecedor: o mesmo distribuidor pode vender mercearia
            numa semana e embalagem na outra.
          </p>
        </div>
        <Botao icone="mais">Novo segmento</Botao>
      </div>

      <Card>
        <CardCabecalho titulo={`${segmentos.length} cadastrados`} />
        <CardCorpo liso>
          <div className="tabela-wrap">
            <table className="tabela" style={{ minWidth: 520 }}>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Situacao</th>
                  <th className="num">Compras</th>
                  <th className="num">Total no periodo</th>
                  <th className="acoes">Acoes</th>
                </tr>
              </thead>
              <tbody>
                {segmentos.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <Selo tom="marca">{s.nome}</Selo>
                    </td>
                    <td>
                      {s.ativo ? <Selo tom="sucesso">Ativo</Selo> : <Selo tom="neutro">Inativo</Selo>}
                    </td>
                    <td className="num">{compras.filter((c) => c.segmento === s.nome).length}</td>
                    <td className="num">{formatarBRL(totalDoSegmento(s.nome))}</td>
                    <td className="acoes">
                      <button type="button" className="btn btn--fantasma btn--pequeno" aria-label="Editar">
                        <Icone nome="editar" tamanho={15} />
                      </button>
                      <button type="button" className="btn btn--perigo btn--pequeno">
                        Desativar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardCorpo>
      </Card>
    </>
  );
}
