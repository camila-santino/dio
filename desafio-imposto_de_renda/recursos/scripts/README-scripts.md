# Pacote Opcional de Google Apps Script (Automação Modular V2.0)

[Voltar para o README principal do Simulador de IR](../../readme-imposto-de-renda.md)

## Por que os scripts não vêm embutidos na planilha publicada?

Planilhas de Imposto de Renda lidam com dados pessoais e financeiros sensíveis. Quando um arquivo do Google Planilhas contém Google Apps Script (especialmente acessando o Google Drive para enviar anexos), o Google exibe um aviso de segurança (*"O Google não verificou este app"*) para cada nova pessoa que faz uma cópia.

Para garantir **confiança imediata, transparência e zero atrito**, a planilha oficial **Simulador de IR V2.0** funciona **100% em fórmulas nativas sem nenhum script embutido**. Caso você queira adicionar envio de anexos ao Google Drive pela barra lateral e registro histórico de snapshots na sua própria cópia privada, utilize os módulos abaixo **alinhados às 6 abas e 6 colunas da V2.0**.

## Módulos incluídos (Schema Oficial V2.0)

| Arquivo | Responsabilidade na V2.0 |
| :--- | :--- |
| [ConfiguracaoEMenu.gs](ConfiguracaoEMenu.gs) | Nomes das 6 abas (`Dados da Pessoa Titular`, `Informes de Rendimentos`, `Comprovantes Fiscais`, `Simulador e Malha Fina`, `Parâmetros IR`, `Glossário`), coordenadas `B3:B14`, suporte a `Sim`/`TRUE`/`1`, inserção segura antes dos totais e menu `Simulador de IR V2.0 (Opcional)`. |
| [ValidacaoCampos.gs](ValidacaoCampos.gs) | Validação dos 12 campos de `Dados da Pessoa Titular`, das 6 colunas de `Informes de Rendimentos` (`A:F`) e das 6 colunas de `Comprovantes Fiscais` (`A:F`), incluindo dígitos verificadores de CPF. |
| [UploadAnexosDrive.gs](UploadAnexosDrive.gs) | Envia PDF ou imagem para a pasta privada configurada no Google Drive e grava somente o link na coluna `F` (`Observação`) da linha selecionada ou livre. |
| [UploadSidebar.html](UploadSidebar.html) | Barra lateral acessível no Google Sheets (`title`, `h1`, contraste WCAG AAA e aviso de privacidade) para envio de anexos ao Drive. |
| [SalvarDadosTitular.gs](SalvarDadosTitular.gs) | Salva um <span lang="en">snapshot</span> datado com data/hora fixa dos 12 campos (`B3:B14`) na aba `Registros - Pessoa Titular`. |
| [SalvarInformesRendimentos.gs](SalvarInformesRendimentos.gs) | Valida uma linha da tabela `T2_Informes_Rendimentos` (`A:F`) e prepara nova linha antes de `Total consolidado dos informes` preservando a fórmula da coluna `E`. |
| [SalvarComprovantesFiscais.gs](SalvarComprovantesFiscais.gs) | Valida um lançamento da tabela `T3_Comprovantes_Fiscais` (`A:F`) e localiza ou prepara a próxima linha livre antes do `Resumo por Categoria Fiscal`. |
| [LimparFormularios.gs](LimparFormularios.gs) | Limpa campos editáveis da V2.0 com confirmação prévia, sem apagar fórmulas das colunas `C` e `E`, com opção de mover anexos descartados para a lixeira. |

## Como instalar na sua cópia privada (passo a passo)

1. Abra a **sua cópia privada** da planilha V2.0 no Google Planilhas e acesse **Extensões** e depois **Apps Script**.
2. Crie um arquivo de script para cada arquivo `.gs` acima (copiando o conteúdo exato) e um arquivo **HTML** chamado exatamente `UploadSidebar` para [UploadSidebar.html](UploadSidebar.html).
3. Em [ConfiguracaoEMenu.gs](ConfiguracaoEMenu.gs), substitua `'COLE_AQUI_O_ID_DA_PASTA_NO_GOOGLE_DRIVE'` pelo ID da sua pasta privada de comprovantes no Drive.
4. Salve o projeto (`Ctrl + S`), recarregue a planilha e utilize o menu **Simulador de IR V2.0 (Opcional)**.
