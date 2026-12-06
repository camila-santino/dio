import { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileCode,
  FolderOpen,
  Loader2,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  ParametrosFiscaisAnuais,
  RegistroComprovanteFiscal,
  RegistroInformeRendimento,
  RegistroPessoaTitular,
  WorkspaceConfig,
} from '../types/ir';
import { RECEITA_FEDERAL_IR_URL } from '../types/ir';
import { gerarModulosAppsScript } from '../utils/appsScriptTemplates';
import {
  DEFAULT_PARAMETROS_FISCAIS,
  executarSimulacaoIR,
  PARAMETROS_IRPF_2026,
  PARAMETROS_IRPF_2027,
} from '../utils/taxEngine';
import { detectarPIIEmTexto, formatarMoedaBRL } from '../utils/validators';

interface AppsScriptTabProps {
  workspaceConfig: WorkspaceConfig;
  parametros: ParametrosFiscaisAnuais;
  onUpdateParametros: (next: ParametrosFiscaisAnuais) => void;
  titularAtual: RegistroPessoaTitular | null;
  informes: RegistroInformeRendimento[];
  comprovantes: RegistroComprovanteFiscal[];
  modoSemIA: boolean;
  onOpenWorkspaceConfig: () => void;
  onAnnounce: (msg: string, assertive?: boolean) => void;
}

