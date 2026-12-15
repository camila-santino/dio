# Celeste — Agente de Atendimento ao Cliente

## Estrutura do repositório

```text
├── readme-sac.md                                    # Visão geral do projeto, arquitetura e instruções de execução/teste
└── recursos/
    └── artefatos/
        ├── celeste-v8-consolidado.md                # Prompt final consolidado (V8) pronto para uso
        ├── base-de-conhecimento-rema-rema.md        # Dados operacionais, catálogo, horários, regras e políticas da loja
        ├── historico-versoes-v1-a-v8.md             # Evolução completa das versões V1 até V8
        └── notas-de-teste-e-validacao.md            # Bateria de testes (Testes 1 a 14, cobrindo V3 a V8) e análises de comportamento
```

Artefatos do projeto:
- [Prompt consolidado da V8](recursos/artefatos/celeste-v8-consolidado.md)
- [Base de conhecimento da loja Remã Remã](recursos/artefatos/base-de-conhecimento-rema-rema.md)
- [Histórico de versões do prompt (V1 a V8)](recursos/artefatos/historico-versoes-v1-a-v8.md)
- [Notas de teste e validação (Testes 1 a 14, cobrindo V3 a V8)](recursos/artefatos/notas-de-teste-e-validacao.md)

---

## Visão geral

Assistente virtual de atendimento via WhatsApp da loja **Remã Remã Roupas Infantis** (Fortaleza/CE), projetada para atender famílias e responsáveis por crianças de 0 a 12 anos.
Nesta atividade, você seguirá algumas etapas simples que, ao final, irão ajudar a **escrever o Prompt que define o comportamento de um Agente de atendimento ao cliente, do que ele resolve sozinho até o que ele nunca deve fazer**.
Este repositório reúne o prompt consolidado atual (**V8**), a base de conhecimento da loja, o histórico de evolução das versões (**V1 a V8**) e os registros completos de testes e validação, estruturados para entrega e versionamento no desafio **Projetando o Prompt de um Agente de Atendimento ao Cliente** (DIO).

---
## Como o Agente Funciona

### 1. Escopo e Cobertura
- **Público:** Famílias e responsáveis por crianças de 0 a 12 anos (bebê, primeiros passos, infantil e juvenil).
- **Catálogo:** Marcas (Brandili, Kyly, Milon, Malwee Kids, Tip Top, Nicobaldo e Pucket), grade de tamanhos (`RN` a `12 anos`) e faixas de preço por categoria.
- **Operação e Políticas:** Horário de funcionamento (incluindo pausas de almoço e feriados locais/estaduais/nacionais), endereço e acesso em Fortaleza/CE (considerando o Shopping Parangaba como referência de trajeto em simulação), meios de pagamento ampliados (Pix, espécie, cartões de débito e crédito com aproximação/NFC nas principais bandeiras e principais carteiras digitais como Apple Pay, Google Pay e Samsung Pay; 10% de desconto à vista ou até 3x sem juros), retirada na loja ou entrega em toda a Grande Fortaleza via motoboy, embrulho gratuito com papel de presente e trocas em até 30 dias corridos (com cartão de troca para presentes sem necessidade de comprovante).
- **Reservas:**
  - **Até 2 horas:** Fluxo automático sem equipe humana, com retirada na loja mediante código único (`{{codigo_reserva}}`), respeitando a janela limite (até 19h seg–sex; até 14h sábados e feriados locais) e as pausas de almoço.
  - **Acima de 2 horas:** Encaminhamento para a equipe humana durante o expediente, mediante pagamento prévio de 50% do valor da peça.

### 2. Variáveis de Contexto
- `{{data_hora_atual}}`: Data e hora injetadas pelo sistema a cada turno para validar se a loja está aberta, em pausa de almoço, fechada ou dentro do limite para reserva automática de 2h.
- `{{codigo_reserva}}`: Código único gerado pelo sistema para identificação na retirada de reservas de até 2h.

### 3. Como Testar em Simulação
1. Abra uma nova sessão de chat na IA de sua preferência e cole o conteúdo do [prompt consolidado da V8](recursos/artefatos/celeste-v8-consolidado.md) como instrução de sistema ou mensagem inicial.
2. Informe o contexto temporal simulado antes da mensagem do cliente (ex.: `Contexto do sistema: {{data_hora_atual}} = quarta-feira, 12h45`).
3. Envie mensagens como cliente turno a turno para validar o fluxo de conversa, as regras de horário/pausa/encerramento e o encaminhamento humano (resumo do registro e canais sem afirmar que o atendimento já foi transferido).

---

## Autoria e Contexto
- **Autora:** Camila Santino
- **Data:** Dezembro de 2026
- **Atividade:** Projetando o Prompt de um Agente de Atendimento ao Cliente (DIO)
