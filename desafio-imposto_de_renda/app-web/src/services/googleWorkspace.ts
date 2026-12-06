import type {
  ParametrosFiscaisAnuais,
  RegistroComprovanteFiscal,
  RegistroInformeRendimento,
  RegistroPessoaTitular,
  WorkspaceConfig,
} from '../types/ir';
import { RECEITA_FEDERAL_IR_URL } from '../types/ir';

export interface DriveItemSummary {
  id: string;
  name: string;
  webViewLink?: string;
  modifiedTime?: string;
}

async function googleFetch<T>(url: string, token: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.headers || {}),
    },
  });

  if (!res.ok) {
    let detail = `Erro HTTP ${res.status}`;
    try {
      const errBody = await res.json();
      detail = errBody?.error?.message || detail;
    } catch {
      // ignora erro de parse
    }
    if (res.status === 401) {
      throw new Error(
        'Sua sessão do Google expirou. Clique em "Entrar com o Google" novamente para continuar.'
      );
    }
    throw new Error(detail);
  }

  return res.json() as Promise<T>;
}

export async function listUserSpreadsheets(token: string): Promise<DriveItemSummary[]> {
  const q = encodeURIComponent(
    "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false"
  );
  const fields = encodeURIComponent('files(id,name,webViewLink,modifiedTime)');
  const data = await googleFetch<{ files?: DriveItemSummary[] }>(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&orderBy=modifiedTime desc&pageSize=25`,
    token
  );
  return data.files || [];
}

export async function listUserFolders(token: string): Promise<DriveItemSummary[]> {
  const q = encodeURIComponent(
    "mimeType='application/vnd.google-apps.folder' and trashed=false"
  );
  const fields = encodeURIComponent('files(id,name,webViewLink,modifiedTime)');
  const data = await googleFetch<{ files?: DriveItemSummary[] }>(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&orderBy=modifiedTime desc&pageSize=25`,
    token
  );
  return data.files || [];
}

export async function getSpreadsheetMetadata(token: string, spreadsheetId: string) {
  const fields = encodeURIComponent('spreadsheetId,spreadsheetUrl,properties.title,sheets.properties(sheetId,title)');
  return googleFetch<{
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties: { title: string };
    sheets: Array<{ properties: { sheetId: number; title: string } }>;
  }>(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=${fields}`, token);
}

export async function getDriveFileMetadata(token: string, fileId: string): Promise<DriveItemSummary> {
  const fields = encodeURIComponent('id,name,webViewLink,mimeType');
  return googleFetch<DriveItemSummary>(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=${fields}`,
    token
  );
}

export async function createDriveFolder(
  token: string,
  folderName: string
): Promise<DriveItemSummary> {
  return googleFetch<DriveItemSummary>(
    'https://www.googleapis.com/drive/v3/files?fields=id,name,webViewLink',
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
      }),
    }
  );
}

