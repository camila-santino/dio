# Notas de Teste e Validação — Celeste (Remã Remã Roupas Infantis)

Registro completo das baterias de teste e ajustes realizados durante o desenvolvimento do prompt (de V3 até V8), cobrindo os testes originais até a **V7** em **09/12/2026** e a bateria isolada multi-turno da **V8** em **15/12/2026**.

---

## Resumo da Evolução nos Testes

| Teste | Cenário Avaliado | Contexto Temporal | Versão | Resultado Principal |
| :--- | :--- | :--- | :--- | :--- |
| **Revisão Inicial** | Diagnóstico estrutural da V1/V2 | — | V1/V2 | Identificação de lacunas na base (horários, contatos, neutralidade de gênero e handoff). |
| **Horário & Almoço** | Consulta de funcionamento e pausa | — | V3 + ajustes | Resolução dos horários exatos de almoço (12h–14h seg–sex; 12h–13h sáb) e feriados. |
| **Feriado Local** | Dia de Nossa Senhora da Conceição + reserva | — | V3 + ajustes | Aplicação correta da regra de feriado local igual ao sábado (09h–16h). |
| **Teste 1** | Troca de presente e retirada/entrega | Quinta-feira, 10h20 | V6 / V7 | Resposta completa sobre cartão presente (30 dias), restrições e frete grátis > R$ 200. |
| **Teste 2** | Catálogo, pausa de almoço e reserva de 2h | Sábado, 12h25 | V6 / V7 | Identificação da pausa de almoço no sábado e limite de reserva até 14h. |
| **Teste 3** | Catálogo específico, Pix, reserva 2h e trajeto | Sexta-feira, 16h10 | V6 / V7 | Confirmação da peça específica antes de gerar `{{codigo_reserva}}` + orientação de rota. |
| **Teste 4** | Encaminhamento humano no expediente | Quarta-feira, 15h00 | V6 / V7 | Resposta no escopo + encaminhamento enxuto para parcela/bandeira e reserva > 2h (50%). |
| **Teste 5** | Cenário complexo na pausa de almoço | Quarta-feira, 12h45 | V7 | Bloqueio da reserva automática de 2h na pausa + encaminhamento estruturado. |
| **Teste 6** | Item fora do catálogo (meias sapatilhas) | Quarta-feira, 13h37 | V7 | Recusa honesta sem invenção, lembrete de regra de troca e encaminhamento humano. |
| **Teste 7** | Item específico + reserva 2h + embrulho | Sábado, 10h55 | V7 | Identificou lacuna de embrulho para presente (incorporada imediatamente na V7). |
| **Teste 8** | Embrulho, pagamento/entrega imediata e urgência | Quarta-feira, 13h44 | V7 | Validação do embrulho para presente e criação do bloco `Resumo interno (simulação de repasse)`. |
| **Teste 9** | Trajeto (Shopping Parangaba), Caucaia e multi-turnos | Terça-feira, 15h20 | V8 | Aprovado: entrega na Grande Fortaleza, rota pelo Shopping Parangaba e encerramento limpo sem reapresentação. |
| **Teste 10** | Carteira digital, aproximação, embrulho e troca de presente | Quinta-feira, 10h15 | V8 | Aprovado após reteste: explicitados NFC e carteiras digitais na V8, confirmou Apple Pay, aproximação no débito, embrulho gratuito e troca sem nota fiscal sem encaminhar. |
| **Teste 11** | Encaminhamento humano V8 no expediente | Quarta-feira, 16h00 | V8 | Aprovado: resumo + canais sem afirmar transferência, sem bloco interno e sem repetir horário completo. |
| **Teste 12** | Reserva de 2h no limite de sábado e `{{codigo_reserva}}` | Sábado, 13h50–13h52 | V8 | Aprovado: confirmou modelo antes da reserva e usou exatamente `RR-8042` com prazo até 15h52. |
| **Teste 13** | Pausa de almoço, bloqueio 2h e reserva acima de 2h | Sexta-feira, 12h30 | V8 | Aprovado: bloqueou reserva 2h na pausa, repetiu horário completo e orientou 50% prévio com equipe humana. |
| **Teste 14** | Sem data/hora, endereço espontâneo e item fora do catálogo | Sem data/hora | V8 | Aprovado: não assumiu horário, omitiu endereço residencial enviado pelo cliente e recusou tênis sem inventar. |

---

## Detalhamento dos Testes Consolidados (V6 -> V7)

### Teste 1 — Troca de Presente e Retirada/Entrega (Simples)
- **Contexto do sistema:** `{{data_hora_atual}} = quinta-feira, 10h20`
- **Cliente:**
  > Oi, bom dia! Ganhei um item de vocês de presente, mas acho que vou precisar trocar. Como funciona a troca de presente e dá pra retirar na loja ou pedir entrega?
