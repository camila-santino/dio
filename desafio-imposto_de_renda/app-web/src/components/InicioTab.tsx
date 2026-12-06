import {
  ArrowRight,
  BarChart3,
  BookOpen,
  ClipboardEdit,
  ExternalLink,
  FolderCog,
  ListChecks,
  MessageSquarePlus,
  UserCheck,
  Wrench,
} from 'lucide-react';
import type { TabId, WorkspaceConfig } from '../types/ir';
import { RECEITA_FEDERAL_IR_URL } from '../types/ir';

interface InicioTabProps {
  onNavigateTab: (tab: TabId) => void;
  totalTitulares: number;
  totalInformes: number;
  totalComprovantes: number;
  isGoogleConnected: boolean;
  workspaceConfig: WorkspaceConfig;
  onOpenWorkspaceConfig: () => void;
  onOpenFeedback: () => void;
}

export function InicioTab({
  onNavigateTab,
  totalTitulares,
  totalInformes,
  totalComprovantes,
  isGoogleConnected,
  workspaceConfig,
  onOpenWorkspaceConfig,
  onOpenFeedback,
}: InicioTabProps) {
  const cards: Array<{
    id: TabId;
    title: string;
    description: string;
    meta: string;
    icon: typeof UserCheck;
  }> = [
    {
      id: 'titular',
      title: 'Dados da Pessoa Titular',
      description:
        'Cadastre dados pessoais, dependentes e situações específicas da declaração com validação e limpeza automática.',
      meta: totalTitulares > 0 ? `${totalTitulares} registro(s) salvo(s)` : 'Ainda não preenchido',
      icon: UserCheck,
    },
    {
      id: 'entrada',
      title: 'Entrada de Registros',
      description:
        'Adicione Informes de Rendimentos (anuais ou mensais) e Comprovantes Fiscais (holerites, saúde, educação e notas) com anexo no Google Drive.',
      meta: '2 tabelas de entrada · Salvar e Limpar',
      icon: ClipboardEdit,
    },
    {
      id: 'registros',
      title: 'Lista de Registros',
      description:
        'Consulte todos os registros gravados com data automática de inclusão, busca rápida e somente o link do arquivo no Google Drive.',
      meta: `${totalInformes} informe(s) · ${totalComprovantes} comprovante(s)`,
      icon: ListChecks,
    },
    {
      id: 'simulador',
      title: 'Simulador & Malha Fina',
      description:
        'Verifique obrigatoriedade de declarar, compare Completa vs. Simplificada nos gráficos acessíveis, revise riscos de malha fina e imprima o relatório em PDF.',
      meta: '100% gratuito e local · Impressão em PDF',
      icon: BarChart3,
    },
    {
      id: 'scripts',
      title: 'Automação & Ajustes',
      description:
        'Copie os 8 arquivos separados para automatizar sua planilha no Google Sheets, atualize parâmetros fiscais anuais e consulte o assistente opcional sem dados pessoais.',
      meta: 'Scripts modulares · Parâmetros anuais',
      icon: Wrench,
    },
    {
      id: 'tutorial',
      title: 'Tutorial, Glossário & FAQ',
      description:
        'Passo a passo em linguagem simples, glossário pesquisável de termos do Imposto de Renda e perguntas frequentes.',
      meta: 'Linguagem simples e inclusiva',
      icon: BookOpen,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Boas-vindas clara e acessível */}
      <section
        aria-labelledby="heading-inicio"
        className="rounded-xl border p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h1 id="heading-inicio" className="text-2xl font-bold tracking-tight sm:text-3xl">
              Painel Inicial — Simulador de IR Acessível
            </h1>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Escolha abaixo por onde deseja começar. Todo o sistema foi pensado para democratizar o planejamento do Imposto de Renda: gratuito para qualquer conta Google pessoal, sem branco ofuscante, compatível com leitores de tela e com proteção total à sua privacidade.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={RECEITA_FEDERAL_IR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--bg-muted)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              Portal Meu Imposto de Renda
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onOpenFeedback}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-primary)',
              }}
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              Enviar Feedback
            </button>
          </div>
        </div>

        {/* Status discreto da integração Google */}
        <div
          className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
        >
          <span>
            Integração Google Sheets e Drive:{' '}
            <strong style={{ color: 'var(--text-primary)' }}>
              {isGoogleConnected && workspaceConfig.spreadsheetTitle
                ? `Planilha "${workspaceConfig.spreadsheetTitle}" e pasta "${workspaceConfig.driveFolderName}" conectadas`
                : isGoogleConnected
                ? 'Conta conectada — falta escolher ou criar a planilha e a pasta de anexos'
                : 'Modo local ativo (conecte sua conta Google no topo quando quiser sincronizar com Sheets e Drive)'}
            </strong>
          </span>
          <button
            type="button"
            onClick={onOpenWorkspaceConfig}
            className="inline-flex items-center gap-1.5 font-semibold underline"
            style={{ color: 'var(--accent-primary)' }}
          >
            <FolderCog className="h-3.5 w-3.5" aria-hidden="true" />
            Configurar Planilha e Pasta
          </button>
        </div>
      </section>

      {/* Grade principal de acesso a todas as abas */}
      <section aria-label="Acesso rápido às áreas do aplicativo">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigateTab(card.id)}
                className="group flex flex-col justify-between rounded-xl border p-5 text-left transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <ArrowRight
                      className="h-5 w-5 transition-transform group-hover:translate-x-1"
                      style={{ color: 'var(--accent-primary)' }}
                      aria-hidden="true"
                    />
                  </div>
                  <h2 className="mt-4 text-lg font-bold">{card.title}</h2>
                  <p
                    className="mt-1.5 text-sm leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {card.description}
                  </p>
                </div>

                <div
                  className="mt-4 border-t pt-3 text-xs font-medium"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {card.meta}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
