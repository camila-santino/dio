# Simulador de Imposto de Renda Acessível — Tutorial de Uso e Telas em Ação (V2.0)

[Voltar para o README principal](../../readme-imposto-de-renda.md)

Este tutorial explica como utilizar o **Simulador de IR V2.0** passo a passo, sem exigir experiência prévia com contabilidade ou fórmulas de planilha. A versão V2.0 reúne **6 abas enxutas e 100% verticais**, **12 tabelas estruturadas nativas** (`T1`–`T11` + `T3B`), contraste **WCAG 2.1/2.2 AAA** e atualização automática em todos os painéis e gráficos. Se preferir começar por uma leitura introdutória sem jargões contábeis, veja primeiro a [Cartilha em Linguagem Simples](cartilha-linguagem-simples-ir.md).

## Antes de começar

1. **Escolha sua versão:** na seção [Materiais e links](../../readme-imposto-de-renda.md#materiais-e-links) do README, escolha entre abrir no **Google Planilhas**, baixar o arquivo **`.xlsx`** (Microsoft Excel para Web/Desktop), baixar **`.ods`** (LibreOffice Calc) ou utilizar a **versão complementar <span lang="en">HTML5 offline</span>** (`.zip`).
2. **Faça uma cópia privada:**
   * **No Google Planilhas:** acesse *Arquivo > Fazer uma cópia* e salve na sua conta pessoal do Google Drive (sem compartilhamento público).
   * **No Excel, LibreOffice ou <span lang="en">HTML5</span>:** salve localmente no seu dispositivo. A planilha já abre pré-preenchida com um **cenário fictício de pessoa trabalhadora brasileira CLT padrão** (**Alex Silva Santos**, renda de `R$ 3.500,00/mês` + `1 pessoa dependente`) para demonstrar os cálculos e gráficos imediatamente — basta sobrescrever as células em azul claro (`#EFF6FF`) com os seus dados.
3. **Sem alertas de permissão:** a planilha oficial V2.0 opera 100% com fórmulas nativas e **não possui <span lang="en">scripts</span> embutidos**, portanto não solicita autorização de acesso aos arquivos do seu Google Drive.

> [!IMPORTANT]
> **Privacidade dos seus dados (LGPD):** nunca preencha seu CPF, endereço, rendimentos ou recibos em uma planilha compartilhada publicamente. Trabalhe sempre na sua cópia privada e guarde os comprovantes originais por pelo menos 5 anos.

## Mapa rápido das 6 abas da V2.0

| # | Aba | O que fazer nela |
| :-: | :--- | :--- |
| 1 | `Dados da Pessoa Titular` | Selecionar o regime fiscal (`IRPF 2026` ou `IRPF 2027` em `B3`) e preencher os dados cadastrais e dependentes (`B3:B14`). |
| 2 | `Informes de Rendimentos` | Lançar salários, bancos, poupança, CDB e IR retido na fonte (`A3:D5` e `F3:F5`). |
| 3 | `Comprovantes Fiscais` | Lançar despesas dedutíveis (`Saúde`, `Educação`, `PGBL`, `Pensão Judicial`) e gastos não dedutíveis em `T3` (`A3:D8`, incluindo 2 linhas reserva livres `7` e `8`) e consultar o Gráfico 2 abaixo da navegação. |
| 4 | `Simulador e Malha Fina` | Apenas leitura: conferir obrigatoriedade, comparativo Completa vs. Simplificada, 6 verificações preventivas de Malha Fina e o Gráfico 1 abaixo da navegação. |
| 5 | `Parâmetros IR` | Consulta e atualização futura: tabela progressiva IRPF 2026 (`T7`), parâmetros legais (`T8`), Top 25 bancos COMPE/ISPB (`T9`) e tabela IRPF 2027 (`T11`). |
| 6 | `Glossário` | Apenas consulta: dicionário de intervalos nomeados, fórmulas em linguagem simples, formatos e coordenadas exatas. |

## Passo a passo de preenchimento

### 1. Dados da Pessoa Titular (`Dados da Pessoa Titular`)

Na Aba 1, preencha apenas os **12 campos editáveis em azul claro (`B3:B14`)** dentro da tabela estruturada `T1_Dados_Titular`:

* **Regime fiscal para simulação (`B3`, `regime_fiscal_ir`):** escolha na lista suspensa entre `IRPF 2026 (Ano-base 2025)` (regra padrão) e `IRPF 2027 (Ano-base 2026 — Isenção até R$ 5 mil/mês)`.
* **Identificação e contato (`B4:B10`):** nome completo, CPF (11 dígitos), data de nascimento (`dd/mm/aaaa`), estado civil em lista inclusiva (`Solteira / Solteiro`, etc.), cidade/UF, e-mail e telefone opcionais.
* **Dependentes e alertas fiscais (`B11:B14`):**
  * **Existe pessoa dependente legal? (`B11`):** ao escolher `Sim` (ou marcar equivalente booleano `TRUE`/`1`), informe a quantidade em `B12` (`qtd_dependentes_ir`) para aplicar a dedução legal anual (`R$ 2.275,08` por dependente) e ampliar o teto educacional (`R$ 3.561,50 × (1 + dependentes)`).
  * **Houve alteração da entrega anterior? (`B13`):** aciona alerta para conferência do número do recibo anterior no portal e-CAC.
  * **Pessoa residente no exterior? (`B14`):** aciona aviso sobre regras específicas de Declaração de Saída Definitiva.

A coluna `C` (**Situação**) comunica o estado de cada linha por texto explícito (`Selecionado`, `Preenchido`, `Atenção`, `Regular`), sem depender apenas de cor.

![Tela da aba Dados da Pessoa Titular da versão V2.0 preenchida com o cenário fictício CLT Alex Silva Santos, exibindo o seletor de regime IRPF 2026 em B3, campos editáveis em azul claro, coluna textual Situação e rodapé padronizado de navegação.](../midia/print-v2-titular.png)

### 2. Informes de Rendimentos (`Informes de Rendimentos`)

Na Aba 2 (`T2_Informes_Rendimentos`), lance cada informe anual recebido de empresas empregadoras, bancos, corretoras ou INSS nas colunas azuis (`A`, `B`, `C`, `D` e `F`):

* **Instituição Financeira ou Fonte (Coluna `A`):** escolha na lista suspensa dos 24 principais bancos brasileiros (COMPE/ISPB) ou selecione `000 - Outra instituição ou fonte pagadora` e descreva a empresa empregadora na coluna `F` (*Observação e Controle*). O catálogo completo de 473 bancos está disponível no arquivo `.csv` de apoio.
* **Tipo de Rendimento (Coluna `B`):** selecione entre tributável (`Salário / Pró-labore`), isento (`Poupança / LCI / LCA / Dividendos`) ou tributação exclusiva (`Aplicação Financeira`). A coluna `E` classifica o **Enquadramento Fiscal** automaticamente.
* **Valores (Colunas `C` e `D`):** informe o **Valor Anual (R$)** e o **IR Retido na Fonte (R$)** (validados para aceitar apenas valores maiores ou iguais a zero). Para registrar mais de 3 fontes, basta inserir uma nova linha dentro da tabela nativa `T2_Informes_Rendimentos` para que a linha consolidada (`A6:F6`) se expanda automaticamente.

![Tela da aba Informes de Rendimentos da versão V2.0 exibindo total bruto de 43.070 reais em três lançamentos fictícios de salário CLT, poupança e CDB, IR retido de 1.250 reais, coluna automática de Enquadramento Fiscal e barra de navegação no rodapé.](../midia/print-v2-informes.png)

### 3. Comprovantes Fiscais (`Comprovantes Fiscais`)

Na Aba 3 (`T3_Comprovantes_Fiscais`), registre despesas dedutíveis e recibos de controle pessoal:

* **Categoria Fiscal (Coluna `A`):** selecione `Saúde (Dedutível)`, `Educação (Dedutível)`, `Previdência Privada (PGBL)`, `Pensão Alimentícia Judicial` ou `Despesa Não Dedutível`.
* **Descrição e CPF/CNPJ do Emitente (Colunas `B` e `C`):** informe o nome da clínica, escola ou profissional e sempre preencha o **CPF ou CNPJ do emitente** — a ausência desse documento em despesas de Saúde ou Educação gera imediatamente alerta `Revisar` no checklist de Malha Fina.
* **Gastos não dedutíveis e linhas reserva:** despesas como cursos livres e material escolar entram como `Despesa Não Dedutível` para seu controle pessoal sem distorcer o cálculo do imposto. As linhas `7` e `8` vêm preparadas como **linhas reserva livres** (`R$ 0,00`) prontas para receber novos comprovantes imediatamente.
* **Resumo acessível e Gráfico 2:** logo abaixo de `T3`, a tabela `T3B_Resumo_Categorias` (`A9:F12`) soma cada categoria (considerando lançamentos com valor maior que zero), calcula o percentual e traz a coluna **Descrição para Leitor de Tela**. Abaixo do rodapé de navegação (`A15:F29`) fica o **Gráfico 2 — Despesas Registradas por Categoria Fiscal**, com rótulos diretos (`R$ 3.350,00`, `R$ 3.900,00`, `R$ 480,00`) e texto alternativo completo.

![Tela da aba Comprovantes Fiscais da versão V2.0 exibindo quatro recibos fictícios de saúde, educação e curso livre, a tabela resumo T3B com descrição para leitor de tela, a barra de navegação e o Gráfico 2 posicionado abaixo da tabela com rótulos diretos.](../midia/print-v2-comprovantes.png)

### 4. Leia o Simulador, Checklist de Malha Fina e Gráfico 1 (`Simulador e Malha Fina`)

A Aba 4 é 100% calculada (protegida contra edições acidentais) e organizada em leitura vertical contínua:

1. **Resumo Financeiro e Obrigatoriedade (`T4_Resumo_Financeiro_IR`, linhas 2–10):** consolida rendimentos tributáveis (`R$ 42.000,00`), isentos/exclusivos (`R$ 1.070,00`), IRRF (`R$ 1.250,00`) e todas as deduções legais (`R$ 9.525,08` no cenário CLT), sinalizando `Obrigatório declarar` ou `Abaixo do limite`.
2. **Comparativo Completa vs. Simplificada (`T5_Comparativo_Regimes`, linhas 11–18):** estruturada em pirâmide invertida com o **Saldo final (`+ Pagar / - Restituir`)** no topo, seguida do imposto bruto final, redutor anual IRPF 2027, imposto na tabela progressiva, base de cálculo, deduções aplicadas e recomendação automática do modelo mais vantajoso (economia de `+R$ 84,38` na Completa em IRPF 2026: `-R$ 949,42` vs. `-R$ 865,04`; restituição integral de `-R$ 1.250,00` e empate técnico em IRPF 2027).
3. **Checklist Preventivo de Malha Fina (`T6_Checklist_Malha_Fina`, linhas 19–25):** executa **6 verificações automáticas** (cadastro e CPF, informes registrados, CPF/CNPJ em saúde e educação, teto escolar e proporção médica > 35%, rendimentos de dependentes, e alteração anterior/residência fiscal), cada uma com `Situação` (`Regular`, `Atenção` ou `Revisar`), diagnóstico automático e ação recomendada.
4. **Gráfico 1 abaixo da navegação (`A30:D45`):** compara visualmente o Saldo Final entre Declaração Completa (`#0F3A5D`) e Desconto Simplificado (`#13522E`), com rótulos diretos (`-R$ 949,42` vs. `-R$ 865,04` em IRPF 2026) e equivalência exata na linha 12 de `T5`.

![Tela da aba Simulador e Malha Fina da versão V2.0 exibindo as tabelas T4 de resumo financeiro, T5 de comparativo Completa versus Simplificada com economia de 84 reais e 38 centavos, T6 com seis checagens preventivas de Malha Fina e o Gráfico 1 abaixo do rodapé.](../midia/print-v2-simulador-malha.png)

### 5. Atualizando parâmetros em novos anos (`Parâmetros IR`) e consultando o `Glossário`

Sempre que a Receita Federal publicar novas faixas ou limites anuais no [Portal Meu Imposto de Renda](https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda), atualize apenas as células em azul claro na aba **`Parâmetros IR`** (`T7_Tabela_Progressiva_IRPF`, `T8_Parametros_Legais_IR` e `T11_Tabela_Progressiva_2027`). Todas as fórmulas da planilha serão recalculadas automaticamente. Entre elas, `T9_Principais_Bancos` (`A22:D47`) reúne o Top 25 de instituições usadas na lista suspensa de `Informes de Rendimentos`.

![Tela da aba Parâmetros IR da versão V2.0 exibindo a tabela progressiva anual em cinco faixas, os parâmetros legais de IRPF 2026 e 2027 e o catálogo Top 25 de bancos brasileiros com códigos COMPE e ISPB.](../midia/print-v2-parametros.png)

Na aba **`Glossário`** (`T10_Glossario_IR`), você pode consultar o significado em linguagem simples, o formato de dado e a coordenada exata de cada intervalo nomeado utilizado no simulador.

![Tela da aba Glossário da versão V2.0 exibindo dezoito entradas documentando intervalos nomeados, fórmulas em linguagem simples, formatos numéricos e localização exata de cada variável na planilha.](../midia/print-v2-glossario.png)

### 6. Usando a versão <span lang="en">Offline HTML5</span> V2.0 (`.zip`)

Caso esteja sem acesso à internet ou prefira simular sem abrir planilhas na nuvem, extraia o arquivo [Simulador de IR V2.0 - Camila Santino - 2026.zip](../arquivos/Simulador%20de%20IR%20V2.0%20-%20Camila%20Santino%20-%202026.zip) e abra `index.html` diretamente no navegador. Auditada em 100% de acessibilidade WCAG, a versão offline permite alternar entre os temas **Suave**, **Sépia** e **Alto Contraste Escuro**, ativar **Texto Ampliado**, trocar entre os regimes **IRPF 2026** e **IRPF 2027** e editar todos os lançamentos localmente.

![Tela da versão offline HTML5 acessível exibindo controles de contraste, seletor de tema visual, texto ampliado, comparativo Completa versus Simplificada e checklist de Malha Fina.](../midia/print-html5-offline.png)

## Acessibilidade e navegação assistiva

A versão V2.0 foi projetada para funcionar com autonomia em leitores de tela (`NVDA`, `JAWS`, `VoiceOver`, `TalkBack`) e navegação exclusiva por teclado:

* **Foco inicial previsível (`A1`):** todas as 6 abas abrem com seleção ativa em `A1`, trazendo o título da página, resumo objetivo e link direto para o Tutorial.
* **Leitura linear sem obstáculos:** zero células mescladas, zero linhas ou colunas em branco dentro das abas e cabeçalhos congelados (`frozenRowCount = 2`) em todas as **12 tabelas estruturadas nativas**.
* **Navegação padronizada no rodapé:** todas as abas oferecem os mesmos rótulos descritivos (`Abrir Dados da Pessoa Titular`, `Abrir Informes de Rendimentos`, `Abrir Comprovantes Fiscais`, `Abrir Simulador e Malha Fina`, `Abrir Parâmetros IR`, `Abrir Glossário`, `Abrir o Tutorial`, `Abrir Portal Meu Imposto de Renda`) sem setas ASCII e com <span lang="en">ScreenTips</span> no `.xlsx`.
* **Equivalência textual integral:** todas as situações fiscais aparecem por escrito em colunas dedicadas e os dois gráficos ficam abaixo dos dados, espelhando tabelas legíveis (`T3B` e `T5`).

> [!CAUTION]
> **Aviso legal:** este simulador tem finalidade exclusivamente educacional e de apoio ao planejamento pessoal. Confira sempre as normas oficiais e a declaração pré-preenchida no [Portal Meu Imposto de Renda da Receita Federal](https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda) antes da transmissão.

[Acessar Guia Prático de Criação (V2.0)](construcao-imposto-de-renda.md) | [Voltar para o README principal](../../readme-imposto-de-renda.md)