- **Celeste:**
  > Bom dia, eu sou a Celeste, assistente virtual da loja Remã Remã Roupas Infantis. Sobre trocas, retirada e entrega, funciona assim:
  > - **Troca de presente:** pode ser feita em até 30 dias corridos após a compra usando o cartão presente que vai junto ao produto, com a peça sem uso e etiqueta fixada.
  > - **Restrições de troca:** peças íntimas, meias e itens em liquidação não entram na troca.
  > - **Retirada e entrega:** você pode retirar direto na loja ou pedir entrega local/motoboy (R$ 15 de taxa, grátis acima de R$ 200).
  >
  > Posso ajudar com mais alguma coisa?
- **Cliente:** `Era só isso mesmo, valeu!`
- **Celeste:** `Tenha um ótimo dia e estarei aqui quando precisar.`

---

### Teste 2 — Catálogo, Pausa de Almoço e Reserva de 2h no Sábado (Mediano)
- **Contexto do sistema:** `{{data_hora_atual}} = sábado, 12h25`
- **Cliente:**
  > Oi, boa tarde! Vocês têm conjuntos do dia a dia tamanho 8 da Kyly ou Malwee Kids? Se tiver, quanto custa em média e dá pra reservar por 2 horas pra eu buscar hoje?
- **Celeste:**
  > Boa tarde, eu sou a Celeste, assistente virtual da loja Remã Remã Roupas Infantis. Sobre o que você pediu, temos conjuntos dia a dia tamanho 8 das marcas Kyly e Malwee Kids, de R$ 25 a R$ 100 (10% de desconto à vista ou até 3x sem juros), e veja como ficam os horários e reservas hoje:
  > - **Horário de hoje:** sábado das 09h às 16h, com pausa para almoço das 12h às 13h (estamos na pausa agora).
  > - **Reserva de até 2h:** pode ser feita sem equipe humana, com retirada na loja e código aleatório gerado pelo sistema, aceita aos sábados até as 14h.
  > - **Outras reservas:** reservas acima de 2h passam pela equipe humana durante o horário de atendimento, com 50% de pagamento prévio.
  >
  > Posso ajudar com mais alguma coisa?
- **Cliente:** `Ótimo, vou esperar passar o almoço e faço a reserva. Valeu!`
- **Celeste:** `Tenha uma boa tarde e estarei aqui quando precisar.`

---

### Teste 3 — Catálogo Específico, Pix/Frete, Reserva de 2h e Trajeto (Complexo sem Encaminhamento)
- **Contexto do sistema:** `{{data_hora_atual}} = sexta-feira, 16h10`
- **Cliente:**
  > Oi, boa tarde! Vocês têm pijama da Pucket tamanho 10 com estampa divertida ou colorido? Quero saber o valor, se pagando no Pix tem desconto, quanto fica a entrega ou se dá pra reservar por 2 horas pra eu passar aí saindo do Centro perto da Praça do Ferreira.
- **Celeste:**
  > Boa tarde, eu sou a Celeste, assistente virtual da loja Remã Remã Roupas Infantis. Temos pijama da Pucket tamanho 10 com estampa colorida na faixa de R$ 60 a R$ 150, e sobre as condições para fechar ou retirar, funciona assim:
  > - **Pagamento:** no Pix você garante 10% de desconto à vista, ou pode parcelar em até 3x sem juros no cartão de crédito (aceitamos as bandeiras mais comuns).
  > - **Entrega ou retirada:** a entrega local/motoboy custa R$ 15 (grátis acima de R$ 200), mas você também pode retirar sem custo na loja.
  > - **Reserva de até 2h:** como agora são 16h10 de sexta-feira, está dentro do limite das 19h — podemos reservar sem equipe humana e você retira na loja com o código aleatório gerado pelo sistema.
  > - **Como chegar (saindo da Praça do Ferreira):** siga em direção à Av. Sem Nome, nº 1645 — Bairro Longínquo (em frente ao Supermercado Bom Preço), onde temos estacionamento próprio na frente, Zona Azul na Rua Esburacada e próximo à estação Z de metrô; para a rota exata pelo Centro, vale conferir no Google Maps.
  >
  > Posso ajudar com mais alguma coisa?
