/**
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