export async function createStructuredSpreadsheet(
  token: string,
  title: string,
  parametros: ParametrosFiscaisAnuais
): Promise<WorkspaceConfig & { spreadsheetId: string; spreadsheetTitle: string; spreadsheetUrl: string }> {
  const abaTitular = 'Dados da Pessoa Titular';
  const abaInformes = 'Informes de Rendimentos';
  const abaComprovantes = 'Comprovantes Fiscais';
  const abaSimulador = 'Simulador e Malha Fina';
  const abaParametros = 'Parâmetros IR';
  const abaGlossario = 'Glossário';

  const created = await googleFetch<{
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties: { title: string };
  }>('https://sheets.googleapis.com/v4/spreadsheets', token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      properties: { title, locale: 'pt_BR' },
      sheets: [
        { properties: { title: abaTitular } },
        { properties: { title: abaInformes } },
        { properties: { title: abaComprovantes } },
        { properties: { title: abaSimulador } },
        { properties: { title: abaParametros } },
        { properties: { title: abaGlossario } },
      ],
    }),
  });

  const spreadsheetId = created.spreadsheetId;

  // Popula os cabeçalhos iniciais das 6 abas V2.0 em uma única chamada batchUpdate
  await googleFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          {
            range: `'${abaTitular}'!A1:D14`,
            values: [
              ['Simulador de IR Acessível V2.0 — Dados da Pessoa Titular', 'Preencha as células azuis', 'Status', `Portal: ${RECEITA_FEDERAL_IR_URL}`],
              ['Campo Cadastral', 'Valor Informado', 'Situação', 'Orientação Rápida'],
              ['Regime fiscal da simulação', parametros.regimeFiscal === 'IRPF_2027' ? 'IRPF 2027 (Ano-base 2026 — Isenção até R$ 5 mil/mês)' : 'IRPF 2026 (Ano-base 2025)', 'Selecionado', 'Escolha IRPF 2026 ou IRPF 2027'],
              ['Nome completo', '', 'Pendente', 'Nome civil completo'],
              ['CPF (11 dígitos)', '', 'Pendente', 'Apenas números ou formato 000.000.000-00'],
              ['Data de nascimento', '', 'Opcional', 'Formato dd/mm/aaaa'],
              ['Estado civil', '', 'Opcional', 'Terminologia neutra inclusiva'],
              ['Cidade e UF', '', 'Opcional', 'Município de domicílio fiscal'],
              ['E-mail principal', '', 'Opcional', 'E-mail de contato'],
              ['Telefone de contato', '', 'Opcional', 'DDD + número'],
              ['Existe alguma pessoa dependente legal?', 'Não', 'Regular', 'Sim ou Não'],
              ['Quantidade de pessoas dependentes', 0, 'Regular', 'Informe número inteiro >= 0'],
              ['Houve alteração da entrega anterior?', 'Não', 'Regular', 'Sim ou Não'],
              ['Pessoa residente no exterior?', 'Não', 'Regular', 'Sim ou Não'],
            ],
          },
          {
            range: `'${abaInformes}'!A1:F2`,
            values: [
              ['Informes de Rendimentos V2.0', 'Lance suas fontes pagadoras', '', '', '', `Portal: ${RECEITA_FEDERAL_IR_URL}`],
              [
                'Instituição / Fonte Pagadora',
                'Tipo de Rendimento',
                'Valor Anual (R$)',
                'IR Retido na Fonte (R$)',
                'Enquadramento Fiscal',
                'Observação e Link do Anexo',
              ],
            ],
          },
          {
            range: `'${abaComprovantes}'!A1:F2`,
            values: [
              ['Comprovantes Fiscais V2.0', 'Registre recibos dedutíveis e de controle', '', '', '', `Portal: ${RECEITA_FEDERAL_IR_URL}`],
              [
                'Categoria Fiscal',
                'Descrição / Emitente',
                'CPF / CNPJ do Emitente',
                'Valor (R$)',
                'Situação Fiscal',
                'Observação e Link do Anexo',
              ],
            ],
          },
          {
            range: `'${abaSimulador}'!A1:D2`,
            values: [
              ['Simulador e Malha Fina V2.0', 'Conferência automática dual-regime', '', 'Uso educacional'],
              ['Indicador Fiscal', 'Declaração Completa', 'Desconto Simplificado', 'Observação'],
            ],
          },
          {
            range: `'${abaParametros}'!A1:C10`,
            values: [
              ['Parâmetro Fiscal', 'Valor Configurado', 'Referência'],
              ['Regime Fiscal Ativo', parametros.regimeFiscal === 'IRPF_2027' ? 'IRPF 2027' : 'IRPF 2026', 'Lei nº 15.270/2025 e Tabela 2025'],
              ['Ano-Calendário', parametros.anoCalendario, RECEITA_FEDERAL_IR_URL],
              ['Limite Obrigatoriedade (Tributáveis)', parametros.limiteObrigatoriedadeTributavel, 'Atualizável anualmente'],
              ['Limite Obrigatoriedade (Isentos/Exclusivos)', parametros.limiteObrigatoriedadeIsento, 'Atualizável anualmente'],
              ['Dedução por Pessoa Dependente', parametros.deducaoPorDependente, 'Por dependente/ano'],
              ['Teto Anual de Educação', parametros.tetoEducacaoAnual, 'Por pessoa/ano'],
              ['Percentual Desconto Simplificado', parametros.percentualDescontoSimplificado, '20%'],
              ['Teto Desconto Simplificado', parametros.tetoDescontoSimplificado, 'R$ 16.754,34 (2025) / R$ 17.640,00 (2026)'],
              ['Limite Isenção Total IRPF 2027', parametros.tetoIsencao2027, 'R$ 60.000,00 anuais'],
            ],
          },
          {
            range: `'${abaGlossario}'!A1:D2`,
            values: [
              ['Glossário Acessível V2.0', 'Linguagem simples e transparência', '', 'WCAG AAA'],
              ['Termo / Variável', 'Explicação em Linguagem Simples', 'Formato', 'Observação'],
            ],
          },
        ],
      }),
    }
  );

  return {
    spreadsheetId,
    spreadsheetTitle: created.properties.title,
    spreadsheetUrl: created.spreadsheetUrl,
    driveFolderId: '',
    driveFolderName: '',
    driveFolderUrl: '',
    abaTitular,
    abaEntrada: abaInformes,
    abaInformesRegistrados: abaInformes,
    abaComprovantesRegistrados: abaComprovantes,
    abaSimulador,
    abaParametros,
    abaGlossario,
  };
}