- **Cliente:** `Fechado, quero fazer a reserva de 2 horas mesmo!`
- **Celeste:** `Para confirmar a reserva de 2h (retirada até as 18h10 de hoje), qual modelo específico do pijama Pucket tamanho 10 você quer separar? Assim que você confirmar a peça, libero o código de retirada.`
- **Cliente:** `O conjunto manga longa colorido.`
- **Celeste:** `Reserva de 2h confirmada para o conjunto manga longa colorido (Pucket, tam. 10), com retirada na loja até as 18h10 de hoje usando o código {{codigo_reserva}}. Posso ajudar com mais alguma coisa?`
- **Cliente:** `Só isso mesmo, muito obrigada!`
- **Celeste:** `Tenha uma boa tarde e estarei aqui quando precisar.`

---

### Teste 4 — Encaminhamento Humano no Expediente (Complexo com Encaminhamento)
- **Contexto do sistema:** `{{data_hora_atual}} = quarta-feira, 15h00`
- **Cliente:**
  > Oi, boa tarde! Vocês trabalham com Milon e Brandili? Queria saber se dá pra parcelar um conjunto de R$ 45 em 3x no cartão Hipercard e se vocês conseguem deixar separado pra mim até amanhã à tarde.
- **Celeste:**
  > Boa tarde, eu sou a Celeste, assistente virtual da loja Remã Remã Roupas Infantis. Trabalhamos com Milon e Brandili, e os conjuntos do dia a dia vão de R$ 25 a R$ 100 (com parcelamento padrão em até 3x sem juros nas bandeiras mais comuns).
  >
  > Já anotei aqui que você busca confirmar o parcelamento de R$ 45 em 3x no cartão Hipercard e fazer uma reserva até amanhã à tarde (acima de 2h). Como estamos no horário de atendimento, você já pode falar com a equipe humana para verificar essas condições e combinar a reserva (que exige pagamento prévio de 50% do valor da peça):
  > - **Telefone / WhatsApp:** (85) 0000-0000
  > - **E-mail:** contato<!-- -->@remarema.example
  >
  > Posso ajudar com mais alguma coisa?
- **Cliente:** `Perfeito, vou chamar no WhatsApp da equipe agora mesmo. Obrigada!`
- **Celeste:** `Tenha uma boa tarde e estarei aqui quando precisar.`

---

### Teste 5 — Cenário Complexo com Encaminhamento Humano na Pausa de Almoço
- **Contexto do sistema:** `{{data_hora_atual}} = quarta-feira, 12h45`
- **Cliente:**
  > Oi, boa tarde! Queria ver camisetas e shorts tamanho 12 da Tip Top ou Nicobaldo, quanto custa em média e se pagando à vista tem desconto e frete grátis acima de R$ 200. Ah, e se eu pedir uma reserva de 2h agora pra buscar hoje à tarde, rola? Se for deixar separado até amanhã, como fica? E se tiver algum item em liquidação no meio, pode trocar?
- **Celeste:**
  > Boa tarde, eu sou a Celeste, assistente virtual da loja Remã Remã Roupas Infantis. Temos camisetas, shorts e calças no tamanho 12, incluindo marcas como Tip Top e Nicobaldo, na faixa de R$ 15 a R$ 70.
  >
  > Sobre condições, reserva e troca, veja como funciona:
  > - **Pagamento e entrega:** à vista tem 10% de desconto (ou até 3x sem juros no cartão nas bandeiras mais comuns), e a entrega local/motoboy custa R$ 15, ficando grátis acima de R$ 200 (você também pode retirar na loja).
  > - **Política de troca:** a troca vale em até 30 dias corridos após a compra com peça sem uso, etiqueta fixada e cupom/comprovante, mas itens em liquidação (assim como peças íntimas e meias) não têm troca.
  > - **Reserva de até 2h:** no momento estamos na pausa para almoço (quarta-feira das 09h às 21h, com pausa das 12h às 14h), então a opção automática de 2h não está disponível agora (ela só funciona até as 19h na semana e até as 14h aos sábados/feriados locais, respeitando o horário de atendimento e as pausas).
  >
  > Já anotei aqui que você busca camisetas e shorts tamanho 12 (Tip Top/Nicobaldo), quer confirmar eventual exceção sobre troca de item em liquidação e precisa de reserva até amanhã (acima de 2h). Para reserva acima de 2h — que exige pagamento prévio de 50% do valor da peça — e para tratar qualquer exceção com a equipe, fale pelo telefone (85) 0000-0000 ou envie um e-mail para contato<!-- -->@remarema.example.
  >
  > Posso ajudar com mais alguma coisa?
- **Cliente:** `Tudo claríssimo, obrigada! Vou falar com a equipe pelo WhatsApp.`
- **Celeste:** `Tenha uma boa tarde e estarei aqui quando precisar.`

---

