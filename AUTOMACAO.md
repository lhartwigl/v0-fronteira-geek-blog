# Automação editorial do Fronteira Geek (Gemini API)

## Comportamento preparado

- Escrita manual e publicação pelo painel continuam disponíveis.
- O botão **Gerar com IA** pesquisa o tema no Google via **Google Search Grounding**, gera o texto estruturado em português com a **API do Gemini** e preenche o editor. Ele não salva nem publica sozinho. As fontes ficam visíveis no artigo.
- Dois agendamentos geram e publicam uma matéria por execução, às 09h e 18h de Brasília, alternando entre todas as categorias existentes.
- O computador pode ficar desligado: os agendamentos rodam na hospedagem, após a publicação desta versão e ativação.
- O painel possui a página **Automação**, com situação, modelo Gemini configurado, checklist de ativação, horários, autor e histórico das execuções (incluindo o motivo de eventuais falhas ou execuções ignoradas).

A meta é duas matérias diárias. Indisponibilidade da API, limite de cota, ausência de notícia verificável na busca ou falha do banco podem impedir uma publicação. Nessas situações a execução é registrada, sem inventar uma notícia para preencher o horário. O disparo do plano Hobby da Vercel pode ocorrer dentro da hora programada; não há garantia do minuto exato.

## Chave usada

Esta implementação usa a **API do Gemini** diretamente (`https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent`), autenticada pelo cabeçalho `x-goog-api-key`. Crie uma chave no Google AI Studio em https://aistudio.google.com/apikey e coloque-a em **GEMINI_API_KEY**, tanto na configuração local quanto no ambiente de produção da Vercel.

**AI_GATEWAY_API_KEY não é utilizada por esta implementação.** A chave fica apenas no servidor do blog (nunca é exposta ao navegador ou enviada em query string).

O modelo padrão configurável é `gemini-3.5-flash-lite` (via `GEMINI_EDITORIAL_MODEL`), compatível com **Grounding with Google Search** (`tools: [{ google_search: {} }]`) e **Structured Outputs** (`responseMimeType: "application/json"` + `responseJsonSchema`). Também pode ser trocado por outro modelo Gemini compatível, como `gemini-3.8-flash`. Cada geração faz uma chamada de pesquisa com busca no Google e outra de redação estruturada. É recomendável acompanhar o consumo real e os limites de cota/cobrança no Google AI Studio.

Referências: https://aistudio.google.com/docs/google-search e https://aistudio.google.com/docs/structured-output

## Configuração necessária

1. Configure **DATABASE_URL** com a conexão existente. Para testes de escrita, use uma cópia do banco.
2. Mantenha **SESSION_SECRET** já configurado, com pelo menos 32 caracteres. A integração preserva as sessões e permissões atuais de administrador e autor.
3. Configure **GEMINI_API_KEY** com a chave real do Google AI Studio e mantenha **GEMINI_EDITORIAL_MODEL=gemini-3.5-flash-lite** (ou outro modelo Gemini compatível com Google Search Grounding e Structured Outputs).
4. Mantenha **BLOB_READ_WRITE_TOKEN** para uploads manuais de imagens. A automação não gera imagens nem copia imagens de fontes; as novas matérias usam a apresentação sem imagem já existente no site.
5. Execute **scripts/007-create-editorial-runs.sql** no banco do site (se ainda não foi aplicado). Esse script adiciona a tabela `editorial_runs` com histórico e travas contra duplicação; não modifica as matérias existentes.
6. Defina **AUTOMATION_AUTHOR_ID** como o ID do usuário `ADMIN` que deve assinar as matérias automáticas. Consulte os administradores com `SELECT id, name FROM users WHERE role = 'ADMIN' ORDER BY id;`.
7. Configure **CRON_SECRET** com outro segredo aleatório de pelo menos 32 caracteres, diferente de `SESSION_SECRET`. A Vercel envia esse segredo para autenticar cada disparo.
8. Mantenha **AUTOMATION_ENABLED=false** enquanto testa a geração manual no painel. Na produção, use **NEXT_PUBLIC_SITE_URL=https://www.fronteirageek.com**.

A página **Automação** é exclusiva de administradores e exibe um checklist indicando o que falta configurar, sem jamais expor as chaves. Administradores e autores podem preencher seus editores com o botão **Gerar com IA**; gerar um texto não concede ao autor permissão de publicação. O endpoint verifica sessão, origem e limite temporário de 10 gerações a cada 15 minutos por usuário e endereço. Publicações automáticas só são permitidas no ambiente de produção da Vercel (`VERCEL_ENV=production`).

Os valores privados vão em `.env.local` e nas configurações da Vercel, nunca no `.env.example`, no GitHub ou no chat.

## Publicar e ativar

1. Após configurar `GEMINI_API_KEY`, teste uma geração manual no editor (`/admin/posts/new`) clicando em **Gerar com IA** e confira se as fontes e o texto são preenchidos corretamente.
2. Envie a versão ao GitHub e acompanhe a compilação na Vercel. Os dois agendamentos estão declarados em `vercel.json`, às 12h e 21h UTC (09h e 18h em `America/Sao_Paulo`).
3. Abra `/admin/automation` na produção e confirme que todos os itens do checklist estão marcados como **Configurado** (exceto a ativação final).
4. Altere **AUTOMATION_ENABLED=true** nas variáveis de ambiente da Vercel e faça um novo deploy para ativar os agendamentos. Para pausar, volte para `false` e implante novamente.

## Falhas e duplicação

Cada data/horário recebe um registro único no banco (`publication_day`, `slot`). Um disparo repetido após publicação não gera um novo texto. A mesma URL principal (`source_url`) e o mesmo título normalizado (`story_key`) não podem ser publicados novamente pela automação. A pesquisa também recebe os últimos 100 títulos dos últimos 30 dias para evitar repetição de pauta.

Falhas transitórias aceitam até três tentativas por data/horário. Uma execução interrompida pode ser retomada após dez minutos, ainda dentro da hora de publicação. Notícias sem base factual suficiente ou sem fontes verificáveis ficam como ignoradas (`skipped`). O painel mostra as últimas vinte execuções com o motivo legível de falhas/ignoras.