export function AppsScriptTab({
  workspaceConfig,
  parametros,
  onUpdateParametros,
  titularAtual,
  informes,
  comprovantes,
  modoSemIA,
  onOpenWorkspaceConfig,
  onAnnounce,
}: AppsScriptTabProps) {
  const modulos = useMemo(() => gerarModulosAppsScript(workspaceConfig), [workspaceConfig]);
  const [selectedId, setSelectedId] = useState(modulos[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Parâmetros fiscais anuais (movidos do Simulador para cá conforme solicitado)
  const [mostrarEditorParametros, setMostrarEditorParametros] = useState(true);

  // Assistente opcional em linguagem simples (movido do Simulador para cá)
  const [modoAssistente, setModoAssistente] = useState<'irpf' | 'apps-script'>('irpf');
  const [perguntaIA, setPerguntaIA] = useState('');
  const [incluirTotaisAnonimizados, setIncluirTotaisAnonimizados] = useState(false);
  const [carregandoIA, setCarregandoIA] = useState(false);
  const [erroIA, setErroIA] = useState('');
  const [respostaIA, setRespostaIA] = useState('');

  const sim = useMemo(
    () => executarSimulacaoIR(titularAtual, informes, comprovantes, parametros),
    [titularAtual, informes, comprovantes, parametros]
  );

  const moduloAtivo = modulos.find((m) => m.id === selectedId) || modulos[0];

  const copiarCodigo = async (id: string, filename: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      onAnnounce(`Código do arquivo ${filename} copiado para a área de transferência.`, false);
      setTimeout(() => setCopiedId(null), 2400);
    } catch {
      onAnnounce('Não foi possível copiar automaticamente. Use o botão Baixar.', true);
    }
  };

  const baixarArquivo = (filename: string, code: string) => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onAnnounce(`Arquivo ${filename} baixado com sucesso.`, false);
  };

  const baixarTodosCombinados = () => {
    const pacote = modulos
      .map(
        (m) =>
          `/* =========================================================================\n * ARQUIVO: ${m.filename}\n * RESPONSABILIDADE: ${m.responsibility}\n * ========================================================================= */\n\n${m.code}`
      )
      .join('\n\n\n');
    baixarArquivo('pacote-completo-automacao-planilha-ir.txt', pacote);
  };

  const updateParamNumero = (key: keyof ParametrosFiscaisAnuais, valueStr: string) => {
    const num = Number(valueStr.replace(',', '.'));
    if (!Number.isFinite(num) || num < 0) return;
    onUpdateParametros({ ...parametros, [key]: num });
  };

  const handleConsultarAssistente = async (e: React.FormEvent) => {
    e.preventDefault();
    if (modoSemIA) return;

    const texto = perguntaIA.trim();
    if (texto.length < 3) {
      setErroIA('Digite uma dúvida com pelo menos 3 caracteres.');
      return;
    }

    if (detectarPIIEmTexto(texto)) {
      setErroIA(
        'Por segurança e privacidade (LGPD), detectamos um possível CPF, CNPJ ou e-mail na sua pergunta. Remova qualquer dado pessoal antes de enviar.'
      );
      onAnnounce('Envio bloqueado por privacidade: remova CPF, CNPJ ou e-mail da pergunta.', true);
      return;
    }

    setErroIA('');
    setCarregandoIA(true);
    try {
      const anonymizedSummary =
        modoAssistente === 'irpf' && incluirTotaisAnonimizados
          ? `Ano-base ${parametros.anoCalendario}; Rendimentos tributáveis: ${formatarMoedaBRL(sim.totalRendimentosTributaveis)}; Isentos/exclusivos: ${formatarMoedaBRL(sim.totalRendimentosIsentosOuExclusivos)}; IR retido: ${formatarMoedaBRL(sim.totalImpostoRetido)}; Saúde: ${formatarMoedaBRL(sim.deducaoSaude)}; Educação aceita: ${formatarMoedaBRL(sim.deducaoEducacaoAceita)}; Pessoas dependentes: ${sim.quantidadeDependentes}; Opção mais econômica: ${sim.melhorOpcao}.`
          : '';

      const res = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: texto,
          mode: modoAssistente,
          anonymizedSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erro ao consultar o assistente.');
      }
      setRespostaIA(data.answer);
      onAnnounce('Resposta do assistente em linguagem simples recebida.', false);
    } catch (err: unknown) {
      setErroIA(
        err instanceof Error
          ? err.message
          : 'Não foi possível obter resposta agora. Todas as ferramentas locais seguem disponíveis.'
      );
    } finally {
      setCarregandoIA(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho amigável */}
      <div
        className="rounded-xl border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Automação & Ajustes da Planilha
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Aqui ficam os 8 módulos separados de automação para o Google Sheets V2.0 (Apps Script compatível com o esquema de 6 abas), o editor anual dos Parâmetros Fiscais do IR e o assistente opcional em linguagem simples.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenWorkspaceConfig}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--bg-muted)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <FolderOpen className="h-4 w-4" aria-hidden="true" />
              {workspaceConfig.driveFolderId
                ? `Pasta vinculada: ${workspaceConfig.driveFolderName}`
                : 'Definir Pasta do Drive'}
            </button>
            <button
              type="button"
              onClick={baixarTodosCombinados}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-text)',
              }}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Baixar todos os scripts
            </button>
          </div>
        </div>
      </div>

      {/* 1. MÓDULOS SEPARADOS DE AUTOMAÇÃO (GOOGLE APPS SCRIPT) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <nav
          aria-label="Lista de módulos separados de automação da planilha"
          className="lg:col-span-4 space-y-2"
        >
          {modulos.map((mod) => {
            const active = mod.id === moduloAtivo.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setSelectedId(mod.id)}
                aria-current={active ? 'page' : undefined}
                className="w-full rounded-xl border p-3.5 text-left transition-colors"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent-soft)',
                        borderColor: 'var(--accent-primary)',
                        color: 'var(--text-primary)',
                      }
                    : {
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }
                }
              >
                <div className="flex items-center gap-2">
                  <FileCode
                    className="h-4 w-4 shrink-0"
                    style={{ color: 'var(--accent-primary)' }}
                    aria-hidden="true"
                  />
                  <span className="font-mono-num text-xs font-bold">{mod.filename}</span>
                </div>
                <div className="mt-1 text-sm font-semibold">{mod.title}</div>
                <p className="mt-0.5 text-xs leading-snug" style={{ color: 'var(--text-secondary)' }}>
                  {mod.responsibility}
                </p>
              </button>
            );
          })}
        </nav>

        <section
          aria-label={`Código do módulo ${moduloAtivo.filename}`}
          className="lg:col-span-8 rounded-xl border overflow-hidden flex flex-col"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4"
            style={{
              backgroundColor: 'var(--bg-table-head)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div>
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                <h2 className="text-base font-bold font-mono-num">{moduloAtivo.filename}</h2>
              </div>
              {moduloAtivo.buttonFunction && (
                <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  Função para atribuir ao botão na planilha:{' '}
                  <code className="font-mono-num font-semibold">{moduloAtivo.buttonFunction}</code>
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copiarCodigo(moduloAtivo.id, moduloAtivo.filename, moduloAtivo.code)}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                {copiedId === moduloAtivo.id ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copiedId === moduloAtivo.id ? 'Copiado!' : 'Copiar código'}
              </button>
              <button
                type="button"
                onClick={() => baixarArquivo(moduloAtivo.filename, moduloAtivo.code)}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-text)',
                }}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Baixar {moduloAtivo.filename}
              </button>
            </div>
          </div>

          <pre
            tabIndex={0}
            className="flex-1 overflow-x-auto p-5 text-xs leading-relaxed font-mono-num"
            style={{
              backgroundColor: 'var(--bg-input)',
              color: 'var(--text-primary)',
              maxHeight: '540px',
            }}
          >
            <code>{moduloAtivo.code}</code>
          </pre>
        </section>
      </div>

      {/* Passo a passo de instalação */}
      <section
        aria-labelledby="heading-guia-instalacao-gs"
        className="rounded-xl border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <h2 id="heading-guia-instalacao-gs" className="text-lg font-bold">
          Como instalar estes módulos separados na sua planilha Google Sheets
        </h2>
        <ol
          className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          <li>
            Abra sua planilha no Google Sheets e clique em <strong>Extensões → Apps Script</strong>.
          </li>
          <li>
            No painel esquerdo, clique em <strong>+ (Adicionar arquivo)</strong> e crie cada um dos 7 arquivos <code>.gs</code> e o arquivo HTML <code>UploadSidebar</code>.
          </li>
          <li>
            Em <code>ConfiguracaoEMenu.gs</code>, confira se <code>PASTA_ANEXOS_DRIVE_ID</code> está preenchido com o ID da sua pasta do Google Drive.
          </li>
          <li>
            Abaixo de cada tabela na aba <strong>Entrada de Registros</strong>, crie dois botões (<strong>Inserir → Desenho</strong>): <strong>Salvar</strong> e <strong>Limpar</strong>, e vincule as funções correspondentes clicando em <strong>Transferir script</strong>.
          </li>
          <li>
            Recarregue a planilha: o menu superior <strong>Simulador de IR</strong> também aparecerá automaticamente para navegação via teclado e leitor de tela.
          </li>
        </ol>
      </section>

      {/* 2. PARÂMETROS FISCAIS DO ANO-BASE (MOVIDO DO SIMULADOR PARA CÁ) */}
      <section
        aria-labelledby="heading-parametros-anuais"
        className="rounded-xl border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Settings2
              className="h-5 w-5 shrink-0 mt-0.5"
              style={{ color: 'var(--accent-primary)' }}
              aria-hidden="true"
            />
            <div>
              <h2 id="heading-parametros-anuais" className="text-base font-bold">
                Parâmetros Fiscais do Ano-Base ({parametros.anoCalendario}) — Atualização Anual
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Ajuste aqui os limites oficiais da Receita Federal a cada novo ano. As alterações atualizam o Simulador de IR automaticamente.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={RECEITA_FEDERAL_IR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              Conferir valores oficiais
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setMostrarEditorParametros((v) => !v)}
              className="min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--bg-muted)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              {mostrarEditorParametros ? 'Recolher parâmetros' : 'Expandir parâmetros'}
            </button>
          </div>
        </div>

        {mostrarEditorParametros && (
          <div className="mt-5 space-y-5 border-t pt-5" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="param-ano" className="block text-xs font-semibold mb-1">
                  Ano-Calendário de Referência
                </label>
                <input
                  id="param-ano"
                  type="number"
                  value={parametros.anoCalendario}
                  onChange={(e) => updateParamNumero('anoCalendario', e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border px-3 py-1.5 text-sm font-mono-num"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div>
                <label htmlFor="param-lim-trib" className="block text-xs font-semibold mb-1">
                  Limite Obrigatoriedade Tributáveis (R$)
                </label>
                <input
                  id="param-lim-trib"
                  type="number"
                  step="0.01"
                  value={parametros.limiteObrigatoriedadeTributavel}
                  onChange={(e) => updateParamNumero('limiteObrigatoriedadeTributavel', e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border px-3 py-1.5 text-sm font-mono-num"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div>
                <label htmlFor="param-lim-isento" className="block text-xs font-semibold mb-1">
                  Limite Obrigatoriedade Isentos (R$)
                </label>
                <input
                  id="param-lim-isento"
                  type="number"
                  step="0.01"
                  value={parametros.limiteObrigatoriedadeIsento}
                  onChange={(e) => updateParamNumero('limiteObrigatoriedadeIsento', e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border px-3 py-1.5 text-sm font-mono-num"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div>
                <label htmlFor="param-dep" className="block text-xs font-semibold mb-1">
                  Dedução Anual por Pessoa Dependente (R$)
                </label>
                <input
                  id="param-dep"
                  type="number"
                  step="0.01"
                  value={parametros.deducaoPorDependente}
                  onChange={(e) => updateParamNumero('deducaoPorDependente', e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border px-3 py-1.5 text-sm font-mono-num"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div>
                <label htmlFor="param-educ" className="block text-xs font-semibold mb-1">
                  Teto Anual de Educação por Pessoa (R$)
                </label>
                <input
                  id="param-educ"
                  type="number"
                  step="0.01"
                  value={parametros.tetoEducacaoAnual}
                  onChange={(e) => updateParamNumero('tetoEducacaoAnual', e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border px-3 py-1.5 text-sm font-mono-num"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div>
                <label htmlFor="param-teto-simp" className="block text-xs font-semibold mb-1">
                  Teto do Desconto Simplificado (R$)
                </label>
                <input
                  id="param-teto-simp"
                  type="number"
                  step="0.01"
                  value={parametros.tetoDescontoSimplificado}
                  onChange={(e) => updateParamNumero('tetoDescontoSimplificado', e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border px-3 py-1.5 text-sm font-mono-num"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  const padrao =
                    parametros.regimeFiscal === 'IRPF_2027'
                      ? PARAMETROS_IRPF_2027
                      : PARAMETROS_IRPF_2026 || DEFAULT_PARAMETROS_FISCAIS;
                  onUpdateParametros(padrao);
                  onAnnounce('Parâmetros fiscais restaurados para os valores padrão do regime selecionado.', false);
                }}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold"
                style={{
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Restaurar valores padrão
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 3. ASSISTENTE OPCIONAL EM LINGUAGEM SIMPLES (MOVIDO DO SIMULADOR PARA CÁ) */}
      <section
        aria-labelledby="heading-assistente-opcional"
        className="rounded-xl border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck
              className="h-5 w-5 shrink-0 mt-0.5"
              style={{ color: 'var(--accent-primary)' }}
              aria-hidden="true"
            />
            <div>
              <h2 id="heading-assistente-opcional" className="text-base font-bold">
                Assistente Opcional em Linguagem Simples (Gratuito e Sem Dados Pessoais)
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                Proteção LGPD: CPF, nome completo, endereço, e-mail e links do Drive <strong>nunca</strong> são enviados. Todo o simulador e os scripts acima funcionam 100% sem IA.
              </p>
              <p
                role="note"
                className="text-xs mt-2 rounded-md border px-3 py-2"
                style={{
                  backgroundColor: 'var(--status-warn-bg)',
                  borderColor: 'var(--status-warn-border)',
                  color: 'var(--status-warn-text)',
                }}
              >
                <strong>Uso responsável da IA:</strong> este assistente tem caráter exclusivamente educativo, pode apresentar imprecisões em interpretações complexas e não substitui a conferência das regras vigentes no{' '}
                <a
                  href={RECEITA_FEDERAL_IR_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold"
                >
                  Portal Meu Imposto de Renda (Receita Federal)
                </a>{' '}
                nem orientação contábil profissional.
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Tema da ajuda do assistente"
            className="inline-flex rounded-lg p-1 text-xs"
            style={{ backgroundColor: 'var(--bg-muted)' }}
          >
            <button
              type="button"
              onClick={() => setModoAssistente('irpf')}
              aria-pressed={modoAssistente === 'irpf'}
              className="rounded-md px-3 py-1.5 font-semibold"
              style={
                modoAssistente === 'irpf'
                  ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              Dúvidas sobre IRPF
            </button>
            <button
              type="button"
              onClick={() => setModoAssistente('apps-script')}
              aria-pressed={modoAssistente === 'apps-script'}
              className="rounded-md px-3 py-1.5 font-semibold"
              style={
                modoAssistente === 'apps-script'
                  ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              Adaptar Scripts da Planilha
            </button>
          </div>
        </div>

        {modoSemIA ? (
          <div
            className="mt-4 rounded-lg border p-3.5 text-sm"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            O <strong>Modo 100% Sem IA</strong> está ativado na barra de conforto visual. Nenhuma consulta externa será feita.
          </div>
        ) : (
          <form onSubmit={handleConsultarAssistente} className="mt-4 space-y-3">
            <div>
              <label htmlFor="pergunta-ia-ajustes" className="block text-sm font-semibold mb-1">
                {modoAssistente === 'irpf'
                  ? 'Escreva uma dúvida geral sobre Imposto de Renda (não digite CPF ou dados pessoais)'
                  : 'Descreva o ajuste que deseja fazer nos scripts do Google Sheets (ex.: mudar células ou adicionar coluna)'}
              </label>
              <textarea
                id="pergunta-ia-ajustes"
                rows={3}
                value={perguntaIA}
                onChange={(e) => {
                  setPerguntaIA(e.target.value);
                  if (erroIA) setErroIA('');
                }}
                placeholder={
                  modoAssistente === 'irpf'
                    ? 'Ex.: Qual a diferença entre declaração completa e simplificada? Posso deduzir curso de idiomas?'
                    : 'Ex.: Como alterar SalvarInformesRendimentos.gs para ler os dados a partir da linha 6?'
                }
                className="w-full rounded-lg border px-3.5 py-2.5 text-sm"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {modoAssistente === 'irpf' ? (
                <label
                  className="inline-flex items-center gap-2 text-xs cursor-pointer"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <input
                    type="checkbox"
                    checked={incluirTotaisAnonimizados}
                    onChange={(e) => setIncluirTotaisAnonimizados(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent-primary)]"
                  />
                  Incluir apenas totais numéricos anonimizados da simulação (sem nomes, bancos ou CPF)
                </label>
              ) : (
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Nenhum dado da sua planilha é enviado ao pedir ajustes de código.
                </span>
              )}

              <button
                type="submit"
                disabled={carregandoIA}
                className="min-h-[40px] inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60 whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-text)',
                }}
              >
                {carregandoIA ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                )}
                {carregandoIA ? 'Elaborando resposta...' : 'Consultar assistente'}
              </button>
            </div>

            {erroIA && (
              <div
                role="alert"
                className="rounded-lg border p-3 text-sm font-medium"
                style={{
                  backgroundColor: 'var(--status-error-bg)',
                  borderColor: 'var(--status-error-border)',
                  color: 'var(--status-error-text)',
                }}
              >
                {erroIA}
              </div>
            )}

            {respostaIA && (
              <div
                role="region"
                aria-label="Resposta do assistente em linguagem simples"
                className="rounded-lg border p-4 text-sm whitespace-pre-wrap leading-relaxed"
                style={{
                  backgroundColor: 'var(--bg-muted)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                {respostaIA}
              </div>
            )}
          </form>
        )}
      </section>
    </div>
  );
}