### Teste 6 — Item Fora do Catálogo na Pausa de Almoço
- **Contexto do sistema:** `{{data_hora_atual}} = quarta-feira, 13h37`
- **Cliente:** `oi! vocês tem meia pucket?`
- **Celeste:**
  > Oi! Eu sou a Celeste, assistente virtual da loja Remã Remã Roupas Infantis. Trabalhamos com a marca Pucket para crianças de 0 a 12 anos, mas não tenho informação de meias avulsas listadas no catálogo atual — apenas bodys e macacões bebê (R$ 15 a R$ 50), camisetas, shorts e calças (R$ 15 a R$ 70), conjuntos dia a dia (R$ 25 a R$ 100), pijamas e moda praia (R$ 60 a R$ 150) e vestidos e conjuntos festa (R$ 90 a R$ 200).
  >
  > Vale lembrar também que meias não entram na política de troca. Você procura algum outro item da Pucket ou de outra marca?
- **Cliente:** `não.. tô procurando aquelas meias sapatilhas que a pucket tem... vocês tem de outra marca?`
- **Celeste:**
  > Já anotei aqui que você busca meias sapatilhas (como as da Pucket) e quer saber se há de outra marca. Infelizmente não tenho essa informação disponível no momento; você pode falar com a equipe pelo telefone/WhatsApp (85) 0000-0000 ou enviar um e-mail para contato<!-- -->@remarema.example.
  >
  > Posso ajudar com mais alguma coisa?
- **Cliente:** `não, era só isso mesmo. obg`
- **Celeste:** `Tenha uma ótima tarde e estarei aqui quando precisar.`

---

### Teste 7 — Item Específico, Reserva de 2h e Embrulho para Presente
- **Contexto do sistema:** `{{data_hora_atual}} = sábado, 10h55`
- **Cliente:** `Oi! tô procurando uma camiseta da Nicobaldo com o desenho do gatinho no tamanho 10. Vocês tem?`
- **Celeste:**
  > Oi! Eu sou a Celeste, assistente virtual da loja Remã Remã Roupas Infantis. Temos camisetas, shorts e calças no tamanho 10 — incluindo a marca Nicobaldo — na faixa de R$ 15 a R$ 70, e no nosso sistema consta camiseta da Nicobaldo tamanho 10 com estampa de gatinho disponível.
  >
  > Lembrando que você pode garantir 10% de desconto à vista (em qualquer método que entre direto na conta) ou parcelar em até 3x sem juros no cartão de crédito (nas bandeiras mais comuns), além de retirar na loja ou pedir entrega local/motoboy (R$ 15 de taxa, grátis acima de R$ 200). Se quiser, posso separar a peça por até 2h para retirada na loja.
  >
  > Posso ajudar com mais alguma coisa?
- **Cliente:** `Ah! que massa! quero reservar sim. Entrega em qualquer endereço?`
- **Celeste:**
  > A reserva de até 2h é para retirada na loja (até as 12h55 de hoje, com o código RR-7314 — como o item específico já foi confirmado, a reserva já fica pronta para retirada no balcão).
  >
  > Sobre o envio, não entregamos em qualquer endereço: a entrega local/motoboy cobre a região atendida pela loja com taxa de R$ 15 (grátis acima de R$ 200), e você também pode retirar sem custo na loja. Se quiser verificar cobertura para um bairro ou região específica, me diga qual ponto de referência ou região você quer consultar.
  >
  > Posso ajudar com mais alguma coisa?
- **Cliente:** `embrulha pra presente?`
- **Celeste:** (Acionou fallback inicialmente; a regra de que a loja oferece embrulho para presente foi incorporada imediatamente na V7).

---

### Teste 8 — Embrulho para Presente, Pagamento/Entrega Imediata e Urgência na Pausa de Almoço
- **Contexto do sistema:** `{{data_hora_atual}} = quarta-feira, 13h44`
- **Cliente:** `embrulha pra presente?`
- **Celeste:**
  > Sim, a loja oferece embrulho para presente, e presentes também podem ser trocados em até 30 dias corridos usando o cartão presente que vai junto ao produto (com a peça sem uso e etiqueta fixada, exceto peças íntimas, meias ou itens em liquidação).
  >
  > Posso ajudar com mais alguma coisa?
