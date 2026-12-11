# TempoVivo

Descubra quanto tempo você já viveu em anos, meses, semanas, dias, horas e segundos, contando ao vivo, conversando com a Vivi ou com o Mike, com um universo em 3D ao fundo.

Site estático: tudo roda no navegador de quem acessa. Nome e data de nascimento não são enviados nem guardados em servidor nenhum.

## O que tem no site

- **Início**: herói com giroscópio 3D, chat com a Vivi/Mike, anel do próximo aniversário, contador de segundos em rolo (odômetro), totais ao vivo, curiosidades e marcos (10.000 dias, 1 bilhão de segundos…).
- **FAQ**: 12 perguntas frequentes com busca.
- **Sobre**: o que o site faz, como calcula, privacidade e créditos.
- **Chatbot**: calcula sua idade e a de outras pessoas, responde dúvidas sobre o site e entende comandos (`/ajuda`, `/limpar`, `/faq`, `/sobre`, `/inicio`, `/tema`, `/3d`). Nas páginas FAQ e Sobre ele abre num botão flutuante.
- **3D feito à mão**: galáxia desenhada em canvas, cartões que inclinam com o mouse, transições 3D entre páginas e revelação 3D ao rolar. Sem bibliotecas.
- **Celular, tablet e computador**: no celular o menu fica embaixo e o chat abre em tela cheia.
- **Modo leve**: o botão **3D** desliga as animações. O site também reduz as estrelas sozinho em aparelhos lentos e respeita a opção “reduzir movimento”.
- **Tema claro e escuro**.

## Estrutura

```
index.html          as três páginas (Início, FAQ, Sobre)
css/style.css       estilos, animações 3D e layout responsivo
js/fx.js            efeitos 3D: galáxia, inclinação dos cartões, revelação ao rolar
js/app.js           chat, cálculos de data, painel ao vivo e navegação
js/tema.js          aplica o tema e o modo leve salvos antes da página aparecer
images/favicon.svg  ícone da aba do navegador
.nojekyll           evita o GitHub processar o site sem necessidade
```

## Como os cálculos funcionam

- **Anos, meses e dias**: pelo calendário real. Se o dia do nascimento não existe no mês (dia 31, por exemplo), vale o último dia daquele mês. Quem nasceu em 29/02 faz aniversário em 1º de março nos anos comuns.
- **Semanas, dias e horas**: pelo tempo total vivido.
- **Minutos e segundos**: desde a meia-noite do dia do nascimento, no fuso do aparelho.
- Batimentos (70 por minuto) e sono (um terço da vida) são estimativas.

## Como publicar de graça no GitHub Pages

1. No repositório, vá em **Settings → Pages**.
2. Em **Branch**, escolha `main` e a pasta `/ (root)`, e clique em **Save**.
3. Em 1 ou 2 minutos o endereço aparece ali: `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`

## Segurança

O `index.html` traz uma política de segurança (CSP) que só aceita scripts e estilos dos arquivos do próprio site, mais as fontes do Google. Ela bloqueia envio de dados para fora, iframes, formulários e scripts injetados. O chat também limita o tamanho do texto e recusa códigos e links.

## Créditos

Criado por **Pablo Santos**, com a ajuda do **Claude** (Anthropic) e de outras inteligências artificiais.
