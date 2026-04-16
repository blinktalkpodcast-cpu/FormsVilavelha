# Blink Recrutamento Premium

Pacote premium para campanha da Meta com:
- landing page profissional da Blink
- formulário com gravação de leads no Supabase
- painel administrativo com login, filtros e atualização de status
- identidade visual com logo e estética de anúncio pago

## Arquivos principais
- `landing.html` → página da campanha
- `painel.html` → painel de candidatos
- `supabase-schema.sql` → estrutura do banco e políticas
- `js/config.example.js` → modelo das credenciais do Supabase

## Como publicar
1. Crie um projeto no Supabase.
2. Rode o arquivo `supabase-schema.sql` no SQL Editor.
3. Em `Authentication > Users`, crie um usuário admin com e-mail e senha.
4. Renomeie `js/config.example.js` para `js/config.js`.
5. Preencha `SUPABASE_URL` e `SUPABASE_ANON_KEY` com os dados do seu projeto.
6. Em `landing.html` e `painel.html`, troque a linha:
   - `./js/config.example.js`
   por:
   - `./js/config.js`
7. Publique a pasta no Netlify ou Vercel.

## Estrutura recomendada para publicar no Netlify
- Faça upload da pasta inteira `blink-recrutamento-premium`
- Defina `landing.html` como página principal renomeando para `index.html`, se quiser abrir direto a landing ao acessar o domínio

## Sugestão prática
- Renomeie `landing.html` para `index.html`
- Deixe `painel.html` como acesso administrativo
- Use a URL principal na campanha da Meta

## Observações
- O pacote usa o Supabase JS via CDN, então não precisa de build.
- O painel usa login real do Supabase Auth.
- A landing permite inserção pública, mas a leitura e atualização ficam restritas a usuários autenticados.