/**
 * Garante que uma planilha existente tenha as abas de destino antes de gravar linhas.
 */
export async function ensureRegistryTabsExist(
  token: string,
  spreadsheetId: string,
  requiredTabs: Array<{ title: string; headers: string[] }>
): Promise<void> {
  const meta = await getSpreadsheetMetadata(token, spreadsheetId);
  const existingTitles = new Set(meta.sheets.map((s) => s.properties.title));

  const missing = requiredTabs.filter((t) => !existingTitles.has(t.title));
  if (missing.length === 0) return;

  await googleFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: missing.map((tab) => ({
          addSheet: { properties: { title: tab.title } },
        })),
      }),
    }
  );

  await googleFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: missing.map((tab) => ({
          range: `'${tab.title}'!A1`,
          values: [tab.headers],
        })),
      }),
    }
  );
}

/**
 * Envia o arquivo temporário diretamente para a pasta específica do Google Drive
 * e devolve SOMENTE o link visualizável (webViewLink) + nome do arquivo.
 */
export async function uploadFileToDriveFolder(
  token: string,
  folderId: string,
  file: File
): Promise<{ id: string; name: string; webViewLink: string }> {
  const metadata = {
    name: file.name,
    parents: [folderId],
  };

  const formData = new FormData();
  formData.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  formData.append('file', file);

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  );

  if (!res.ok) {
    let detail = `Erro ao enviar anexo (HTTP ${res.status})`;
    try {
      const errBody = await res.json();
      detail = errBody?.error?.message || detail;
    } catch {
      // ignora
    }
    throw new Error(detail);
  }

  const data = (await res.json()) as { id: string; name: string; webViewLink?: string };
  return {
    id: data.id,
    name: data.name,
    webViewLink: data.webViewLink || `https://drive.google.com/file/d/${data.id}/view`,
  };
}

