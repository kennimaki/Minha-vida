# Minha vida

App pessoal dividido em módulos. A página inicial (`index.html`) tem um cartão para cada
módulo, que abre o app daquele módulo no claude.ai:

- **Finanças** (`financas/index.html`)
- **Jiu-jitsu**: Caderno de posições (artifact no claude.ai)
- **Inglês**: Inglês do meu feed (artifact no claude.ai)
- **Receitas** (`receitas/index.html`)

## Finanças

**Finanças pessoais**: controle do mês com lançamento rápido de gastos, sobra do mês,
fatura do cartão com teto, contas fixas e metas.

A página (`financas/index.html`) roda como artifact no claude.ai, onde os dados ficam salvos
na nuvem e sincronizam entre celular e computador. Aberta fora do claude.ai, ela
apenas avisa que precisa ser usada por lá.

## Receitas

**Meu livro de receitas** (`receitas/index.html`): esteira giratória com um prato por
ingrediente, quantidades ajustáveis e modo de preparo. Para incluir uma receita, acrescente um item na lista
`RECEITAS` da página; o desenho de cada ingrediente fica em `ARTE`.
