/**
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
