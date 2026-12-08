# C do zero

Fiz este curso porque queria aprender a linguagem C sob medida: do jeito que eu entendo, no meu ritmo, sem enrolação.

Eu não sabia programar. Então cada lição parte do zero, explica o código linha por linha e me obriga a provar que entendi antes de seguir.

## Como funciona

- **Lições em telas curtas.** Uma ideia por tela, com código de exemplo.
- **Código explicado linha por linha.** Clique numa linha marcada e veja o que ela faz.
- **Prever antes de ver.** A saída do programa fica escondida até você pensar no que vai aparecer.
- **Perguntas no meio da lição.** Elas servem para conferir se você entendeu antes de seguir.
- **Prática corrigida na hora.** Múltipla escolha, qual é a saída, complete o código, ache o erro e escreva o programa.
- **Revisão espaçada.** Os cards de cada lição voltam em 1, 2, 4, 8 e 16 dias.
- **Simulado.** Perguntas sorteadas de várias lições, para ver o que ainda falta.

## As lições

| | |
|---|---|
| 00 | Como estudar com esta plataforma |
| 01 | O que é programar, e por que C |
| 02 | Seu primeiro programa |
| 03 | Variáveis e tipos |
| 04 | Entrada e saída: printf e scanf |
| 05 | Operadores e expressões |
| 06 | Decisões: if, else e switch |
| 07 | Repetição: while, for e do-while |
| 08 | Funções |
| 09 | Arrays: vetores e matrizes |
| 10 | Strings: texto em C |
| 11 | Ponteiros I: endereços e o operador * |
| 12 | Ponteiros II: arrays, strings e const |
| 13 | Memória dinâmica: malloc e free |
| 14 | Structs, typedef, enum e union |
| 15 | Arquivos |
| 16 | Pré-processador e compilação em etapas |
| 17 | Bits, bytes e números por dentro |
| 18 | Recursos avançados da linguagem |
| 19 | Comportamento indefinido e armadilhas |
| 20 | Estruturas de dados em C |
| 21 | Depuração e erros |
| 22 | A biblioteca padrão |
| 23 | Projeto final: Gerenciador de notas |

Também tem uma Referência rápida e um glossário.

## Duas formas de usar

**On-line (GitHub Pages):** dá para ler, responder e revisar. Não compila código.

**No seu computador:** com Node.js e gcc instalados, dê dois cliques em `iniciar.cmd`. Assim funciona tudo: rodar exemplos, laboratório e correção automática dos programas pelo gcc. O progresso fica salvo em `progresso.json`.

## Todo exemplo foi testado

`ferramentas/validar.js` compila com gcc e roda todos os 274 programas do curso, conferindo cada saída mostrada nas lições. Ele também barra texto longo demais.

```
node ferramentas/validar.js
```

## Pastas

```
app/              a plataforma (telas, estilo e lições em app/conteudo)
ferramentas/      validador do conteúdo
servidor.js       servidor local que compila com gcc
iniciar.cmd       abre o curso no Windows
```