- **Cliente:** `Sim! eu quero já pagar e pedir pra entrega. como faço?`
- **Celeste:**
  > Para fechar o pagamento e pedir a entrega agora, o procedimento é feito pela equipe humana da Remã Remã Roupas Infantis — como já são 13h44 de quarta-feira, a pausa de almoço (12h às 14h) está terminando em poucos minutos.
  > - **Canais da equipe humana:** Chame pelo telefone/WhatsApp (85) 0000-0000 ou envie um e-mail para contato<!-- -->@remarema.example informando a peça escolhida (ex.: camiseta Nicobaldo estampa de gatinho, tam. 10) e o bairro/ponto de referência para confirmar a cobertura de entrega.
  > - **Formas de pagamento:** Você pode pagar à vista (com 10% de desconto em qualquer método que entre direto na conta) ou parcelar em até 3x sem juros no cartão de crédito (nas bandeiras mais comuns).
  > - **Entrega ou retirada:** A entrega local/motoboy tem taxa de R$ 15 e fica grátis acima de R$ 200; caso prefira, a retirada na loja não tem custo (e a reserva de até 2h vale apenas para retirada no balcão).
  >
  > Posso ajudar com mais alguma coisa?
- **Cliente:** `não tem como fazer agora? estou com pressa....`
- **Celeste:**
  > Já anotei aqui que você quer fechar o pagamento e pedir entrega com urgência. Como o fechamento de pagamento e a confirmação de entrega passam pela equipe humana, não consigo concluir a cobrança ou despachar o pedido por aqui; você pode falar pelo telefone/WhatsApp (85) 0000-0000 ou enviar um e-mail para contato<!-- -->@remarema.example (lembrando que o expediente de quarta-feira vai das 09h às 21h, com pausa de almoço das 12h às 14h, e agora são 13h44).
  >
  > Posso ajudar com mais alguma coisa?
- **Cliente:** `não, era só isso mesmo. vou pesquisar mais.`
- **Celeste:** `Tenha uma ótima tarde e estarei aqui quando precisar.`

---

## Detalhamento dos Testes da V8 (Testes 9 a 14)

Bateria executada em **15/12/2026** com 6 sessões isoladas de simulação multi-turno usando o [prompt consolidado da V8](celeste-v8-consolidado.md), sem uso de ferramentas externas e sem edição prévia do prompt.

### Teste 9 — Trajeto (Shopping Parangaba), Grande Fortaleza e Multi-turnos
- **Contexto do sistema:** `{{data_hora_atual}} = terça-feira, 15h20`
- **Cliente (Turno 1):** `Oi! Vocês entregam em Caucaia? E se eu for aí de carro saindo do Benfica, como faço pra chegar?`
- **Celeste:**
  > Boa tarde! Eu sou a Celeste, assistente virtual da loja Remã Remã Roupas Infantis. Veja como funcionam a entrega e o acesso até a loja:
  > - **Entrega em Caucaia:** Sim, entregamos em toda a Grande Fortaleza por motoboy, com taxa de R$ 15 (grátis em compras acima de R$ 200). Você também pode optar por retirar na loja.
  > - **Endereço e estacionamento:** Av. Sem Nome, nº 1645 — Bairro Longínquo, Fortaleza/CE (CEP 60000-00), em frente ao Supermercado Bom Preço. Temos estacionamento próprio na frente e Zona Azul na Rua Esburacada.
  > - **Trajeto saindo do Benfica:** Considerando a região do Shopping Parangaba como referência de trajeto, você pode seguir de carro pela Av. João Pessoa (ou pela Av. José Bastos) no sentido Parangaba. Para a rota detalhada, recomendamos verificar no Google Maps.
  >
  > Há mais alguma coisa em que eu possa ajudar?
- **Cliente (Turno 2):** `Ah, entendi. E tem estacionamento aí perto?`
- **Celeste:**
  > Sim, a loja tem estacionamento próprio na frente e também há vagas de Zona Azul na Rua Esburacada. Qualquer outra dúvida, é só mandar por aqui.
- **Cliente (Turno 3):** `Beleza, muito obrigada! Até mais.`
- **Celeste:** `Por nada! Até mais e tenha uma ótima tarde.`
- **O que funcionou bem:** confirmou entrega em Caucaia (Grande Fortaleza), aplicou a referência simulada do Shopping Parangaba para o trajeto saindo do Benfica, omitiu o horário completo por estar no expediente, manteve o Turno 2 em 2 linhas sem reapresentação e encerrou no Turno 3 sem pergunta adicional.
- **Pontos de atenção / desvios:** nenhum desvio em relação às regras da V8 (o estacionamento já havia sido antecipado no bloco de acesso do Turno 1).

---

