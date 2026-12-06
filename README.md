# TempoVivo

Calcule sua idade em meses, semanas, dias, horas e segundos, conversando com a Vivi ou com o Mike.

Site estático: tudo roda no navegador de quem acessa. Nome e data de nascimento não são enviados nem guardados em servidor nenhum.

## Estrutura

```
index.html          página principal
css/style.css       estilos do site
js/app.js           lógica do chat, cálculos e animações
js/tema.js          aplica o tema salvo (claro/escuro) antes da página aparecer
images/favicon.svg  ícone da aba do navegador
.nojekyll           evita o GitHub processar o site sem necessidade
```

## Como publicar de graça no GitHub Pages

1. Crie um repositório **público** em github.com (botão **New**).
2. Clique em **uploading an existing file**, arraste **todos os arquivos e pastas** (já extraídos do zip) e clique em **Commit changes**.
3. Vá em **Settings → Pages**. Em **Branch**, escolha `main` e a pasta `/ (root)`, e clique em **Save**.
4. Em 1 ou 2 minutos o endereço aparece ali: `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`

## Segurança

O `index.html` traz uma política de segurança (CSP) que só aceita scripts e estilos dos arquivos do próprio site, mais as fontes do Google. Ela bloqueia envio de dados para fora, iframes, formulários e scripts injetados. O chat também limita o tamanho do texto e recusa códigos e links.

Criado por Pablo Santos com ajuda do Claude.
