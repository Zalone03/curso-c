<div align="center">

# C do zero

**Um curso de C feito sob medida para quem nunca programou.**

### [Abrir o curso ›](https://zalone03.github.io/curso-c/)

<a href="https://zalone03.github.io/curso-c/"><img src="imagens/inicio.png" alt="Tela inicial do curso C do zero" width="820"></a>

</div>

<br>

Eu queria aprender C de verdade, entendendo cada linha, e não achei nada no meu ritmo. Então fiz o meu.

São 24 lições curtas. Cada tela traz uma ideia, o código é explicado linha por linha e nada avança sem você provar que entendeu.

<br>

## Cada linha explicada

Clique numa linha marcada e veja o que ela faz. Ou use **Explicar linha a linha** para ir uma por vez.

<img src="imagens/licao.png" alt="Lição com a explicação de uma linha aberta" width="820">

<br>

## Pense antes, depois rode

A saída fica escondida até você imaginar o que vai aparecer. Depois, o botão **Rodar** compila com o gcc de verdade.

<img src="imagens/rodar.png" alt="Código rodado com a saída real do programa" width="620">

<br>

## Prove que entendeu

Cada lição termina em prática: escolher a resposta certa, prever a saída, completar o código, achar o erro e escrever o programa. Os programas são corrigidos pelo gcc.

<table>
<tr>
<td width="50%"><img src="imagens/pergunta.png" alt="Pergunta respondida com explicação"></td>
<td width="50%"><img src="imagens/corrigido.png" alt="Programa corrigido automaticamente"></td>
</tr>
</table>

<br>

## Revise no dia certo

Ao concluir uma lição, os cards dela entram na revisão e voltam em 1, 2, 4, 8 e 16 dias. Acertou, ele demora mais a voltar. Errou, volta amanhã.

<img src="imagens/revisao.png" alt="Revisão com cards" width="820">

<br>

## Funciona no celular

<img src="imagens/celular.png" alt="Lição aberta no celular" width="300">

<br>

## O que tem no curso

| Parte | Lições |
|---|---|
| **Fundamentos** | 00 Como estudar · 01 O que é programar · 02 Primeiro programa · 03 Variáveis e tipos · 04 printf e scanf · 05 Operadores · 06 if, else e switch · 07 while, for e do-while |
| **Organizando o código** | 08 Funções · 09 Arrays · 10 Strings |
| **Memória e ponteiros** | 11 Ponteiros I · 12 Ponteiros II · 13 malloc e free · 14 Structs, enum e union |
| **O mundo real** | 15 Arquivos · 16 Pré-processador e compilação · 17 Bits e bytes · 18 Recursos avançados |
| **Domínio** | 19 Comportamento indefinido · 20 Estruturas de dados · 21 Depuração · 22 Biblioteca padrão · 23 Projeto final |

Tem também **Simulado**, **Laboratório**, **Referência rápida** e **Glossário**.

<br>

## Duas formas de usar

Tudo funciona nas duas: ler, responder, revisar, rodar código, laboratório e correção dos programas pelo gcc.

| | On-line | No seu computador |
|---|---|---|
| Como abrir | **[zalone03.github.io/curso-c](https://zalone03.github.io/curso-c/)** | dois cliques em `iniciar.cmd` |
| Compilador | gcc 16.2 no [Compiler Explorer](https://godbolt.org) (Linux) | gcc do seu PC (Windows) |
| Precisa de | internet | [Node.js](https://nodejs.org) e gcc ([WinLibs](https://winlibs.com)) |
| Progresso fica | no navegador | no arquivo `progresso.json` |

On-line, o código vai para o godbolt.org, que compila e roda. Uma diferença do Linux: lá `long` tem 8 bytes, no Windows tem 4.

<br>

## Todo exemplo é testado

`ferramentas/validar.js` compila e roda os 274 programas do curso e confere cada saída mostrada nas lições. `ferramentas/validar-online.js` confere as soluções dos exercícios no mesmo compilador que o site usa.

```
node ferramentas/validar.js
node ferramentas/validar-online.js
```
