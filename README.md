# Minha vida

Painel pessoal com widgets. A página inicial (`index.html`) roda como artifact no claude.ai e tem:

- **Agenda**: semana e linha do tempo do dia, lidas ao vivo do Google Agenda de quem abre a
  página (conector "Google Calendar", ferramentas `list_events` e `create_event`). O botão `+`
  cria um evento na agenda principal.
- **Tarefas do Duet**: somente leitura. Uma página não consegue ler as tarefas do Claude Duet
  direto; quem as grava no banco do artifact é o próprio Duet (formato abaixo).
- **Módulos**: atalhos para os outros apps, como Finanças (`financas/index.html`), Jiu-jitsu,
  Inglês, Trompete, Bateria, Receitas e Gongyo (`gongyo/index.html`).

Nenhum dado pessoal fica neste repositório: os eventos vêm do conector e as tarefas, do banco.

### Formato das tarefas do Duet

Um único documento, `duet/atual`, sempre substituído por inteiro:

```json
{
  "syncedAt": "data e hora da leitura, ISO 8601 com fuso",
  "tasks": [{"id": "", "title": "", "section": "now | waiting | later", "due": "AAAA-MM-DD ou vazio",
             "project": "", "done": false, "proposed_done": false, "url": "https://..."}],
  "suggestions": [{"id": "", "title": "", "why": "", "project": ""}]
}
```

`proposed_done` marca o que o Duet acha que terminou e espera confirmação. Se `syncedAt` tiver
mais de um dia, o widget avisa que a lista está velha.

## Finanças

**Finanças pessoais**: controle do mês com lançamento rápido de gastos, sobra do mês,
fatura do cartão com teto, contas fixas e metas.

A página (`financas/index.html`) roda como artifact no claude.ai, onde os dados ficam salvos
na nuvem e sincronizam entre celular e computador. Aberta fora do claude.ai, ela
apenas avisa que precisa ser usada por lá.

## Gongyo

**Minha prática budista** (`gongyo/index.html`): abre no **Início**, com o total de gongyos, os minutos de
daimoku e a semana em sete lótus (a flor abre com os gongyos do dia, o caule cresce com o daimoku). Um dock
leva a Início, **Sutra**, Daimoku e Tema; durante a leitura ele vira Início, Anterior e Próxima. O Sutra tem
pronúncia e tradução, sino, repetições e tempo de daimoku. Ao concluir a última página conta um gongyo e volta
ao Início. Roda como artifact no claude.ai (usa `db` e `user`); cada mês é um
documento em `data/users/<id>/<AAAA-MM>`, e o que não sincronizou fica guardado no aparelho.

A aba **Daimoku** tem cronômetro, sino e uma flor de lótus com 300 pedaços de 20 minutos (100 horas),
que se pinta com o tempo somado, além de barras por semana, mês e ano. O cronômetro do sutra soma no
mesmo lugar quando o gongyo é concluído. No documento do mês, `g` guarda os gongyos e `d` os daimokus
(`{v: data e hora, s: segundos, o: g | t | m}`); `null` marca um registro desfeito.

As páginas viram como as de um livreto, seguindo o dedo, e o texto do sutra é dividido em folhas que cabem
na tela. O sino só aparece onde o livreto pede: abertura, fim dos dez fatores, fim do Juryō, fim do
daimoku, em memória dos falecidos e encerramento. Estudos de visual em `gongyo/estudos/`.

O botão **Tema** escolhe entre Sutra iluminado, Papel e tinta, Gravura japonesa, Glicínia e Lagoa. Cada tema é um bloco
de variáveis CSS em `[data-tema=...]`; a escolha fica em `data/users/<id>/tema` e no aparelho.

**Dias anteriores** soma vários dias de uma vez (gongyos e minutos de daimoku); o botão **Registrar gongyo**
soma um no dia de hoje. Nos dois casos o gongyo guarda só a data, sem hora.
**Histórico** salva todos os registros em PDF ou planilha (CSV com `;`) e lê os dois de volta sem repetir registros. O PDF
leva uma cópia dos dados em um objeto próprio (`MINHA-PRATICA:<base64>:FIM`). Usa a capacidade `downloads` do artifact.

O limite é de dois gongyos por dia em todas as formas de registro. O segundo abre uma tela de parabéns, e **Retirar
último gongyo** remove o mais recente de hoje.

### Aplicativo Android

`gongyo/android/` monta um APK com a mesma página dentro (funciona sem internet e sem conta). `monta.sh` explica as
ferramentas e o uso; `aparelho.js` faz as vezes do claude.ai (salvar arquivos, guardar os dados, botão voltar). Os dados
ficam só no celular. A chave de assinatura não fica no repositório: sem a mesma chave, o celular não aceita atualizar.
Para cada versão nova, aumente `versionCode` no `AndroidManifest.xml`.
