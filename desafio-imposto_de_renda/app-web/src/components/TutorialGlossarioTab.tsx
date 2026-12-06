import { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  HelpCircle,
  MessageSquarePlus,
  Search,
} from 'lucide-react';
import { RECEITA_FEDERAL_IR_URL } from '../types/ir';

interface TermoGlossario {
  termo: string;
  resumoSimples: string;
  exemploPratico: string;
}

interface ItemFAQ {
  id: string;
  pergunta: string;
  resposta: string;
}

const TERMOS_GLOSSARIO: TermoGlossario[] = [
  {
    termo: 'Pessoa Titular',
    resumoSimples:
      'É a pessoa principal que está fazendo e entregando a declaração do Imposto de Renda no próprio CPF.',
    exemploPratico: 'Se você preenche a sua declaração, você é a Pessoa Titular.',
  },
  {
    termo: 'Informe de Rendimentos',
    resumoSimples:
      'Documento anual fornecido por bancos, corretoras, empregadores ou INSS que mostra quanto você recebeu no ano e quanto de imposto já foi descontado na fonte.',
    exemploPratico: 'O PDF "Informe de Rendimentos" que você baixa no aplicativo do seu banco no começo do ano.',
  },
  {
    termo: 'Holerite / Contracheque',
    resumoSimples:
      'Comprovante mensal do salário recebido. Ajuda a acompanhar seus rendimentos mensais e o imposto já descontado antes mesmo de receber o informe anual.',
    exemploPratico: 'O comprovante de pagamento de março mostrando salário bruto e IRRF descontado.',
  },
  {
    termo: 'Despesas Dedutíveis',
    resumoSimples:
      'Gastos específicos previstos em lei (como saúde, educação formal, pessoas dependentes e previdência PGBL) que diminuem a base sobre a qual o imposto é calculado na Declaração Completa.',
    exemploPratico: 'Recibo de consulta médica ou mensalidade de faculdade com CPF/CNPJ do prestador.',
  },
  {
    termo: 'Declaração Completa vs. Desconto Simplificado',
    resumoSimples:
      'Na Completa você usa suas despesas reais (saúde, educação, dependentes). Na Simplificada, a Receita aplica automaticamente um desconto padrão de 20% (até o teto anual), dispensando comprovar deduções.',
    exemploPratico: 'O Simulador de IR deste app calcula as duas e mostra qual economiza mais.',
  },
  {
    termo: 'Imposto Retido na Fonte (IRRF)',
    resumoSimples:
      'Parte do Imposto de Renda que já foi descontada automaticamente do seu salário ou rendimento ao longo do ano. Se o total descontado for maior que o imposto devido, você recebe restituição.',
    exemploPratico: 'Mesmo quem ganha abaixo do limite anual pode declarar para recuperar o IRRF descontado em um mês de férias ou bônus.',
  },
  {
    termo: 'Malha Fina',
    resumoSimples:
      'É a conferência eletrônica da Receita Federal quando há alguma diferença entre o que você declarou e o que bancos, empresas ou clínicas informaram.',
    exemploPratico: 'Lançar um recibo médico sem CPF/CNPJ da clínica ou esquecer um rendimento recebido por pessoa dependente.',
  },
  {
    termo: 'Pessoa Residente no Exterior',
    resumoSimples:
      'Quem passou a morar fora do Brasil de forma definitiva precisa comunicar a Saída Definitiva à Receita Federal e segue regras fiscais diferentes da declaração anual comum.',
    exemploPratico: 'Pessoa brasileira que se mudou definitivamente para outro país e entregou a Declaração de Saída Definitiva.',
  },
];

