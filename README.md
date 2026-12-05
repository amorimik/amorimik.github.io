# Ingrid Amorim — portfólio de interiores

Site bilíngue estático, publicado em https://amorimik.github.io/. Um único conjunto de templates gera português e espanhol. A seleção PT / ES é manual e funciona sem JavaScript.

## Estrutura

- `templates/index.html`: página principal compartilhada.
- `templates/creditos.html`: créditos compartilhados.
- `templates/partials/language-switch.html`: seletor de idioma compartilhado.
- `locales/pt-BR.json`: textos em português, idioma de referência.
- `locales/es.json`: traduções em espanhol com as mesmas chaves.
- `locales/es.review.json`: hashes dos textos em português revisados para espanhol.
- `data/site.json`: nomes, imagens, links e dados comuns aos idiomas.
- `public/`: CSS, JavaScript, imagens e `.nojekyll`.
- `scripts/`: geração e registro de revisão das traduções.
- `dist/`: resultado gerado, ignorado pelo Git. Não editar.

## Desenvolvimento

Requer Node.js 22 ou superior. Não há dependências externas nem instalação necessária.

```sh
npm test
npm run build
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Abra http://127.0.0.1:8000/ ou http://127.0.0.1:8000/es/. O `npm run build` também atualiza, quando possível, a avaliação e a quantidade de avaliações do Studio a partir do Airbnb. Se a consulta falhar, são mantidos os últimos valores registrados. Execute o build novamente após editar os arquivos de origem; não há recarregamento automático.

## Alterar textos e revisar traduções

1. Edite a chave em `locales/pt-BR.json` e sua tradução em `locales/es.json`.
2. Depois de conferir a tradução, registre explicitamente quais chaves revisou:

```sh
npm run translations:review -- hero.description about.bio
```

3. Execute `npm test` e `npm run build`.
4. Envie os arquivos de origem e o registro de revisão no mesmo commit.

O registro guarda um SHA-256 por texto de origem. Quando o português muda, o build exige nova revisão do espanhol, mesmo que a chave já exista. Se a tradução continuar adequada, ela pode ser mantida e a revisão registrada. O registro é uma confirmação humana, não uma avaliação automática da qualidade da tradução; não deve ser atualizado automaticamente no CI.

Para adicionar conteúdo, crie a mesma chave nos dois arquivos, use `{{ t.nova.chave }}` no template e registre a revisão. Para remover conteúdo, remova a chave de ambos os idiomas, do registro de revisão e do template. Chaves ausentes, extras, vazias, não utilizadas ou sem revisão atual impedem a publicação. Marcadores desconhecidos também causam erro.

Traduções contêm apenas texto. O gerador escapa caracteres HTML, inclusive em atributos; tags como `<em>` e `<br>` ficam nos templates. Os dados compartilhados usam `{{ data.nurseryUrl }}`, por exemplo. Caminhos relativos e estado ativo do seletor são calculados na geração.

## Publicação

Em **Settings → Pages → Build and deployment → Source**, use **GitHub Actions**.

O workflow `.github/workflows/pages.yml` executa testes e geração em pull requests e envios para `main`. Só a branch `main` publica. É possível executar manualmente pela aba Actions. Apenas `dist/` é enviado ao Pages; templates, traduções, scripts e registro de revisão não fazem parte do site publicado. Uma falha de validação impede o deploy e mantém a última versão publicada.

## Conteúdo e fontes

A identidade usa areia, rosé e marrom, inspirados nas publicações de Ingrid, e tipografia serifada. Textos e imagens foram selecionados de seu perfil; a seleção permanece uma proposta inicial para avaliação da designer.

- Quarto do Miguel: https://www.instagram.com/ingrid_a_amorim/reel/DPXH3RdAVIl/
- Lavabo acessível: https://www.instagram.com/ingrid_a_amorim/p/DQuyP0Yklh4/
- Antes e depois do lavabo: https://www.instagram.com/ingrid_a_amorim/reel/DQNIfazkoTM/
- Apresentação: https://www.instagram.com/ingrid_a_amorim/p/CivkTlquDSj/
- Abordagem profissional: https://www.instagram.com/ingrid_a_amorim/p/DVKB7NzkluL/

As imagens ficam em `public/assets/`. Textos incorporados às imagens permanecem em português. As fontes são carregadas pelo Google Fonts, com alternativas de sistema. Não há credenciais, cookies ou rastreamento no site. Os links externos do Instagram podem exigir login.
