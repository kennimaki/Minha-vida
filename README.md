# Minha vida

App pessoal dividido em módulos. A página inicial (`index.html`) tem um cartão para cada
módulo, que abre o app daquele módulo no claude.ai:

- **Finanças** (`financas/index.html`)
- **Jiu-jitsu**: Caderno de posições (artifact no claude.ai)
- **Inglês**: Inglês do meu feed (artifact no claude.ai)
- **Leitura** (`leitura/index.html`)

## Finanças

**Finanças pessoais**: controle do mês com lançamento rápido de gastos, sobra do mês,
fatura do cartão com teto, contas fixas e metas.

A página (`financas/index.html`) roda como artifact no claude.ai, onde os dados ficam salvos
na nuvem e sincronizam entre celular e computador. Aberta fora do claude.ai, ela
apenas avisa que precisa ser usada por lá.

## Leitura

**Caderno de leitura**: guarda palavras, expressões e frases encontradas em livros, separadas
em inglês e português. Cada livro tem sua seção, a busca olha tudo, o Claude explica cada
item (classe gramatical, sentido no contexto, formas, uso e exemplos) e as palavras voltam
em cartões de revisão. Também lê a foto de uma página para marcar trechos com o toque.

Roda como artifact no claude.ai com `db`, `user`, `sample` (com imagens), `tts`, `dictation` e `assets`
(imagens de capa; o livro guarda o id em `img` e a cor em `tom`).
Os dados ficam em `data/users/<id>/leitura`, nas coleções `livros` e `notas`.
