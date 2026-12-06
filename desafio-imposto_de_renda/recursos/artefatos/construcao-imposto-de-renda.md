# Guia Prático: Criação do Simulador de Imposto de Renda Acessível (V2.0)

[Voltar para o README principal](../../readme-imposto-de-renda.md)

Este guia documenta a arquitetura, a modelagem tabular, as fórmulas universais e os requisitos de acessibilidade digital (**WCAG 2.1/2.2 AAA** e **Grackle Sheets/Docs**) aplicados na construção do **Simulador de IR V2.0**.

* **Responsável técnica:** [Camila Santino](https://github.com/camila-santino)
* **Contato público:** [camila_santino@hotmail.com](mailto:camila_santino@hotmail.com)
* **Versão e data:** V2.0 — 26 de nov. de 2026
* **Plataformas compatíveis:** Google Planilhas, Microsoft Excel para Web (`.xlsx`) e LibreOffice Calc (`.ods`)

## Sumário

1. [Arquitetura V2.0 e separação entre dados e regras](#1-arquitetura-v20-e-separação-entre-dados-e-regras)
2. [Construção passo a passo em 5 etapas](#2-construção-passo-a-passo-em-5-etapas)
3. [Decisões de confiança, privacidade e multiplataforma](#3-decisões-de-confiança-privacidade-e-multiplataforma)
4. [Acessibilidade digital (WCAG 2.1/2.2 AAA e Grackle) e democratização](#4-acessibilidade-digital-wcag-2122-aaa-e-grackle-e-democratização)
5. [Referências](#5-referências)

## 1. Arquitetura V2.0 e separação entre dados e regras

Seguindo boas práticas de modelagem tabular, <span lang="en">ETL</span> e acessibilidade para leitores de tela, a versão V2.0 consolidou a pasta de trabalho em **6 abas enxutas e 100% verticais** com largura uniforme por aba (dispensando marcadores `"n/a"`) e **12 tabelas estruturadas nativas** (`T1`–`T11` + `T3B`):

* **Camada cadastral e de controle (Aba 1 — `Dados da Pessoa Titular`):** reúne `T1_Dados_Titular` (`A2:D14`, editáveis em `B3:B14`), incluindo o seletor de regime fiscal `regime_fiscal_ir` (`B3`), identificação da pessoa titular, dependentes (`B11:B12`, com tolerância a `Sim`/`TRUE`/`1`) e sinalizadores preventivos (`B13:B14`), com feedback textual imediato na coluna `C`.
* **Camada de fatos / lançamentos (Abas 2 e 3 — `Informes de Rendimentos` e `Comprovantes Fiscais`):** tabelas estruturadas `T2_Informes_Rendimentos` (`A2:F5`), `T3_Comprovantes_Fiscais` (`A2:F8`, com 2 linhas reserva livres em `7` e `8`) e mini-tabela resumo `T3B_Resumo_Categorias` (`A9:F12`), com colunas fixas sem mesclagem e validação estrita nas entradas.
* **Camada analítica (Aba 4 — `Simulador e Malha Fina`):** 100% calculada e protegida, composta por `T4_Resumo_Financeiro_IR` (`A2:D10`), `T5_Comparativo_Regimes` (`A11:D18`, em pirâmide invertida com o Saldo Final no topo) e `T6_Checklist_Malha_Fina` (`A19:D25`, com 6 checagens preventivas e coluna textual `Situação`).
* **Camada de regras e catálogos editáveis (Aba 5 — `Parâmetros IR`):** isola `T7_Tabela_Progressiva_IRPF` (`A2:D7`, IRPF 2026 / ano-base 2025 com isenção progressiva até `R$ 28.467,20`), `T8_Parametros_Legais_IR` (`A8:D21`, cobrindo ambos os tetos simplificados `R$ 16.754,34` e `R$ 17.640,00` e o redutor anual IRPF 2027), `T9_Principais_Bancos` (`A22:D47`, Top 24 instituições COMPE/ISPB + opção 25 `"000 - Outra instituição ou fonte pagadora"`) e `T11_Tabela_Progressiva_2027` (`A48:D53`, faixas de `R$ 29.145,60` a `R$ 55.976,16`). O catálogo completo de **473 bancos** é distribuído à parte no arquivo `.csv` (`Simulador de IR V2.0 - Camila Santino - 2026 - Lista de Bancos.csv`), evitando abas gigantes (> 100 linhas) dentro da planilha.
* **Camada de documentação interna (Aba 6 — `Glossário`):** `T10_Glossario_IR` (`A2:D20`) lista todas as 18 variáveis e intervalos nomeados com descrição em linguagem simples, formato de dado e localização exata. O Tutorial de Uso deixa de duplicar conteúdo em uma aba extra e passa a ser acessado pelo link padronizado **`Abrir o Tutorial`** presente em todas as 6 abas.

## 2. Construção passo a passo em 5 etapas

### Etapa 1 — Padronização das 6 abas, tipografia Lexend Deca e contraste AAA

1. Nomear todas as 6 abas em português claro, sem nomes genéricos e com no máximo **23 caracteres** (abaixo do limite de 31 caracteres do Microsoft Excel), garantindo compatibilidade plena entre Google Planilhas, `.xlsx` e `.ods`.
2. Definir largura uniforme por aba (**4 colunas `A:D`** nas Abas 1, 4, 5 e 6; **6 colunas `A:F`** nas Abas 2 e 3), aparando colunas sobressalentes e garantindo **zero linhas em branco**, **zero colunas em branco**, **zero células mescladas** e **zero células isoladas**.
3. Aplicar **`Lexend Deca`** em 100% das células (**11 pt** no corpo e **12 pt negrito** em títulos e cabeçalhos; zero texto < 11 pt e zero blocos em itálico) com paleta de contraste **AAA (`>= 7,6:1`)**:
   * Cabeçalhos de tabela e barra de navegação: fundo `#0F3A5D` com texto `#FFFFFF` negrito (`11,9:1`).
   * Linha contextual no topo (`A1`): fundo `#E6EEF5` com texto `#0B1F33` (`14,1:1`).
   * Células editáveis pelo usuário: fundo `#EFF6FF` com texto `#0B1F33` (`15,2:1`) e borda `#1E4E79`.
   * Células calculadas (somente leitura): fundo `#F1F5F9` com texto `#0B1F33` (`15,0:1`).
   * Links internos e externos: cor explícita **`#004B87`** negrito sublinhado (`8,7:1` sobre branco e `7,9:1` sobre `#F1F5F9`), evitando o azul claro padrão.
4. Congelar as duas primeiras linhas (`frozenRowCount = 2`) em todas as abas para preservar o contexto da linha de orientação e dos cabeçalhos das tabelas.

### Etapa 2 — Tabelas estruturadas nativas, cadastro titular e navegação padronizada

1. Converter todos os blocos de dados em **12 tabelas estruturadas nativas** (`addTable` no Google Planilhas / Excel Tables `xl/tables/table*.xml` no `.xlsx`): `T1_Dados_Titular`, `T2_Informes_Rendimentos`, `T3_Comprovantes_Fiscais`, `T3B_Resumo_Categorias`, `T4_Resumo_Financeiro_IR`, `T5_Comparativo_Regimes`, `T6_Checklist_Malha_Fina`, `T7_Tabela_Progressiva_IRPF`, `T8_Parametros_Legais_IR`, `T9_Principais_Bancos`, `T10_Glossario_IR` e `T11_Tabela_Progressiva_2027`.
2. Estruturar `T1_Dados_Titular` (`Dados da Pessoa Titular!A2:D14`) com 12 campos editáveis em `B3:B14`, criando os intervalos nomeados `regime_fiscal_ir` (`B3`), `nome_titular_ir` (`B4`), `cpf_titular_ir` (`B5`), `existe_dependente_ir` (`B11`), `qtd_dependentes_ir` (`B12`), `alteracao_anterior_ir` (`B13`) e `residente_exterior_ir` (`B14`), além de `resumo_tutorial` (`A1`).
3. Inserir o rodapé de navegação (`navegacao_aba1` a `navegacao_aba6`) imediatamente após a última tabela de cada aba (sem linha vazia), mantendo **unicidade rigorosa rótulo-destino (`WCAG 2.4.4 / 3.2.4`)** e **zero setas ASCII (`<-`/`->`)**:
   * `Abrir Dados da Pessoa Titular`, `Abrir Informes de Rendimentos`, `Abrir Comprovantes Fiscais`, `Abrir Simulador e Malha Fina`, `Abrir Parâmetros IR`, `Abrir Glossário`, `Abrir o Tutorial` e `Abrir Portal Meu Imposto de Renda`.

### Etapa 3 — Tabelas de parâmetros, validação estrita e zero cor isolada

1. Popular `Parâmetros IR` com `T7_Tabela_Progressiva_IRPF` (`tabela_faixas_ir`, 5 faixas oficiais de IRPF 2026 / ano-base 2025 com isenção até `R$ 28.467,20`), `T8_Parametros_Legais_IR` (limites de obrigatoriedade, dependente `R$ 2.275,08`, teto educacional `R$ 3.561,50`, teto simplificado 2026 `R$ 16.754,34`, teto simplificado 2027 `R$ 17.640,00`, PGBL `12%`, isenção 2027 até `R$ 60.000,00` e redução gradual até `R$ 88.200,00`), `T9_Principais_Bancos` (`lista_bancos_top25`) e `T11_Tabela_Progressiva_2027` (`tabela_faixas_2027_ir`, 5 faixas para IRPF 2027).
2. Configurar **validação de dados estrita (`strict: true`, `showCustomUi: true`)** nos seletores de regime, opções `Sim`/`Não`, instituições financeiras (Top 25 COMPE), tipos de rendimento, categorias fiscais e valores numéricos `>= 0`.
3. **Zero formatação condicional baseada apenas em cor (`WCAG 1.4.1`):** substituir qualquer regra que pinte células vazias ou alerte apenas por cor por colunas textuais explícitas (`Situação` / `Enquadramento Fiscal` / `Situação Fiscal`) com rótulos claros como `Regular`, `Atenção`, `Revisar`, `Dedutível` e `Não dedutível`.
4. Proteger todas as abas com `warningOnly: true`, liberando exclusivamente as células de entrada editáveis para prevenir quebras acidentais de fórmula.

### Etapa 4 — Motor de cálculo do IRPF (`SUMIF` + `VLOOKUP` + `MIN` + `IFERROR`)

1. Consolidar rendimentos e despesas na aba `Simulador e Malha Fina` usando exclusivamente funções universais (`pt_BR` com `;` como separador de argumentos e `,` como decimal) protegidas por `IFERROR`:
   ```excel
   # Rendimentos tributáveis (B3):
   =IFERROR(SUMIF('Informes de Rendimentos'!$E$3:$E$5; "Tributável"; 'Informes de Rendimentos'!$C$3:$C$5); 0)

   # Educação limitada ao teto anual de titular + dependentes (B7):
   =IFERROR(MIN(SUMIF('Comprovantes Fiscais'!$A$3:$A$8; "Educação (Dedutível)"; 'Comprovantes Fiscais'!$D$3:$D$8); (1 + IF(OR(existe_dependente_ir="Sim"; existe_dependente_ir=TRUE; existe_dependente_ir=1); qtd_dependentes_ir; 0)) * teto_educacao_ir); 0)

   # Previdência PGBL limitada a 12% da renda tributável + Pensão Judicial (B9):
   =IFERROR(MIN(SUMIF('Comprovantes Fiscais'!$A$3:$A$8; "Previdência Privada (PGBL)"; 'Comprovantes Fiscais'!$D$3:$D$8); B3 * limite_pgbl_ir) + SUMIF('Comprovantes Fiscais'!$A$3:$A$8; "Pensão Alimentícia Judicial"; 'Comprovantes Fiscais'!$D$3:$D$8); 0)
   ```
2. Apurar o imposto na tabela progressiva em `T5_Comparativo_Regimes` com `VLOOKUP` aproximado (`TRUE`), selecionando a tabela conforme o regime escolhido:
   ```excel
   =IFERROR(MAX(0; ROUND(B16 * VLOOKUP(B16; IF(LEFT(regime_fiscal_ir; 9)="IRPF 2027"; tabela_faixas_2027_ir; tabela_faixas_ir); 3; TRUE) - VLOOKUP(B16; IF(LEFT(regime_fiscal_ir; 9)="IRPF 2027"; tabela_faixas_2027_ir; tabela_faixas_ir); 4; TRUE); 2)); 0)
   ```
3. Aplicar o redutor anual de 2027 apenas quando `regime_fiscal_ir` iniciar por `"IRPF 2027"`, zerando o imposto para rendas tributáveis até `R$ 60.000,00` e aplicando a redução linear `const_redutor_2026_ir - fator_redutor_2026_ir * B3` até `R$ 88.200,00`:
   ```excel
   =IFERROR(IF(LEFT(regime_fiscal_ir; 9)="IRPF 2027"; IF(B3<=teto_isencao_2026_ir; B15; IF(B3<=teto_reducao_2026_ir; MIN(B15; MAX(0; ROUND(const_redutor_2026_ir - fator_redutor_2026_ir * B3; 2))); 0)); 0); 0)
   ```
4. Exibir o comparativo em **pirâmide invertida** (`Saldo final` na linha 12, imediatamente abaixo do cabeçalho de `T5`), permitindo que o gráfico leia um intervalo contíguo limpo e que quem usa leitor de tela ouça a conclusão financeira antes do detalhamento intermediário.

### Etapa 5 — Checklist de Malha Fina, gráficos verticais e pós-processamento OOXML

1. Construir `T6_Checklist_Malha_Fina` (`A19:D25`) com **6 verificações preventivas**: (1) cadastro e CPF com 11 dígitos, (2) existência de informes registrados, (3) presença de CPF/CNPJ em todos os recibos de Saúde e Educação, (4) educação acima do teto ou saúde acima de 35% da renda tributável, (5) lembrete de rendimentos de pessoas dependentes e (6) alteração da entrega anterior ou residência no exterior.
2. Inserir os **2 gráficos sempre abaixo do rodapé de navegação** (nunca paralelos à direita das tabelas):
   * **Gráfico 1** em `Simulador e Malha Fina` (`A30:D45`): *Comparativo do Saldo Final: Declaração Completa vs. Simplificada*, barras `#0F3A5D` e `#13522E`, `altText` completo, rótulos de valor direto (`showVal`) e sem legenda redundante.
   * **Gráfico 2** em `Comprovantes Fiscais` (`A15:F29`): *Despesas Registradas por Categoria Fiscal*, alimentado diretamente por `T3B_Resumo_Categorias` (`A9:F12`), com `altText` e rótulos diretos.
3. Pós-processar a exportação `.xlsx` em OOXML para assegurar os requisitos finais de acessibilidade do Excel e do Grackle:
   * Preencher `docProps/core.xml` (`dc:title`, `dc:creator: Camila Santino`, `dc:subject`, `dc:description`, `dc:language: pt-BR`) e registrá-lo em `[Content_Types].xml` e `_rels/.rels`.
   * Definir `<selection activeCell="A1" sqref="A1"/>` e `<sheetProtection>` (células azuis desbloqueadas) em todas as 6 planilhas (`WCAG 2.4.3`), além de corrigir a referência externa de validação em `Sheet2!A3:A5` para `'Parâmetros IR'!$A$23:$A$47`.
   * Garantir atributos `location` internos válidos e **ScreenTips (`tooltip`)** descritivos em todos os 51 elementos `<hyperlink>` (`WCAG 2.4.4`) e padronizar formatos monetários `pt-BR` no `.ods`.
   * Validar `100,0% PASS (24/24, 0 WARN, 0 FAIL)` com o auditor automatizado `a11y-auditor` (`audit_a11y.py --strict`).

## 3. Decisões de confiança, privacidade e multiplataforma

* **Planilha publicada 100% sem <span lang="en">scripts</span> embutidos:** evita o aviso *"O Google não verificou este app"* para quem cria uma cópia privada. Os 8 arquivos de automação opcional em Google Apps Script permanecem isolados e atualizados para as coordenadas V2.0 em [Pacote opcional de Google Apps Script](../scripts/README-scripts.md).
* **Eliminação de fórmulas voláteis (`=NOW()` / `=HOJE()`) e proprietárias (`QUERY`, `FILTER`, `LAMBDA`):** garante resultados idênticos no Google Planilhas, Microsoft Excel para Web e LibreOffice Calc sem alterar datas históricas a cada abertura.
* **Uso de `FIXED()` em vez de `TEXT()` com máscara regional:** evita falhas de formatação monetária entre interfaces em português e inglês.
* **Catálogo de 473 bancos desacoplado em `.csv`:** preserva a lista completa oficial do Banco Central (COMPE/ISPB) pronta para <span lang="en">ETL</span> sem sobrecarregar a navegação assistiva dentro da pasta de trabalho.
* **Privacidade e <span lang="en">LGPD</span>:** dados pré-preenchidos 100% fictícios (Alex Silva Santos, `CPF 000.000.000-00`), zero credenciais ou e-mails privados não autorizados em qualquer XML, Markdown ou Google Doc.

## 4. Acessibilidade digital (WCAG 2.1/2.2 AAA e Grackle) e democratização

* **Contraste AAA verificado matematicamente:** todos os pares de texto e fundo atingem pelo menos `7,60:1` (cabeçalhos `#FFFFFF` sobre `#0F3A5D` = `11,9:1`; corpo `#0B1F33` sobre `#F1F5F9` = `15,0:1`; links `#004B87` sobre `#FFFFFF` = `8,7:1`).
* **Tipografia amigável a dislexia e baixa visão:** adoção universal de **`Lexend Deca`** em 11–12 pt nas planilhas e nos 3 Google Docs oficiais, sem blocos em itálico e sem texto justificado.
* **Hierarquia semântica limpa também na documentação:** remoção total de linhas horizontais decorativas (`---` / `HORIZONTAL_RULE`) e de parágrafos vazios (`""`) nos 3 Google Docs Oficiais, substituídos por espaçamento real de parágrafo (`spaceAbove`/`spaceBelow`), `TITLE` único, no máximo 1 `HEADING_1`, sequência contínua `H2`/`H3` e quebras de página intencionais entre grandes capítulos.
* **Sinalização independente de cor (`WCAG 1.4.1`):** toda regra fiscal e alerta de malha fina usa texto explícito em coluna própria (`Regular`, `Atenção`, `Revisar`, `Dedutível`, `Não dedutível`).
* **Democratização:** linguagem neutra do início ao fim, explicações sem jargões contábeis, funcionamento gratuito em múltiplas plataformas e cenário inicial baseado na realidade CLT brasileira padrão.

## 5. Referências

* [Portal Meu Imposto de Renda — Receita Federal do Brasil](https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda)
* [Lei nº 15.270/2025 (Isenção de IRPF até R$ 5 mil/mês) — Planalto](https://www.planalto.gov.br/)
* [Política Nacional de Linguagem Simples (Lei nº 15.263/2025) — Governo Federal](https://www.gov.br/gestao/pt-br/assuntos/governo-digital)
* [Lei Brasileira de Inclusão (LBI nº 13.146/2015) — Planalto](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13146.htm)
* [LGPD (Lei nº 13.709/2018) — ANPD](https://www.gov.br/anpd/pt-br)
* [Cidadania Financeira — Banco Central do Brasil](https://www.bcb.gov.br/cidadaniafinanceira)
* [Modelo de Acessibilidade em Governo Eletrônico (eMAG) — Governo Digital](https://emag.governoeletronico.gov.br/)
* [Diretrizes de Acessibilidade para Conteúdo Web (WCAG) — W3C](https://www.w3.org/WAI/standards-guidelines/wcag/)
* [Google Acessibilidade](https://www.google.com/accessibility/)
* [Verificador de Acessibilidade do Excel — Microsoft](https://support.microsoft.com/pt-br/accessibility/excel/accessibility-tools-for-excel)
* [Tips for Making your GitHub Profile Page Accessible](https://github.blog/developer-skills/github/5-tips-for-making-your-github-profile-page-accessible/)
* **Pedagogia, justiça de dados e inclusão no Sul Global:** Paulo Freire (*Pedagogia do Oprimido*), Sueli Carneiro (democratização epistêmica), Djamila Ribeiro (*Lugar de Fala*), Tarcízio Silva e Sérgio Amadeu da Silveira (soberania e transparência algorítmica no Brasil) e Sasha Costanza-Chock (<span lang="en">Design Justice</span>).

[Cartilha em Linguagem Simples](cartilha-linguagem-simples-ir.md) | [Acessar Tutorial de Uso e Telas em Ação (V2.0)](tutorial-imposto-de-renda.md) | [Voltar para o README principal](../../readme-imposto-de-renda.md)