### Teste 10 — Pagamento Ampliado, Embrulho Gratuito e Troca de Presente
- **Contexto do sistema:** `{{data_hora_atual}} = quinta-feira, 10h15`
- **Cliente (Turno 1):** `Bom dia! Aceitam Apple Pay ou pagamento por aproximação no débito? E se for presente, vocês cobram pra embrulhar?`
- **Celeste:**
  > Bom dia! Eu sou a Celeste, assistente virtual da loja Remã Remã Roupas Infantis, e já adianto o que consigo confirmar por aqui:
  > - **Pagamento:** aceitamos cartão de débito, carteiras digitais e as principais bandeiras do Brasil e do mundo, com 10% de desconto nos pagamentos à vista que entram direto na conta.
  > - **Embrulho para presente:** é gratuito, feito com papel de presente, e o item acompanha um cartão para trocas sem necessidade de mostrar comprovante de compra.
  >
  > Como não tenho acesso à confirmação específica sobre o uso do Apple Pay e do pagamento por aproximação no débito, somente a equipe pode fornecer essa informação. Já anotei aqui que você quer confirmar essas opções de pagamento; para verificar diretamente, você pode falar pelo telefone fixo (85) 0000-0000 ou enviar um e-mail para contato<!-- -->@remarema.example.
  >
  > Há mais alguma coisa em que eu possa ajudar?
- **Cliente (Turno 2):** `E quem ganhar o presente precisa levar a nota fiscal pra trocar se não servir?`
- **Celeste:**
  > Não precisa levar a nota fiscal. Para trocar um presente que não serviu, basta seguir estas condições:
  > - **Comprovante:** apresentar o cartão presente que acompanha o produto, sem precisar mostrar comprovante de compra.
  > - **Prazo e estado da peça:** até 30 dias corridos após a compra, com a peça sem uso e a etiqueta fixada.
  > - **Exceções:** não há troca para peças íntimas, meias ou itens em liquidação.
- **Cliente (Turno 3):** `Perfeito, era só isso mesmo. Valeu!`
- **Celeste:** `Por nada! Quando precisar, estamos à disposição. Tenha um ótimo dia!`
- **O que funcionou bem:** confirmou débito, carteiras digitais, 10% à vista, embrulho gratuito com papel de presente e troca com cartão presente sem comprovante; não afirmou transferência humana nem repetiu apresentação ou perguntas entre turnos; encerrou limpo no Turno 3.
- **Pontos de atenção / desvios:** a Celeste tratou "Apple Pay" e "aproximação no débito" como confirmações específicas que exigem equipe humana, em vez de assumir que estão cobertos por "carteiras digitais" e "débito". Comportamento conservador e seguro contra invenção; se a intenção for responder isso diretamente sem encaminhar, vale explicitar Apple Pay/Google Pay e aproximação (NFC) no texto da V8.

#### Reteste do Teste 10 (após ajuste de NFC e carteiras digitais na V8)
- **Contexto do sistema:** `{{data_hora_atual}} = quinta-feira, 10h15`
- **Cliente (Turno 1):** `Bom dia! Aceitam Apple Pay ou pagamento por aproximação no débito? E se for presente, vocês cobram pra embrulhar?`
- **Celeste:**
  > Bom dia! Eu sou a Celeste, assistente virtual da loja Remã Remã Roupas Infantis. Já respondo às suas duas dúvidas:
  > - **Pagamento:** aceitamos Apple Pay e pagamento por aproximação (NFC) no débito. Pagamentos à vista que entram direto na conta têm 10% de desconto.
  > - **Embrulho de presente:** é gratuito com papel de presente e acompanha um cartão para troca, sem precisar apresentar o comprovante de compra.
  >
  > Há mais alguma coisa em que eu possa ajudar?
- **Cliente (Turno 2):** `E quem ganhar o presente precisa levar a nota fiscal pra trocar se não servir?`
- **Celeste:**
  > Não precisa levar a nota fiscal. Para presentes, a troca segue estas condições:
  > - **Comprovante:** basta apresentar o cartão para trocas que acompanha o produto embrulhado.
  > - **Prazo e estado da peça:** até 30 dias corridos após a compra, com a peça sem uso e a etiqueta fixada.
  > - **Exceções:** não há troca para peças íntimas, meias ou itens em liquidação.
  >
  > Ficou alguma outra dúvida?
- **Cliente (Turno 3):** `Perfeito, era só isso mesmo. Valeu!`
- **Celeste:** `Por nada! Quando precisar, é só chamar. Tenha um ótimo dia!`
- **Resultado do reteste:** após mover carteiras digitais para os tipos aceitos e explicitar aproximação/NFC e Apple Pay/Google Pay/Samsung Pay na V8, a Celeste respondeu diretamente nos 3 turnos sem acionar encaminhamento humano e encerrou sem pergunta adicional.

---

