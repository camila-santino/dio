import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Contrast,
  FolderCog,
  LogOut,
  MessageSquarePlus,
  Shield,
  Type,
} from 'lucide-react';
import type {
  ComprovanteFiscalForm,
  ConfirmModalConfig,
  FeedbackItem,
  InformeRendimentoForm,
  ParametrosFiscaisAnuais,
  PreferenciasAcessibilidade,
  RegistroComprovanteFiscal,
  RegistroInformeRendimento,
  RegistroPessoaTitular,
  TabId,
  TemaVisual,
  WorkspaceConfig,
} from './types/ir';
import { RECEITA_FEDERAL_IR_URL } from './types/ir';
import { DEFAULT_PARAMETROS_FISCAIS } from './utils/taxEngine';
import { carimbarDataHoraAtual, parseMoedaBRL } from './utils/validators';
import {
  getAccessToken,
  googleSignIn,
  googleSignOut,
  initAuth,
} from './services/googleAuth';
import {
  appendComprovanteRow,
  appendFeedbackRow,
  appendInformeRow,
  appendTitularRow,
  readWorkspaceRecords,
  uploadFileToDriveFolder,
} from './services/googleWorkspace';
import { ConfirmModal } from './components/ConfirmModal';
import { WorkspaceModal } from './components/WorkspaceModal';
import { FeedbackModal } from './components/FeedbackModal';
import { InicioTab } from './components/InicioTab';
import { DadosTitularTab } from './components/DadosTitularTab';
import { EntradaRegistrosTab } from './components/EntradaRegistrosTab';
import { TabelasRegistroTab } from './components/TabelasRegistroTab';
import { SimuladorMalhaTab } from './components/SimuladorMalhaTab';
import { AppsScriptTab } from './components/AppsScriptTab';
import { TutorialGlossarioTab } from './components/TutorialGlossarioTab';

const DEFAULT_WORKSPACE_CONFIG: WorkspaceConfig = {
  spreadsheetId: '',
  spreadsheetTitle: '',
  spreadsheetUrl: '',
  driveFolderId: '',
  driveFolderName: '',
  driveFolderUrl: '',
  abaTitular: 'Dados da Pessoa Titular',
  abaEntrada: 'Informes de Rendimentos',
  abaInformesRegistrados: 'Informes de Rendimentos',
  abaComprovantesRegistrados: 'Comprovantes Fiscais',
  abaSimulador: 'Simulador e Malha Fina',
  abaParametros: 'Parâmetros IR',
  abaGlossario: 'Glossário',
};

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'inicio', label: 'Início' },
  { id: 'titular', label: 'Pessoa Titular' },
  { id: 'entrada', label: 'Entrada de Registros' },
  { id: 'registros', label: 'Lista de Registros' },
  { id: 'simulador', label: 'Simulador & Malha' },
  { id: 'scripts', label: 'Automação & Ajustes' },
  { id: 'tutorial', label: 'Tutorial & Glossário' },
];

