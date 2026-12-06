import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  Loader2,
  PlusCircle,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  ConfirmModalConfig,
  RegistroComprovanteFiscal,
  RegistroInformeRendimento,
  RegistroPessoaTitular,
  TabId,
  WorkspaceConfig,
} from '../types/ir';
import { formatarMoedaBRL } from '../utils/validators';

interface TabelasRegistroTabProps {
  titulares: RegistroPessoaTitular[];
  informes: RegistroInformeRendimento[];
  comprovantes: RegistroComprovanteFiscal[];
  isGoogleConnected: boolean;
  workspaceConfig: WorkspaceConfig;
  isSyncing: boolean;
  onSyncFromSheets: () => Promise<void>;
  onDeleteInforme: (id: string) => void;
  onDeleteComprovante: (id: string) => void;
  onDeleteTitular: (id: string) => void;
  onRequestConfirm: (cfg: ConfirmModalConfig) => void;
  onNavigateTab: (tab: TabId) => void;
  onAnnounce: (msg: string, assertive?: boolean) => void;
}

type SubTabela = 'informes' | 'comprovantes' | 'titulares';

export function TabelasRegistroTab({
  titulares,
  informes,
  comprovantes,
  isGoogleConnected,
  workspaceConfig,
  isSyncing,
  onSyncFromSheets,
  onDeleteInforme,
  onDeleteComprovante,
  onDeleteTitular,
  onRequestConfirm,
  onNavigateTab,
  onAnnounce,
}: TabelasRegistroTabProps) {
  const [subTabela, setSubTabela] = useState<SubTabela>('informes');
  const [busca, setBusca] = useState('');

  const termo = busca.trim().toLowerCase();

  const informesFiltrados = useMemo(() => {
    if (!termo) return informes;
    return informes.filter(
      (i) =>
        i.instituicaoBanco.toLowerCase().includes(termo) ||
        i.tipoRendimento.toLowerCase().includes(termo) ||
        i.mesReferencia.toLowerCase().includes(termo) ||
        i.observacao.toLowerCase().includes(termo)
    );
  }, [informes, termo]);

  const comprovantesFiltrados = useMemo(() => {
    if (!termo) return comprovantes;
    return comprovantes.filter(
      (c) =>
        c.categoria.toLowerCase().includes(termo) ||
        c.descricaoEmitente.toLowerCase().includes(termo) ||
        c.cpfCnpjEmitente.toLowerCase().includes(termo) ||
        c.observacao.toLowerCase().includes(termo)
    );
  }, [comprovantes, termo]);

  const titularesFiltrados = useMemo(() => {
    if (!termo) return titulares;
    return titulares.filter(
      (t) =>
        t.nomeCompleto.toLowerCase().includes(termo) ||
        t.cpf.toLowerCase().includes(termo) ||
        t.email.toLowerCase().includes(termo)
    );
  }, [titulares, termo]);

  const somaInformes = useMemo(
    () => informesFiltrados.reduce((acc, i) => acc + i.valor, 0),
    [informesFiltrados]
  );

  const somaComprovantes = useMemo(
    () => comprovantesFiltrados.reduce((acc, c) => acc + c.valor, 0),
    [comprovantesFiltrados]
  );

  const confirmarRemocao = (tipo: SubTabela, id: string, resumo: string) => {
    onRequestConfirm({
      title: 'Remover registro da visualização local?',
      description:
        'Esta ação remove o registro desta tabela no aplicativo (linhas já salvas na sua planilha do Google Sheets e arquivos no Drive permanecem preservados por segurança).',
      details: [`Registro selecionado: ${resumo}`],
      confirmLabel: 'Confirmar remoção',
      variant: 'danger',
      onConfirm: () => {
        if (tipo === 'informes') onDeleteInforme(id);
        if (tipo === 'comprovantes') onDeleteComprovante(id);
        if (tipo === 'titulares') onDeleteTitular(id);
        onAnnounce(`Registro "${resumo}" removido da lista local.`, false);
      },
    });
  };

  return (
    <div className="space-y-6">
      <div
        className="rounded-xl border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Lista de Registros</h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Consulte todos os registros gravados com data automática de inclusão e exclusivamente o link do anexo no Google Drive.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {isGoogleConnected && workspaceConfig.spreadsheetId && (
              <>
                <button
                  type="button"
                  onClick={onSyncFromSheets}
                  disabled={isSyncing}
                  className="min-h-[40px] inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold whitespace-nowrap disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--bg-muted)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {isSyncing ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  )}
                  Sincronizar do Google Sheets
                </button>
                <a
                  href={workspaceConfig.spreadsheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-semibold whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                  Abrir Planilha
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </>
            )}
            <button
              type="button"
              onClick={() => onNavigateTab('entrada')}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-text)',
              }}
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Adicionar novo registro
            </button>
          </div>
        </div>

        {/* Sub-abas e busca */}
        <div className="mt-5 flex flex-col gap-3 border-t pt-4 md:flex-row md:items-center md:justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
          <div
            role="tablist"
            aria-label="Selecionar tabela de registro"
            className="inline-flex flex-wrap gap-1 rounded-lg p-1"
            style={{ backgroundColor: 'var(--bg-muted)' }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={subTabela === 'informes'}
              onClick={() => setSubTabela('informes')}
              className="min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap"
              style={
                subTabela === 'informes'
                  ? {
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                    }
                  : { color: 'var(--text-secondary)' }
              }
            >
              Informes de Rendimentos ({informes.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTabela === 'comprovantes'}
              onClick={() => setSubTabela('comprovantes')}
              className="min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap"
              style={
                subTabela === 'comprovantes'
                  ? {
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                    }
                  : { color: 'var(--text-secondary)' }
              }
            >
              Comprovantes Fiscais ({comprovantes.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTabela === 'titulares'}
              onClick={() => setSubTabela('titulares')}
              className="min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap"
              style={
                subTabela === 'titulares'
                  ? {
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                    }
                  : { color: 'var(--text-secondary)' }
              }
            >
              Pessoa Titular ({titulares.length})
            </button>
          </div>

          <div className="relative w-full md:w-72">
            <label htmlFor="busca-registros" className="sr-only">
              Filtrar registros na tabela
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
              aria-hidden="true"
            />
            <input
              id="busca-registros"
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por banco, categoria ou CPF..."
              className="w-full min-h-[40px] rounded-lg border pl-9 pr-3 py-1.5 text-sm"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        </div>
      </div>

      {/* TABELA 1: INFORMES DE RENDIMENTOS REGISTRADOS */}
      {subTabela === 'informes' && (
        <section
          aria-label="Informes de Rendimentos registrados"
          className="rounded-xl border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3.5 text-sm"
            style={{
              backgroundColor: 'var(--bg-table-head)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <span className="font-bold">Informes de Rendimentos registrados</span>
            <span className="font-semibold">
              Total exibido:{' '}
              <span className="font-mono-num">{formatarMoedaBRL(somaInformes)}</span>
            </span>
          </div>

          {informesFiltrados.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-base font-semibold">
                {informes.length === 0
                  ? 'Nenhum Informe de Rendimentos registrado ainda.'
                  : 'Nenhum informe encontrado com o filtro digitado.'}
              </p>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                Use a aba Entrada de Registros para adicionar informes bancários, salários ou rendimentos mensais com link do Google Drive.
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('entrada')}
                className="mt-4 min-h-[42px] inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-text)',
                }}
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                Registrar primeiro informe
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">
                  Tabela de Informes de Rendimentos registrados contendo data de inclusão automática e somente o link do arquivo no Google Drive
                </caption>
                <thead>
                  <tr
                    className="border-b text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-table-head)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <th scope="col" className="px-4 py-3 whitespace-nowrap">Data de Inclusão</th>
                    <th scope="col" className="px-4 py-3">Banco / Fonte</th>
                    <th scope="col" className="px-4 py-3">Tipo e Periodicidade</th>
                    <th scope="col" className="px-4 py-3 text-right whitespace-nowrap">Valor</th>
                    <th scope="col" className="px-4 py-3 text-right whitespace-nowrap">IR Retido</th>
                    <th scope="col" className="px-4 py-3">Anexo (Somente Link)</th>
                    <th scope="col" className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {informesFiltrados.map((item) => (
                    <tr key={item.id} className="transition-colors hover:bg-black/[0.02]">
                      <td className="px-4 py-3 font-mono-num text-xs whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {item.dataInclusao}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        <div>{item.instituicaoBanco}</div>
                        {item.observacao && (
                          <div className="text-xs font-normal mt-0.5" style={{ color: 'var(--text-muted)' }}>
                            {item.observacao}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div>{item.tipoRendimento}</div>
                        <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {item.periodicidade}
                          {item.periodicidade === 'Mensal' && item.mesReferencia
                            ? ` · ${item.mesReferencia}`
                            : ''}
                          {item.sincronizadoSheets ? ' · Sincronizado no Sheets' : ' · Local'}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num font-semibold whitespace-nowrap">
                        {formatarMoedaBRL(item.valor)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                        {formatarMoedaBRL(item.impostoRetido)}
                      </td>
                      <td className="px-4 py-3">
                        {item.anexoLinkDrive.startsWith('https://') ? (
                          <a
                            href={item.anexoLinkDrive}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-semibold underline break-all"
                            style={{ color: 'var(--accent-primary)' }}
                          >
                            <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                            Abrir arquivo no Drive
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                            {item.anexoLinkDrive || 'Anexo local (conecte o Drive para link real)'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            confirmarRemocao('informes', item.id, `${item.instituicaoBanco} (${formatarMoedaBRL(item.valor)})`)
                          }
                          aria-label={`Remover informe de ${item.instituicaoBanco}`}
                          className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--status-error-text)',
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remover
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TABELA 2: COMPROVANTES FISCAIS REGISTRADOS */}
      {subTabela === 'comprovantes' && (
        <section
          aria-label="Comprovantes fiscais registrados"
          className="rounded-xl border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3.5 text-sm"
            style={{
              backgroundColor: 'var(--bg-table-head)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <span className="font-bold">Comprovantes fiscais registrados</span>
            <span className="font-semibold">
              Total exibido:{' '}
              <span className="font-mono-num">{formatarMoedaBRL(somaComprovantes)}</span>
            </span>
          </div>

          {comprovantesFiltrados.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-base font-semibold">
                {comprovantes.length === 0
                  ? 'Nenhum Comprovante Fiscal ou Holerite registrado ainda.'
                  : 'Nenhum comprovante encontrado com o filtro digitado.'}
              </p>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                Adicione holerites mensais, recibos de saúde, educação, previdência ou notas fiscais pela aba Entrada de Registros.
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('entrada')}
                className="mt-4 min-h-[42px] inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-text)',
                }}
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                Registrar primeiro comprovante
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">
                  Tabela de Comprovantes fiscais registrados contendo data de inclusão automática e somente o link do arquivo no Google Drive
                </caption>
                <thead>
                  <tr
                    className="border-b text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-table-head)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <th scope="col" className="px-4 py-3 whitespace-nowrap">Data de Inclusão</th>
                    <th scope="col" className="px-4 py-3">Categoria</th>
                    <th scope="col" className="px-4 py-3">Emitente / Documento</th>
                    <th scope="col" className="px-4 py-3 whitespace-nowrap">Data Doc.</th>
                    <th scope="col" className="px-4 py-3 text-right whitespace-nowrap">Valor</th>
                    <th scope="col" className="px-4 py-3">Anexo (Somente Link)</th>
                    <th scope="col" className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {comprovantesFiltrados.map((item) => (
                    <tr key={item.id} className="transition-colors hover:bg-black/[0.02]">
                      <td className="px-4 py-3 font-mono-num text-xs whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {item.dataInclusao}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        <div>{item.categoria}</div>
                        <div className="text-xs font-normal mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {item.sincronizadoSheets ? 'Sincronizado no Sheets' : 'Local'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div>{item.descricaoEmitente}</div>
                        {item.cpfCnpjEmitente && (
                          <div className="text-xs font-mono-num mt-0.5" style={{ color: 'var(--text-muted)' }}>
                            CPF/CNPJ: {item.cpfCnpjEmitente}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono-num text-xs whitespace-nowrap">
                        {item.dataDocumento}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num font-semibold whitespace-nowrap">
                        <div>{formatarMoedaBRL(item.valor)}</div>
                        {item.impostoRetido > 0 && (
                          <div className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
                            IRRF: {formatarMoedaBRL(item.impostoRetido)}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {item.anexoLinkDrive.startsWith('https://') ? (
                          <a
                            href={item.anexoLinkDrive}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-semibold underline"
                            style={{ color: 'var(--accent-primary)' }}
                          >
                            <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                            Abrir arquivo no Drive
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                            {item.anexoLinkDrive || 'Anexo local'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            confirmarRemocao(
                              'comprovantes',
                              item.id,
                              `${item.descricaoEmitente} (${formatarMoedaBRL(item.valor)})`
                            )
                          }
                          aria-label={`Remover comprovante de ${item.descricaoEmitente}`}
                          className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--status-error-text)',
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remover
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TABELA 3: PESSOA TITULAR REGISTRADA */}
      {subTabela === 'titulares' && (
        <section
          aria-label="Registros da Pessoa Titular"
          className="rounded-xl border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div
            className="flex items-center justify-between border-b px-5 py-3.5 text-sm"
            style={{
              backgroundColor: 'var(--bg-table-head)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <span className="font-bold">Registros da Pessoa Titular</span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              O registro mais recente é utilizado automaticamente no Simulador de IR.
            </span>
          </div>

          {titularesFiltrados.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-base font-semibold">Nenhum cadastro da Pessoa Titular salvo ainda.</p>
              <button
                type="button"
                onClick={() => onNavigateTab('titular')}
                className="mt-4 min-h-[42px] inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-text)',
                }}
              >
                Preencher Dados da Pessoa Titular
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">
                  Histórico de cadastros salvos da Pessoa Titular
                </caption>
                <thead>
                  <tr
                    className="border-b text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-table-head)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <th scope="col" className="px-4 py-3">Data de Inclusão</th>
                    <th scope="col" className="px-4 py-3">Nome e CPF</th>
                    <th scope="col" className="px-4 py-3">Contato / Cidade</th>
                    <th scope="col" className="px-4 py-3">Situações Fiscais</th>
                    <th scope="col" className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {titularesFiltrados.map((t) => (
                    <tr key={t.id}>
                      <td className="px-4 py-3 font-mono-num text-xs whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {t.dataInclusao}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{t.nomeCompleto}</div>
                        <div className="font-mono-num text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          CPF: {t.cpf} · Doc: {t.documentoOficial}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div>{t.email}</div>
                        <div className="mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {t.telefone} · {t.cidadeEstado}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs space-y-0.5">
                        <div>
                          Dependentes:{' '}
                          <strong>
                            {t.existeDependente ? `Sim (${t.quantidadeDependentes})` : 'Não'}
                          </strong>
                        </div>
                        <div>
                          Alteração entrega anterior: <strong>{t.alteracaoEntregaAnterior ? 'Sim' : 'Não'}</strong>
                        </div>
                        <div>
                          Residente no exterior: <strong>{t.residenteExterior ? 'Sim' : 'Não'}</strong>
                        </div>
                        {t.sincronizadoSheets && (
                          <div className="inline-flex items-center gap-1 pt-0.5 font-semibold" style={{ color: 'var(--status-success-text)' }}>
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Sincronizado no Sheets
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => confirmarRemocao('titulares', t.id, t.nomeCompleto)}
                          aria-label={`Remover registro de ${t.nomeCompleto}`}
                          className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--status-error-text)',
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remover
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
