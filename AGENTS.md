# Instruções para agentes — portfólio Ingrid Amorim

## Objetivo do projeto

Este repositório gera o portfólio estático bilíngue de Ingrid Amorim em **português do Brasil (`pt-BR`)** e **espanhol (`es`)**. Toda mudança visível ao visitante deve preservar as duas versões. Não trate o espanhol como uma etapa opcional ou posterior.

## Regra inegociável: conteúdo sempre nos dois idiomas

Para qualquer texto novo, removido ou alterado:

1. Altere a chave correspondente em `locales/pt-BR.json` e `locales/es.json` na mesma mudança.
2. Mantenha exatamente o mesmo conjunto de chaves nos dois arquivos. As chaves são achatadas e usam pontos, por exemplo: `projetoNovo.title`.
3. Escreva uma tradução natural em espanhol; não copie automaticamente o português. Textos dentro das imagens podem continuar em português, mas isso deve estar claro no `alt` espanhol quando for relevante.
4. Após confirmar a tradução, registre a revisão das chaves afetadas:

   ```sh
   npm run translations:review -- chave.um chave.dois
   ```

   Esse comando atualiza `locales/es.review.json`. Ele é uma confirmação humana da revisão em espanhol e deve ser executado somente depois de conferir a tradução.
5. Nunca atualize `es.review.json` manualmente nem use o comando de revisão sem ter revisado o espanhol.

Se uma chave em português mudar, mesmo que a tradução espanhola ainda pareça correta, ela deve ser revisada e registrada de novo. O build bloqueia chaves ausentes, extras, vazias, não utilizadas ou com revisão desatualizada.

## Onde cada tipo de conteúdo vive

- `templates/index.html`: página principal compartilhada.
- `templates/creditos.html`: página de créditos compartilhada.
- `templates/project.html`: modelo compartilhado para páginas próprias de projetos.
- `templates/partials/language-switch.html`: seletor PT/ES compartilhado; preserve-o em todas as páginas.
- `locales/pt-BR.json`: texto-fonte em português.
- `locales/es.json`: versão em espanhol, com as mesmas chaves do português.
- `locales/es.review.json`: registro de revisão das traduções; gerado pelo comando acima.
- `data/site.json`: dados compartilhados, como URLs, nomes de arquivos de imagem, marca e ano. Não coloque texto traduzível aqui.
- `public/assets/`: imagens-fonte do site.
- `public/styles.css` e `public/script.js`: apresentação e comportamento compartilhados.
- `scripts/build.mjs`: geração e validações. Não edite `dist/`, pois é um resultado descartável do build.

## Como adicionar ou alterar um projeto

O layout atual contém dois projetos escritos em `templates/index.html`: `nursery` e `bathroom`. Todo projeto novo deve também ter uma página própria, baseada em `templates/project.html`, mesmo que comece com um conteúdo provisório. A convenção de URL obrigatória é:

- Português: `/projects/<slug>/` (por exemplo, `/projects/studio/`)
- Espanhol: `/es/projects/<slug>/` (por exemplo, `/es/projects/studio/`)

Use um `slug` curto, em minúsculas, sem acentos, espaços ou caracteres especiais. A URL não deve ser traduzida: o mesmo `slug` é usado nos dois idiomas.

Ao adicionar um projeto, faça todas as partes abaixo na mesma alteração:

1. Adicione a imagem otimizada em `public/assets/`.
2. Acrescente em `data/site.json` os dados não traduzíveis necessários: URL de origem e caminho da imagem.
3. Adicione uma entrada de geração em `scripts/build.mjs` usando `templates/project.html`, com os caminhos `projects/<slug>/index.html` e `es/projects/<slug>/index.html`. Não crie páginas manualmente em `dist/`.
4. Acrescente no template a estrutura acessível do projeto, usando `{{ data.nomeDoDado }}` para dados comuns e `{{ t.nomeDoProjeto.campo }}` para cada texto. Preserve a troca de idioma e os links de volta ao portfólio na página própria.
5. Crie todas as chaves do projeto em **ambos** os arquivos de idioma. Para uma página própria, inclua metadados, título, descrição, `alt` de cada imagem, seções e links de retorno; para o cartão na página inicial, normalmente são necessárias `linkLabel`, `imageAlt`, `category`, `title`, `description` e `cta`.
6. Se a origem da imagem precisar aparecer nos créditos, atualize `templates/creditos.html` e crie as respectivas chaves em ambos os idiomas.
7. Revise e registre cada nova ou modificada chave em espanhol.
8. Ajuste CSS, numeração visual, navegação e textos de seção se a quantidade/ordem de projetos mudar.

