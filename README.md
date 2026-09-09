# Ingrid Amorim — portfólio de interiores

Primeira versão em HTML, CSS e JavaScript, sem dependências de build. Layout responsivo, menu para celular, projetos com links para as publicações originais, apresentação e contato pelo Instagram.

## Visualizar localmente

Na pasta do projeto, execute `python3 -m http.server 8000 --bind 127.0.0.1` e abra http://127.0.0.1:8000.

## Publicar no GitHub Pages

Após enviar os arquivos para a branch `main`, selecione **Settings → Pages → Deploy from a branch → main → / (root)** no repositório. O endereço esperado é https://amorimik.github.io/ após a publicação concluir. O Pages já está ativo e publica automaticamente os envios para `main`. O arquivo `.nojekyll` permite servir os arquivos estáticos diretamente.

## Conteúdo e identidade

A proposta usa areia, rosé e marrom, inspirados nas peças do Instagram, e tipografia serifada. Os textos de apresentação e projetos foram adaptados de publicações consultadas com a sessão autorizada pelo usuário. Não foram inventados prêmios, formação em design, tempo de experiência, localização ou serviços com preços e condições.

- `assets/quarto-miguel.jpg`: capa do projeto do quarto do Miguel; fonte: https://www.instagram.com/ingrid_a_amorim/reel/DPXH3RdAVIl/
- `assets/lavabo.jpg`: primeira imagem do carrossel do lavabo; fonte: https://www.instagram.com/ingrid_a_amorim/p/DQuyP0Yklh4/
- `assets/ingrid-apresentacao.jpg`: peça de apresentação com retrato e marca; fonte: https://www.instagram.com/ingrid_a_amorim/p/CivkTlquDSj/
- Abordagem de trabalho: https://www.instagram.com/ingrid_a_amorim/p/DVKB7NzkluL/
- Transformação de dois banheiros: https://www.instagram.com/ingrid_a_amorim/reel/DQNIfazkoTM/

As imagens são locais, sem dependência dos endereços temporários do Instagram. Não há credenciais, cookies, embeds ou ferramentas de rastreamento no site. As fontes são carregadas pelo Google Fonts, com alternativas locais de sistema. Os visitantes não precisam de login para visualizar o portfólio; os links externos podem exigir login no Instagram.

Os créditos também estão em `creditos.html`. A seleção e o texto são uma proposta inicial para avaliação da designer. Para evoluir, substituir peças com textos sobrepostos por fotografias originais em alta resolução e adicionar os demais projetos escolhidos por ela.

## Editar

Conteúdo: `index.html`. Identidade e layout: `styles.css`. Menu e ano do rodapé: `script.js`.

## Idiomas

- Português: `/` (`index.html` e `creditos.html`).
- Espanhol: `/es/` (`es/index.html` e `es/creditos.html`).

O seletor PT / ES é manual e funciona mesmo sem JavaScript. Não há detecção automática nem preferência salva; o idioma é definido pela página aberta. Navegar para os créditos e retornar mantém o idioma. As duas versões compartilham CSS, JavaScript e imagens. Ao atualizar conteúdo, revise os HTMLs dos dois idiomas. Textos incorporados às imagens originais do Instagram permanecem em português.
