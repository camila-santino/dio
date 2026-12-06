/**
 * ValidacaoCampos.gs
 * Funções de validação de dados para a arquitetura V2.0 (6 abas e 6 colunas).
 */

function exibirAlertaValidacao(titulo, pendencias) {
  const ui = SpreadsheetApp.getUi();
  const mensagem =
    'Não foi possível concluir porque existem dados incompletos ou inválidos:\n\n' +
    pendencias.map((item, idx) => (idx + 1) + '. ' + item).join('\n') +
    '\n\nRevise os campos indicados e tente novamente.';
  ui.alert(titulo, mensagem, ui.ButtonSet.OK);
}

function validarCpfDigitos(cpfTexto) {
  const cpf = String(cpfTexto || '').replace(/\D/g, '');
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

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
  if (!dados.nome || String(dados.nome).trim().split(/\s+/).length < 2) {
    erros.push('Informe o Nome completo (nome e sobrenome) na célula B4.');
  }
  const cpfLimpo = String(dados.cpf || '').replace(/\D/g, '');
  if (cpfLimpo.length !== 11) {
    erros.push('Informe o CPF com 11 dígitos na célula B5.');
  } else if (cpfLimpo !== '00000000000' && !validarCpfDigitos(dados.cpf)) {
    erros.push('Os dígitos verificadores do CPF em B5 são inválidos.');
  }
  if (!dados.nascimento) erros.push('Informe a Data de nascimento na célula B6.');
  if (!dados.estadoCivil) erros.push('Selecione o Estado civil na célula B7.');
  if (!dados.cidadeEstado) erros.push('Informe Cidade e estado (UF) na célula B8.');
  if (dados.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(dados.email).trim())) {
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