Use `alt` descritivo e específico para cada imagem. Links externos devem abrir com `target="_blank" rel="noopener noreferrer"`. Preserve largura e altura das imagens para evitar saltos de layout e use `loading="lazy"` em imagens que não sejam a principal do hero.

## Templates, segurança e acessibilidade

- Textos dos idiomas devem ser apenas texto simples; não insira HTML em JSON. O gerador escapa HTML deliberadamente.
- Coloque marcação como `<em>`, quebras e elementos de layout nos templates.
- Use apenas marcadores existentes: `{{ t.chave }}` para traduções e `{{ data.chave }}` para dados comuns. Marcadores desconhecidos interrompem o build.
- Preserve `lang`, `hreflang`, links relativos corretos para PT/ES, o link de pular conteúdo, rótulos acessíveis e a indicação de idioma ativo.
- Não introduza rastreamento, cookies, credenciais ou dependências de execução sem solicitação explícita.

## Identidade visual a preservar

O site tem uma identidade editorial, acolhedora e minimalista, inspirada no trabalho de interiores da Ingrid. Toda alteração visual deve parecer uma continuação desse sistema, não uma nova marca ou um site genérico.

- **Paleta:** fundo areia claro (`#faf5f0`), marrom quente como cor principal (`#66483d`), texto neutro (`#5b5351`), linhas suaves (`#d9d1cb`) e rosé/terracota como acento (`#a56d51` e `#ead4c7`). Evite cores saturadas, preto puro, gradientes decorativos e novos acentos sem necessidade.
- **Tipografia:** títulos, assinatura e trechos em itálico usam a serifada **Cormorant Garamond**; navegação, corpo, rótulos e botões usam **Manrope**. Títulos são leves, amplos e de alto contraste; rótulos em caixa alta têm corpo pequeno e espaçamento generoso entre letras. Não substitua essas famílias nem acrescente fontes sem uma decisão explícita de identidade.
- **Composição:** mantenha bastante respiro, uma grade editorial assimétrica, linhas finas e hierarquia simples. Projetos alternam escala/posição de modo sutil; em telas pequenas, tornam-se uma coluna sem perder legibilidade.
- **Imagens:** priorize fotografias reais de projetos, com luz suave e enquadramentos que destaquem materiais, funcionalidade e aconchego. Preserve a proporção e o recorte intencional; não aplique filtros pesados, molduras, sombras marcadas ou imagens de banco genéricas. Onde houver arte/post do Instagram, use `object-fit: contain` quando necessário para não cortar informação relevante.
- **Interações:** discretas e funcionais: sublinhados, pequeno afastamento de links e zoom leve nas fotos. Respeite `prefers-reduced-motion`; não adicione animações chamativas, carrosséis automáticos ou efeitos que concorram com o conteúdo.
- **Contato:** a área final em rosé (`#ead4c7`) com botão marrom é parte da assinatura da página. Mantenha esse contraste e sua apresentação centralizada.

Antes de encerrar uma mudança visual, confira as versões desktop e mobile em português e espanhol. Garanta contraste suficiente, foco de teclado visível, áreas de toque confortáveis e que textos traduzidos não quebrem a composição.

## Verificação obrigatória antes de concluir

Execute, nesta ordem:

```sh
npm test
npm run build
```

Confirme que o build gera as páginas gerais e cada par de páginas de projeto. Para o projeto Studio, isso inclui `projects/studio/index.html` e `es/projects/studio/index.html`. Se a alteração for visual, abra localmente o conteúdo de `dist/` e confira as duas versões, em especial links, imagens, texto cortado e o seletor de idioma.

## Publicação

O GitHub Actions publica apenas a branch `main` no GitHub Pages. O workflow testa e gera o conteúdo; somente `dist/` é publicado. Inclua arquivos-fonte, traduções e registro de revisão junto com a mudança — nunca tente corrigir diretamente o conteúdo já gerado em `dist/`.
