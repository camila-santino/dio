# Desafio de Projeto — Simulador de Imposto de Renda Acessível (V2.0)

[![Acessar site da Digital Innovation One (DIO)](https://img.shields.io/badge/DIO-Simulador%20de%20IR-005a9c)](https://dio.me)
![Feito com Inteligência Artificial](https://img.shields.io/badge/feito_com-Intelig%C3%AAncia%20Artificial-005a9c?style=plastic)
![Status do projeto: versão 2.0 (2026)](https://img.shields.io/badge/Status-v2.0%20%282026%29-0F3A5D?style=plastic)
![Acessibilidade WCAG 2.1 e 2.2 AAA e Grackle 100 por cento](https://img.shields.io/badge/Acessibilidade-WCAG%202.1%2F2.2%20AAA%20%2B%20Grackle%20100%25-13522E?style=plastic)

## Painel de navegação

### Estrutura do repositório

```text
desafio-imposto_de_renda/
├── readme-imposto-de-renda.md
├── app-web/                                       # Em desenvolvimento: App Web React + Vite + Express (não concluído)
└── recursos/
    ├── arquivos/
    │   ├── Simulador de IR V2.0 - Camila Santino - 2026.xlsx
    │   ├── Simulador de IR V2.0 - Camila Santino - 2026.ods
    │   ├── Simulador de IR V2.0 - Camila Santino - 2026 - Lista de Bancos.csv
    │   └── Simulador de IR V2.0 - Camila Santino - 2026.zip
    ├── artefatos/
    │   ├── cartilha-linguagem-simples-ir.md
    │   ├── construcao-imposto-de-renda.md
    │   └── tutorial-imposto-de-renda.md
    ├── midia/
    │   ├── print-v2-titular.png
    │   ├── print-v2-informes.png
    │   ├── print-v2-comprovantes.png
    │   ├── print-v2-simulador-malha.png
    │   ├── print-v2-parametros.png
    │   ├── print-v2-glossario.png
    │   └── print-html5-offline.png
    └── scripts/
        ├── ConfiguracaoEMenu.gs
        ├── LimparFormularios.gs
        ├── README-scripts.md
        ├── SalvarComprovantesFiscais.gs
        ├── SalvarDadosTitular.gs
        ├── SalvarInformesRendimentos.gs
        ├── UploadAnexosDrive.gs
        ├── UploadSidebar.html
        └── ValidacaoCampos.gs
```

### Navegação guiada

* [Visão geral e democratização](#visão-geral-e-democratização)
* [Planilha tradicional vs. Simulador acessível tipo app](#planilha-tradicional-vs-simulador-acessível-tipo-app)
* [Por dentro da planilha (6 abas, 12 tabelas nativas, fórmulas e regimes 2026/2027)](#por-dentro-da-planilha)
* [Como usar o simulador (Tutorial passo a passo e telas V2.0)](#como-usar-o-simulador)
* [Guia prático de criação do zero e auditoria WCAG/Grackle](#guia-prático-de-criação-e-auditorias)
* [Scripts opcionais e App Web (em desenvolvimento)](#scripts-opcionais-e-app-web-em-desenvolvimento)
* [Tecnologias, ferramentas e referências de inclusão](#tecnologias-e-ferramentas-utilizadas)
* [Materiais e links para download](#materiais-e-links)

## Visão geral e democratização

Este projeto foi desenvolvido para o desafio prático de planilhas inteligentes da **Digital Innovation One (DIO)**. O propósito central foi transformar uma planilha básica de organização de documentos fiscais em um **Simulador de Imposto de Renda Pessoa Física (IRPF) acessível, inclusivo, gratuito e auditável**, projetado com a clareza de um aplicativo (<span lang="en">app</span>) e auditado em **100% de conformidade WCAG 2.1/2.2 AAA e Grackle Sheets/Docs** na versão **V2.0**.

Para democratizar o acesso e respeitar a privacidade de quem utiliza ferramentas gratuitas:

1. **Zero custo e zero dependência de assinatura:** funciona nativamente em contas pessoais gratuitas do **Google Planilhas**, no **Microsoft Excel para Web** (`.xlsx`), no **LibreOffice Calc** (`.ods`) e também **100% sem internet** na versão complementar em <span lang="en">HTML5</span> (`.zip`).
2. **Linguagem neutra, inclusiva e sem "economês":** toda a planilha, tutoriais, mensagens de orientação e glossário adotam termos neutros (*pessoa titular*, *pessoa usuária*, *pessoa contribuinte*, *pessoa dependente*) e explicam regras fiscais em português direto.
3. **Acessibilidade nativa do código ao visual (WCAG 2.1/2.2 AAA e Grackle):** leitura estritamente vertical em **6 abas enxutas** com **12 tabelas estruturadas nativas** (`T1`–`T11` + `T3B`), fonte **`Lexend Deca`** em 11–12 pt (zero letras miúdas e zero itálico), contraste matemático acima de **7,6:1 (AAA)**, zero linhas ou colunas vazias dividindo dados, zero células mescladas, proteção estrutural (`sheetProtection` no `.xlsx`), zero formatação condicional só por cor e gráficos posicionados abaixo das tabelas com <span lang="en">alt-text</span> e rótulos diretos.
4. **Confiança desde o primeiro clique (zero aviso de <span lang="en">app</span> não verificado):** a planilha publicada opera **100% com fórmulas nativas e sem <span lang="en">Google Apps Script</span> embutido**, evitando pedidos invasivos de permissão sobre o Google Drive de quem faz uma cópia privada. O pacote modular de automação alinhado à V2.0 permanece disponível separadamente em [Pacote opcional de Google Apps Script](recursos/scripts/README-scripts.md) como referência opcional.

## Planilha tradicional vs. Simulador acessível tipo app

| Aspecto | Planilha tradicional | Simulador acessível tipo <span lang="en">app</span> (V2.0) |
| :--- | :--- | :--- |
| **Estrutura e leitura** | Grade padrão poluída, blocos lado a lado, células mescladas e linhas vazias quebrando a navegação. | Exatamente **6 abas 100% verticais** de largura uniforme, zero células mescladas, zero linhas/colunas em branco e **12 tabelas estruturadas nativas**. |
| **Tipografia e contraste** | Fontes pequenas (9–10 pt), itálicos em bloco e links azuis claros de baixo contraste. | Fonte **`Lexend Deca`** 11–12 pt, contraste **AAA (>= 7,6:1)** em 100% das células e links `#004B87` em negrito sublinhado. |
| **Fórmulas e auditoria** | Coordenadas genéricas e fórmula volátil `=NOW()`/`=HOJE()` que distorce registros antigos. | Intervalos nomeados semânticos, funções universais protegidas por `IFERROR`/`SEERRO` e tabela de `Parâmetros IR` separada do motor de cálculo. |
| **Prevenção de erros** | Risco de apagar fórmulas, digitar categorias inválidas ou omitir CPF/CNPJ em recibos médicos. | Validação estrita por lista suspensa, proteção de intervalos (`warningOnly`), coluna textual `Situação` (zero cor isolada) e checklist preventivo de Malha Fina. |
| **Acessibilidade assistiva** | Gráficos flutuantes sem descrição, links com setas ASCII (`<-`/`->`) e abas abertas fora de `A1`. | Gráficos abaixo dos dados com `altText`, rótulos diretos e tabela equivalente, links padronizados sem setas com <span lang="en">ScreenTips</span>, `core.xml` em `pt-BR` e cursor inicial em `A1`. |

## Por dentro da planilha

O projeto mantém equivalência estrutural entre **Google Planilhas**, **Microsoft Excel para Web** (`.xlsx`), **LibreOffice Calc** (`.ods`) e **versão complementar <span lang="en">offline HTML5</span>** (`.zip`), além de um catálogo tabular completo de **473 instituições financeiras** em **`.csv`** (`Simulador de IR V2.0 - Camila Santino - 2026 - Lista de Bancos.csv`) pronto para processos de <span lang="en">ETL</span>. Na própria planilha, a aba `Parâmetros IR` concentra o **Top 25** de instituições na lista suspensa para manter as abas enxutas (<= 50 linhas) e rápidas para leitores de tela.

### Equivalência entre plataformas (V2.0)

| Aspecto | Google Planilhas (V2.0 online) | Microsoft Excel para Web (`.xlsx` V2.0) | LibreOffice Calc (`.ods` V2.0) | Versão <span lang="en">Offline HTML5</span> (`.zip`) |
| :--- | :--- | :--- | :--- | :--- |
| **Estrutura de abas** | 6 abas verticais (<= 23 caracteres), 12 tabelas nativas (`T1`–`T11` + `T3B`) | Mesmas 6 abas, 12 Excel Tables (`xl/tables/table*.xml`), `core.xml` `pt-BR`, foco em `A1` e `sheetProtection` | Mesmas 6 abas, intervalos nomeados e formatação monetária `pt-BR` sem `LAMBDA` | 5 painéis acessíveis equivalentes em arquivo único local com `escapeHtml` |
| **Fórmulas utilizadas** | `IF`, `SUM`, `SUMIF`, `COUNTIFS`, `COUNTA`, `VLOOKUP`, `MIN`, `MAX`, `ROUND`, `LEFT`, `LEN`, `SUBSTITUTE`, `IFERROR`, `FIXED`, `HYPERLINK` | Tradução nativa 100% compatível (`SE`, `SOMA`, `SOMASE`, `CONT.SES`, `PROCV`, `SEERRO`, etc.) e validação sem `#REF!` | Tradução nativa 100% compatível sem funções proprietárias | Motor <span lang="en">JavaScript</span> determinístico dual-regime |
| **Troca de regime fiscal** | Lista suspensa `regime_fiscal_ir` em `Dados da Pessoa Titular!B3` (IRPF 2026 / IRPF 2027) | Lista suspensa preservada em `B3` | Lista suspensa preservada em `B3` | Seletor acessível no topo com troca de teto e faixa |
| **Navegação e links** | 51 links internos e externos padronizados com unicidade rótulo-destino + link `"Abrir o Tutorial"` em todas as abas | 51 hiperlinks OOXML nativos com `location` interno e <span lang="en">ScreenTip</span> (`tooltip`) | Links internos preservados | Navegação direta por abas <span lang="en">ARIA</span> e <span lang="en">skip-link</span> |
| **Gráficos e acessibilidade** | 2 gráficos abaixo das tabelas com `altText`, rótulos diretos e `Lexend Deca` 11–12 pt AAA | 2 gráficos abaixo das tabelas com `cNvPr@descr`, `showVal` e contraste AAA (24/24 PASS) | 2 gráficos verticais preservados | 3 temas (Suave, Sépia, Alto Contraste) + texto ampliado |
| **Scripts embutidos** | Nenhum (zero alerta de permissão) | Nenhum (sem macros VBA) | Nenhum (sem macros) | 100% local no navegador sem CDN |

### As perguntas fiscais que o simulador responde

| Pergunta de negócio | Onde aparece a resposta na V2.0 |
| :--- | :--- |
| **1. Existe obrigação de declarar o Imposto de Renda?** | Aba `Simulador e Malha Fina` (`T4_Resumo_Financeiro_IR`, linhas 3–5): cruza rendimentos tributáveis (`> R$ 35.584,00`), rendimentos isentos/exclusivos (`> R$ 200.000,00`) e mostra o IR retido na fonte compensável para avaliar restituição mesmo abaixo do limite. |
| **2. Qual modelo é mais econômico: Declaração Completa ou Desconto Simplificado?** | Aba `Simulador e Malha Fina` (`T5_Comparativo_Regimes`, linhas 12–18): aplica pirâmide invertida com o **Saldo final** no topo, compara deduções reais vs. desconto padrão de 20% (teto `R$ 16.754,34` no IRPF 2026 ou `R$ 17.640,00` no IRPF 2027), calcula alíquota efetiva e informa a **economia exata em R$**. |
| **3. Qual o impacto da regra de isenção até R$ 5.000/mês (IRPF 2027)?** | Aba `Dados da Pessoa Titular` (`B3`, `regime_fiscal_ir`): ao alternar para `IRPF 2027 (Ano-base 2026 — Isenção até R$ 5 mil/mês)`, o motor alterna automaticamente para a tabela `T11_Tabela_Progressiva_2027`, aplica isenção total até `R$ 60.000,00/ano` e aciona o redutor gradual (`R$ 8.429,73 - 0,095575 × Renda`) até `R$ 88.200,00/ano`. |
| **4. Existem riscos de cair na Malha Fina antes de transmitir?** | Aba `Simulador e Malha Fina` (`T6_Checklist_Malha_Fina`, linhas 20–25): executa **6 verificações preventivas automatizadas** com coluna textual `Situação` (`Regular`, `Atenção` ou `Revisar`), diagnóstico e ação recomendada. |
| **5. Como atualizar os valores quando a Receita publicar novas tabelas?** | Aba `Parâmetros IR` (`T7_Tabela_Progressiva_IRPF`, `T8_Parametros_Legais_IR` e `T11_Tabela_Progressiva_2027`): todas as faixas, alíquotas, limites e coeficientes ficam isolados em células azuis editáveis, recalculando todo o simulador sem mexer em fórmulas. |

### Estrutura das 6 abas e 12 tabelas estruturadas nativas

| # | Aba (dimensão) | Tabelas nativas | Função principal |
| :-: | :--- | :--- | :--- |
| 1 | `Dados da Pessoa Titular` (`A1:D17`, 4 colunas) | `T1_Dados_Titular` (`A2:D14`) | Cadastro em linguagem neutra com 12 campos editáveis (`B3:B14`), incluindo o seletor `regime_fiscal_ir` em `B3`, dependentes (aceitando `Sim`, `TRUE` ou `1`), alteração anterior, residência no exterior e status textual imediato na coluna `C`. |
| 2 | `Informes de Rendimentos` (`A1:F9`, 6 colunas) | `T2_Informes_Rendimentos` (`A2:F5`) | Lançamento estruturado de fontes pagadoras (lista suspensa Top 25 COMPE), tipo de rendimento, valor anual, IR retido na fonte e enquadramento fiscal automático, seguido da linha consolidada (`A6:F6`). |
| 3 | `Comprovantes Fiscais` (`A1:F15` + Gráfico 2 `A15:F29`, 6 colunas) | `T3_Comprovantes_Fiscais` (`A2:F8`) e `T3B_Resumo_Categorias` (`A9:F12`) | Registro de despesas dedutíveis (`Saúde`, `Educação`, `PGBL`, `Pensão Judicial`) e despesas não dedutíveis com 2 linhas reserva livres (`7` e `8`), mini-tabela resumo e **Gráfico 2** posicionado verticalmente abaixo da navegação. |
| 4 | `Simulador e Malha Fina` (`A1:D29` + Gráfico 1 `A30:D45`, 4 colunas) | `T4_Resumo_Financeiro_IR` (`A2:D10`), `T5_Comparativo_Regimes` (`A11:D18`) e `T6_Checklist_Malha_Fina` (`A19:D25`) | Painel 100% calculado com resumo de obrigatoriedade, comparativo Completa vs. Simplificada em pirâmide invertida, 6 checagens de Malha Fina e **Gráfico 1** abaixo da navegação comparando o saldo final. |
| 5 | `Parâmetros IR` (`A1:D56`, 4 colunas) | `T7_Tabela_Progressiva_IRPF` (`A2:D7`), `T8_Parametros_Legais_IR` (`A8:D21`), `T9_Principais_Bancos` (`A22:D47`) e `T11_Tabela_Progressiva_2027` (`A48:D53`) | Faixas progressivas oficiais separadas para IRPF 2026 (`T7`) e IRPF 2027 (`T11`), parâmetros legais (`T8`, com tetos simplificados distintos) e Top 25 bancos COMPE/ISPB (`T9`; catálogo completo de 473 bancos no `.csv`). |
| 6 | `Glossário` (`A1:D23`, 4 colunas) | `T10_Glossario_IR` (`A2:D20`) | Dicionário técnico documentando intervalos nomeados, fórmulas em linguagem simples, regimes 2026/2027, formatos de dado e coordenadas exatas na planilha. |

Todas as 6 abas contam com cabeçalho congelado (`frozenRowCount = 2`), o atalho padronizado **`Abrir o Tutorial`** direcionando para o guia oficial no GitHub e um rodapé de navegação nomeado (`navegacao_aba1` a `navegacao_aba6`) com rótulos estritamente únicos por destino e sem setas ASCII.

### Cenário ilustrativo pré-preenchido (Pessoa trabalhadora brasileira CLT padrão)

Para evitar tabelas e gráficos vazios na primeira abertura, a planilha V2.0 já vem preenchida com o cenário fictício de **Alex Silva Santos** (`CPF 000.000.000-00`), pessoa trabalhadora assalariada CLT padrão com renda tributável anual de **R$ 42.000,00** (`R$ 3.500,00/mês`), **1 pessoa dependente legal**, IR retido na fonte de `R$ 1.250,00`, rendimentos isentos e exclusivos de `R$ 1.070,00` (`R$ 620,00` de poupança + `R$ 450,00` de CDB), despesas médicas dedutíveis de `R$ 3.350,00` (`R$ 2.150,00 + R$ 1.200,00`), despesas com educação de `R$ 3.900,00` (integralmente aceitas dentro do teto de `(1 + 1) × R$ 3.561,50 = R$ 7.123,00`) e `R$ 480,00` de curso livre/material não dedutível para demonstrar a triagem fiscal. Na auditoria preventiva de Malha Fina, o cenário registra **5 itens `Regular`**, **1 item `Atenção`** (lembrete de renda de dependente ativo) e **0 itens `Revisar`**.

| Indicador no cenário CLT padrão | Regime IRPF 2026 (Ano-base 2025 — padrão) | Regime IRPF 2027 (Ano-base 2026 — Isenção até R$ 5 mil/mês) |
| :--- | :---: | :---: |
| **Obrigatoriedade de declarar** | `Obrigatório declarar` (`R$ 42.000,00 > R$ 35.584,00`) | `Obrigatório declarar` (restituição integral do IRRF) |
| **Deduções aplicadas (Completa / Simplificada)** | `R$ 9.525,08` / `R$ 8.400,00` | `R$ 9.525,08` / `R$ 8.400,00` |
| **Base de cálculo anual (Completa / Simplificada)** | `R$ 32.474,92` / `R$ 33.600,00` | `R$ 32.474,92` / `R$ 33.600,00` |
| **Imposto na tabela progressiva (Completa / Simplificada)** | `R$ 300,58` / `R$ 384,96` | `R$ 249,70` / `R$ 334,08` |
| **Redutor anual IRPF 2027 (Completa / Simplificada)** | `R$ 0,00` / `R$ 0,00` | `R$ 249,70` / `R$ 334,08` *(renda <= R$ 60.000,00)* |
| **Imposto bruto final e alíquota efetiva** | `R$ 300,58` (`0,72%`) / `R$ 384,96` (`0,92%`) | `R$ 0,00` (`0,00%`) / `R$ 0,00` (`0,00%`) |
| **Saldo final (`+ Pagar / - Restituir`)** | **`-R$ 949,42`** / `-R$ 865,04` *(Restituição)* | **`-R$ 1.250,00`** / **`-R$ 1.250,00`** *(Restituição integral)* |
| **Recomendação automática** | **Declaração Completa recomendada** (`+R$ 84,38`) | **Empate técnico** (isenção total nos dois modelos) |

### Fórmulas e intervalos nomeados principais

* **Tabela Progressiva dual-regime (`VLOOKUP` / `PROCV` aproximado em `Simulador e Malha Fina!B15`):**
  ```excel
  =IFERROR(MAX(0; ROUND(B16 * VLOOKUP(B16; IF(LEFT(regime_fiscal_ir; 9)="IRPF 2027"; tabela_faixas_2027_ir; tabela_faixas_ir); 3; TRUE) - VLOOKUP(B16; IF(LEFT(regime_fiscal_ir; 9)="IRPF 2027"; tabela_faixas_2027_ir; tabela_faixas_ir); 4; TRUE); 2)); 0)
  ```
* **Teto anual de Educação considerando pessoa titular e dependentes (`Simulador e Malha Fina!B7`):**
  ```excel
  =IFERROR(MIN(SUMIF('Comprovantes Fiscais'!$A$3:$A$8; "Educação (Dedutível)"; 'Comprovantes Fiscais'!$D$3:$D$8); (1 + IF(OR(existe_dependente_ir="Sim"; existe_dependente_ir=TRUE; existe_dependente_ir=1); qtd_dependentes_ir; 0)) * teto_educacao_ir); 0)
  ```
* **Redutor anual do IRPF 2027 (`Simulador e Malha Fina!B14`):**
  ```excel
  =IFERROR(IF(LEFT(regime_fiscal_ir; 9)="IRPF 2027"; IF(B3<=teto_isencao_2026_ir; B15; IF(B3<=teto_reducao_2026_ir; MIN(B15; MAX(0; ROUND(const_redutor_2026_ir - fator_redutor_2026_ir * B3; 2))); 0)); 0); 0)
  ```
* **Intervalos nomeados oficiais da V2.0:** `resumo_tutorial`, `regime_fiscal_ir`, `nome_titular_ir`, `cpf_titular_ir`, `existe_dependente_ir`, `qtd_dependentes_ir`, `alteracao_anterior_ir`, `residente_exterior_ir`, `total_tributavel_ir`, `total_isento_ir`, `total_irrf_ir`, `deducao_saude_ir`, `deducao_educacao_ir`, `deducao_dep_total_ir`, `deducao_outros_ir`, `total_deducoes_completa_ir`, `saldo_completa_ir`, `saldo_simplificada_ir`, `tabela_faixas_ir`, `tabela_faixas_2027_ir`, `ano_calendario_ir`, `limite_tributavel_ir`, `limite_isento_ir`, `deducao_dependente_ir`, `teto_educacao_ir`, `perc_simplificado_ir`, `teto_simplificado_ir`, `teto_simplificado_2027_ir`, `limite_pgbl_ir`, `teto_isencao_2026_ir`, `teto_reducao_2026_ir`, `const_redutor_2026_ir`, `fator_redutor_2026_ir`, `lista_bancos_top25` e `navegacao_aba1` até `navegacao_aba6`.

### O que evoluiu do gabarito DIO e da V1.0 para a V2.0

1. **Consolidação para 6 abas enxutas e 100% verticais:** eliminação das abas redundantes (`Entrada de Registros`, `Lista de Bancos` com 474 linhas e `Tutorial` duplicado dentro da planilha). O catálogo completo de **473 bancos** ficou em arquivo `.csv` dedicado pronto para <span lang="en">ETL</span>, o Top 25 alimenta a validação em `Parâmetros IR` e o Tutorial passou a ser acessado pelo link padronizado `"Abrir o Tutorial"` em todas as abas (mesmo padrão do *Simulador de Investimentos V3.1*).
2. **12 tabelas estruturadas nativas e zero barreiras Grackle/WCAG:** conversão integral de todos os blocos em tabelas nativas (`T1`–`T11` + `T3B`) com 2 linhas reserva livres em `T3`, remoção completa de linhas vazias dividindo dados, fonte **`Lexend Deca`** >= 11 pt, remoção da formatação condicional só por cor em favor da coluna textual `Situação`, e reposicionamento dos 2 gráficos **abaixo** das tabelas com `altText` e rótulos diretos.
3. **Metadados OOXML, proteção e foco previsível (`WCAG 2.4.2 / 2.4.3 / 2.4.4`):** inclusão de `docProps/core.xml` completo em `pt-BR`, cursor inicial em `A1` e `sheetProtection` em todas as 6 abas, correção do `#REF!` de validação em `Sheet2!A3:A5`, 51 hiperlinks sem setas ASCII com <span lang="en">ScreenTips</span> no `.xlsx` e exibição monetária `pt-BR` preservada no `.ods`.
4. **Motor fiscal auditável e zero Apps Script embutido:** eliminação definitiva de funções voláteis (`=NOW()`/`=HOJE()`), separação rigorosa das tabelas **IRPF 2026 (`T7`)** e **IRPF 2027 (`T11`)**, 6 checagens preventivas de Malha Fina e separação limpa entre a planilha nativa e o pacote opcional de scripts em `recursos/scripts/` já sincronizado para o esquema V2.0.

## Como usar o simulador

O passo a passo completo — incluindo instruções para fazer sua cópia privada, preencher cada uma das 6 abas, alternar entre IRPF 2026 e IRPF 2027, ler os 2 gráficos verticais e interpretar o checklist da Malha Fina — está no tutorial dedicado com todas as telas V2.0:

* [Acessar Tutorial de Uso e Telas em Ação (V2.0)](recursos/artefatos/tutorial-imposto-de-renda.md)

## Guia prático de criação e auditorias

O manual detalhado explicando como reconstruir a arquitetura V2.0 do zero, configurar as 11 tabelas nativas, escrever as fórmulas universais e aplicar os critérios de acessibilidade WCAG 2.1/2.2 AAA e Grackle está em:

* [Acessar Guia Prático de Criação do Zero (V2.0)](recursos/artefatos/construcao-imposto-de-renda.md)

### Resumo das auditorias executadas na entrega V2.0

1. **Auditoria Automatizada de Acessibilidade (`a11y-auditor` / WCAG 2.1 e 2.2 AAA + Grackle):** a planilha `.xlsx` V2.0 atingiu **100,0% de aprovação estrita (`24/24 PASS`, `0 WARN`, `0 FAIL`)**, comprovando `core.xml` preenchido (`pt-BR`), 6 abas descritivas (<= 8), zero linhas/colunas vazias, zero células isoladas, zero mesclagens, 12 Excel Tables nativas com cabeçalho congelado, foco inicial em `A1`, `sheetProtection` nas 6 abas, validação sem `#REF!`, fonte `Lexend Deca` >= 11 pt sem itálico, contraste AAA (`>= 7,60:1`), zero formatação condicional só por cor, hiperlinks padronizados com <span lang="en">ScreenTips</span> e 2 gráficos posicionados verticalmente abaixo dos dados com `altText` e `showVal`.
2. **Auditoria Técnica, Fiscal e Multiplataforma:** zero erros de fórmula (`#REF!`, `#NAME?`, `#VALUE!`, `#ERROR!`, `#N/A`, `#DIV/0!`) validado em todas as abas via leitura direta da API do Google Sheets, validação matemática nos regimes **IRPF 2026** (`-R$ 949,42` Completa vs. `-R$ 865,04` Simplificada, economia `+R$ 84,38`) e **IRPF 2027** (`-R$ 1.250,00` nos dois modelos), integridade OOXML/ODS com moeda `pt-BR` preservada, HTML5 protegido com `escapeHtml`, catálogo CSV em UTF-8 com 473 bancos e inspeção visual das 6 telas V2.0 sem cortes de texto.
3. **Auditoria Documental, Inclusão e Privacidade (<span lang="en">LGPD</span>):** 4 documentos Markdown (incluindo a nova Cartilha em Linguagem Simples) e 3 Google Docs Oficiais reestruturados nativamente com **zero linhas horizontais (`HORIZONTAL_RULE = 0`)**, **zero parágrafos vazios (`BLANK_PARAS = 0`)**, fonte `Lexend Deca`, alinhamento à esquerda, hierarquia semântica contínua (`TITLE` + único `H1` + `H2`/`H3`), links absolutos válidos, 100% em linguagem neutra e varredura completa confirmando ausência de segredos ou e-mails privados não autorizados. *(Os relatórios detalhados de auditoria e arquivos auxiliares ficam arquivados na pasta `extras/` do Google Drive para manter o repositório leve.)*

## Scripts opcionais e App Web (em desenvolvimento)

* **Cartilha em Linguagem Simples (leitura rápida sem jargões):** guia introdutório em história do cotidiano explicando imposto, retenção e malha fina em [Cartilha em Linguagem Simples](recursos/artefatos/cartilha-linguagem-simples-ir.md).
* **Automação modular opcional em <span lang="en">Google Apps Script</span>:** os 8 arquivos independentes (`.gs` + `UploadSidebar.html`) totalmente adaptados às coordenadas V2.0 (6 abas, `B3:B14`, colunas `A:F`) e com envio seguro ao Drive estão documentados em [Pacote opcional de Google Apps Script](recursos/scripts/README-scripts.md).
* **<span lang="en">App Web</span> complementar (em desenvolvimento):** o protótipo em construção do aplicativo web acessível (<span lang="en">React + Vite + Express + Firebase Auth</span>), planejado com suporte dual a IRPF 2026 e IRPF 2027 e Modo 100% Sem IA, encontra-se em desenvolvimento e sem previsão de publicação nesta entrega — acompanhe a estrutura inicial em [Aplicativo Web em desenvolvimento (`app-web/`)](app-web/README.md).

## Tecnologias e ferramentas utilizadas

1. **Planilhas e dados:** [Google Planilhas](https://docs.google.com/spreadsheets/), [Microsoft Excel para Web](https://excel.cloud.microsoft/), [LibreOffice Calc](https://pt-br.libreoffice.org/)
2. **Desenvolvimento, automação e versionamento:** [Visual Studio Code](https://code.visualstudio.com/), [GitHub Desktop](https://docs.github.com/pt/desktop/overview/about-github-desktop), [Google Apps Script](https://developers.google.com/apps-script), <span lang="en">Python</span>, <span lang="en">HTML5</span>, <span lang="en">React + TypeScript</span>
3. **Inteligência artificial e apoio técnico:** [Google Gemini](https://gemini.google.com/), [Google AI Studio](https://aistudio.google.com/)
4. **Acessibilidade, legislação brasileira e referenciais do Sul Global:**
   * **Fiscal e privacidade (Brasil):** [Portal Meu Imposto de Renda (Receita Federal)](https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda), [Lei nº 15.270/2025 (Isenção até R$ 5 mil/mês)](https://www.planalto.gov.br/), [LGPD — Lei nº 13.709/2018](https://www.gov.br/anpd/pt-br) e [Cidadania Financeira — Banco Central do Brasil](https://www.bcb.gov.br/cidadaniafinanceira)
   * **Acessibilidade digital e linguagem simples (Brasil + W3C):** [Lei Brasileira de Inclusão (LBI nº 13.146/2015)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13146.htm), [Política Nacional de Linguagem Simples (Lei nº 15.263/2025)](https://www.gov.br/gestao/pt-br/assuntos/governo-digital), [eMAG — Modelo de Acessibilidade em Governo Eletrônico](https://emag.governoeletronico.gov.br/), [WCAG (W3C)](https://www.w3.org/WAI/standards-guidelines/wcag/), [Grackle Sheets](https://workspace.google.com/u/0/marketplace/app/grackle_sheets/974235888140) e [Verificador de Acessibilidade do Excel](https://support.microsoft.com/pt-br/accessibility/excel/accessibility-tools-for-excel)
   * **Justiça epistêmica, pedagogia e design inclusivo:** Paulo Freire (*Pedagogia do Oprimido* e *Educação como Prática da Liberdade* — autonomia na leitura do mundo e dos números), Sueli Carneiro (democratização do acesso ao conhecimento e superação do epistemicídio), Djamila Ribeiro (lugar de fala e ampliação de vozes sub-representadas), Tarcízio Silva e Sérgio Amadeu da Silveira (algoritmos, transparência e soberania digital no Brasil) e Sasha Costanza-Chock (<span lang="en">Design Justice</span> — desenho com as comunidades periféricas).

## Materiais e links

* **Planilha oficial V2.0 e exportações:**
  * **Google Planilhas (V2.0 — abrir e fazer uma cópia privada):** [Simulador de IR V2.0 - Camila Santino - 2026](https://docs.google.com/spreadsheets/d/1T3b-Um_aXvfSLHa6-b4jSvke8bQlGs6lOz1o5lvb7V4/edit)
  * **Planilha Microsoft Excel V2.0 (`.xlsx`):** [Simulador de IR V2.0 - Camila Santino - 2026.xlsx](recursos/arquivos/Simulador%20de%20IR%20V2.0%20-%20Camila%20Santino%20-%202026.xlsx)
  * **Planilha OpenDocument / LibreOffice V2.0 (`.ods`):** [Simulador de IR V2.0 - Camila Santino - 2026.ods](recursos/arquivos/Simulador%20de%20IR%20V2.0%20-%20Camila%20Santino%20-%202026.ods)
  * **Catálogo completo de 473 bancos pronto para <span lang="en">ETL</span> (`.csv`):** [Simulador de IR V2.0 - Camila Santino - 2026 - Lista de Bancos.csv](recursos/arquivos/Simulador%20de%20IR%20V2.0%20-%20Camila%20Santino%20-%202026%20-%20Lista%20de%20Bancos.csv)
  * **Versão acessível em <span lang="en">HTML5</span> V2.0 com uso 100% <span lang="en">offline</span> (`.zip`):** [Simulador de IR V2.0 - Camila Santino - 2026.zip](recursos/arquivos/Simulador%20de%20IR%20V2.0%20-%20Camila%20Santino%20-%202026.zip)
* **Documentação oficial, cartilha e bônus:**
  * [Cartilha em Linguagem Simples (V2.0)](recursos/artefatos/cartilha-linguagem-simples-ir.md)
  * [Tutorial de uso e telas em ação (V2.0)](recursos/artefatos/tutorial-imposto-de-renda.md)
  * [Guia prático de criação do simulador do zero (V2.0)](recursos/artefatos/construcao-imposto-de-renda.md)
  * [Módulos opcionais de Google Apps Script](recursos/scripts/README-scripts.md)
  * [Aplicativo Web em desenvolvimento (`app-web/`)](app-web/README.md)

## Licença e uso

Consulte o arquivo de licença do repositório ([Licença MIT](../MIT%20LICENSE)). Este material possui caráter estritamente educacional e de apoio ao planejamento pessoal — confira sempre os limites, faixas e normas vigentes no [Portal Meu Imposto de Renda da Receita Federal](https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda) antes de transmitir sua declaração oficial.

Feedbacks e sugestões são bem-vindos pelo e-mail [camila_santino@hotmail.com](mailto:camila_santino@hotmail.com).

Feito por [Camila Santino](https://github.com/camila-santino)  
[![LinkedIn de Camila Santino](https://img.shields.io/badge/LinkedIn-Camila%20Santino-black?style=plastic&labelColor=blue)](https://www.linkedin.com/in/camilasantino) [![Linklist de Camila Santino](https://img.shields.io/badge/Linklist.bio-camila__santino-9cf?style=plastic&logo=linktree)](https://linklist.bio/camila_santino)

> Este README foi estruturado seguindo boas práticas de acessibilidade do GitHub ([Tips for Making your GitHub Profile Page Accessible](https://github.blog/developer-skills/github/5-tips-for-making-your-github-profile-page-accessible/)).
