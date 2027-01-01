# Minha vida

App pessoal dividido em módulos. A página inicial (`index.html`) tem um cartão para cada
módulo, que abre o app daquele módulo no claude.ai:

- **Finanças** (`financas/index.html`)
- **Jiu-jitsu**: Caderno de posições (artifact no claude.ai)
- **Inglês**: Inglês do meu feed (artifact no claude.ai)

## Finanças

**Finanças pessoais**: controle do mês com lançamento rápido de gastos, sobra do mês,
fatura do cartão com teto, contas fixas e metas.

A página (`financas/index.html`) roda como artifact no claude.ai, onde os dados ficam salvos
na nuvem e sincronizam entre celular e computador. Aberta fora do claude.ai, ela
apenas avisa que precisa ser usada por lá.

## Gongyo

**Livreto do gongyo** (`gongyo/index.html`): páginas do sutra com pronúncia e tradução, sino,
repetições e tempo de daimoku. Ao concluir a última página conta um gongyo, e a capa mostra o
total, os de hoje e os do mês. Roda como artifact no claude.ai (usa `db` e `user`); cada mês é um
documento em `data/users/<id>/<AAAA-MM>`, e o que não sincronizou fica guardado no aparelho.
