import { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Info,
  Printer,
  Settings2,
} from 'lucide-react';
import type {
  ParametrosFiscaisAnuais,
  RegistroComprovanteFiscal,
  RegistroInformeRendimento,
  RegistroPessoaTitular,
  TabId,
} from '../types/ir';
import { RECEITA_FEDERAL_IR_URL } from '../types/ir';
import {
  executarSimulacaoIR,
  PARAMETROS_IRPF_2026,
  PARAMETROS_IRPF_2027,
  type SeveridadeMalha,
} from '../utils/taxEngine';
import { formatarMoedaBRL } from '../utils/validators';

interface SimuladorMalhaTabProps {
  titularAtual: RegistroPessoaTitular | null;
  informes: RegistroInformeRendimento[];
  comprovantes: RegistroComprovanteFiscal[];
  parametros: ParametrosFiscaisAnuais;
  onUpdateParametros: (next: ParametrosFiscaisAnuais) => void;
  onNavigateTab: (tab: TabId) => void;
  onAnnounce: (msg: string, assertive?: boolean) => void;
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function SimuladorMalhaTab({
  titularAtual,
  informes,
  comprovantes,
  parametros,
  onUpdateParametros,
  onNavigateTab,
  onAnnounce,
}: SimuladorMalhaTabProps) {
  const [mostrarTabelasGraficos, setMostrarTabelasGraficos] = useState(false);
  const [ocultarDadosPessoaisRelatorio, setOcultarDadosPessoaisRelatorio] = useState(true);
  const [resumoCopiado, setResumoCopiado] = useState(false);

  const sim = useMemo(
    () => executarSimulacaoIR(titularAtual, informes, comprovantes, parametros),
    [titularAtual, informes, comprovantes, parametros]
  );

  const maxValorComparativo = Math.max(
    1,
    sim.completa.baseCalculo,
    sim.simplificada.baseCalculo,
    sim.completa.impostoBruto,
    sim.simplificada.impostoBruto
  );

  const categoriasGrafico = useMemo(() => {
    const itens = [
      {
        label: 'Rendimentos Tributáveis (Informes)',
        valor: sim.rendimentosTributaveisInformes,
        cor: 'var(--chart-1)',
        padrao: 'Tributável',
      },
      {
        label: 'Salários / Holerites Mensais',
        valor: sim.rendimentosHoleritesComprovantes,
        cor: 'var(--chart-2)',
        padrao: 'Holerite',
      },
      {
        label: 'Rendimentos Isentos / Exclusivos',
        valor: sim.totalRendimentosIsentosOuExclusivos,
        cor: 'var(--chart-3)',
        padrao: 'Isento/Exclusivo',
      },
      {
        label: 'Dedução Saúde',
        valor: sim.deducaoSaude,
        cor: 'var(--chart-4)',
        padrao: 'Dedução',
      },
      {
        label: 'Dedução Educação (Aceita)',
        valor: sim.deducaoEducacaoAceita,
        cor: 'var(--chart-5)',
        padrao: 'Dedução',
      },
      {
        label: 'Dedução Pessoas Dependentes',
        valor: sim.deducaoDependentes,
        cor: 'var(--chart-6)',
        padrao: 'Dedução',
      },
      {
        label: 'Previdência PGBL + Pensão',
        valor: sim.deducaoPrevidenciaAceita + sim.deducaoPensao,
        cor: 'var(--chart-7)',
        padrao: 'Dedução',
      },
    ];
    const maxCat = Math.max(1, ...itens.map((i) => i.valor));
    return { itens, maxCat };
  }, [sim]);

  const gerarTextoRelatorio = () => {
    const dataGeracao = new Date().toLocaleString('pt-BR');
    const cabecalhoTitular =
      ocultarDadosPessoaisRelatorio || !titularAtual
        ? 'Dados pessoais ocultados por privacidade.'
        : `Pessoa Titular: ${titularAtual.nomeCompleto} | CPF: ${titularAtual.cpf}`;

    return [
      `RELATÓRIO DE SIMULAÇÃO DE IRPF E REVISÃO DE MALHA FINA (ANO-BASE ${parametros.anoCalendario})`,
      `Gerado em: ${dataGeracao}`,
      cabecalhoTitular,
      '',
      '1. OBRIGATORIEDADE DE DECLARAR',
      `Resultado: ${sim.obrigatoriedade.titulo}`,
      sim.obrigatoriedade.explicacao,
      ...sim.obrigatoriedade.motivos.map((m) => `- ${m}`),
      '',
      '2. COMPARATIVO: COMPLETA VS. DESCONTO SIMPLIFICADO',
      `- Declaração Completa: Base ${formatarMoedaBRL(sim.completa.baseCalculo)} | Imposto ${formatarMoedaBRL(sim.completa.impostoBruto)} | Saldo: ${sim.completa.saldoFinal > 0 ? `A pagar ${formatarMoedaBRL(sim.completa.saldoFinal)}` : `A restituir ${formatarMoedaBRL(Math.abs(sim.completa.saldoFinal))}`}`,
      `- Desconto Simplificado: Base ${formatarMoedaBRL(sim.simplificada.baseCalculo)} | Imposto ${formatarMoedaBRL(sim.simplificada.impostoBruto)} | Saldo: ${sim.simplificada.saldoFinal > 0 ? `A pagar ${formatarMoedaBRL(sim.simplificada.saldoFinal)}` : `A restituir ${formatarMoedaBRL(Math.abs(sim.simplificada.saldoFinal))}`}`,
      `- Opção mais vantajosa: ${sim.melhorOpcao === 'completa' ? 'Declaração Completa' : sim.melhorOpcao === 'simplificada' ? 'Desconto Simplificado' : 'Empate técnico'} (diferença estimada: ${formatarMoedaBRL(sim.economiaEstimada)})`,
      '',
      '3. REVISÃO PREVENTIVA DE MALHA FINA',
      `Resumo: ${sim.contagemMalha.conformes} conforme(s), ${sim.contagemMalha.atencoes} ponto(s) de atenção, ${sim.contagemMalha.pendencias} pendência(s).`,
      ...sim.auditoriaMalha.map(
        (item) =>
          `[${item.severidade.toUpperCase()}] ${item.titulo}: ${item.descricao} | Ação: ${item.acaoRecomendada}`
      ),
      '',
      `Portal oficial da Receita Federal: ${RECEITA_FEDERAL_IR_URL}`,
    ].join('\n');
  };

  const handleImprimirRelatorio = () => {
    onAnnounce('Abrindo janela nativa de impressão para gerar o relatório em PDF.', false);
    window.print();
  };

  const handleBaixarRelatorioHTML = () => {
    const dataGeracao = new Date().toLocaleString('pt-BR');
    const blocoTitular =
      ocultarDadosPessoaisRelatorio || !titularAtual
        ? '<p><em>Dados pessoais ocultados conforme preferência de privacidade.</em></p>'
        : `<p><strong>Pessoa Titular:</strong> ${escapeHtml(titularAtual.nomeCompleto)} &middot; <strong>CPF:</strong> ${escapeHtml(titularAtual.cpf)}</p>`;

    const labelRegime =
      parametros.regimeFiscal === 'IRPF_2027'
        ? 'IRPF 2027 (Ano-base 2026 — Isenção até R$ 5 mil/mês)'
        : 'IRPF 2026 (Ano-base 2025 — Regra padrão)';

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Relatório Simulador de IR — Ano-Base ${parametros.anoCalendario}</title>
  <style>
    body { font-family: Lexend, system-ui, sans-serif; color: #0f172a; background: #fafbfd; max-width: 860px; margin: 32px auto; padding: 0 20px; line-height: 1.6; }
    h1, h2 { color: #0f4c81; }
    .box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; margin-bottom: 18px; background: #f8fafc; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 14px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
    th { background: #eef2f6; }
    .num { text-align: right; font-variant-numeric: tabular-nums; font-family: monospace; }
    a { color: #004b87; font-weight: 700; }
    @media print { body { background: #ffffff; margin: 0; } }
  </style>
</head>
<body>
  <h1>Relatório de Simulação de IRPF e Revisão de Malha Fina</h1>
  <p>Regime: <strong>${escapeHtml(labelRegime)}</strong> &middot; Gerado em: ${escapeHtml(dataGeracao)}</p>
  ${blocoTitular}
  <div class="box">
    <h2>1. Diagnóstico de Obrigatoriedade</h2>
    <p><strong>${escapeHtml(sim.obrigatoriedade.titulo)}</strong></p>
    <p>${escapeHtml(sim.obrigatoriedade.explicacao)}</p>
    <ul>${sim.obrigatoriedade.motivos.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}</ul>
  </div>
  <div class="box">
    <h2>2. Comparativo: Declaração Completa vs. Desconto Simplificado</h2>
    <table>
      <thead><tr><th>Indicador</th><th class="num">Completa</th><th class="num">Simplificada</th></tr></thead>
      <tbody>
        <tr><td>Rendimentos Tributáveis</td><td class="num">${escapeHtml(formatarMoedaBRL(sim.totalRendimentosTributaveis))}</td><td class="num">${escapeHtml(formatarMoedaBRL(sim.totalRendimentosTributaveis))}</td></tr>
        <tr><td>Total de Deduções</td><td class="num">${escapeHtml(formatarMoedaBRL(sim.completa.totalDeducoes))}</td><td class="num">${escapeHtml(formatarMoedaBRL(sim.simplificada.totalDeducoes))}</td></tr>
        <tr><td>Base de Cálculo</td><td class="num">${escapeHtml(formatarMoedaBRL(sim.completa.baseCalculo))}</td><td class="num">${escapeHtml(formatarMoedaBRL(sim.simplificada.baseCalculo))}</td></tr>
        <tr><td>Imposto na Tabela Progressiva</td><td class="num">${escapeHtml(formatarMoedaBRL(sim.completa.impostoTabela))}</td><td class="num">${escapeHtml(formatarMoedaBRL(sim.simplificada.impostoTabela))}</td></tr>
        <tr><td>Redutor Anual IRPF 2027</td><td class="num">${escapeHtml(formatarMoedaBRL(sim.completa.redutorAnual))}</td><td class="num">${escapeHtml(formatarMoedaBRL(sim.simplificada.redutorAnual))}</td></tr>
        <tr><td>Imposto Bruto Final</td><td class="num">${escapeHtml(formatarMoedaBRL(sim.completa.impostoBruto))}</td><td class="num">${escapeHtml(formatarMoedaBRL(sim.simplificada.impostoBruto))}</td></tr>
        <tr><td>Saldo Estimado</td><td class="num"><strong>${escapeHtml(sim.completa.saldoFinal > 0 ? `A pagar ${formatarMoedaBRL(sim.completa.saldoFinal)}` : `A restituir ${formatarMoedaBRL(Math.abs(sim.completa.saldoFinal))}`)}</strong></td><td class="num"><strong>${escapeHtml(sim.simplificada.saldoFinal > 0 ? `A pagar ${formatarMoedaBRL(sim.simplificada.saldoFinal)}` : `A restituir ${formatarMoedaBRL(Math.abs(sim.simplificada.saldoFinal))}`)}</strong></td></tr>
      </tbody>
    </table>
  </div>
  <div class="box">
    <h2>3. Revisão Preventiva de Malha Fina</h2>
    <p>Conformes: ${sim.contagemMalha.conformes} &middot; Pontos de atenção: ${sim.contagemMalha.atencoes} &middot; Pendências: ${sim.contagemMalha.pendencias}</p>
    <ul>${sim.auditoriaMalha.map((i) => `<li><strong>[${escapeHtml(i.severidade.toUpperCase())}] ${escapeHtml(i.titulo)}:</strong> ${escapeHtml(i.descricao)} <em>Ação: ${escapeHtml(i.acaoRecomendada)}</em></li>`).join('')}</ul>
  </div>
  <p style="font-size:12px;color:#334155;">Simulação educativa gratuita. Consulte sempre o <a href="${RECEITA_FEDERAL_IR_URL}" target="_blank" rel="noopener noreferrer">Portal Oficial Meu Imposto de Renda (Receita Federal)</a>.</p>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-simulador-ir-${parametros.anoCalendario}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onAnnounce('Relatório completo baixado com sucesso.', false);
  };

  const handleCopiarResumo = async () => {
    try {
      await navigator.clipboard.writeText(gerarTextoRelatorio());
      setResumoCopiado(true);
      onAnnounce('Resumo do relatório copiado para compartilhar.', false);
      setTimeout(() => setResumoCopiado(false), 2500);
    } catch {
      onAnnounce('Não foi possível copiar automaticamente. Use Exportar Relatório.', true);
    }
  };

  const getStatusStyle = (sev: SeveridadeMalha) => {
    if (sev === 'conforme') {
      return {
        bg: 'var(--status-success-bg)',
        border: 'var(--status-success-border)',
        text: 'var(--status-success-text)',
        label: 'Conforme',
        Icon: CheckCircle2,
      };
    }
    if (sev === 'atencao') {
      return {
        bg: 'var(--status-warn-bg)',
        border: 'var(--status-warn-border)',
        text: 'var(--status-warn-text)',
        label: 'Ponto de atenção',
        Icon: AlertTriangle,
      };
    }
    return {
      bg: 'var(--status-error-bg)',
      border: 'var(--status-error-border)',
      text: 'var(--status-error-text)',
      label: 'Pendência crítica',
      Icon: AlertCircle,
    };
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho exclusivo da versão impressa/PDF */}
      <div className="print-only border-b pb-3 mb-4" style={{ borderColor: '#cbd5e1' }}>
        <h1 className="text-xl font-bold">
          Relatório de Simulação de IRPF e Revisão Preventiva de Malha Fina
        </h1>
        <p className="text-xs mt-1">
          Ano-base: {parametros.anoCalendario} · Gerado em: {new Date().toLocaleString('pt-BR')}
        </p>
        <p className="text-xs mt-0.5">
          {ocultarDadosPessoaisRelatorio || !titularAtual
            ? 'Dados pessoais ocultados conforme preferência de privacidade.'
            : `Pessoa Titular: ${titularAtual.nomeCompleto} · CPF: ${titularAtual.cpf}`}
        </p>
      </div>

      {/* Cabeçalho interativo + Botão Imprimir Relatório (PDF) */}
      <div
        className="no-print rounded-xl border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Simulador de IRPF e Revisão de Malha Fina
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Cálculo 100% gratuito e local com base nos seus Informes, Holerites mensais e Comprovantes Fiscais (Ano-base {parametros.anoCalendario}).
            </p>
            <div className="mt-3 max-w-md">
              <label htmlFor="simulador-regime-fiscal" className="block text-xs font-semibold mb-1">
                Regime Fiscal da Simulação
              </label>
              <select
                id="simulador-regime-fiscal"
                value={parametros.regimeFiscal}
                onChange={(e) => {
                  const next =
                    e.target.value === 'IRPF_2027' ? PARAMETROS_IRPF_2027 : PARAMETROS_IRPF_2026;
                  onUpdateParametros(next);
                  onAnnounce(
                    `Regime fiscal alterado para ${
                      next.regimeFiscal === 'IRPF_2027'
                        ? 'IRPF 2027 com redutor de isenção até R$ 5 mil/mês'
                        : 'IRPF 2026 ano-base 2025'
                    }.`,
                    false
                  );
                }}
                className="w-full min-h-[40px] rounded-lg border px-3 py-1.5 text-sm font-medium"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="IRPF_2026">IRPF 2026 (Ano-base 2025 — Regra padrão)</option>
                <option value="IRPF_2027">IRPF 2027 (Ano-base 2026 — Isenção até R$ 5 mil/mês)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:items-end">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleImprimirRelatorio}
                className="min-h-[40px] inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-text)',
                }}
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                Imprimir Relatório
              </button>
              <button
                type="button"
                onClick={handleBaixarRelatorioHTML}
                className="min-h-[40px] inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--bg-muted)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Exportar HTML
              </button>
              <button
                type="button"
                onClick={handleCopiarResumo}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-semibold whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                {resumoCopiado ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                {resumoCopiado ? 'Resumo copiado' : 'Copiar resumo'}
              </button>
            </div>
            <label
              className="inline-flex items-center gap-2 text-xs cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <input
                type="checkbox"
                checked={ocultarDadosPessoaisRelatorio}
                onChange={(e) => setOcultarDadosPessoaisRelatorio(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent-primary)]"
              />
              Ocultar nome e CPF ao imprimir, exportar ou compartilhar
            </label>
          </div>
        </div>
      </div>

      {/* 1. DIAGNÓSTICO DE OBRIGATORIEDADE DO IR */}
      <section
        aria-labelledby="heading-obrigatoriedade"
        className="rounded-xl border p-5"
        style={
          sim.obrigatoriedade.status === 'obrigatorio'
            ? {
                backgroundColor: 'var(--status-warn-bg)',
                borderColor: 'var(--status-warn-border)',
                color: 'var(--status-warn-text)',
              }
            : sim.obrigatoriedade.status === 'isento_com_restituicao' ||
              sim.obrigatoriedade.status === 'isento'
            ? {
                backgroundColor: 'var(--status-success-bg)',
                borderColor: 'var(--status-success-border)',
                color: 'var(--status-success-text)',
              }
            : {
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }
        }
      >
        <div className="flex items-start gap-3">
          {sim.obrigatoriedade.status === 'obrigatorio' ? (
            <AlertTriangle className="h-6 w-6 shrink-0 mt-0.5" aria-hidden="true" />
          ) : sim.obrigatoriedade.status === 'dados_insuficientes' ? (
            <Info className="h-6 w-6 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-6 w-6 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div className="flex-1">
            <p className="text-xs font-bold">
              Diagnóstico: Existe obrigação de declarar o Imposto de Renda?
            </p>
            <h2 id="heading-obrigatoriedade" className="mt-1 text-lg font-bold">
              {sim.obrigatoriedade.titulo}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed">{sim.obrigatoriedade.explicacao}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
              {sim.obrigatoriedade.motivos.map((m, idx) => (
                <li key={idx}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 2. INDICADORES CONSOLIDADOS */}
      <section
        aria-label="Resumo numérico dos rendimentos e impostos"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div
          className="rounded-xl border p-4"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Rendimentos Tributáveis (Ano)
          </div>
          <div className="mt-1 text-xl font-bold font-mono-num">
            {formatarMoedaBRL(sim.totalRendimentosTributaveis)}
          </div>
          <div className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Média mensal:{' '}
            <span className="font-mono-num">{formatarMoedaBRL(sim.mediaMensalTributavel)}</span>
          </div>
        </div>

        <div
          className="rounded-xl border p-4"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Isentos / Tributação Exclusiva
          </div>
          <div className="mt-1 text-xl font-bold font-mono-num">
            {formatarMoedaBRL(sim.totalRendimentosIsentosOuExclusivos)}
          </div>
          <div className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Informes bancários, poupança, LCI/LCA
          </div>
        </div>

        <div
          className="rounded-xl border p-4"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            IR Já Retido na Fonte
          </div>
          <div className="mt-1 text-xl font-bold font-mono-num">
            {formatarMoedaBRL(sim.totalImpostoRetido)}
          </div>
          <div className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Somado de informes e holerites
          </div>
        </div>

        <div
          className="rounded-xl border p-4"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Modelo Mais Econômico
          </div>
          <div className="mt-1 text-lg font-bold" style={{ color: 'var(--accent-primary)' }}>
            {sim.melhorOpcao === 'completa'
              ? 'Declaração Completa'
              : sim.melhorOpcao === 'simplificada'
              ? 'Desconto Simplificado'
              : 'Empate técnico'}
          </div>
          <div className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Economia estimada:{' '}
            <span className="font-mono-num font-semibold">
              {formatarMoedaBRL(sim.economiaEstimada)}
            </span>
          </div>
        </div>
      </section>

      {/* 3. COMPARATIVO COMPLETA VS SIMPLIFICADA */}
      <section aria-labelledby="heading-comparativo" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {[sim.completa, sim.simplificada].map((modelo) => {
          const isBest =
            (modelo.nome === 'Declaração Completa' && sim.melhorOpcao === 'completa') ||
            (modelo.nome === 'Desconto Simplificado' && sim.melhorOpcao === 'simplificada');
          const aRestituir = modelo.saldoFinal <= 0;

          return (
            <div
              key={modelo.nome}
              className="rounded-xl border p-5 flex flex-col justify-between"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: isBest ? 'var(--accent-primary)' : 'var(--border-subtle)',
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2
                    id={modelo.nome === 'Declaração Completa' ? 'heading-comparativo' : undefined}
                    className="text-lg font-bold"
                  >
                    {modelo.nome}
                  </h2>
                  {isBest && (
                    <span className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                      Mais vantajosa
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  {modelo.nome === 'Declaração Completa'
                    ? 'Considera despesas médicas, educação (até o teto), pessoas dependentes, PGBL e pensão judicial.'
                    : `Aplica desconto padrão de ${Math.round(parametros.percentualDescontoSimplificado * 100)}% limitado a ${formatarMoedaBRL(parametros.tetoDescontoSimplificado)}.`}
                </p>

                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt style={{ color: 'var(--text-secondary)' }}>Total de deduções aplicadas</dt>
                    <dd className="font-mono-num font-semibold">
                      {formatarMoedaBRL(modelo.totalDeducoes)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt style={{ color: 'var(--text-secondary)' }}>Base de cálculo anual</dt>
                    <dd className="font-mono-num font-semibold">
                      {formatarMoedaBRL(modelo.baseCalculo)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt style={{ color: 'var(--text-secondary)' }}>Imposto na tabela progressiva</dt>
                    <dd className="font-mono-num font-semibold">
                      {formatarMoedaBRL(modelo.impostoTabela)}
                    </dd>
                  </div>
                  {parametros.regimeFiscal === 'IRPF_2027' && (
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--text-secondary)' }}>Redutor anual IRPF 2027</dt>
                      <dd className="font-mono-num font-semibold">
                        -{formatarMoedaBRL(modelo.redutorAnual)}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt style={{ color: 'var(--text-secondary)' }}>Imposto bruto final</dt>
                    <dd className="font-mono-num font-semibold">
                      {formatarMoedaBRL(modelo.impostoBruto)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt style={{ color: 'var(--text-secondary)' }}>Alíquota efetiva</dt>
                    <dd className="font-mono-num">{modelo.aliquotaEfetiva.toFixed(2)}%</dd>
                  </div>
                </dl>
              </div>

              <div
                className="mt-4 rounded-lg border p-3.5 flex items-center justify-between"
                style={
                  aRestituir
                    ? {
                        backgroundColor: 'var(--status-success-bg)',
                        borderColor: 'var(--status-success-border)',
                        color: 'var(--status-success-text)',
                      }
                    : {
                        backgroundColor: 'var(--status-warn-bg)',
                        borderColor: 'var(--status-warn-border)',
                        color: 'var(--status-warn-text)',
                      }
                }
              >
                <span className="text-sm font-bold">
                  {modelo.saldoFinal === 0
                    ? 'Imposto zerado'
                    : aRestituir
                    ? 'Restituição estimada'
                    : 'Imposto estimado a pagar'}
                </span>
                <span className="text-lg font-bold font-mono-num">
                  {formatarMoedaBRL(Math.abs(modelo.saldoFinal))}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* 4. GRÁFICOS ACESSÍVEIS COM CORES ADAPTADAS A TODOS OS TEMAS */}
      <section
        aria-labelledby="heading-graficos"
        className="rounded-xl border p-5 space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="heading-graficos" className="text-lg font-bold">
              Gráficos Acessíveis da Simulação e Malha Fina
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Barras com alto contraste nos 3 temas visuais, valores diretos e tabela textual alternativa para leitores de tela.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMostrarTabelasGraficos((v) => !v)}
            className="no-print min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {mostrarTabelasGraficos
              ? 'Ocultar tabelas textuais dos gráficos'
              : 'Exibir tabelas textuais dos gráficos'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border-subtle)' }}>
            <h3 className="text-sm font-bold">
              1. Completa vs. Simplificada (Base de Cálculo e Imposto)
            </h3>
            <div
              role="img"
              aria-label={`Gráfico comparativo: Completa com base ${formatarMoedaBRL(sim.completa.baseCalculo)} e imposto ${formatarMoedaBRL(sim.completa.impostoBruto)}. Simplificada com base ${formatarMoedaBRL(sim.simplificada.baseCalculo)} e imposto ${formatarMoedaBRL(sim.simplificada.impostoBruto)}.`}
              className="mt-4 space-y-4"
            >
              {[
                { label: 'Base — Completa', valor: sim.completa.baseCalculo, cor: 'var(--chart-1)' },
                {
                  label: 'Base — Simplificada',
                  valor: sim.simplificada.baseCalculo,
                  cor: 'var(--chart-2)',
                },
                {
                  label: 'Imposto — Completa',
                  valor: sim.completa.impostoBruto,
                  cor: 'var(--chart-warn)',
                },
                {
                  label: 'Imposto — Simplificada',
                  valor: sim.simplificada.impostoBruto,
                  cor: 'var(--chart-5)',
                },
              ].map((bar) => {
                const pct = Math.min(100, Math.round((bar.valor / maxValorComparativo) * 100));
                return (
                  <div key={bar.label}>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>{bar.label}</span>
                      <span className="font-mono-num">{formatarMoedaBRL(bar.valor)}</span>
                    </div>
                    <div
                      className="h-3.5 w-full rounded-md overflow-hidden"
                      style={{ backgroundColor: 'var(--bg-muted)' }}
                    >
                      <div
                        className="h-full rounded-md transition-all"
                        style={{
                          width: `${bar.valor > 0 ? Math.max(3, pct) : 0}%`,
                          backgroundColor: bar.cor,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border-subtle)' }}>
            <h3 className="text-sm font-bold">2. Composição de Rendimentos e Deduções</h3>
            <div
              role="img"
              aria-label="Gráfico de barras mostrando a composição de rendimentos tributáveis, holerites mensais, isentos e deduções legais"
              className="mt-4 space-y-3"
            >
              {categoriasGrafico.itens.map((cat) => {
                const pct = Math.min(100, Math.round((cat.valor / categoriasGrafico.maxCat) * 100));
                return (
                  <div key={cat.label}>
                    <div className="flex justify-between gap-2 text-xs font-semibold mb-1">
                      <span className="truncate">{cat.label}</span>
                      <span className="font-mono-num shrink-0">{formatarMoedaBRL(cat.valor)}</span>
                    </div>
                    <div
                      className="h-3 w-full rounded-md overflow-hidden"
                      style={{ backgroundColor: 'var(--bg-muted)' }}
                    >
                      <div
                        className="h-full rounded-md transition-all"
                        style={{
                          width: `${cat.valor > 0 ? Math.max(3, pct) : 0}%`,
                          backgroundColor: cat.cor,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold">3. Distribuição das Verificações de Malha Fina</h3>
            <span className="text-xs font-mono-num" style={{ color: 'var(--text-secondary)' }}>
              {sim.contagemMalha.conformes} conforme(s) · {sim.contagemMalha.atencoes} atenção ·{' '}
              {sim.contagemMalha.pendencias} pendência(s)
            </span>
          </div>
          {(() => {
            const totalChecks = Math.max(1, sim.auditoriaMalha.length);
            const pConf = (sim.contagemMalha.conformes / totalChecks) * 100;
            const pAten = (sim.contagemMalha.atencoes / totalChecks) * 100;
            const pPend = (sim.contagemMalha.pendencias / totalChecks) * 100;
            return (
              <div
                role="img"
                aria-label={`Verificações de malha fina: ${sim.contagemMalha.conformes} conformes, ${sim.contagemMalha.atencoes} pontos de atenção e ${sim.contagemMalha.pendencias} pendências críticas.`}
                className="mt-3 flex h-5 w-full overflow-hidden rounded-md"
                style={{ backgroundColor: 'var(--bg-muted)' }}
              >
                {pConf > 0 && (
                  <div
                    style={{ width: `${pConf}%`, backgroundColor: 'var(--chart-ok)' }}
                    title={`Conformes: ${sim.contagemMalha.conformes}`}
                  />
                )}
                {pAten > 0 && (
                  <div
                    style={{ width: `${pAten}%`, backgroundColor: 'var(--chart-alert)' }}
                    title={`Pontos de atenção: ${sim.contagemMalha.atencoes}`}
                  />
                )}
                {pPend > 0 && (
                  <div
                    style={{ width: `${pPend}%`, backgroundColor: 'var(--chart-err)' }}
                    title={`Pendências críticas: ${sim.contagemMalha.pendencias}`}
                  />
                )}
              </div>
            );
          })()}
        </div>

        {mostrarTabelasGraficos && (
          <div
            className="overflow-x-auto rounded-lg border"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <table className="w-full border-collapse text-left text-xs">
              <caption
                className="p-2.5 text-left font-bold"
                style={{ backgroundColor: 'var(--bg-table-head)' }}
              >
                Tabela textual equivalente dos gráficos de simulação
              </caption>
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <th scope="col" className="px-3 py-2">Item</th>
                  <th scope="col" className="px-3 py-2">Tipo</th>
                  <th scope="col" className="px-3 py-2 text-right">Valor</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {categoriasGrafico.itens.map((cat) => (
                  <tr key={cat.label}>
                    <td className="px-3 py-2">{cat.label}</td>
                    <td className="px-3 py-2">{cat.padrao}</td>
                    <td className="px-3 py-2 text-right font-mono-num">
                      {formatarMoedaBRL(cat.valor)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 5. AUDITORIA PREVENTIVA DE MALHA FINA */}
      <section
        aria-labelledby="heading-malha-fina"
        className="rounded-xl border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <h2 id="heading-malha-fina" className="text-lg font-bold">
          Revisão Preventiva de Malha Fina
        </h2>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Verificações objetivas sobre seus registros atuais, com ícone, rótulo textual e ação recomendada em linguagem simples.
        </p>

        <ul className="mt-4 space-y-3">
          {sim.auditoriaMalha.map((item) => {
            const st = getStatusStyle(item.severidade);
            const IconComp = st.Icon;
            return (
              <li
                key={item.id}
                className="rounded-lg border p-4"
                style={{
                  backgroundColor: st.bg,
                  borderColor: st.border,
                  color: st.text,
                }}
              >
                <div className="flex items-start gap-3">
                  <IconComp className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="flex-1">
                    <div className="text-xs font-bold">{st.label}</div>
                    <h3 className="text-sm font-bold mt-0.5">{item.titulo}</h3>
                    <p className="text-sm mt-1 leading-relaxed">{item.descricao}</p>
                    <p className="text-xs font-semibold mt-2">
                      Ação recomendada: {item.acaoRecomendada}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Atalho discreto para editar parâmetros anuais ou consultar o assistente em Automação & Ajustes */}
      <div
        className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-3.5 text-xs"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-secondary)',
        }}
      >
        <span>
          Precisa atualizar a tabela progressiva para o próximo ano ou tirar dúvidas com o assistente opcional em linguagem simples?
        </span>
        <button
          type="button"
          onClick={() => onNavigateTab('scripts')}
          className="inline-flex items-center gap-1.5 font-semibold underline whitespace-nowrap"
          style={{ color: 'var(--accent-primary)' }}
        >
          <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
          Ir para Automação & Ajustes
        </button>
      </div>

      {/* Rodapé exclusivo da versão impressa/PDF */}
      <div className="print-only border-t pt-3 mt-4 text-xs" style={{ borderColor: '#cbd5e1' }}>
        Simulação educativa gratuita — Simulador de IR Acessível. Confira os valores oficiais no portal Meu Imposto de Renda da Receita Federal: {RECEITA_FEDERAL_IR_URL}
      </div>
    </div>
  );
}