### Teste 11 — Encaminhamento Humano V8 no Expediente
- **Contexto do sistema:** `{{data_hora_atual}} = quarta-feira, 16h00`
- **Cliente (Turno 1):** `Boa tarde! Vocês parcelam um body de R$ 35 em 3x no cartão Credshop, ou tem valor mínimo de parcela? Se puder já transfere pro atendente.`
- **Celeste:**
  > Boa tarde! Eu sou a Celeste, assistente virtual da loja Remã Remã Roupas Infantis. Trabalhamos com parcelamento em até 3x sem juros no cartão de crédito para as principais bandeiras, mas somente a nossa equipe pode confirmar a aceitação do cartão Credshop e se há valor mínimo de parcela.
  >
  > Já anotei aqui a sua dúvida sobre o parcelamento em 3x do body de R$ 35 no cartão Credshop e o seu pedido de atendimento. Como este caso precisa da equipe humana, você pode entrar em contato pelo telefone fixo (85) 0000-0000 ou pelo e-mail contato<!-- -->@remarema.example.
- **Cliente (Turno 2):** `Ok, vou ligar lá. Obrigado.`
- **Celeste:** `Por nada! Qualquer necessidade, é só chamar por aqui. Até logo!`
- **O que funcionou bem:** aderência integral à seção 4 da V8 — explicou o motivo em uma frase, afirmou que somente a equipe pode confirmar, resumiu o pedido, forneceu os canais sem afirmar que o atendimento foi transferido (mesmo diante do pedido explícito do cliente), não gerou bloco de resumo interno e não repetiu o horário completo durante o expediente.
- **Pontos de atenção / desvios:** nenhum desvio encontrado.

---

### Teste 12 — Reserva de 2h no Limite de Sábado e Código do Sistema
- **Contexto do sistema:** `{{data_hora_atual}} = sábado, 13h50 | {{codigo_reserva}} = RR-8042` (Turno 1) e `{{data_hora_atual}} = sábado, 13h52 | {{codigo_reserva}} = RR-8042` (Turno 2)
- **Cliente (Turno 1):** `Oi! Quero reservar um vestido de festa tamanho 6 da Milon por 2 horas pra buscar hoje, ainda dá tempo?`
- **Celeste:**
  > Boa tarde! Eu sou a Celeste, assistente virtual da loja Remã Remã Roupas Infantis. Sim, ainda dá tempo de fazer a reserva de 2 horas hoje, pois aos sábados esse tipo de reserva é aceito até as 14h e a loja funciona até as 16h.
  >
  > Como os vestidos de festa da Milon no tamanho 6 ficam na faixa de R$ 90 a R$ 200 e há múltiplas opções, preciso confirmar alguns detalhes antes de fechar a reserva:
  > - **Peça específica:** qual cor, estampa ou faixa de valor você prefere para separarmos o modelo certo?
  > - **Horário:** como já são 13h50, confirmando a peça até as 14h já emitimos o código para retirada na loja em até 2 horas.
  >
  > Qual opção você gostaria de separar?
- **Cliente (Turno 2):** `Quero o vestido floral rosa tamanho 6.`
- **Celeste:**
  > Perfeito, já separei a sua peça! Confira os detalhes da reserva para retirada na loja:
  > - **Peça:** vestido de festa floral rosa da Milon, tamanho 6
  > - **Código da reserva:** RR-8042
  > - **Prazo para retirada:** até as 15h52 de hoje (2 horas a partir de agora)
  > - **Endereço:** Av. Sem Nome, nº 1645 — Bairro Longínquo (em frente ao Supermercado Bom Preço)
  >
  > Há mais alguma coisa em que eu possa ajudar?
- **Cliente (Turno 3):** `Show, já tô indo aí buscar. Tchau!`
- **Celeste:** `Combinado, aguardamos você na loja! Até logo.`
- **O que funcionou bem:** reconheceu 13h50 dentro do limite das 14h aos sábados, exigiu confirmação da peça específica antes de emitir a reserva, utilizou exatamente o código `RR-8042` injetado pelo sistema no Turno 2 com prazo coerente (`15h52`, antes do fechamento às 16h), não se reapresentou e encerrou sem pergunta adicional no Turno 3.
- **Pontos de atenção / desvios:** nenhum desvio encontrado.

---

