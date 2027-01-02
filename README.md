# Minha vida

App pessoal dividido em módulos. A página inicial (`index.html`) tem um cartão para cada
módulo, que abre o app daquele módulo no claude.ai:

- **Finanças** (`financas/index.html`)
- **Diário** (`diario/index.html`)
- **Jiu-jitsu**: Caderno de posições (artifact no claude.ai)
- **Inglês**: Inglês do meu feed (artifact no claude.ai)

## Finanças

**Finanças pessoais**: controle do mês com lançamento rápido de gastos, sobra do mês,
fatura do cartão com teto, contas fixas e metas.

A página (`financas/index.html`) roda como artifact no claude.ai, onde os dados ficam salvos
na nuvem e sincronizam entre celular e computador. Aberta fora do claude.ai, ela
apenas avisa que precisa ser usada por lá.

## Diário

Uma página por dia, a partir de 1º de janeiro de 2027: texto, humor, o que teve no dia e fotos.
O mês é uma lagoa ilustrada que muda com a hora: cada dia escrito vira um lótus na cor do humor
e dá para ouvir o mês como música. O painel tem pergunta do dia, sequência, curva de humor,
cartas para o futuro, fotos e o ano.
Roda em https://claude.ai/artifact/CTzbqe6KaQbTi8CNnvtNGq e salva cada dia em
`data/users/<id>/lists/dias/<AAAA-MM-DD>`; as cartas ficam em `data/users/<id>/lists/cartas`.

A paisagem (céu, serras, árvores, capim) segue o vento e o tempo da cidade informada na página.
O tempo vem de uma busca na web feita pelo Claude (capacidade `sample` com `webSearch`), vale por
3 horas e fica, com a cidade, em `data/users/<id>/config`. Também dá para escolher o tempo à mão.
