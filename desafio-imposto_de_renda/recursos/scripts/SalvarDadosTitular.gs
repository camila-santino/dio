/**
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