export async function appendTitularRow(
  token: string,
  config: WorkspaceConfig,
  registro: RegistroPessoaTitular
): Promise<void> {
  // Atualiza os campos verticais editáveis da V2.0 (Dados da Pessoa Titular!B4:B14)
  const range = encodeURIComponent(`'${config.abaTitular}'!B4:B14`);
  await googleFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.spreadsheetId)}/values/${range}?valueInputOption=USER_ENTERED`,
    token,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        values: [
          [registro.nomeCompleto],
          [registro.cpf],
          [registro.dataNascimento],
          [registro.estadoCivil],
          [registro.cidadeEstado],
          [registro.email],
          [registro.telefone],
          [registro.existeDependente ? 'Sim' : 'Não'],
          [registro.existeDependente ? Number(registro.quantidadeDependentes) || 0 : 0],
          [registro.alteracaoEntregaAnterior ? 'Sim' : 'Não'],
          [registro.residenteExterior ? 'Sim' : 'Não'],
        ],
      }),
    }
  );
}

export async function appendInformeRow(
  token: string,
  config: WorkspaceConfig,
  registro: RegistroInformeRendimento
): Promise<void> {
  await ensureRegistryTabsExist(token, config.spreadsheetId, [
    {
      title: config.abaInformesRegistrados,
      headers: [
        'Instituição / Fonte Pagadora',
        'Tipo de Rendimento',
        'Valor Anual (R$)',
        'IR Retido na Fonte (R$)',
        'Enquadramento Fiscal',
        'Observação e Link do Anexo',
      ],
    },
  ]);

  const enquadramento =
    registro.tipoRendimento.includes('Exclusivo')
      ? 'Exclusivo na Fonte'
      : registro.tipoRendimento.includes('Isento')
      ? 'Isento'
      : 'Tributável';
  const obsComAnexo = [registro.observacao, registro.anexoLinkDrive].filter(Boolean).join(' · ');

  const range = encodeURIComponent(`'${config.abaInformesRegistrados}'!A:F`);
  await googleFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.spreadsheetId)}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        values: [
          [
            registro.instituicaoBanco,
            registro.tipoRendimento,
            registro.valor,
            registro.impostoRetido,
            enquadramento,
            obsComAnexo,
          ],
        ],
      }),
    }
  );
}

export async function appendComprovanteRow(
  token: string,
  config: WorkspaceConfig,
  registro: RegistroComprovanteFiscal
): Promise<void> {
  await ensureRegistryTabsExist(token, config.spreadsheetId, [
    {
      title: config.abaComprovantesRegistrados,
      headers: [
        'Categoria Fiscal',
        'Descrição / Emitente',
        'CPF / CNPJ do Emitente',
        'Valor (R$)',
        'Situação Fiscal',
        'Observação e Link do Anexo',
      ],
    },
  ]);

  const situacaoFiscal =
    registro.categoria === 'Saúde (Dedutível)' ||
    registro.categoria === 'Educação (Dedutível)' ||
    registro.categoria === 'Previdência Privada (PGBL)' ||
    registro.categoria === 'Pensão Alimentícia Judicial'
      ? 'Dedutível'
      : 'Controle';
  const obsComAnexo = [
    registro.dataDocumento ? `Doc: ${registro.dataDocumento}` : '',
    registro.observacao,
    registro.anexoLinkDrive,
  ]
    .filter(Boolean)
    .join(' · ');

  const range = encodeURIComponent(`'${config.abaComprovantesRegistrados}'!A:F`);
  await googleFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.spreadsheetId)}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        values: [
          [
            registro.categoria,
            registro.descricaoEmitente,
            registro.cpfCnpjEmitente,
            registro.valor,
            situacaoFiscal,
            obsComAnexo,
          ],
        ],
      }),
    }
  );
}

function parseSheetNumber(val: unknown): number {
  if (typeof val === 'number') return val;
  const str = String(val ?? '')
    .replace(/R\$/gi, '')
    .replace(/\s+/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  const num = Number(str);
  return Number.isFinite(num) ? num : 0;
}

export async function readWorkspaceRecords(
  token: string,
  config: WorkspaceConfig
): Promise<{
  titulares: RegistroPessoaTitular[];
  informes: RegistroInformeRendimento[];
  comprovantes: RegistroComprovanteFiscal[];
}> {
  const meta = await getSpreadsheetMetadata(token, config.spreadsheetId);
  const tabSet = new Set(meta.sheets.map((s) => s.properties.title));

  const titulares: RegistroPessoaTitular[] = [];
  const informes: RegistroInformeRendimento[] = [];
  const comprovantes: RegistroComprovanteFiscal[] = [];

  if (tabSet.has(config.abaInformesRegistrados)) {
    const range = encodeURIComponent(`'${config.abaInformesRegistrados}'!A2:I500`);
    const res = await googleFetch<{ values?: string[][] }>(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.spreadsheetId)}/values/${range}`,
      token
    );
    const rows = res.values || [];
    const header = rows[0] || [];
    const isV2 = header[0] === 'Instituição / Fonte Pagadora' || (header.length <= 6 && !header[0]?.includes('Data'));
    rows.slice(1).forEach((row, idx) => {
      if (isV2) {
        if (!row[0] || row[0].startsWith('Total') || row[0].startsWith('Abrir ')) return;
        const linkMatch = (row[5] || '').match(/https:\/\/\S+/);
        informes.push({
          id: `sheet-inf-${idx + 3}`,
          dataInclusao: '',
          instituicaoBanco: row[0] || '',
          tipoRendimento: (row[1] as RegistroInformeRendimento['tipoRendimento']) || 'Rendimento Bancário / Aplicação (Exclusivo ou Isento)',
          periodicidade: 'Anual',
          mesReferencia: '',
          valor: parseSheetNumber(row[2]),
          impostoRetido: parseSheetNumber(row[3]),
          anexoNome: linkMatch ? 'Arquivo no Google Drive' : '',
          anexoLinkDrive: linkMatch ? linkMatch[0] : '',
          observacao: row[5] || '',
          sincronizadoSheets: true,
          sheetRowNumber: idx + 3,
        });
      } else {
        if (!row[1]) return;
        informes.push({
          id: `sheet-inf-${idx + 3}`,
          dataInclusao: row[0] || '',
          instituicaoBanco: row[1] || '',
          tipoRendimento: (row[2] as RegistroInformeRendimento['tipoRendimento']) || 'Rendimento Bancário / Aplicação (Exclusivo ou Isento)',
          periodicidade: row[3] === 'Mensal' ? 'Mensal' : 'Anual',
          mesReferencia: row[4] || '',
          valor: parseSheetNumber(row[5]),
          impostoRetido: parseSheetNumber(row[6]),
          anexoNome: row[7] ? 'Arquivo no Google Drive' : '',
          anexoLinkDrive: row[7] || '',
          observacao: row[8] || '',
          sincronizadoSheets: true,
          sheetRowNumber: idx + 3,
        });
      }
    });
  }

  if (tabSet.has(config.abaComprovantesRegistrados)) {
    const range = encodeURIComponent(`'${config.abaComprovantesRegistrados}'!A2:I500`);
    const res = await googleFetch<{ values?: string[][] }>(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.spreadsheetId)}/values/${range}`,
      token
    );
    const rows = res.values || [];
    const header = rows[0] || [];
    const isV2 = header[0] === 'Categoria Fiscal' || (header.length <= 6 && !header[0]?.includes('Data'));
    rows.slice(1).forEach((row, idx) => {
      if (isV2) {
        if (!row[1] || row[0]?.startsWith('Total') || row[0]?.startsWith('Abrir ') || row[1]?.includes('Linha livre')) return;
        const linkMatch = (row[5] || '').match(/https:\/\/\S+/);
        comprovantes.push({
          id: `sheet-comp-${idx + 3}`,
          dataInclusao: '',
          categoria: (row[0] as RegistroComprovanteFiscal['categoria']) || 'Outros Comprovantes / Notas Fiscais',
          descricaoEmitente: row[1] || '',
          cpfCnpjEmitente: row[2] || '',
          dataDocumento: '',
          valor: parseSheetNumber(row[3]),
          impostoRetido: 0,
          anexoNome: linkMatch ? 'Arquivo no Google Drive' : '',
          anexoLinkDrive: linkMatch ? linkMatch[0] : '',
          observacao: row[5] || '',
          sincronizadoSheets: true,
          sheetRowNumber: idx + 3,
        });
      } else {
        if (!row[2]) return;
        comprovantes.push({
          id: `sheet-comp-${idx + 3}`,
          dataInclusao: row[0] || '',
          categoria: (row[1] as RegistroComprovanteFiscal['categoria']) || 'Outros Comprovantes / Notas Fiscais',
          descricaoEmitente: row[2] || '',
          cpfCnpjEmitente: row[3] || '',
          dataDocumento: row[4] || '',
          valor: parseSheetNumber(row[5]),
          impostoRetido: parseSheetNumber(row[6]),
          anexoNome: row[7] ? 'Arquivo no Google Drive' : '',
          anexoLinkDrive: row[7] || '',
          observacao: row[8] || '',
          sincronizadoSheets: true,
          sheetRowNumber: idx + 3,
        });
      }
    });
  }

  if (tabSet.has(config.abaTitular)) {
    const range = encodeURIComponent(`'${config.abaTitular}'!A2:P200`);
    const res = await googleFetch<{ values?: string[][] }>(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.spreadsheetId)}/values/${range}`,
      token
    );
    const rows = res.values || [];
    const header = rows[0] || [];
    const isV2Vertical = header[0] === 'Campo Cadastral' || (rows.length >= 12 && rows[1]?.[0]?.includes('Regime fiscal'));
    if (isV2Vertical) {
      const valAt = (rIdx: number) => String(rows[rIdx]?.[1] ?? '').trim();
      const nome = valAt(2);
      const cpf = valAt(3);
      if (nome || cpf) {
        const depRaw = valAt(9).toLowerCase();
        const altRaw = valAt(11).toLowerCase();
        const extRaw = valAt(12).toLowerCase();
        titulares.push({
          id: 'sheet-tit-v2',
          dataInclusao: '',
          nomeCompleto: nome,
          cpf,
          documentoOficial: '',
          dataNascimento: valAt(4),
          estadoCivil: (valAt(5) as RegistroPessoaTitular['estadoCivil']) || '',
          enderecoCompleto: '',
          cep: '',
          cidadeEstado: valAt(6),
          telefone: valAt(8),
          contatoPorApp: '',
          email: valAt(7),
          alteracaoEntregaAnterior: altRaw === 'sim' || altRaw === 'true',
          existeDependente: depRaw === 'sim' || depRaw === 'true',
          quantidadeDependentes: valAt(10) || '0',
          residenteExterior: extRaw === 'sim' || extRaw === 'true',
          sincronizadoSheets: true,
          sheetRowNumber: 4,
        });
      }
    } else {
      rows.slice(1).forEach((row, idx) => {
        if (!row[1] || !row[2]) return;
        titulares.push({
          id: `sheet-tit-${idx + 3}`,
          dataInclusao: row[0] || '',
          nomeCompleto: row[1] || '',
          cpf: row[2] || '',
          documentoOficial: row[3] || '',
          dataNascimento: row[4] || '',
          estadoCivil: (row[5] as RegistroPessoaTitular['estadoCivil']) || '',
          enderecoCompleto: row[6] || '',
          cep: row[7] || '',
          cidadeEstado: row[8] || '',
          telefone: row[9] || '',
          contatoPorApp: row[10] || '',
          email: row[11] || '',
          alteracaoEntregaAnterior: String(row[12]).toLowerCase() === 'sim',
          existeDependente: String(row[13]).toLowerCase() === 'sim',
          quantidadeDependentes: row[14] || '0',
          residenteExterior: String(row[15]).toLowerCase() === 'sim',
          sincronizadoSheets: true,
          sheetRowNumber: idx + 3,
        });
      });
    }
  }

  return { titulares, informes, comprovantes };
}

export async function appendFeedbackRow(
  token: string,
  config: WorkspaceConfig,
  feedback: {
    dataEnvio: string;
    categoria: string;
    avaliacao: number;
    mensagem: string;
  }
): Promise<void> {
  const abaFeedback = 'Feedback';
  await ensureRegistryTabsExist(token, config.spreadsheetId, [
    {
      title: abaFeedback,
      headers: ['Data de Envio', 'Categoria', 'Avaliação (1 a 5)', 'Mensagem'],
    },
  ]);

  const range = encodeURIComponent(`'${abaFeedback}'!A:D`);
  await googleFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.spreadsheetId)}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        values: [
          [feedback.dataEnvio, feedback.categoria, feedback.avaliacao, feedback.mensagem],
        ],
      }),
    }
  );
}
