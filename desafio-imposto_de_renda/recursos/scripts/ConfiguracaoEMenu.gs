/**
 * ConfiguracaoEMenu.gs
 * Centraliza as configurações da planilha Simulador de IR V2.0 (6 abas e 6 colunas).
 * Módulo opcional — a planilha oficial funciona 100% com fórmulas nativas sem scripts.
 */

const CONFIG_IR = {
  // ID da pasta privada no Google Drive onde os anexos serão salvos
  PASTA_ANEXOS_DRIVE_ID: 'COLE_AQUI_O_ID_DA_PASTA_NO_GOOGLE_DRIVE',

  // Nomes exatos das 6 abas da planilha oficial V2.0
  ABAS: {
    TITULAR: 'Dados da Pessoa Titular',
    INFORMES_REGISTRADOS: 'Informes de Rendimentos',
    COMPROVANTES_REGISTRADOS: 'Comprovantes Fiscais',
    SIMULADOR: 'Simulador e Malha Fina',
    PARAMETROS: 'Parâmetros IR',
    GLOSSARIO: 'Glossário',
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

  URL_RECEITA_FEDERAL: 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda',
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
