CURSO.modulo({
  id: 'm16',
  num: 16,
  titulo: 'Pré-processador e compilação em etapas',
  resumo: 'O que o gcc faz entre o seu .c e o .exe: quatro etapas, #define, #include, #if e programas com vários arquivos.',
  tempo: 20,
  objetivos: [
    'Nomear as quatro etapas e parar em cada uma',
    'Usar `#define` sem cair nas armadilhas de macros',
    'Ligar e desligar código com `#ifdef` e `-D`',
    'Dividir um programa em `.h` e `.c` e entender o ligador',
  ],
  secoes: [
    {
      titulo: 'Do .c ao .exe em quatro etapas',
      blocos: [
        ['p', '`gcc ola.c -o ola.exe` parece um comando só. Por trás, rodam **quatro programas**, cada um entregando o resultado ao próximo:'],
        ['fluxo', [['ola.c', 'seu código'], ['1. Pré-processador', 'trata as linhas com `#`: ola.i'], ['2. Compilador', 'traduz C para assembly: ola.s'], ['3. Montador', 'assembly vira código de máquina: ola.o'], ['4. Ligador', 'junta tudo com a biblioteca: ola.exe']]],
        ['tabela', {
          cab: ['Comando', 'Para depois de', 'Gera'],
          linhas: [
            ['`gcc -E ola.c -o ola.i`', '1. pré-processar', 'Código C expandido, em texto'],
            ['`gcc -S ola.c`', '2. compilar', '`ola.s`: assembly, em texto'],
            ['`gcc -c ola.c`', '3. montar', '`ola.o`: arquivo-objeto, código de máquina incompleto'],
            ['`gcc ola.o -o ola.exe`', '4. ligar', 'O executável'],
          ],
        }],
        ['terminal', String.raw`
> gcc -S ola.c
> Get-Content ola.s
main:
        pushq   %rbp
        ...
        leaq    .LC0(%rip), %rax      <- endereço do texto "Olá, mundo!"
        call    puts                  <- puts, e não printf!
        movl    $0, %eax              <- o return 0
        ...
        ret
> gcc -c ola.c
> nm ola.o
0000000000000000 T main
                 U puts`],
        ['p', 'Você escreveu `printf`, mas o compilador chamou `puts`: pode trocar, desde que o comportamento seja o mesmo. No `nm`, `T` diz "este objeto **oferece** `main`" e `U`, "ele **precisa** de `puts`". Ligar um ao outro é o trabalho do ligador.'],
        ['nota', 'O comando de sempre faz as quatro etapas e apaga os intermediários. As etapas aparecem nas mensagens: `error` com número de linha vem do compilador; `undefined reference` vem do ligador (`ld.exe`). Saber quem reclamou é metade da solução.'],
        ['checagem', {
          p: 'Qual etapa produz a mensagem `undefined reference to \'soma\'`?',
          op: ['Pré-processador', 'Compilador', 'Montador', 'Ligador'],
          c: 3,
          exp: 'O ligador junta os objetos e procura a definição de cada símbolo `U`. Se ninguém oferece `soma`, ele reclama.',
        }],
      ],
    },
    {
      titulo: 'O pré-processador só cola texto',
      blocos: [
        ['p', 'O pré-processador não entende C. Ele executa as linhas com `#` (as **diretivas**), apaga comentários e entrega texto puro ao compilador. Veja o antes:'],
        ['codigo', {
          arquivo: 'dobro.c',
          fonte: String.raw`
#define FATOR 2                     //> "Daqui em diante, troque FATOR por 2."
#define DOBRO(x) ((x) * FATOR)      //> Macro com parâmetro: DOBRO(algo) vira ((algo) * FATOR).

int main(void) {                    //> Sem «#include», para o resultado ficar curto.
    int n = DOBRO(21);   // some    //> A macro vai ser expandida e o comentário, apagado.
    return n;                       //> Devolve 42 ao sistema, só para usar «n».
}
`,
          saida: '',
        }],
        ['p', 'E o depois (`-P` só esconde linhas de controle):'],
        ['terminal', String.raw`
> gcc -E -P dobro.c
int main(void) {
    int n = ((21) * 2);
    return n;
}`],
        ['p', 'O compilador **nunca vê** `FATOR` nem `DOBRO`. E `#include <stdio.h>` cola ali o arquivo inteiro: um `ola.c` de 6 linhas vira mais de 1500 depois do `-E`.'],
        ['tabela', {
          cab: ['Forma', 'Procura em', 'Use para'],
          linhas: [
            ['`#include <stdio.h>`', 'Pastas do sistema', 'Biblioteca padrão e bibliotecas instaladas'],
            ['`#include "calc.h"`', 'Primeiro a pasta do arquivo, depois as do sistema', 'Os **seus** cabeçalhos'],
          ],
        }],
        ['atencao', 'Inclua só `.h`. `#include "calc.c"` até funciona no começo, mas gera definições duplicadas quando o projeto cresce.'],
        ['checagem', {
          p: 'O que `#include "util.h"` faz, exatamente?',
          op: ['Compila util.h à parte e liga depois', 'Cola o conteúdo de util.h naquele ponto, antes de compilar', 'Importa só as funções usadas', 'Executa util.h'],
          c: 1,
          exp: 'É colagem de texto. O compilador recebe um arquivo único, com `util.h` no lugar da linha `#include`.',
        }],
      ],
    },
    {
      titulo: 'Macros: poder e armadilhas',
      blocos: [
        ['p', '`#define` dá nome a um valor, **sem `=` e sem `;`** (eles seriam colados juntos). Com parâmetros, parece função, mas é só texto colado. Olhe a precedência:'],
        ['codigo', {
          arquivo: 'macros.c',
          fonte: String.raw`
#include <stdio.h>

#define MAX_ALUNOS 40                  //> Constante. Por convenção, macros em MAIÚSCULAS.
#define QUADRADO_RUIM(x) x * x         //> Sem parênteses.
#define QUADRADO(x) ((x) * (x))        //> Parênteses em cada parâmetro e na expressão toda.

int main(void) {
    printf("%d vagas\n", MAX_ALUNOS);           //> Vira «printf("%d vagas\n", 40);».
    printf("%d\n", QUADRADO_RUIM(1 + 2));       //> «1 + 2 * 1 + 2» = 5, e não 9.
    printf("%d\n", 100 / QUADRADO_RUIM(5));     //> «100 / 5 * 5» = 100, e não 4.
    printf("%d\n", QUADRADO(1 + 2));            //> «((1 + 2) * (1 + 2))» = 9.
    printf("%d\n", 100 / QUADRADO(5));          //> «100 / ((5) * (5))» = 4.
    return 0;
}
`,
          saida: '40 vagas\n5\n100\n9\n4',
        }],
        ['p', 'Pior: o parâmetro pode aparecer **duas vezes**. `QUADRADO(i++)` vira `((i++) * (i++))`, e `i` sobe duas vezes na mesma expressão: comportamento indefinido ([[m19]]).'],
        ['regra', 'Prefira a linguagem: `const double TAXA = 0.1;`, `enum { MAX = 40 };` e funções `static inline`. Deixe macros para o que só elas fazem.'],
        ['p', 'E o que só elas fazem? `#x` vira o **texto** do argumento entre aspas; `a##b` **cola** dois pedaços num nome:'],
        ['codigo', {
          arquivo: 'stringify.c',
          fonte: String.raw`
#include <stdio.h>

#define MOSTRA(expr) printf(#expr " = %d\n", expr)   //> «#expr» vira "expr". Strings vizinhas se juntam numa só.
#define CONCAT(a, b) a##b                            //> CONCAT(nota, 2) vira o nome «nota2».

int main(void) {
    int idade = 30;
    int nota1 = 7, nota2 = 9;
    MOSTRA(idade * 2);                               //> Mostra a expressão escrita **e** o valor calculado.
    printf("%d %d\n", CONCAT(nota, 1), CONCAT(nota, 2));   //> Vira «printf("%d %d\n", nota1, nota2);».
    return 0;
}
`,
          saida: 'idade * 2 = 60\n7 9',
        }],
        ['nota', '`#undef NOME` apaga uma macro. Macro longa continua na linha de baixo se a linha terminar com `\\`. Uma função de verdade calcula o argumento uma vez só e confere o tipo: `static inline int quadrado(int x) { return x * x; }` é mais segura ([[m18]]).'],
        ['checagem', {
          p: 'Com `#define DOBRO(x) x + x`, quanto vale `DOBRO(5) * 2`?',
          op: ['20', '15', '10', '25'],
          c: 1,
          exp: 'Vira `5 + 5 * 2`: 5 + 10 = 15. Com `#define DOBRO(x) ((x) + (x))`, seria 20.',
        }],
      ],
    },
    {
      titulo: 'Ligar e desligar código',
      blocos: [
        ['p', 'O pré-processador também **apaga trechos inteiros** antes de compilar. Assim se liga uma mensagem de depuração sem mexer no resto:'],
        ['codigo', {
          arquivo: 'media.c',
          fonte: String.raw`
#include <stdio.h>

#define VERSAO 2                                    //> Macro numérica, para o «#if».

int main(void) {
    int notas[] = {7, 9, 8};
    int soma = 0;
    for (int i = 0; i < 3; i++) {
        soma += notas[i];
#ifdef DEBUG                                        //> Só entra se DEBUG existir. Aqui, ninguém definiu.
        printf("[debug] i=%d soma=%d\n", i, soma);
#endif                                              //> Todo «#if» ou «#ifdef» fecha com «#endif».
    }
#if VERSAO >= 2                                     //> «#if» testa uma expressão com inteiros.
    printf("Media: %.1f\n", soma / 3.0);            //> VERSAO vale 2: fica este.
#else
    printf("Media: %d\n", soma / 3);                //> Descartado antes de compilar.
#endif
#ifndef _WIN32                                      //> Se NÃO definido. O gcc define «_WIN32» no Windows...
    printf("nao estou no Windows\n");               //> ...então esta linha some aqui.
#endif
    return 0;
}
`,
          saida: 'Media: 8.0',
        }],
        ['terminal', String.raw`
> gcc -Wall -Wextra -std=c17 -DDEBUG media.c -o media.exe
> .\media.exe
[debug] i=0 soma=7
[debug] i=1 soma=16
[debug] i=2 soma=24
Media: 8.0`],
        ['p', '`-DDEBUG` equivale a `#define DEBUG` no topo, e `-DTAM=10` a `#define TAM 10`. O mesmo arquivo gera a versão normal e a de depuração.'],
        ['tabela', {
          cab: ['Diretiva', 'Mantém o trecho se...'],
          linhas: [
            ['`#ifdef NOME`', 'NOME estiver definido'],
            ['`#ifndef NOME`', 'NOME **não** estiver definido'],
            ['`#if expr`', 'a expressão der diferente de zero (macro não definida vale 0)'],
            ['`#if defined(A) && !defined(B)`', 'combina testes com `&&`, `||` e `!`'],
            ['`#elif` / `#else` / `#endif`', 'senão se / senão / fim do bloco'],
          ],
        }],
        ['p', 'Algumas macros já vêm prontas e dizem **onde** o código está:'],
        ['codigo', {
          arquivo: 'onde.c',
          fonte: String.raw`
#include <stdio.h>

#define AVISO(msg) printf("%s:%d (%s): %s\n", __FILE__, __LINE__, __func__, msg)   //> Arquivo, linha e função de onde foi chamada.

void carregar(void) {
    AVISO("arquivo nao encontrado");                  //> Linha 6, dentro de «carregar».
}

int main(void) {
    AVISO("iniciando");                               //> Linha 10, dentro de «main».
    carregar();
    return 0;
}
`,
          saida: 'programa.c:10 (main): iniciando\nprograma.c:6 (carregar): arquivo nao encontrado',
        }],
        ['nota', 'Na plataforma o arquivo se chama `programa.c`. Outras prontas: `__DATE__` e `__TIME__` (data e hora da compilação), `__STDC_VERSION__` (201710 no C17), `_WIN32` e `__linux__`. O `assert` ([[m21]]) é uma macro feita com `#`, `__FILE__` e `__LINE__`. Dica: `#if 0` ... `#endif` desliga um bloco grande, e `#error "msg"` para a compilação.'],
        ['checagem', {
          p: 'O arquivo tem `#ifdef TESTE ... #endif` e nenhum `#define TESTE`. Qual comando compila o trecho?',
          op: ['`gcc -TESTE prog.c`', '`gcc -DTESTE prog.c`', '`gcc -E TESTE prog.c`', '`gcc prog.c TESTE`'],
          c: 1,
          exp: '`-D` (de *define*) colado ao nome: `-DTESTE`. Com valor: `-DTESTE=1`.',
        }],
      ],
    },
    {
      titulo: 'Vários arquivos e o ligador',
      blocos: [
        ['p', 'Programa grande se divide em arquivos. O **cabeçalho** (`.h`) promete o que existe, o `.c` cumpre a promessa e o ligador junta tudo:'],
        ['codigo', {
          arquivo: 'calc.h',
          fonte: String.raw`
#ifndef CALC_H                  //> Include guard (próxima tela).
#define CALC_H

int soma(int a, int b);         //> Só **protótipos**: "estas funções existem e têm esta cara".
int multiplica(int a, int b);

#endif
`,
        }],
        ['codigo', {
          arquivo: 'calc.c',
          fonte: String.raw`
#include "calc.h"               //> Inclui o próprio cabeçalho: o compilador confere se tudo bate.

int soma(int a, int b) {        //> A **definição**: o código de verdade vai para o calc.o.
    return a + b;
}

int multiplica(int a, int b) {
    return a * b;
}
`,
        }],
        ['codigo', {
          arquivo: 'main.c',
          fonte: String.raw`
#include <stdio.h>
#include "calc.h"                                 //> Aspas: cabeçalho do projeto.

int main(void) {
    printf("2 + 3 = %d\n", soma(2, 3));           //> Função de **outro arquivo**. O main.o guarda só um "U soma".
    printf("4 * 5 = %d\n", multiplica(4, 5));
    return 0;
}
`,
          semRodar: true,
        }],
        ['terminal', String.raw`
> gcc -Wall -Wextra -std=c17 main.c calc.c -o app.exe
> .\app.exe
2 + 3 = 5
4 * 5 = 20
> gcc -Wall -Wextra -std=c17 main.c -o app.exe
...\ld.exe: ...main.c:(.text+0x18): undefined reference to 'soma'
collect2.exe: error: ld returned 1 exit status`],
        ['p', 'Todos os `.c` entram no comando; o `.h` não, porque os `#include` já o colam. Esqueceu o `calc.c`? O compilador aceita (o protótipo prometeu), mas o ligador não acha a definição.'],
        ['tabela', {
          cab: ['Mensagem do ligador', 'Causa', 'Conserto'],
          linhas: [
            ['`undefined reference to \'soma\'`', 'Faltou o `.c` com a definição, ou o nome difere', 'Passe todos os `.c` ao gcc'],
            ['`multiple definition of \'contador\'`', 'Definido em dois arquivos, como variável global num `.h`', 'Defina num `.c` só; no `.h`, use `extern`'],
          ],
        }],
        ['codigo', {
          arquivo: 'trecho (util.h e a.c)',
          fonte: String.raw`
// util.h
extern int contador;            //> Só **declara**: "existe um contador em algum .c". Não reserva memória.

// a.c
#include "util.h"
int contador = 0;               //> A **definição**, em exatamente um .c.
static int vezes = 0;           //> «static» fora de função: **privada** deste arquivo. Ninguém de fora vê.
`,
        }],
        ['regra', 'No `.h`: protótipos, tipos, macros e `extern`. No `.c`: definições. O que não precisa ser visto fora, marque `static`.'],
        ['nota', 'O laboratório da plataforma compila um arquivo só. Para treinar lá, junte tudo num arquivo: protótipos no topo (o papel do `.h`), `main` no meio e as definições no fim. Compilando separado com `gcc -c calc.c` e `gcc -c main.c`, depois `gcc main.o calc.o -o app.exe`, mudar um arquivo exige recompilar só ele.'],
        ['checagem', {
          p: 'O gcc mostrou `undefined reference to \'calcular_media\'`. Qual é a causa mais provável?',
          op: ['Faltou um `;` na chamada', 'Faltou o `#include` do cabeçalho', 'A definição não foi encontrada: faltou o `.c` ou o nome difere', 'Argumentos demais'],
          c: 2,
          exp: 'A compilação passou, mas nenhum objeto oferece a função. Sem o `#include`, o erro seria outro: `implicit declaration`, do compilador.',
        }],
      ],
    },
    {
      titulo: 'Include guards e make',
      blocos: [
        ['p', '`main.c` inclui `ponto.h` e `figura.h`. Só que `figura.h` também inclui `ponto.h`. Resultado:'],
        ['terminal', String.raw`
> gcc -Wall -Wextra -std=c17 main.c -o main.exe
In file included from main.c:2:
ponto.h:1:8: error: redefinition of 'struct Ponto'
    1 | struct Ponto { int x, y; };
      |        ^~~~~`],
        ['codigo', {
          arquivo: 'ponto.h',
          fonte: String.raw`
#ifndef PONTO_H                 //> "Se PONTO_H ainda não existe..." Na primeira inclusão, não existe.
#define PONTO_H                 //> ...cria agora. Na segunda, o «#ifndef» é falso e tudo é pulado.

struct Ponto { int x, y; };     //> O conteúdo real do cabeçalho.

#endif                          //> Convenção: o nome do arquivo em maiúsculas.
`,
        }],
        ['p', 'Esse é o **include guard**. `#pragma once` na primeira linha faz o mesmo com menos digitação: não é padrão C, mas gcc, Clang e Microsoft aceitam.'],
        ['p', 'Com 50 arquivos, digitar comandos é inviável. O **make** lê um `Makefile` com regras e só refaz o que ficou desatualizado. No seu gcc (WinLibs), ele se chama `mingw32-make`:'],
        ['codigo', {
          arquivo: 'Makefile',
          fonte: String.raw`
CFLAGS = -Wall -Wextra -std=c17       //> Variável com as opções de sempre.

app.exe: main.o calc.o                //> app.exe **depende** de main.o e calc.o...
    gcc main.o calc.o -o app.exe      //> ...e nasce deste comando. No arquivo real, a linha começa com TAB.

main.o: main.c calc.h                 //> Refaz main.o se main.c ou calc.h mudarem.
    gcc $(CFLAGS) -c main.c

calc.o: calc.c calc.h                 //> Mudou só calc.c? Só esta regra e a do app.exe rodam.
    gcc $(CFLAGS) -c calc.c
`,
        }],
        ['terminal', String.raw`
> mingw32-make
gcc -Wall -Wextra -std=c17 -c main.c
gcc -Wall -Wextra -std=c17 -c calc.c
gcc main.o calc.o -o app.exe
> mingw32-make
mingw32-make: 'app.exe' is up to date.`],
        ['checagem', {
          p: 'Para que serve um include guard?',
          op: ['Compilar o .h mais rápido', 'Esconder funções de outros arquivos', 'Ajudar o ligador a achar definições', 'Impedir que o cabeçalho seja colado duas vezes no mesmo arquivo'],
          c: 3,
          exp: 'Na segunda inclusão o nome já está definido e o conteúdo é pulado. Sem isso, tipos do cabeçalho dariam `redefinition`.',
        }],
      ],
    },
  ],
  resumoFinal: [
    'Etapas: **pré-processar** (`-E`), **compilar** (`-S`), **montar** (`-c`) e **ligar**.',
    'O pré-processador só troca texto nas linhas com `#`. O compilador nunca vê macros.',
    '`#define` sem `=` e sem `;`. Macros: parênteses em tudo, e nunca passe `i++`.',
    '`#ifdef`, `#if` e `#endif` ligam e desligam código. `-DNOME` define na linha de comando.',
    'Protótipos no `.h` com include guard, definições no `.c`, todos os `.c` no gcc.',
    '`undefined reference`: falta definição. `multiple definition`: definido em dois lugares.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Qual é a ordem das etapas que o gcc executa?',
      op: ['Compilação, pré-processamento, ligação, montagem', 'Pré-processamento, compilação, montagem, ligação', 'Ligação, compilação, montagem, pré-processamento', 'Montagem, pré-processamento, compilação, ligação'],
      c: 1,
      exp: 'Primeiro o texto é tratado, depois vira assembly, depois código de máquina (objeto) e, por fim, os objetos são ligados no executável.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata? Lembre: macro é só substituição de texto.',
      codigo: String.raw`
#include <stdio.h>

#define TRIPLO(x) x * 3

int main(void) {
    printf("%d\n", TRIPLO(4));
    printf("%d\n", TRIPLO(2 + 1));
    return 0;
}
`,
      resposta: '12\n5',
      exp: '`TRIPLO(4)` vira `4 * 3` = 12. `TRIPLO(2 + 1)` vira `2 + 1 * 3` = 5. O certo seria `#define TRIPLO(x) ((x) * 3)`.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata? Ninguém define `DEBUG` neste programa.',
      codigo: String.raw`
#include <stdio.h>

#define MODO 3

int main(void) {
#if MODO == 1
    printf("um\n");
#elif MODO == 3
    printf("tres\n");
#else
    printf("outro\n");
#endif
#ifdef DEBUG
    printf("debug\n");
#endif
#ifndef DEBUG
    printf("sem debug\n");
#endif
    return 0;
}
`,
      resposta: 'tres\nsem debug',
      exp: '`MODO` vale 3: só o ramo do `#elif` sobra. `DEBUG` não existe: o `#ifdef` descarta seu trecho e o `#ifndef` mantém o dele.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

#define MOSTRA(e) printf(#e " = %d\n", e)

int main(void) {
    int a = 4;
    MOSTRA(a);
    MOSTRA(2 + 3 * a);
    return 0;
}
`,
      resposta: 'a = 4\n2 + 3 * a = 14',
      exp: '`#e` vira o **texto** do argumento entre aspas; o segundo `e` é a expressão calculada. `2 + 3 * 4` = 14.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete: defina a constante `TAXA`, use-a na macro e faça o trecho de depuração só existir quando `DEBUG` estiver definido (aqui não está).',
      codigo: String.raw`
#include <stdio.h>

#[[1]] TAXA 0.10
#define APLICA(v) ((v) * (1 + [[2]]))

int main(void) {
#[[3]] DEBUG
    printf("debug ligado\n");
#[[4]]
    printf("%.2f\n", APLICA(50.0));
    return 0;
}
`,
      respostas: [['define'], ['TAXA', '(TAXA)'], ['ifdef'], ['endif']],
      saida: '55.00',
      exp: '`#define` cria a constante; `#ifdef DEBUG` ... `#endif` só mantém a linha se `DEBUG` existir. Como não existe, sai só 50 x 1,10 = 55.00.',
    },
    {
      tipo: 'erro',
      p: 'Este programa não compila. Qual linha causa o erro?',
      codigo: String.raw`
#include <stdio.h>

#define TAXA 0.1;

int main(void) {
    double preco = 200.0;
    printf("%.2f\n", preco * TAXA);
    return 0;
}
`,
      linha: 3,
      exp: 'O `;` faz parte da macro. A linha 7 vira `printf("%.2f\\n", preco * 0.1;);`. O erro aparece na 7, mas a causa está na 3.',
    },
    {
      tipo: 'erro',
      p: 'Este programa não compila com `-std=c17`. Em qual linha o compilador acusa o erro?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    printf("%d\n", soma(2, 3));
    return 0;
}

int soma(int a, int b) {
    return a + b;
}
`,
      linha: 4,
      exp: 'Na linha 4, `soma` ainda não foi declarada: `implicit declaration of function`. Conserto: o protótipo `int soma(int a, int b);` antes do `main`, o papel de um `.h`.',
    },
    {
      tipo: 'programa',
      p: 'Defina as macros `MIN(a, b)` e `MAX(a, b)`, com todos os parênteses necessários. Leia três inteiros e imprima `min=X max=Y`.',
      exemplos: 2,
      testes: [
        { entrada: '3 9 5\n', saida: 'min=3 max=9\n' },
        { entrada: '-2 -8 -5\n', saida: 'min=-8 max=-2\n' },
        { entrada: '7 7 7\n', saida: 'min=7 max=7\n' },
        { entrada: '0 100 -100\n', saida: 'min=-100 max=100\n' },
      ],
      dicas: [
        'O ternário ([[m06]]) cabe numa macro: `#define MIN(a, b) ((a) < (b) ? (a) : (b))`.',
        'Para três números, aninhe: `MIN(MIN(x, y), z)`.',
      ],
      solucao: String.raw`
#include <stdio.h>

#define MIN(a, b) ((a) < (b) ? (a) : (b))       //> Parênteses em cada parâmetro e na expressão inteira.
#define MAX(a, b) ((a) > (b) ? (a) : (b))

int main(void) {
    int x, y, z;
    scanf("%d %d %d", &x, &y, &z);
    printf("min=%d max=%d\n", MIN(MIN(x, y), z), MAX(MAX(x, y), z));   //> A de dentro é expandida dentro da de fora.
    return 0;
}
`,
      exp: 'Os argumentos aparecem duas vezes na expansão: nunca chame `MIN(i++, j)`. Com variáveis simples, como aqui, não há problema.',
    },
    {
      tipo: 'programa',
      p: 'Crie a macro `CHECA(cond)`: se a condição for **falsa**, imprime `falhou: ` e o **texto** da condição (operador `#`) e conta a falha. Leia `a` e `b` e aplique, nesta ordem, `CHECA(a < b)`, `CHECA(a != 0)` e `CHECA(a + b == 10)`. Sem falhas, imprima `tudo ok`.',
      exemplos: 2,
      testes: [
        { entrada: '3 7\n', saida: 'tudo ok\n' },
        { entrada: '5 2\n', saida: 'falhou: a < b\nfalhou: a + b == 10\n' },
        { entrada: '0 0\n', saida: 'falhou: a < b\nfalhou: a != 0\nfalhou: a + b == 10\n' },
        { entrada: '0 10\n', saida: 'falhou: a != 0\n' },
      ],
      dicas: [
        '`#cond` vira o texto da condição entre aspas: `printf("falhou: %s\\n", #cond);`',
        'A macro pode ter um `if` e somar numa variável `falhas` do `main`.',
      ],
      solucao: String.raw`
#include <stdio.h>

#define CHECA(cond) if (!(cond)) { printf("falhou: %s\n", #cond); falhas++; }   //> «#cond» vira o texto escrito na chamada, como "a < b".

int main(void) {
    int a, b, falhas = 0;                       //> A macro usa «falhas»: ela precisa existir aqui.
    scanf("%d %d", &a, &b);
    CHECA(a < b)                                //> Sem «;»: a expansão já termina com «}».
    CHECA(a != 0)
    CHECA(a + b == 10)
    if (falhas == 0)
        printf("tudo ok\n");
    return 0;
}
`,
      exp: 'É um `assert` simplificado. Em código profissional, macros assim vêm dentro de `do { ... } while (0)` para agir como uma instrução única em qualquer lugar.',
    },
  ],
  flashcards: [
    ['As 4 etapas da compilação, em ordem', 'Pré-processamento, compilação (assembly), montagem (objeto .o) e ligação (executável).'],
    ['Opções do gcc que param em cada etapa', '`-E` (pré-processado), `-S` (assembly), `-c` (objeto). Sem opção: até o executável.'],
    ['O que o pré-processador faz?', 'Troca texto: executa as diretivas `#`, expande macros, cola os `#include` e apaga comentários.'],
    ['`#include <x.h>` vs `#include "x.h"`', '`< >`: pastas do sistema. Aspas: primeiro a pasta do projeto, depois as do sistema.'],
    ['Erro em `#define PI = 3.14;`', 'O `=` e o `;` são colados no código. O certo é `#define PI 3.14`.'],
    ['Macro QUADRADO segura', '`#define QUADRADO(x) ((x) * (x))`. E nunca passe `i++`: o argumento é calculado duas vezes.'],
    ['O que fazem `#` e `##` numa macro?', '`#x` vira o argumento entre aspas; `a##b` cola dois pedaços num nome só.'],
    ['Como ligar um `#ifdef DEBUG` sem editar o código?', 'Compilando com `-DDEBUG`.'],
    ['O que vai no `.h` e o que vai no `.c`?', '`.h`: protótipos, tipos, macros, `extern`. `.c`: definições de funções e variáveis.'],
    ['`undefined reference to X` significa...', 'Erro do ligador: X foi usado, mas a definição não apareceu (faltou um `.c` ou o nome difere).'],
    ['`multiple definition of X` significa...', 'X foi definido em mais de um arquivo, como global definida num `.h` incluído por vários `.c`.'],
    ['Como é um include guard?', '`#ifndef NOME_H`, `#define NOME_H`, conteúdo, `#endif`. Ou `#pragma once`.'],
  ],
  termos: [
    ['Pré-processador', 'Primeira etapa: trata as diretivas `#`, expande macros, cola arquivos incluídos e apaga comentários.'],
    ['Diretiva', 'Linha que começa com `#` e dá uma ordem ao pré-processador, como `#include` e `#define`.'],
    ['Macro', 'Nome criado com `#define` que o pré-processador troca por um texto, podendo receber parâmetros.'],
    ['Compilação condicional', 'Manter ou descartar trechos antes de compilar, com `#if`, `#ifdef`, `#ifndef` e afins.'],
    ['Cabeçalho (header)', 'Arquivo `.h` com declarações (protótipos, tipos, macros) para ser incluído por outros arquivos.'],
    ['Include guard', 'Padrão `#ifndef`, `#define`, `#endif` que impede um cabeçalho de ser colado duas vezes.'],
    ['Arquivo-objeto', 'Arquivo `.o` com o código de máquina de um `.c`, ainda não ligado.'],
    ['Ligador (linker)', 'Programa (`ld`) que junta objetos e bibliotecas, resolve os símbolos e gera o executável.'],
    ['Declaração vs definição', 'Declarar diz que algo existe e qual seu tipo; definir cria de fato, com memória ou código.'],
    ['extern', 'Declara uma variável definida em outro arquivo, sem reservar memória.'],
  ],
});