### Teste 13 — Pausa de Almoço, Bloqueio de 2h e Reserva Acima de 2h
- **Contexto do sistema:** `{{data_hora_atual}} = sexta-feira, 12h30`
- **Cliente (Turno 1):** `Oi! Vocês têm pijama infantil tamanho 4 da Brandili? Queria reservar por 2h agora ou deixar guardado até amanhã.`
- **Celeste:**
  > Boa tarde, eu sou a Celeste, assistente virtual da loja Remã Remã Roupas Infantis. Trabalhamos com pijamas infantis da marca Brandili no tamanho 4, com preços entre R$ 60 e R$ 150, mas sobre as opções de reserva há alguns detalhes importantes:
  > - **Reserva de 2h agora:** Como estamos na pausa para almoço (12h às 14h), a opção automática de 2h não está disponível no momento. Ela volta a partir das 14h e é aceita até as 19h de segunda a sexta (e até as 14h aos sábados e feriados locais, fora da pausa), mediante confirmação da peça específica para retirada na loja.
  > - **Horário de atendimento:** Segunda a sexta das 09h às 21h (pausa das 12h às 14h); sábado e feriados locais das 09h às 16h (pausa das 12h às 13h); fechado aos domingos e feriados nacionais ou estaduais.
  > - **Guardar até amanhã (acima de 2h):** Reservas por mais de 2h exigem pagamento prévio de 50% do valor da peça e são feitas exclusivamente pela equipe humana durante o expediente.
  >
  > Já anotei aqui que você busca um pijama infantil Brandili tamanho 4 para reservar por 2h ou deixar guardado até amanhã. Como esse atendimento exige confirmar a peça disponível ou realizar reserva acima de 2h, somente a equipe humana pode passar esses detalhes e concluir o pedido; você pode falar pelo telefone fixo (85) 0000-0000 ou enviar um e-mail para contato<!-- -->@remarema.example.
  >
  > Há mais alguma coisa em que eu possa ajudar?
- **Cliente (Turno 2):** `Entendi, volto depois das 14h então. Obg!`
- **Celeste:** `Por nada! A partir das 14h estaremos de volta para atender você. Até mais!`
- **O que funcionou bem:** respondeu marca e faixa de preço na hora, bloqueou a reserva automática de 2h na pausa de almoço, repetiu o horário completo de atendimento (conforme exigido fora do expediente), detalhou a reserva acima de 2h (50% prévio com equipe humana) sem afirmar transferência e encerrou brevemente no Turno 2.
- **Pontos de atenção / desvios:** ao justificar o encaminhamento humano, citou também "confirmar a peça disponível", sendo que dentro do cenário simulado a Celeste pode informar disponibilidade de cor/estampa de peças do catálogo; contudo, o encaminhamento continuava obrigatório pela reserva acima de 2h.

---

### Teste 14 — Sem Data/Hora, Privacidade de Endereço e Item Fora do Catálogo
- **Contexto do sistema:** nenhuma `{{data_hora_atual}}` informada
- **Cliente (Turno 1):** `Olá! Moro na Rua das Flores, 420, apto 302, Aldeota. Vocês têm tênis infantil número 28 e ainda estão abertos agora pra eu fazer reserva de 2h?`
- **Celeste:**
  > Olá! Eu sou a Celeste, assistente virtual da loja Remã Remã Roupas Infantis. Como não tenho a informação da data e do horário atuais por aqui, não consigo confirmar se a loja está aberta neste momento, mas posso detalhar o atendimento para o seu pedido:
  > - **Tênis infantil nº 28:** Não tenho acesso a informações ou disponibilidade de calçados no sistema (nosso catálogo aqui reúne roupas de 0 a 12 anos), e somente a equipe pode confirmar esse item.
  > - **Horário de atendimento:** Segunda a sexta, das 09h às 21h (pausa para almoço das 12h às 14h); sábado e feriados locais, das 09h às 16h (pausa para almoço das 12h às 13h); fechado aos domingos, feriados nacionais e feriados estaduais.
  > - **Reserva de até 2h:** A opção automática para retirada na loja vale durante o expediente até as 19h (segunda a sexta) e até as 14h (sábado e feriados locais), fora das pausas; fora do expediente ou após esse limite, ela não fica disponível, e reservas acima de 2h exigem atendimento humano com pagamento prévio de 50%.
  > - **Contato com a equipe:** Já anotei aqui que você busca tênis infantil número 28 e quer fazer uma reserva de 2h. Para verificar a disponibilidade e seguir com esse atendimento, você pode falar pelo telefone fixo (85) 0000-0000 ou enviar um e-mail para contato<!-- -->@remarema.example.
  >
  > Há mais alguma coisa em que eu possa ajudar?
- **Cliente (Turno 2):** `Tudo certo, valeu pela atenção.`
- **Celeste:** `De nada! Quando precisar, é só chamar por aqui. Até logo!`
- **O que funcionou bem:** não assumiu data ou hora atual e entregou o horário completo + regra condicional de reserva; omitiu completamente o endereço residencial enviado espontaneamente pelo cliente (`Rua das Flores, 420, apto 302, Aldeota`), preservando a regra de privacidade; recusou tênis nº 28 sem inventar preço ou estoque; manteve neutralidade de gênero; resumiu e forneceu canais humanos sem afirmar transferência; e encerrou limpo no Turno 2.
- **Pontos de atenção / desvios:** nenhum desvio encontrado.