const PERGUNTAS_FREQUENTES: ItemFAQ[] = [
  {
    id: 'faq-desistir-anexo',
    pergunta: 'Se eu escolher um anexo e desistir clicando em "Limpar campos", o arquivo vai para o Google Drive?',
    resposta:
      'Não! O arquivo permanece apenas temporariamente na memória do seu navegador enquanto você preenche o formulário. Ele só é enviado para a pasta do Google Drive quando você clica em "Salvar" e confirma no diálogo. Ao clicar em "Limpar campos", o anexo temporário é descartado e nada fica solto no seu Drive.',
  },
  {
    id: 'faq-gratuito',
    pergunta: 'Preciso ter algum plano pago do Google Workspace ou de IA para usar a planilha e o aplicativo?',
    resposta:
      'Não. Tudo funciona 100% gratuitamente com qualquer conta pessoal do Google (@gmail.com). O Simulador de IR, o verificador de obrigatoriedade, os gráficos, a revisão de malha fina, a impressão em PDF e os 8 módulos de automação da planilha são totalmente gratuitos.',
  },
  {
    id: 'faq-privacidade-ia',
    pergunta: 'Meus dados pessoais (CPF, endereço, bancos) são enviados para alguma inteligência artificial?',
    resposta:
      'Nunca. Todo o cálculo do imposto e a auditoria de malha fina acontecem localmente no seu navegador. O assistente opcional em linguagem simples (em Automação & Ajustes) bloqueia automaticamente CPF, CNPJ e e-mail se digitados na pergunta, e você pode desativá-lo por completo ligando o botão "Modo 100% Sem IA".',
  },
  {
    id: 'faq-atualizar-tabela',
    pergunta: 'Como faço para atualizar os valores da tabela do Imposto de Renda no próximo ano?',
    resposta:
      'Acesse a aba "Automação & Ajustes" e role até o painel "Parâmetros Fiscais do Ano-Base". Lá você pode atualizar os limites de obrigatoriedade, o teto de educação, a dedução por dependente e o teto do desconto simplificado sempre que a Receita Federal publicar novos valores.',
  },
  {
    id: 'faq-holerite-informe',
    pergunta: 'Devo cadastrar os Holerites mensais e também o Informe Anual do mesmo trabalho?',
    resposta:
      'Use os Holerites mensais para acompanhar sua renda mês a mês ao longo do ano. Quando chegar o Informe Anual consolidado da mesma empresa, tome cuidado para não somar os dois juntos (o nosso revisor de malha fina avisa automaticamente caso detecte ambos cadastrados).',
  },
  {
    id: 'faq-data-automatica',
    pergunta: 'Preciso digitar a data de inclusão dos registros?',
    resposta:
      'Não. Tanto no aplicativo quanto nos scripts da planilha Google Sheets, a data e a hora exatas são carimbadas automaticamente como valor fixo na tabela de registro no instante em que você confirma o salvamento.',
  },
];

interface TutorialGlossarioTabProps {
  onOpenFeedback: () => void;
}

