/**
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
  const match = urlArquivo.match(/\/d\/([a-zA-Z0-9-_]+)/) || urlArquivo.match(/[?&]id=([a-zA-Z0-9-_]+)/);
  if (!match || !match[1]) return false;

  try {
    DriveApp.getFileById(match[1]).setTrashed(true);
    return true;
  } catch (e) {
    return false;
  }
}