export default function App() {
  // Aba inicial gradeada para acolher a pessoa usuária
  const [activeTab, setActiveTab] = useState<TabId>('inicio');

  // Preferências de acessibilidade e conforto visual (sem branco puro por padrão)
  const [prefs, setPrefs] = useState<PreferenciasAcessibilidade>({
    temaVisual: 'suave',
    tamanhoTexto: 'padrao',
    modoSemIA: false,
  });

  // Autenticação Google (token exclusivamente em memória via googleAuth.ts)
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState('');

  // Configuração Google Sheets & Drive
  const [workspaceConfig, setWorkspaceConfig] = useState<WorkspaceConfig>(
    DEFAULT_WORKSPACE_CONFIG
  );
  const [workspaceModalOpen, setWorkspaceModalOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Dados registrados na sessão / sincronizados com Google Sheets
  const [titulares, setTitulares] = useState<RegistroPessoaTitular[]>([]);
  const [informes, setInformes] = useState<RegistroInformeRendimento[]>([]);
  const [comprovantes, setComprovantes] = useState<RegistroComprovanteFiscal[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [parametrosFiscais, setParametrosFiscais] = useState<ParametrosFiscaisAnuais>(
    DEFAULT_PARAMETROS_FISCAIS
  );

  // Modal de confirmação obrigatória + anúncios para leitores de tela
  const [confirmModal, setConfirmModal] = useState<ConfirmModalConfig | null>(null);
  const [politeAnnouncement, setPoliteAnnouncement] = useState('');
  const [assertiveAnnouncement, setAssertiveAnnouncement] = useState('');

  const announce = useCallback((msg: string, assertive = false) => {
    if (assertive) {
      setAssertiveAnnouncement('');
      setTimeout(() => setAssertiveAnnouncement(msg), 20);
    } else {
      setPoliteAnnouncement('');
      setTimeout(() => setPoliteAnnouncement(msg), 20);
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', prefs.temaVisual);
    document.documentElement.setAttribute('data-font-size', prefs.tamanhoTexto);
  }, [prefs.temaVisual, prefs.tamanhoTexto]);

  useEffect(() => {
    const unsub = initAuth(
      (loggedUser, token) => {
        setUser(loggedUser);
        setAccessToken(token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
      }
    );
    return () => unsub();
  }, []);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setAuthError('');
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setAccessToken(result.accessToken);
      announce('Conta Google conectada com sucesso. Escolha ou crie sua planilha e pasta de anexos.');
      setWorkspaceModalOpen(true);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir o acesso com sua conta Google.';
      setAuthError(message);
      announce(message, true);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogout = () => {
    setConfirmModal({
      title: 'Desconectar conta Google desta sessão?',
      description:
        'O token temporário em memória será encerrado imediatamente. Seus arquivos no Google Drive e Google Sheets permanecem intactos na sua conta.',
      confirmLabel: 'Desconectar',
      onConfirm: async () => {
        await googleSignOut();
        setUser(null);
        setAccessToken(null);
        announce('Conta Google desconectada com segurança.');
      },
    });
  };

  const handleSyncFromSheets = useCallback(
    async (cfgOverride?: WorkspaceConfig) => {
      const cfg = cfgOverride || workspaceConfig;
      const token = getAccessToken() || accessToken;
      if (!token || !cfg.spreadsheetId) return;

      setIsSyncing(true);
      try {
        const synced = await readWorkspaceRecords(token, cfg);
        setTitulares(synced.titulares);
        setInformes(synced.informes);
        setComprovantes(synced.comprovantes);
        announce(
          `Sincronização concluída: ${synced.informes.length} informe(s) e ${synced.comprovantes.length} comprovante(s) carregados do Google Sheets.`
        );
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : 'Erro ao ler registros da planilha conectada.';
        setAuthError(msg);
        announce(msg, true);
      } finally {
        setIsSyncing(false);
      }
    },
    [workspaceConfig, accessToken, announce]
  );

  const handleSaveTitular = async (registro: RegistroPessoaTitular) => {
    const token = getAccessToken() || accessToken;
    let sincronizado = false;

    if (token && workspaceConfig.spreadsheetId) {
      await appendTitularRow(token, workspaceConfig, registro);
      sincronizado = true;
    }

    setTitulares((prev) => [{ ...registro, sincronizadoSheets: sincronizado }, ...prev]);
  };

  const handleSaveInforme = async (
    form: InformeRendimentoForm
  ): Promise<{ linkDrive: string; dataInclusao: string }> => {
    const token = getAccessToken() || accessToken;
    const dataInclusao = carimbarDataHoraAtual();
    const valorNum = parseMoedaBRL(form.valor);
    const irNum = form.impostoRetido.trim() ? parseMoedaBRL(form.impostoRetido) : 0;

    let anexoLinkDrive = form.anexoFile
      ? `Arquivo local (${form.anexoFile.name}) — conecte o Google Drive para gerar o link`
      : '';
    let sincronizado = false;

    if (token && workspaceConfig.driveFolderId && form.anexoFile) {
      const uploaded = await uploadFileToDriveFolder(
        token,
        workspaceConfig.driveFolderId,
        form.anexoFile
      );
      anexoLinkDrive = uploaded.webViewLink;
    }

    const novoRegistro: RegistroInformeRendimento = {
      id: `inf-${Date.now()}`,
      dataInclusao,
      instituicaoBanco: form.instituicaoBanco.trim(),
      tipoRendimento: form.tipoRendimento,
      periodicidade: form.periodicidade,
      mesReferencia: form.periodicidade === 'Mensal' ? form.mesReferencia : '',
      valor: Number.isFinite(valorNum) ? valorNum : 0,
      impostoRetido: Number.isFinite(irNum) ? irNum : 0,
      anexoNome: form.anexoFile?.name || '',
      anexoLinkDrive,
      observacao: form.observacao.trim(),
      sincronizadoSheets: false,
    };

    if (token && workspaceConfig.spreadsheetId) {
      await appendInformeRow(token, workspaceConfig, novoRegistro);
      sincronizado = true;
    }

    setInformes((prev) => [{ ...novoRegistro, sincronizadoSheets: sincronizado }, ...prev]);
    return { linkDrive: anexoLinkDrive, dataInclusao };
  };

  const handleSaveComprovante = async (
    form: ComprovanteFiscalForm
  ): Promise<{ linkDrive: string; dataInclusao: string }> => {
    const token = getAccessToken() || accessToken;
    const dataInclusao = carimbarDataHoraAtual();
    const valorNum = parseMoedaBRL(form.valor);
    const irNum = form.impostoRetido.trim() ? parseMoedaBRL(form.impostoRetido) : 0;

    let anexoLinkDrive = form.anexoFile
      ? `Arquivo local (${form.anexoFile.name}) — conecte o Google Drive para gerar o link`
      : '';
    let sincronizado = false;

    if (token && workspaceConfig.driveFolderId && form.anexoFile) {
      const uploaded = await uploadFileToDriveFolder(
        token,
        workspaceConfig.driveFolderId,
        form.anexoFile
      );
      anexoLinkDrive = uploaded.webViewLink;
    }

    const novoRegistro: RegistroComprovanteFiscal = {
      id: `comp-${Date.now()}`,
      dataInclusao,
      categoria: form.categoria,
      descricaoEmitente: form.descricaoEmitente.trim(),
      cpfCnpjEmitente: form.cpfCnpjEmitente.trim(),
      dataDocumento: form.dataDocumento,
      valor: Number.isFinite(valorNum) ? valorNum : 0,
      impostoRetido: Number.isFinite(irNum) ? irNum : 0,
      anexoNome: form.anexoFile?.name || '',
      anexoLinkDrive,
      observacao: form.observacao.trim(),
      sincronizadoSheets: false,
    };

    if (token && workspaceConfig.spreadsheetId) {
      await appendComprovanteRow(token, workspaceConfig, novoRegistro);
      sincronizado = true;
    }

    setComprovantes((prev) => [{ ...novoRegistro, sincronizadoSheets: sincronizado }, ...prev]);
    return { linkDrive: anexoLinkDrive, dataInclusao };
  };

  const handleSubmitFeedback = async (item: FeedbackItem) => {
    setFeedbacks((prev) => [item, ...prev]);
    const token = getAccessToken() || accessToken;
    if (token && workspaceConfig.spreadsheetId) {
      await appendFeedbackRow(token, workspaceConfig, item);
    }
  };

  const totalInformes = useMemo(
    () => informes.reduce((acc, i) => acc + i.valor, 0),
    [informes]
  );
  const totalComprovantes = useMemo(
    () => comprovantes.reduce((acc, c) => acc + c.valor, 0),
    [comprovantes]
  );

  const isGoogleConnected = Boolean(user && accessToken);

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#conteudo-principal" className="skip-link no-print">
        Pular para o conteúdo principal
      </a>

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {politeAnnouncement}
      </div>
      <div className="sr-only" role="alert" aria-live="assertive" aria-atomic="true">
        {assertiveAnnouncement}
      </div>

      {/* ================================================================= */}
      {/* CABEÇALHO EM 3 ZONAS (Marca | Abas | Planilha & Drive + Google)   */}
      {/* ================================================================= */}
      <header
        className="no-print border-b"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          {/* Zona 1: Marca em linha única */}
          <a
            href="#conteudo-principal"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('inicio');
            }}
            className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0"
            style={{ color: 'var(--text-primary)' }}
          >
            Simulador de IR
          </a>

          {/* Zona 2: Navegação horizontal estilo abas de planilha */}
          <nav
            aria-label="Abas principais da aplicação"
            className="flex items-center gap-1 overflow-x-auto py-0.5"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    announce(`Aba ${tab.label} aberta.`);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className="min-h-[40px] rounded-lg px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent-primary)',
                        }
                      : {
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zona 3: Botão Planilha & Drive ao lado do botão Entrar com o Google */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setWorkspaceModalOpen(true)}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold whitespace-nowrap"
              style={{
                backgroundColor:
                  workspaceConfig.spreadsheetId && workspaceConfig.driveFolderId
                    ? 'var(--status-success-bg)'
                    : 'var(--bg-muted)',
                borderColor:
                  workspaceConfig.spreadsheetId && workspaceConfig.driveFolderId
                    ? 'var(--status-success-border)'
                    : 'var(--border-strong)',
                color:
                  workspaceConfig.spreadsheetId && workspaceConfig.driveFolderId
                    ? 'var(--status-success-text)'
                    : 'var(--text-primary)',
              }}
              title={
                workspaceConfig.spreadsheetTitle
                  ? `Planilha: ${workspaceConfig.spreadsheetTitle} · Pasta: ${workspaceConfig.driveFolderName}`
                  : 'Configurar Planilha do Sheets e Pasta de anexos no Drive'
              }
            >
              <FolderCog className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {workspaceConfig.spreadsheetId && workspaceConfig.driveFolderId
                  ? 'Drive vinculado'
                  : 'Sheets & Drive'}
              </span>
            </button>

            {isGoogleConnected ? (
              <button
                type="button"
                onClick={handleGoogleLogout}
                className="min-h-[40px] inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
                title={`Conectada como ${user?.email || 'Conta Google'}`}
              >
                <span className="max-w-[140px] truncate">{user?.displayName || user?.email}</span>
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoggingIn}
                className="gsi-material-button"
              >
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon" aria-hidden="true">
                    <svg
                      version="1.1"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 48 48"
                      style={{ display: 'block' }}
                    >
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                      <path fill="none" d="M0 0h48v48H0z" />
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents">
                    {isLoggingIn ? 'Conectando...' : 'Entrar com o Google'}
                  </span>
                </div>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ================================================================= */}
      {/* BARRA DE CONFORTO VISUAL, ACESSIBILIDADE E PRIVACIDADE            */}
      {/* ================================================================= */}
      <div
        className="no-print border-b"
        style={{
          backgroundColor: 'var(--bg-muted)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5" role="group" aria-label="Tema de conforto visual">
              <Contrast className="h-4 w-4" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
              <span className="font-semibold hidden sm:inline">Visual:</span>
              {(
                [
                  { id: 'suave', label: 'Suave' },
                  { id: 'sepia', label: 'Sépia' },
                  { id: 'alto-contraste', label: 'Alto Contraste' },
                ] as Array<{ id: TemaVisual; label: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setPrefs((p) => ({ ...p, temaVisual: t.id }));
                    announce(`Tema visual alterado para ${t.label}.`);
                  }}
                  aria-pressed={prefs.temaVisual === t.id}
                  className="min-h-[32px] rounded-md px-2.5 py-1 font-semibold transition-colors whitespace-nowrap"
                  style={
                    prefs.temaVisual === t.id
                      ? {
                          backgroundColor: 'var(--accent-primary)',
                          color: 'var(--accent-primary-text)',
                        }
                      : {
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-primary)',
                        }
                  }
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                const next = prefs.tamanhoTexto === 'padrao' ? 'ampliado' : 'padrao';
                setPrefs((p) => ({ ...p, tamanhoTexto: next }));
                announce(
                  `Tamanho do texto alterado para ${next === 'ampliado' ? 'ampliado' : 'padrão'}.`
                );
              }}
              aria-pressed={prefs.tamanhoTexto === 'ampliado'}
              className="min-h-[32px] inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <Type className="h-3.5 w-3.5" aria-hidden="true" />
              {prefs.tamanhoTexto === 'ampliado' ? 'Texto: Ampliado' : 'Texto: Padrão'}
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !prefs.modoSemIA;
                setPrefs((p) => ({ ...p, modoSemIA: next }));
                announce(
                  next
                    ? 'Modo 100% sem IA ativado. Nenhum dado sairá para o assistente.'
                    : 'Assistente opcional em linguagem simples disponível novamente.'
                );
              }}
              aria-pressed={prefs.modoSemIA}
              className="min-h-[32px] inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-semibold whitespace-nowrap"
              style={
                prefs.modoSemIA
                  ? {
                      backgroundColor: 'var(--status-success-bg)',
                      borderColor: 'var(--status-success-border)',
                      color: 'var(--status-success-text)',
                    }
                  : {
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }
              }
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              {prefs.modoSemIA ? 'Modo 100% Sem IA: Ativo' : 'Modo 100% Sem IA'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFeedbackModalOpen(true)}
            className="min-h-[32px] inline-flex items-center gap-1.5 rounded-md border px-3 py-1 font-semibold whitespace-nowrap"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-primary)',
            }}
          >
            <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
            Dar Feedback
          </button>
        </div>
      </div>

      {/* Erro de autenticação */}
      {authError && (
        <div className="no-print mx-auto mt-4 w-full max-w-[1320px] px-4 sm:px-6">
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm font-medium"
            style={{
              backgroundColor: 'var(--status-error-bg)',
              borderColor: 'var(--status-error-border)',
              color: 'var(--status-error-text)',
            }}
          >
            <span>{authError}</span>
            <button
              type="button"
              onClick={() => setAuthError('')}
              className="underline text-xs font-bold shrink-0"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ÁREA PRINCIPAL DE CONTEÚDO                                        */}
      {/* ================================================================= */}
      <main
        id="conteudo-principal"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6"
      >
        {activeTab === 'inicio' && (
          <InicioTab
            onNavigateTab={setActiveTab}
            totalTitulares={titulares.length}
            totalInformes={informes.length}
            totalComprovantes={comprovantes.length}
            isGoogleConnected={isGoogleConnected}
            workspaceConfig={workspaceConfig}
            onOpenWorkspaceConfig={() => setWorkspaceModalOpen(true)}
            onOpenFeedback={() => setFeedbackModalOpen(true)}
          />
        )}

        {activeTab === 'titular' && (
          <DadosTitularTab
            onNavigateTab={setActiveTab}
            onSaveTitular={handleSaveTitular}
            onRequestConfirm={setConfirmModal}
            onAnnounce={announce}
            workspaceConfig={workspaceConfig}
            isGoogleConnected={isGoogleConnected}
            ultimoTitularSalvo={titulares[0] || null}
          />
        )}

        {activeTab === 'entrada' && (
          <EntradaRegistrosTab
            totalInformesRegistrados={totalInformes}
            totalComprovantesRegistrados={totalComprovantes}
            isGoogleConnected={isGoogleConnected}
            workspaceConfig={workspaceConfig}
            onSaveInforme={handleSaveInforme}
            onSaveComprovante={handleSaveComprovante}
            onRequestConfirm={setConfirmModal}
            onAnnounce={announce}
          />
        )}

        {activeTab === 'registros' && (
          <TabelasRegistroTab
            titulares={titulares}
            informes={informes}
            comprovantes={comprovantes}
            isGoogleConnected={isGoogleConnected}
            workspaceConfig={workspaceConfig}
            isSyncing={isSyncing}
            onSyncFromSheets={() => handleSyncFromSheets()}
            onDeleteInforme={(id) => setInformes((prev) => prev.filter((i) => i.id !== id))}
            onDeleteComprovante={(id) =>
              setComprovantes((prev) => prev.filter((c) => c.id !== id))
            }
            onDeleteTitular={(id) => setTitulares((prev) => prev.filter((t) => t.id !== id))}
            onRequestConfirm={setConfirmModal}
            onNavigateTab={setActiveTab}
            onAnnounce={announce}
          />
        )}

        {activeTab === 'simulador' && (
          <SimuladorMalhaTab
            titularAtual={titulares[0] || null}
            informes={informes}
            comprovantes={comprovantes}
            parametros={parametrosFiscais}
            onUpdateParametros={setParametrosFiscais}
            onNavigateTab={setActiveTab}
            onAnnounce={announce}
          />
        )}

        {activeTab === 'scripts' && (
          <AppsScriptTab
            workspaceConfig={workspaceConfig}
            parametros={parametrosFiscais}
            onUpdateParametros={setParametrosFiscais}
            titularAtual={titulares[0] || null}
            informes={informes}
            comprovantes={comprovantes}
            modoSemIA={prefs.modoSemIA}
            onOpenWorkspaceConfig={() => setWorkspaceModalOpen(true)}
            onAnnounce={announce}
          />
        )}

        {activeTab === 'tutorial' && (
          <TutorialGlossarioTab onOpenFeedback={() => setFeedbackModalOpen(true)} />
        )}
      </main>

      {/* Rodapé limpo com Feedback e Receita Federal */}
      <footer
        className="no-print border-t mt-8"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-muted)',
        }}
      >
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 text-xs">
          <span>
            Simulador de IR Acessível · Gratuito, inclusivo e compatível com contas pessoais do Google Sheets e Google Drive.
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setFeedbackModalOpen(true)}
              className="font-semibold underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              Enviar feedback ou sugestão
            </button>
            <a
              href={RECEITA_FEDERAL_IR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              Portal Meu Imposto de Renda (Receita Federal)
            </a>
          </div>
        </div>
      </footer>

      {/* Modais acessíveis */}
      <ConfirmModal config={confirmModal} onClose={() => setConfirmModal(null)} />
      <WorkspaceModal
        open={workspaceModalOpen}
        onClose={() => setWorkspaceModalOpen(false)}
        accessToken={accessToken}
        config={workspaceConfig}
        parametros={parametrosFiscais}
        onSaveConfig={setWorkspaceConfig}
        onRequestConfirm={setConfirmModal}
        onAnnounce={announce}
        onSyncFromSheets={handleSyncFromSheets}
      />
      <FeedbackModal
        open={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        feedbacks={feedbacks}
        onSubmitFeedback={handleSubmitFeedback}
        isSheetsConnected={Boolean(isGoogleConnected && workspaceConfig.spreadsheetId)}
        onAnnounce={announce}
      />
    </div>
  );
}