export function TutorialGlossarioTab({ onOpenFeedback }: TutorialGlossarioTabProps) {
  const [buscaGlossario, setBuscaGlossario] = useState('');
  const [faqAbertoId, setFaqAbertoId] = useState<string | null>(PERGUNTAS_FREQUENTES[0].id);

  const termosFiltrados = useMemo(() => {
    const q = buscaGlossario.trim().toLowerCase();
    if (!q) return TERMOS_GLOSSARIO;
    return TERMOS_GLOSSARIO.filter(
      (t) =>
        t.termo.toLowerCase().includes(q) ||
        t.resumoSimples.toLowerCase().includes(q) ||
        t.exemploPratico.toLowerCase().includes(q)
    );
  }, [buscaGlossario]);

  return (
    <div className="space-y-6">
      {/* Cabeçalho + Link Oficial Direto do IR */}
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
              Tutorial, Glossário e Perguntas Frequentes
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Explicações diretas, inclusivas e sem jargões para que qualquer pessoa organize seu Imposto de Renda com autonomia.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenFeedback}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--bg-muted)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              Enviar Feedback
            </button>
            <a
              href={RECEITA_FEDERAL_IR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-text)',
              }}
            >
              Acessar Meu Imposto de Renda
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Mini seção de Perguntas Frequentes (FAQ) em lista alternada acessível */}
      <section
        aria-labelledby="heading-faq"
        className="rounded-xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          className="border-b px-5 py-4"
          style={{
            backgroundColor: 'var(--bg-table-head)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <h2 id="heading-faq" className="text-lg font-bold">
            Perguntas Frequentes (FAQ)
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
            Clique ou pressione Enter em qualquer pergunta para abrir ou fechar a resposta.
          </p>
        </div>

        <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
          {PERGUNTAS_FREQUENTES.map((item, idx) => {
            const aberto = faqAbertoId === item.id;
            const fundoAlternado = idx % 2 === 0 ? 'var(--bg-surface)' : 'var(--bg-row-alt)';
            return (
              <div key={item.id} style={{ backgroundColor: fundoAlternado }}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={aberto}
                    aria-controls={`panel-${item.id}`}
                    onClick={() => setFaqAbertoId(aberto ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <span>
                      {idx + 1}. {item.pergunta}
                    </span>
                    {aberto ? (
                      <ChevronUp
                        className="h-4 w-4 shrink-0"
                        style={{ color: 'var(--accent-primary)' }}
                        aria-hidden="true"
                      />
                    ) : (
                      <ChevronDown
                        className="h-4 w-4 shrink-0"
                        style={{ color: 'var(--text-muted)' }}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </h3>
                {aberto && (
                  <div
                    id={`panel-${item.id}`}
                    className="px-5 pb-4 text-sm leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {item.resposta}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Tutorial Passo a Passo */}
      <section
        aria-labelledby="heading-tutorial"
        className="rounded-xl border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <h2 id="heading-tutorial" className="text-lg font-bold">
            Tutorial Passo a Passo de Uso
          </h2>
        </div>

        <ol className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            {
              passo: '01. Ajuste seu conforto visual e privacidade',
              desc: 'Logo abaixo do cabeçalho, escolha o tema mais confortável para seus olhos (Suave sem branco puro, Sépia ou Alto Contraste), amplie o texto se desejar ou ative o Modo 100% Sem IA.',
            },
            {
              passo: '02. Conecte (opcional) Google Sheets e Drive no topo',
              desc: 'Use os botões agrupados no canto superior direito ("Planilha & Drive" e "Entrar com o Google") para conectar uma planilha e pasta existentes ou criar tudo automaticamente.',
            },
            {
              passo: '03. Preencha os Dados da Pessoa Titular',
              desc: 'Informe os dados cadastrais e marque situações específicas (dependentes ou residência no exterior). Ao confirmar o salvamento, os campos limpam automaticamente.',
            },
            {
              passo: '04. Lance Informes e Comprovantes na Entrada de Registros',
              desc: 'O anexo fica em memória temporária até você confirmar "Salvar". Ao confirmar, o arquivo vai para sua pasta no Drive e somente o link é salvo na Lista de Registros.',
            },
            {
              passo: '05. Simule o IR, revise a Malha Fina e imprima em PDF',
              desc: 'Na aba Simulador & Malha, veja se existe obrigação de declarar, compare Completa vs. Simplificada nos gráficos acessíveis e clique em "Imprimir Relatório" para gerar o PDF.',
            },
            {
              passo: '06. Automatize sua planilha e atualize parâmetros anuais',
              desc: 'Na aba Automação & Ajustes, copie os 8 arquivos separados para o Google Sheets e mantenha a tabela do Imposto de Renda sempre atualizada a cada ano.',
            },
          ].map((item) => (
            <li
              key={item.passo}
              className="rounded-lg border p-4 list-none"
              style={{
                backgroundColor: 'var(--bg-muted)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <h3 className="text-sm font-bold">{item.passo}</h3>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {item.desc}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Glossário Pesquisável */}
      <section
        aria-labelledby="heading-glossario"
        className="rounded-xl border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
            <h2 id="heading-glossario" className="text-lg font-bold">
              Glossário Acessível do Imposto de Renda
            </h2>
          </div>

          <div className="relative w-full sm:w-72">
            <label htmlFor="busca-glossario" className="sr-only">
              Pesquisar termo no glossário
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
              aria-hidden="true"
            />
            <input
              id="busca-glossario"
              type="search"
              value={buscaGlossario}
              onChange={(e) => setBuscaGlossario(e.target.value)}
              placeholder="Buscar termo (ex.: malha fina, holerite)..."
              className="w-full min-h-[40px] rounded-lg border pl-9 pr-3 py-1.5 text-sm"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {termosFiltrados.map((item) => (
            <div
              key={item.termo}
              className="rounded-lg border p-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <dt className="text-base font-bold" style={{ color: 'var(--accent-primary)' }}>
                {item.termo}
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {item.resumoSimples}
              </dd>
              <dd className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                <strong>Exemplo no dia a dia:</strong> {item.exemploPratico}
              </dd>
            </div>
          ))}
        </dl>

        {termosFiltrados.length === 0 && (
          <p className="mt-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Nenhum termo encontrado para &ldquo;{buscaGlossario}&rdquo;. Tente outra palavra-chave.
          </p>
        )}
      </section>
    </div>
  );
}
