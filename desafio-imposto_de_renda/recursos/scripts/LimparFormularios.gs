/**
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

    const matchLink = obsAtual.match(/https:\/\/[^\s|]+/);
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

    const matchLink = obsAtual.match(/https:\/\/[^\s|]+/);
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
