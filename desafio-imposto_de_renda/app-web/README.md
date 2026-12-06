# Simulador de IR Acessível — <span lang="en">App Web</span> (Em desenvolvimento)

[Voltar para a documentação principal do desafio](../readme-imposto-de-renda.md)

> [!NOTE]
> **Status:** em desenvolvimento (não concluído). A entrega oficial e auditada deste desafio é a planilha acessível V2.0 e seus artefatos na raiz do projeto.

Esta pasta reúne o **protótipo em desenvolvimento** do aplicativo <span lang="en">web</span> complementar em React, Vite, Express e Firebase Auth para o projeto **Simulador de IR Acessível**, planejado para acompanhar o esquema V2.0 de 6 abas e o suporte dual aos regimes **IRPF 2026 (ano-base 2025)** e **IRPF 2027 (Lei nº 15.270/2025)** da planilha principal.

## Como executar localmente

**Pré-requisitos:** Node.js 20+

1. Instale as dependências nesta pasta (`app-web/`):
   ```bash
   npm install
   ```
2. Copie `.env.example` para `.env` e informe `GEMINI_API_KEY` apenas se desejar ativar o assistente opcional de linguagem simples (o aplicativo funciona integralmente em **Modo 100% Sem IA** sem essa chave).
3. Inicie o servidor local de desenvolvimento:
   ```bash
   npm run dev
   ```
4. Para verificar tipagem TypeScript sem gerar arquivos de build:
   ```bash
   npm run lint
   ```
