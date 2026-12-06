import type { WorkspaceConfig } from '../types/ir';
import { RECEITA_FEDERAL_IR_URL } from '../types/ir';

export interface ScriptModuleFile {
  id: string;
  filename: string;
  title: string;
  responsibility: string;
  buttonFunction?: string;
  code: string;
}

export function gerarModulosAppsScript(config: WorkspaceConfig): ScriptModuleFile[] {
  const folderId = config.driveFolderId || 'COLE_AQUI_O_ID_DA_PASTA_NO_GOOGLE_DRIVE';
  const abaTitular = config.abaTitular || 'Dados da Pessoa Titular';
  const abaInformes = config.abaInformesRegistrados || 'Informes de Rendimentos';
  const abaComprovantes = config.abaComprovantesRegistrados || 'Comprovantes Fiscais';
  const abaSimulador = config.abaSimulador || 'Simulador e Malha Fina';
  const abaParametros = config.abaParametros || 'Parâmetros IR';
  const abaGlossario = config.abaGlossario || 'Glossário';

  return [
    {
      id: 'config-menu',
      filename: 'ConfiguracaoEMenu.gs',
      title: '1. Configuração Geral e Menu da Planilha V2.0',
      responsibility:
        'Centraliza as 6 abas V2.0, coordenadas verticais (B3:B14), ID da pasta no Google Drive e cria o menu acessível.',
      code: `/**
 * ConfiguracaoEMenu.gs
 * Centraliza as configurações da planilha Simulador de IR V2.0 (6 abas e 6 colunas).
 * Módulo opcional — a planilha oficial funciona 100% com fórmulas nativas sem scripts.
 */

const CONFIG_IR = {
  // ID da pasta privada no Google Drive onde os anexos serão salvos
  PASTA_ANEXOS_DRIVE_ID: '${folderId}',

  // Nomes exatos das 6 abas da planilha oficial V2.0
  ABAS: {
    TITULAR: '${abaTitular}',
    INFORMES_REGISTRADOS: '${abaInformes}',
    COMPROVANTES_REGISTRADOS: '${abaComprovantes}',
    SIMULADOR: '${abaSimulador}',
    PARAMETROS: '${abaParametros}',
    GLOSSARIO: '${abaGlossario}',
  },

  // Células da tabela T1_Dados_Titular (coluna B, linhas 3 a 14)
  CELULAS_TITULAR: {
    REGIME_FISCAL: 'B3',
    NOME: 'B4',
    CPF: 'B5',
    NASCIMENTO: 'B6',
    ESTADO_CIVIL: 'B7',
    CIDADE_ESTADO: 'B8',
    EMAIL: 'B9',
    TELEFONE_APP: 'B10',
    EXISTE_DEPENDENTE: 'B11',
    QTD_DEPENDENTES: 'B12',
    ALTERACAO_ANTERIOR: 'B13',
    RESIDENTE_EXTERIOR: 'B14',
  },

  URL_RECEITA_FEDERAL: '${RECEITA_FEDERAL_IR_URL}',
};

function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('Simulador de IR V2.0 (Opcional)')
    .addItem('Anexar arquivo ao Google Drive (gravar link na coluna F)', 'abrirPainelUploadAnexo')
    .addSeparator()
    .addItem('Conferir e Registrar Snapshot da Pessoa Titular', 'salvarDadosPessoaTitular')
    .addItem('Limpar Dados da Pessoa Titular', 'limparDadosPessoaTitular')
    .addSeparator()
    .addItem('Validar Informes e Inserir Nova Linha', 'salvarInformeRendimentos')
    .addItem('Limpar Linha Livre / Último Informe', 'limparInformeRendimentos')
    .addSeparator()
    .addItem('Validar Comprovantes e Preencher Linha Livre', 'salvarComprovanteFiscal')
    .addItem('Limpar Linha Livre / Último Comprovante', 'limparComprovanteFiscal')
    .addToUi();
}

/**
 * Converte valores em texto ('Sim'/'Não'), booleano (TRUE/FALSE) ou numérico (1/0).
 */
function interpretarSimNao(valor) {
  if (valor === true || valor === 1) return true;
  const norm = String(valor || '').trim().toLowerCase();
  return norm === 'sim' || norm === 'true' || norm === '1';
}

/**
 * Carimba data e hora fixas no fuso da planilha (evita fórmulas voláteis como =HOJE() ou =AGORA()).
 */
function gerarDataInclusaoFixa() {
  return Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone(),
    'dd/MM/yyyy HH:mm'
  );
}

/**
 * Localiza uma linha de reserva livre antes do bloco de totais/resumo ou insere linha preservando fórmulas.
 */
function encontrarOuPrepararLinhaV2(aba, linhaInicial, textoRodapeParada) {
  const ultimaLinha = aba.getLastRow();
  let linhaParada = ultimaLinha + 1;

  for (let r = linhaInicial; r <= ultimaLinha; r++) {
    const colA = String(aba.getRange(r, 1).getValue() || '').trim();
    const colB = String(aba.getRange(r, 2).getValue() || '').trim();
    const colD = Number(aba.getRange(r, 4).getValue() || 0);

    if (textoRodapeParada && colA.indexOf(textoRodapeParada) === 0) {
      linhaParada = r;
      break;
    }

    const ehEspacoLivre =
      colA === '' ||
      (colB.indexOf('Linha livre para novo comprovante') === 0 && colD === 0);
    if (ehEspacoLivre) {
      return r;
    }
  }

  // Insere uma linha logo acima do rodapé/resumo herdando estilo da linha anterior
  const linhaModelo = Math.max(linhaInicial, linhaParada - 1);
  aba.insertRowBefore(linhaParada);
  aba.getRange(linhaModelo, 1, 1, 6).copyTo(aba.getRange(linhaParada, 1, 1, 6), { formatOnly: false });
  return linhaParada;
}
`,
    },
    {
      id: 'validacao',
      filename: 'ValidacaoCampos.gs',
      title: '2. Regras de Validação (Linguagem Simples e Sem Jargões)',
      responsibility:
        'Funções puras e reutilizáveis que verificam preenchimento, CPF de 11 dígitos, tolerância Sim/TRUE/1 e valores numéricos >= 0.',
      code: `/**
 * ValidacaoCampos.gs
 * Funções de validação de dados para a arquitetura V2.0 (6 abas e 6 colunas).
 */

function exibirAlertaValidacao(titulo, pendencias) {
  const ui = SpreadsheetApp.getUi();
  const mensagem =
    'Não foi possível concluir porque existem dados incompletos ou inválidos:\\n\\n' +
    pendencias.map((item, idx) => (idx + 1) + '. ' + item).join('\\n') +
    '\\n\\nRevise os campos indicados e tente novamente.';
  ui.alert(titulo, mensagem, ui.ButtonSet.OK);
}

function validarCpfDigitos(cpfTexto) {
  const cpf = String(cpfTexto || '').replace(/\\D/g, '');
  if (cpf.length !== 11 || /^(\\d)\\1{10}$/.test(cpf)) return false;

  let soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(cpf[i]) * (10 - i);
  let resto = (soma * 10) % 11;
  if (resto === 10) resto = 0;
  if (resto !== Number(cpf[9])) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) soma += Number(cpf[i]) * (11 - i);
  resto = (soma * 10) % 11;
  if (resto === 10) resto = 0;
  return resto === Number(cpf[10]);
}

function validarCamposTitular(dados) {
  const erros = [];
  if (!dados.regimeFiscal) {
    erros.push('Selecione o Regime fiscal para simulação na célula B3.');
  }
  if (!dados.nome || String(dados.nome).trim().split(/\\s+/).length < 2) {
    erros.push('Informe o Nome completo (nome e sobrenome) na célula B4.');
  }
  const cpfLimpo = String(dados.cpf || '').replace(/\\D/g, '');
  if (cpfLimpo.length !== 11) {
    erros.push('Informe o CPF com 11 dígitos na célula B5.');
  } else if (cpfLimpo !== '00000000000' && !validarCpfDigitos(dados.cpf)) {
    erros.push('Os dígitos verificadores do CPF em B5 são inválidos.');
  }
  if (!dados.nascimento) erros.push('Informe a Data de nascimento na célula B6.');
  if (!dados.estadoCivil) erros.push('Selecione o Estado civil na célula B7.');
  if (!dados.cidadeEstado) erros.push('Informe Cidade e estado (UF) na célula B8.');
  if (dados.email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(String(dados.email).trim())) {
    erros.push('Formato de E-mail inválido na célula B9.');
  }
  if (dados.existeDependente === true && (!Number(dados.qtdDependentes) || Number(dados.qtdDependentes) < 1)) {
    erros.push('Como B11 indica dependente ativo, informe quantidade >= 1 em B12.');
  }
  return erros;
}

function validarCamposInforme(dados) {
  const erros = [];
  if (!dados.instituicao) erros.push('Informe a Instituição Financeira ou Fonte (coluna A).');
  if (!dados.tipo) erros.push('Selecione o Tipo de Rendimento (coluna B).');
  if (isNaN(Number(dados.valor)) || Number(dados.valor) < 0) {
    erros.push('Informe um Valor Anual válido (>= 0) na coluna C.');
  }
  if (isNaN(Number(dados.irRetido)) || Number(dados.irRetido) < 0) {
    erros.push('Informe um IR Retido na Fonte válido (>= 0) na coluna D.');
  }
  return erros;
}

function validarCamposComprovante(dados) {
  const erros = [];
  if (!dados.categoria) erros.push('Selecione a Categoria Fiscal (coluna A).');
  if (!dados.descricao) erros.push('Informe a Descrição e Emitente (coluna B).');
  if (
    (dados.categoria === 'Saúde (Dedutível)' || dados.categoria === 'Educação (Dedutível)') &&
    Number(dados.valor) > 0 &&
    !String(dados.cpfCnpj || '').trim()
  ) {
    erros.push('Informe o CPF ou CNPJ do emitente na coluna C para despesas dedutíveis.');
  }
  if (isNaN(Number(dados.valor)) || Number(dados.valor) < 0) {
    erros.push('Informe um Valor Pago válido (>= 0) na coluna D.');
  }
  return erros;
}
`,
    },
    {
      id: 'upload-drive',
      filename: 'UploadAnexosDrive.gs',
      title: '3. Envio Seguro de Anexos para a Pasta do Drive',
      responsibility:
        'Envia o arquivo temporário para a pasta privada do Drive e devolve apenas a URL visualizável para preenchimento automático.',
      buttonFunction: 'abrirPainelUploadAnexo',
      code: `/**
 * UploadAnexosDrive.gs
 * Envia arquivos para a pasta configurada no Google Drive e grava SOMENTE o link na coluna F
 * da próxima linha livre (ou da linha selecionada) em Informes de Rendimentos ou Comprovantes Fiscais (V2.0).
 */

function abrirPainelUploadAnexo() {
  const html = HtmlService.createHtmlOutputFromFile('UploadSidebar')
    .setTitle('Enviar Anexo para o Google Drive — V2.0');
  SpreadsheetApp.getUi().showSidebar(html);
}

function enviarAnexoParaDrive(destinoTabela, nomeArquivo, mimeType, base64Dados) {
  if (!CONFIG_IR.PASTA_ANEXOS_DRIVE_ID || CONFIG_IR.PASTA_ANEXOS_DRIVE_ID.indexOf('COLE_AQUI') === 0) {
    throw new Error('Configure primeiro o ID da pasta do Google Drive em ConfiguracaoEMenu.gs.');
  }

  const pasta = DriveApp.getFolderById(CONFIG_IR.PASTA_ANEXOS_DRIVE_ID);
  const bytes = Utilities.base64Decode(base64Dados);
  const carimbo = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd_HHmm');
  const blob = Utilities.newBlob(bytes, mimeType, carimbo + '_' + nomeArquivo);

  const arquivoCriado = pasta.createFile(blob);
  const linkApenas = arquivoCriado.getUrl();

  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  const nomeAba =
    destinoTabela === 'comprovante'
      ? CONFIG_IR.ABAS.COMPROVANTES_REGISTRADOS
      : CONFIG_IR.ABAS.INFORMES_REGISTRADOS;
  const aba = planilha.getSheetByName(nomeAba);
  if (!aba) {
    throw new Error('Aba "' + nomeAba + '" não encontrada.');
  }

  const sel = aba.getActiveCell();
  const linhaParada = destinoTabela === 'comprovante' ? 'Resumo por Categoria Fiscal' : 'Total consolidado dos informes';
  let linhaAlvo = 3;
  if (sel && sel.getSheet().getName() === nomeAba && sel.getRow() >= 3) {
    const colA = String(aba.getRange(sel.getRow(), 1).getValue() || '');
    if (colA.indexOf(linhaParada) !== 0 && colA.indexOf('Navegação') !== 0) {
      linhaAlvo = sel.getRow();
    } else {
      linhaAlvo = encontrarOuPrepararLinhaV2(aba, 3, linhaParada);
    }
  } else {
    linhaAlvo = encontrarOuPrepararLinhaV2(aba, 3, linhaParada);
  }

  // Coluna F (6): Observação e Controle / Link do Anexo
  const celulaDestino = 'F' + linhaAlvo;
  const valorAtual = String(aba.getRange(linhaAlvo, 6).getValue() || '').trim();
  const textoLink = valorAtual && valorAtual.indexOf('Sobrescreva') !== 0
    ? valorAtual + ' | Anexo: ' + linkApenas
    : 'Anexo (' + carimbo + '): ' + linkApenas;
  aba.getRange(linhaAlvo, 6).setValue(textoLink);

  return {
    nome: arquivoCriado.getName(),
    link: linkApenas,
    celula: nomeAba + '!' + celulaDestino,
  };
}

function descartarAnexoTemporarioDoDrive(urlArquivo) {
  if (!urlArquivo || typeof urlArquivo !== 'string') return false;
  const match = urlArquivo.match(/\\/d\\/([a-zA-Z0-9-_]+)/) || urlArquivo.match(/[?&]id=([a-zA-Z0-9-_]+)/);
  if (!match || !match[1]) return false;

  try {
    DriveApp.getFileById(match[1]).setTrashed(true);
    return true;
  } catch (e) {
    return false;
  }
}
`,
    },
    {
      id: 'upload-sidebar',
      filename: 'UploadSidebar.html',
      title: '4. Interface Acessível da Barra Lateral de Upload',
      responsibility:
        'Painel lateral HTML5 acessível (lang=pt-BR, H1 único, Lexend e ARIA live) para anexar comprovantes ao Drive.',
      code: `<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <base target="_top" />
    <title>Enviar Anexo de Comprovante — Simulador de IR V2.0</title>
    <style>
      body {
        font-family: "Lexend Deca", system-ui, -apple-system, sans-serif;
        background: #f3f5f7;
        color: #0f172a;
        padding: 16px;
        line-height: 1.5;
        font-size: 14px;
      }
      h1 {
        font-size: 18px;
        line-height: 1.3;
        color: #0f3a5d;
        margin: 0 0 8px;
      }
      label { display: block; font-weight: 600; margin-top: 12px; margin-bottom: 4px; }
      select, input[type="file"], button {
        width: 100%;
        padding: 10px;
        border-radius: 6px;
        border: 1px solid #475569;
        box-sizing: border-box;
        font-size: 14px;
        background: #fafbfd;
        color: #0f172a;
      }
      button {
        margin-top: 16px;
        background: #0f3a5d;
        color: #f8fafc;
        border: none;
        font-weight: 600;
        cursor: pointer;
      }
      button:disabled { opacity: 0.65; cursor: not-allowed; }
      :focus-visible { outline: 3px solid #0f3a5d; outline-offset: 2px; }
      #status { margin-top: 14px; font-size: 13px; padding: 10px; border-radius: 6px; }
    </style>
  </head>
  <body>
    <h1>Enviar anexo ao Google Drive</h1>
    <p>O arquivo será salvo na sua pasta privada configurada e somente o link será inserido na coluna F da planilha V2.0.</p>

    <label for="destino">Tabela de destino (V2.0)</label>
    <select id="destino">
      <option value="informe">Informes de Rendimentos (coluna F)</option>
      <option value="comprovante">Comprovantes Fiscais (coluna F)</option>
    </select>

    <label for="arquivo">Selecione o arquivo (PDF ou imagem)</label>
    <input id="arquivo" type="file" accept=".pdf,image/*" />

    <button id="btnEnviar" type="button" onclick="enviar()">Enviar e preencher link</button>
    <div id="status" role="status" aria-live="polite"></div>

    <script>
      function enviar() {
        const input = document.getElementById('arquivo');
        const destino = document.getElementById('destino').value;
        const status = document.getElementById('status');
        const btn = document.getElementById('btnEnviar');

        if (!input.files || !input.files[0]) {
          status.textContent = 'Selecione um arquivo antes de enviar.';
          return;
        }

        const file = input.files[0];
        btn.disabled = true;
        status.textContent = 'Enviando arquivo para o Google Drive...';

        const reader = new FileReader();
        reader.onload = function (e) {
          const base64 = e.target.result.split(',')[1];
          google.script.run
            .withSuccessHandler(function (res) {
              btn.disabled = false;
              status.textContent = 'Concluído! Somente o link foi gravado em ' + res.celula + '.';
            })
            .withFailureHandler(function (err) {
              btn.disabled = false;
              status.textContent = 'Erro ao enviar: ' + err.message;
            })
            .enviarAnexoParaDrive(destino, file.name, file.type || 'application/octet-stream', base64);
        };
        reader.readAsDataURL(file);
      }
    </script>
  </body>
</html>
`,
    },
    {
      id: 'salvar-titular',
      filename: 'SalvarDadosTitular.gs',
      title: '5. Validar e Salvar Dados da Pessoa Titular (Aba 1)',
      responsibility:
        'Valida os campos B3:B14 da aba Dados da Pessoa Titular e confirma os alertas preventivos ativos.',
      buttonFunction: 'validarESalvarTitularV2',
      code: `/**
 * SalvarDadosTitular.gs
 * Confere os 12 campos de "Dados da Pessoa Titular" (B3:B14) da V2.0
 * e grava um snapshot datado em "Registros - Pessoa Titular".
 */

function salvarDadosPessoaTitular() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ui = SpreadsheetApp.getUi();
  const abaTitular = ss.getSheetByName(CONFIG_IR.ABAS.TITULAR);

  if (!abaTitular) {
    ui.alert('Aba "' + CONFIG_IR.ABAS.TITULAR + '" não encontrada.');
    return;
  }

  const c = CONFIG_IR.CELULAS_TITULAR;
  const dados = {
    regimeFiscal: abaTitular.getRange(c.REGIME_FISCAL).getValue(),
    nome: abaTitular.getRange(c.NOME).getValue(),
    cpf: abaTitular.getRange(c.CPF).getValue(),
    nascimento: abaTitular.getRange(c.NASCIMENTO).getDisplayValue(),
    estadoCivil: abaTitular.getRange(c.ESTADO_CIVIL).getValue(),
    cidadeEstado: abaTitular.getRange(c.CIDADE_ESTADO).getValue(),
    email: abaTitular.getRange(c.EMAIL).getValue(),
    telefoneApp: abaTitular.getRange(c.TELEFONE_APP).getValue(),
    existeDependente: interpretarSimNao(abaTitular.getRange(c.EXISTE_DEPENDENTE).getValue()),
    qtdDependentes: abaTitular.getRange(c.QTD_DEPENDENTES).getValue(),
    alteracaoAnterior: interpretarSimNao(abaTitular.getRange(c.ALTERACAO_ANTERIOR).getValue()),
    residenteExterior: interpretarSimNao(abaTitular.getRange(c.RESIDENTE_EXTERIOR).getValue()),
  };

  const erros = validarCamposTitular(dados);
  if (erros.length > 0) {
    exibirAlertaValidacao('Dados da Pessoa Titular incompletos (V2.0)', erros);
    return;
  }

  const resposta = ui.alert(
    'Confirmar registro histórico',
    'Deseja registrar um snapshot datado dos 12 campos da Pessoa Titular (V2.0) em "Registros - Pessoa Titular"?',
    ui.ButtonSet.YES_NO
  );
  if (resposta !== ui.Button.YES) return;

  const nomeAbaDestino = 'Registros - Pessoa Titular';
  let abaDestino = ss.getSheetByName(nomeAbaDestino);
  if (!abaDestino) {
    abaDestino = ss.insertSheet(nomeAbaDestino);
    abaDestino.appendRow([
      'Data de Inclusão', 'Regime Fiscal', 'Nome completo', 'CPF',
      'Data de nascimento', 'Estado civil', 'Cidade e estado (UF)',
      'E-mail para contato', 'Telefone ou aplicativo',
      'Existe dependente legal?', 'Qtd. dependentes',
      'Alteração entrega anterior?', 'Residente no exterior?'
    ]);
  }

  abaDestino.appendRow([
    gerarDataInclusaoFixa(),
    dados.regimeFiscal,
    dados.nome,
    dados.cpf,
    dados.nascimento,
    dados.estadoCivil,
    dados.cidadeEstado,
    dados.email,
    dados.telefoneApp,
    dados.existeDependente ? 'Sim' : 'Não',
    dados.existeDependente ? Number(dados.qtdDependentes) : 0,
    dados.alteracaoAnterior ? 'Sim' : 'Não',
    dados.residenteExterior ? 'Sim' : 'Não',
  ]);

  ui.alert('Sucesso', 'Snapshot datado registrado em "Registros - Pessoa Titular" (schema V2.0)!', ui.ButtonSet.OK);
}
`,
    },
    {
      id: 'salvar-informes',
      filename: 'SalvarInformesRendimentos.gs',
      title: '6. Registrar Informes de Rendimentos (Aba 2)',
      responsibility:
        'Adiciona um novo informe na tabela estruturada T2 (colunas A:F) preservando fórmulas da linha consolidada.',
      buttonFunction: 'registrarNovoInformeV2',
      code: `/**
 * SalvarInformesRendimentos.gs
 * Valida a linha selecionada (ou última linha) de "Informes de Rendimentos" (6 colunas, V2.0)
 * e prepara uma nova linha dentro da tabela T2_Informes_Rendimentos preservando a fórmula da coluna E.
 */

function salvarInformeRendimentos() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ui = SpreadsheetApp.getUi();
  const aba = ss.getSheetByName(CONFIG_IR.ABAS.INFORMES_REGISTRADOS);

  if (!aba) {
    ui.alert('Aba "' + CONFIG_IR.ABAS.INFORMES_REGISTRADOS + '" não encontrada.');
    return;
  }

  const celulaAtiva = aba.getActiveCell();
  const linhaAtual = celulaAtiva && celulaAtiva.getRow() >= 3 ? celulaAtiva.getRow() : 3;
  const colATexto = String(aba.getRange(linhaAtual, 1).getValue() || '').trim();
  if (colATexto.indexOf('Total consolidado') === 0 || colATexto.indexOf('Navegação') === 0) {
    ui.alert('Selecione uma linha de lançamento dentro de T2_Informes_Rendimentos (a partir da linha 3).');
    return;
  }

  const dados = {
    instituicao: aba.getRange(linhaAtual, 1).getValue(),
    tipo: aba.getRange(linhaAtual, 2).getValue(),
    valor: aba.getRange(linhaAtual, 3).getValue(),
    irRetido: aba.getRange(linhaAtual, 4).getValue() || 0,
    observacao: aba.getRange(linhaAtual, 6).getValue(),
  };

  const erros = validarCamposInforme(dados);
  if (erros.length > 0) {
    exibirAlertaValidacao('Informe de Rendimentos incompleto (linha ' + linhaAtual + ')', erros);
    return;
  }

  const resp = ui.alert(
    'Informe conferido (V2.0)',
    'A linha ' + linhaAtual + ' está válida (' + dados.instituicao + '). Deseja inserir uma nova linha livre abaixo dela na tabela T2?',
    ui.ButtonSet.YES_NO
  );
  if (resp !== ui.Button.YES) return;

  const novaLinha = encontrarOuPrepararLinhaV2(aba, linhaAtual + 1, 'Total consolidado');
  aba.getRange(novaLinha, 1).setValue('000 - Outra instituição ou fonte pagadora');
  aba.getRange(novaLinha, 2).setValue('Salário / Pró-labore (Tributável)');
  aba.getRange(novaLinha, 3).setValue(0);
  aba.getRange(novaLinha, 4).setValue(0);
  aba.getRange(novaLinha, 6).setValue('Inserido em ' + gerarDataInclusaoFixa() + ' — preencha os valores nas colunas A:D.');

  ui.alert('Sucesso', 'Nova linha ' + novaLinha + ' preparada dentro de T2_Informes_Rendimentos com fórmula preservada!', ui.ButtonSet.OK);
}
`,
    },
    {
      id: 'salvar-comprovantes',
      filename: 'SalvarComprovantesFiscais.gs',
      title: '7. Registrar Comprovantes Fiscais (Aba 3)',
      responsibility:
        'Adiciona novo comprovante na tabela estruturada T3 (colunas A:F) com conferência preventiva de CPF/CNPJ.',
      buttonFunction: 'registrarNovoComprovanteV2',
      code: `/**
 * SalvarComprovantesFiscais.gs
 * Valida a linha selecionada de "Comprovantes Fiscais" (6 colunas, V2.0) e localiza/prepara
 * a próxima linha livre dentro de T3_Comprovantes_Fiscais preservando a fórmula da coluna E.
 */

function salvarComprovanteFiscal() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ui = SpreadsheetApp.getUi();
  const aba = ss.getSheetByName(CONFIG_IR.ABAS.COMPROVANTES_REGISTRADOS);

  if (!aba) {
    ui.alert('Aba "' + CONFIG_IR.ABAS.COMPROVANTES_REGISTRADOS + '" não encontrada.');
    return;
  }

  const celulaAtiva = aba.getActiveCell();
  const linhaAtual = celulaAtiva && celulaAtiva.getRow() >= 3 ? celulaAtiva.getRow() : 3;
  const colATexto = String(aba.getRange(linhaAtual, 1).getValue() || '').trim();
  if (colATexto.indexOf('Resumo por Categoria') === 0 || colATexto.indexOf('Navegação') === 0) {
    ui.alert('Selecione uma linha de comprovante dentro de T3_Comprovantes_Fiscais (a partir da linha 3).');
    return;
  }

  const dados = {
    categoria: aba.getRange(linhaAtual, 1).getValue(),
    descricao: aba.getRange(linhaAtual, 2).getValue(),
    cpfCnpj: aba.getRange(linhaAtual, 3).getValue(),
    valor: aba.getRange(linhaAtual, 4).getValue(),
    observacao: aba.getRange(linhaAtual, 6).getValue(),
  };

  const erros = validarCamposComprovante(dados);
  if (erros.length > 0) {
    exibirAlertaValidacao('Comprovante Fiscal incompleto (linha ' + linhaAtual + ')', erros);
    return;
  }

  const resp = ui.alert(
    'Comprovante conferido (V2.0)',
    'A linha ' + linhaAtual + ' está válida (' + dados.descricao + '). Deseja localizar ou preparar a próxima linha livre na tabela T3?',
    ui.ButtonSet.YES_NO
  );
  if (resp !== ui.Button.YES) return;

  const novaLinha = encontrarOuPrepararLinhaV2(aba, 3, 'Resumo por Categoria Fiscal');
  aba.setActiveSelection('A' + novaLinha);
  ui.alert('Sucesso', 'Linha ' + novaLinha + ' pronta para preenchimento em T3_Comprovantes_Fiscais!', ui.ButtonSet.OK);
}
`,
    },
    {
      id: 'limpar-formularios',
      filename: 'LimparFormularios.gs',
      title: '8. Limpeza Segura de Rascunhos',
      responsibility:
        'Funções independentes para limpar campos editáveis (B4:B14) ou remover o último lançamento com confirmação explícita.',
      buttonFunction: 'limparDadosTitularV2 / removerUltimoInformeV2 / removerUltimoComprovanteV2',
      code: `/**
 * LimparFormularios.gs
 * Limpa campos editáveis da V2.0 mantendo as fórmulas das colunas C (Titular) e E (Informes/Comprovantes).
 */

function limparDadosPessoaTitular(silencioso) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ui = SpreadsheetApp.getUi();
  const abaTitular = ss.getSheetByName(CONFIG_IR.ABAS.TITULAR);
  if (!abaTitular) return;

  if (!silencioso) {
    const resp = ui.alert(
      'Limpar Dados da Pessoa Titular (V2.0)',
      'Deseja limpar os campos pessoais editáveis (B4:B14) mantendo a estrutura de fórmulas?',
      ui.ButtonSet.YES_NO
    );
    if (resp !== ui.Button.YES) return;
  }

  const c = CONFIG_IR.CELULAS_TITULAR;
  [c.NOME, c.CPF, c.NASCIMENTO, c.ESTADO_CIVIL, c.CIDADE_ESTADO, c.EMAIL, c.TELEFONE_APP]
    .forEach((cel) => abaTitular.getRange(cel).clearContent());

  abaTitular.getRange(c.REGIME_FISCAL).setValue('IRPF 2026 (Ano-base 2025)');
  abaTitular.getRange(c.EXISTE_DEPENDENTE).setValue('Não');
  abaTitular.getRange(c.QTD_DEPENDENTES).setValue(0);
  abaTitular.getRange(c.ALTERACAO_ANTERIOR).setValue('Não');
  abaTitular.getRange(c.RESIDENTE_EXTERIOR).setValue('Não');
}

function limparInformeRendimentos(silencioso) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ui = SpreadsheetApp.getUi();
  const aba = ss.getSheetByName(CONFIG_IR.ABAS.INFORMES_REGISTRADOS);
  if (!aba) return;

  const cel = aba.getActiveCell();
  const linha = cel && cel.getRow() >= 3 ? cel.getRow() : 3;
  const textoA = String(aba.getRange(linha, 1).getValue() || '');
  if (textoA.indexOf('Total consolidado') === 0 || textoA.indexOf('Navegação') === 0) {
    ui.alert('Selecione uma linha de lançamento de Informes (a partir da linha 3).');
    return;
  }

  const obsAtual = String(aba.getRange(linha, 6).getValue() || '');
  if (!silencioso) {
    const resp = ui.alert(
      'Zerar Informe da linha ' + linha,
      'Deseja zerar os valores deste informe mantendo a fórmula da coluna E?',
      ui.ButtonSet.YES_NO
    );
    if (resp !== ui.Button.YES) return;

    const matchLink = obsAtual.match(/https:\\/\\/[^\\s|]+/);
    if (matchLink) {
      const apagarDrive = ui.alert(
        'Mover anexo do Drive para a lixeira?',
        'Foi detectado um link de anexo nessa linha. Deseja mover o arquivo no Drive para a lixeira?',
        ui.ButtonSet.YES_NO
      );
      if (apagarDrive === ui.Button.YES) {
        descartarAnexoTemporarioDoDrive(matchLink[0]);
      }
    }
  }

  aba.getRange(linha, 3).setValue(0);
  aba.getRange(linha, 4).setValue(0);
  aba.getRange(linha, 6).setValue('Linha limpa em ' + gerarDataInclusaoFixa() + '.');
}

function limparComprovanteFiscal(silencioso) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ui = SpreadsheetApp.getUi();
  const aba = ss.getSheetByName(CONFIG_IR.ABAS.COMPROVANTES_REGISTRADOS);
  if (!aba) return;

  const cel = aba.getActiveCell();
  const linha = cel && cel.getRow() >= 3 ? cel.getRow() : 3;
  const textoA = String(aba.getRange(linha, 1).getValue() || '');
  if (textoA.indexOf('Resumo por Categoria') === 0 || textoA.indexOf('Navegação') === 0) {
    ui.alert('Selecione uma linha de Comprovante Fiscal (a partir da linha 3).');
    return;
  }

  const obsAtual = String(aba.getRange(linha, 6).getValue() || '');
  if (!silencioso) {
    const resp = ui.alert(
      'Limpar Comprovante da linha ' + linha,
      'Deseja restaurar a linha ' + linha + ' como espaço livre para novo comprovante?',
      ui.ButtonSet.YES_NO
    );
    if (resp !== ui.Button.YES) return;

    const matchLink = obsAtual.match(/https:\\/\\/[^\\s|]+/);
    if (matchLink) {
      const apagarDrive = ui.alert(
        'Mover anexo do Drive para a lixeira?',
        'Foi detectado um link de anexo nessa linha. Deseja mover o arquivo no Drive para a lixeira?',
        ui.ButtonSet.YES_NO
      );
      if (apagarDrive === ui.Button.YES) {
        descartarAnexoTemporarioDoDrive(matchLink[0]);
      }
    }
  }

  aba.getRange(linha, 1).setValue('Despesa Não Dedutível');
  aba.getRange(linha, 2).setValue('Linha livre para novo comprovante (sobrescreva)');
  aba.getRange(linha, 3).setValue('Opcional');
  aba.getRange(linha, 4).setValue(0);
  aba.getRange(linha, 6).setValue('Sobrescreva esta linha ao lançar novo comprovante.');
}
`,
    },
  ];
}
