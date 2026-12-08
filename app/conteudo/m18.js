CURSO.modulo({
  id: 'm18',
  num: 18,
  titulo: 'Recursos avançados da linguagem',
  resumo: 'Argumentos da linha de comando, ponteiros para função, qsort, funções variádicas e os recursos menos conhecidos do C.',
  tempo: 20,
  objetivos: [
    'Receber e converter argumentos com `argc` e `argv`',
    'Usar ponteiros para função, callbacks, `qsort` e `bsearch`',
    'Escrever uma função variádica com `stdarg.h`',
    'Conhecer `static`, `volatile`, `goto`, `exit` e outros recursos',
  ],
  secoes: [
    {
      titulo: 'argc e argv: argumentos do programa',
      blocos: [
        ['p', 'Quando você digita `gcc ola.c -o ola.exe`, o gcc recebe três **argumentos**. Seu programa também pode receber: basta usar a outra forma do `main`.'],
        ['codigo', {
          arquivo: 'args.c',
          fonte: String.raw`
#include <stdio.h>

int main(int argc, char *argv[]) {            //> «argc»: quantos argumentos, **contando o nome do programa**. «argv»: as strings.
    printf("argc = %d\n", argc);              //> Sem argumentos extras, vale 1.
    for (int i = 1; i < argc; i++) {          //> Começa em 1: «argv[0]» é o próprio programa.
        printf("argv[%d] = \"%s\"\n", i, argv[i]);   //> Cada um é uma string comum ([[m10]]).
    }
    return 0;
}
`,
          saida: 'argc = 1',
        }],
        ['p', 'Aqui o programa roda sem argumentos. No PowerShell, com argumentos:'],
        ['terminal', String.raw`
> gcc -Wall -Wextra -std=c17 args.c -o args.exe
> .\args.exe um dois "tres quatro" 42
argc = 5
argv[1] = "um"
argv[2] = "dois"
argv[3] = "tres quatro"
argv[4] = "42"`],
        ['p', 'Aspas juntam palavras num argumento só, e **tudo chega como texto**: `"42"` não é o número 42. Converta com `strtol`, de `stdlib.h`, e confira `argc` antes de usar `argv`:'],
        ['codigo', {
          arquivo: 'soma.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>                                     //> Traz «strtol».

int main(int argc, char *argv[]) {
    if (argc != 3) {                                    //> Sem os dois números, «argv[1]» e «argv[2]» nem existem.
        fprintf(stderr, "Uso: soma <numero> <numero>\n");   //> Erros vão para «stderr» ([[m15]]).
        return 1;                                       //> Diferente de 0 avisa: deu errado.
    }
    long a = strtol(argv[1], NULL, 10);                 //> Texto para «long», na base 10.
    long b = strtol(argv[2], NULL, 10);
    printf("%ld + %ld = %ld\n", a, b, a + b);           //> «%ld» porque são «long».
    return 0;
}
`,
        }],
        ['terminal', String.raw`
> .\soma.exe 20 22
20 + 22 = 42
> .\soma.exe 5
Uso: soma <numero> <numero>
> .\soma.exe -7 abc
-7 + 0 = -7`],
        ['atencao', '`strtol("abc", NULL, 10)` devolve 0 sem reclamar. Para detectar texto inválido, passe um `char *fim` no segundo argumento e veja onde a conversão parou ([[m22]]).'],
        ['nota', 'O padrão garante que `argv[argc]` é `NULL`. No Windows, `argv[0]` costuma ser o caminho completo do programa, como `C:\\Users\\voce\\args.exe`.'],
        ['checagem', {
          p: 'O programa foi chamado assim: `.\\prog.exe copiar a.txt b.txt`. Quanto vale `argc` e o que é `argv[2]`?',
          op: ['argc = 3; argv[2] é "b.txt"', 'argc = 4; argv[2] é "a.txt"', 'argc = 4; argv[2] é "b.txt"', 'argc = 3; argv[2] é "a.txt"'],
          c: 1,
          exp: 'O nome do programa conta: argv[0] = programa, argv[1] = "copiar", argv[2] = "a.txt", argv[3] = "b.txt". Total: 4.',
        }],
      ],
    },
    {
      titulo: 'Ponteiros para função',
      blocos: [
        ['p', 'Uma função também mora num endereço da memória. Um **ponteiro para função** guarda esse endereço, e com ele você escolhe **durante a execução** qual função chamar.'],
        ['analogia', 'Um controle remoto universal: o botão é sempre o mesmo, mas pode estar ligado à TV ou ao ar-condicionado. O ponteiro é o botão; a função, o aparelho.'],
        ['codigo', {
          arquivo: 'ponteiro_funcao.c',
          fonte: String.raw`
#include <stdio.h>

int soma(int a, int b) { return a + b; }      //> Mesma assinatura: recebem (int, int) e devolvem int.
int mult(int a, int b) { return a * b; }

typedef int (*Operacao)(int, int);            //> Apelido para o tipo "ponteiro para função (int, int) que devolve int".

int main(void) {
    int (*op)(int, int) = soma;               //> Sem typedef. Os parênteses em «(*op)» são obrigatórios.
    printf("%d\n", op(3, 4));                 //> Chama soma(3, 4): 7.
    op = mult;                                //> Mesmo ponteiro, outra função.
    printf("%d\n", op(3, 4));                 //> Mesma linha, outro resultado: 12.

    Operacao tabela[] = {soma, mult};         //> Com typedef fica legível: um array de funções.
    for (int i = 0; i < 2; i++) {
        printf("%d ", tabela[i](10, 5));      //> Pega a função i e chama: 15, depois 50.
    }
    printf("\n");
    return 0;
}
`,
          saida: '7\n12\n15 50',
        }],
        ['atencao', '`int *f(int);` declara uma **função** que devolve `int *`. Já `int (*f)(int);` declara um **ponteiro** para função. Os parênteses mudam tudo.'],
        ['dica', 'Uma tabela de funções troca um `switch` comprido por uma consulta: `tabela[i](a, b)`. É assim que muitos menus e interpretadores escolhem o que fazer.'],
        ['checagem', {
          p: 'Qual declaração cria um ponteiro `f` para uma função que recebe um `double` e devolve um `double`?',
          op: ['`double *f(double);`', '`double (*f)(double);`', '`double f*(double);`', '`(double *)f(double);`'],
          c: 1,
          exp: 'Os parênteses em `(*f)` dizem que f é um ponteiro. Sem eles, `double *f(double)` declara uma função que devolve um ponteiro para double.',
        }],
      ],
    },
    {
      titulo: 'qsort e bsearch: você dá o critério',
      blocos: [
        ['p', 'Passar uma função para outra chamar depois é um **callback**. O exemplo mais famoso é o `qsort`, de `stdlib.h`: ele ordena arrays de **qualquer tipo**, mas não sabe comparar seus dados. Então você entrega a comparação.'],
        ['p', 'O comparador recebe dois `const void *` ([[m12]]) e devolve **negativo** se o primeiro vem antes, **zero** se empatam e **positivo** se vem depois.'],
        ['codigo', {
          arquivo: 'ordena.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>                                     //> «qsort» e «bsearch».

int compara(const void *a, const void *b) {             //> Assinatura obrigatória: dois «const void *», devolve int.
    int x = *(const int *)a;                            //> Converte o ponteiro genérico e lê o valor.
    int y = *(const int *)b;
    return (x > y) - (x < y);                           //> Dá 1, 0 ou -1. «x - y» poderia estourar.
}

int main(void) {
    int notas[] = {7, 10, 3, 9, 5};
    size_t n = sizeof notas / sizeof notas[0];          //> 5 elementos.
    qsort(notas, n, sizeof notas[0], compara);          //> Array, quantidade, tamanho de cada um, comparador.
    for (size_t i = 0; i < n; i++) printf("%d ", notas[i]);
    printf("\n");

    int chave = 9;                                      //> O valor procurado.
    int *achou = bsearch(&chave, notas, n, sizeof notas[0], compara);   //> Busca binária: ponteiro para o achado, ou NULL.
    if (achou != NULL) printf("9 na posição %td\n", achou - notas);    //> Diferença de ponteiros dá a posição.
    return 0;
}
`,
          saida: '3 5 7 9 10\n9 na posição 3',
        }],
        ['atencao', '`bsearch` exige o array **já ordenado** pelo mesmo comparador. Fora de ordem, ele pode não achar um elemento que está lá.'],
        ['dica', 'Ordem decrescente? Inverta o comparador: `return (x < y) - (x > y);`. O `qsort` continua o mesmo; só o critério muda.'],
        ['nota', 'Num array de strings (`const char *nomes[]`), cada elemento já é um ponteiro, então o comparador faz `strcmp(*(const char *const *)a, *(const char *const *)b)`. E o `strcmp` põe maiúsculas antes das minúsculas, pela tabela ASCII ([[m17]]).'],
        ['checagem', {
          p: 'Você chamou `bsearch` num array **desordenado**. O que acontece?',
          op: ['Ele ordena o array antes de buscar', 'Pode não encontrar um elemento que está lá', 'Dá erro de compilação', 'Funciona igual, só mais devagar'],
          c: 1,
          exp: 'A busca binária descarta metade do array a cada passo, **supondo** que ele está ordenado. Fora de ordem, pode descartar justamente a metade onde o elemento está.',
        }],
      ],
    },
    {
      titulo: 'Funções com quantos argumentos quiser',
      blocos: [
        ['p', 'O `printf` aceita 1, 2 ou 10 argumentos. Ele é uma **função variádica**: tem `...` na declaração. As suas usam `stdarg.h`:'],
        ['codigo', {
          arquivo: 'variadica.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdarg.h>                           //> «va_list», «va_start», «va_arg» e «va_end».

double media(int quantos, ...) {              //> «...»: aqui vêm mais argumentos. Antes, pelo menos um fixo.
    va_list args;                             //> Vai percorrer os argumentos extras.
    va_start(args, quantos);                  //> Começa logo depois do último parâmetro fixo.
    double total = 0;
    for (int i = 0; i < quantos; i++) {
        total += va_arg(args, double);        //> Pega o próximo, dizendo o tipo. A função não descobre sozinha.
    }
    va_end(args);                             //> Todo «va_start» precisa de um «va_end».
    return total / quantos;
}

int main(void) {
    printf("%.2f\n", media(3, 7.0, 8.5, 10.0));   //> O primeiro argumento diz quantos vêm depois.
    printf("%.2f\n", media(2, 6.0, 9.0));
    return 0;
}
`,
          saida: '8.50\n7.50',
        }],
        ['atencao', 'Não há checagem de tipos: pedir `int` quando veio `double`, ou ler argumentos a mais, é **comportamento indefinido**. É por isso que um formato errado no `printf` é perigoso.'],
        ['regra', 'Nas reticências, `float` vira `double`, e `char` ou `short` viram `int`. No `va_arg`, peça sempre `double` e `int`.'],
        ['checagem', {
          p: 'Uma função variádica foi chamada com um `float` entre os argumentos. Que tipo usar no `va_arg` para lê-lo?',
          op: ['`float`', '`double`', '`int`', '`void *`'],
          c: 1,
          exp: 'Nas reticências, `float` é promovido a `double`. Pedir `float` no `va_arg` é comportamento indefinido (e o gcc avisa).',
        }],
      ],
    },
    {
      titulo: 'Modificadores e atalhos',
      blocos: [
        ['p', 'Algumas palavras-chave mudam **onde** e **por quanto tempo** uma variável vive, ou **o que** se pode fazer com ela:'],
        ['tabela', {
          cab: ['Palavra', 'Onde', 'Efeito'],
          linhas: [
            ['`auto`', 'local', 'O padrão; ninguém escreve. No C23 passou a deduzir o tipo'],
            ['`static`', 'local', 'Criada uma vez; guarda o valor entre chamadas ([[m08]])'],
            ['`static`', 'global ou função', 'Visível só neste arquivo .c ([[m16]])'],
            ['`extern`', 'declaração', 'Existe, mas foi definida em outro arquivo ([[m16]])'],
            ['`register`', 'local', 'Sugestão obsoleta; o único efeito é proibir o `&`'],
            ['`const`', 'qualquer', 'Só leitura depois de inicializada'],
            ['`volatile`', 'qualquer', 'Pode mudar por fora (hardware): o compilador não pode pular leituras'],
            ['`restrict`', 'ponteiro', 'Promessa: só este ponteiro acessa esses dados. Permite otimizar'],
            ['`inline`', 'função', 'Sugere colar o corpo da função no lugar da chamada'],
          ],
        }],
        ['p', 'O C99 e o C11 também trouxeram atalhos: **inicializadores designados**, **literais compostos** e `_Static_assert`. Todos aparecem aqui:'],
        ['codigo', {
          arquivo: 'moderno.c',
          fonte: String.raw`
#include <stdio.h>

typedef struct { int x, y; } Ponto;           //> Uma struct simples ([[m14]]).

static inline int maior(int a, int b) { return a > b ? a : b; }   //> «inline»: bom para funções minúsculas.

int proximo_pedido(void) {
    static int numero = 100;                  //> Criada uma vez só; guarda o valor entre chamadas.
    return numero++;                          //> Devolve o atual e prepara o próximo.
}

void mostra(Ponto p) { printf("(%d, %d)\n", p.x, p.y); }   //> Recebe uma cópia da struct.

_Static_assert(sizeof(int) == 4, "assume int de 32 bits");   //> Checado **na compilação**: se for falso, nem compila.

int main(void) {
    proximo_pedido();                         //> Devolve 100.
    printf("%d\n", proximo_pedido());         //> 101: o «static» lembrou.
    int dias[12] = {[0] = 31, [1] = 28, [11] = 31};   //> Designado: escolhe as posições; o resto vira 0.
    printf("%d %d\n", dias[1], dias[5]);      //> 28 e 0.
    mostra((Ponto){ .y = 2, .x = 1 });        //> **Literal composto**: uma struct sem nome, criada na hora.
    printf("%d\n", maior(7, 9));              //> Chamada normal: 9.
    return 0;
}
`,
          saida: '101\n28 0\n(1, 2)\n9',
        }],
        ['nota', '`volatile` aparece em microcontroladores, onde um endereço pode ser um sensor. Ele **não** torna nada seguro entre *threads*: para isso existe `stdatomic.h`. `memcpy` usa `restrict` (as áreas não podem se sobrepor); `memmove`, não. No C23, `_Static_assert` ganhou o nome `static_assert`.'],
        ['checagem', {
          p: 'Qual palavra faz uma variável **local** guardar o valor entre uma chamada e outra?',
          op: ['`const`', '`static`', '`volatile`', '`extern`'],
          c: 1,
          exp: '`static` local é criada uma vez só e sobrevive entre as chamadas. `const` só proíbe alterar; `volatile` impede otimizar leituras; `extern` aponta para outro arquivo.',
        }],
      ],
    },
    {
      titulo: 'goto, vírgula e exit',
      blocos: [
        ['p', '`goto rotulo;` pula para `rotulo:` na mesma função. Usado à vontade, vira código espaguete. O único uso aceito, até no kernel Linux: **um ponto único de limpeza** quando algo falha no meio.'],
        ['codigo', {
          arquivo: 'goto_limpeza.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>

int processar(void) {
    int resultado = -1;                       //> Valor de erro, caso algo falhe.
    int *a = NULL, *b = NULL;                 //> «free(NULL)» não faz nada: seguro na limpeza.
    a = malloc(100 * sizeof *a);              //> Primeiro recurso.
    if (a == NULL) goto fim;                  //> Falhou? Direto para a limpeza.
    b = malloc(100 * sizeof *b);              //> Segundo recurso.
    if (b == NULL) goto fim;                  //> Mesmo destino: nada vaza.
    a[0] = 20;
    b[0] = 22;
    resultado = a[0] + b[0];                  //> Caminho feliz.
fim:                                          //> Rótulo: um nome seguido de dois-pontos.
    free(b);                                  //> Limpeza num lugar só, para todos os caminhos.
    free(a);
    return resultado;
}

int main(void) {
    printf("%d\n", processar());              //> 42
    return 0;
}
`,
          saida: '42',
        }],
        ['p', '`exit(codigo)`, de `stdlib.h`, encerra o programa **de qualquer lugar**. E `atexit(f)` registra funções para rodar no fim, em ordem **inversa**:'],
        ['codigo', {
          arquivo: 'saida.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>

void tchau(void) { printf("atexit: tchau\n"); }        //> Sem parâmetros e sem retorno, como «atexit» exige.
void limpa(void) { printf("atexit: limpando\n"); }

void confere(int idade) {
    if (idade < 0) {
        printf("idade inválida\n");
        exit(EXIT_FAILURE);                   //> Encerra aqui mesmo, com código 1. O resto do «main» não roda.
    }
    printf("idade ok: %d\n", idade);
}

int main(void) {
    atexit(tchau);                            //> Registrada primeiro, roda por último.
    atexit(limpa);
    confere(30);                              //> Passa.
    confere(-1);                              //> Encerra o programa; depois rodam «limpa» e «tchau».
    printf("nunca aparece\n");                //> Nunca executa.
    return 0;
}
`,
          saida: 'idade ok: 30\nidade inválida\natexit: limpando\natexit: tchau',
        }],
        ['p', 'Por fim, o **operador vírgula**: avalia a esquerda, descarta, e fica com a direita. Quase só aparece no `for`, para andar com dois índices: `for (i = 0, j = n - 1; i < j; i++, j--)`.'],
        ['nota', 'A vírgula que separa argumentos, como em `f(a(), b())`, **não** é o operador: ali o C não garante qual roda primeiro ([[m19]]). Já `abort()` encerra na hora, sem rodar o `atexit`; é o que o `assert` usa ao falhar ([[m21]]).'],
        ['checagem', {
          p: 'O programa registra `atexit(a)` e depois `atexit(b)`, e termina normalmente. Em que ordem `a` e `b` rodam?',
          op: ['a, depois b', 'b, depois a', 'Nenhuma roda se o main der return', 'A ordem não é definida'],
          c: 1,
          exp: 'As funções do `atexit` rodam em ordem inversa à do registro, tanto com `exit` quanto com `return` no `main`.',
        }],
      ],
    },
  ],
  resumoFinal: [
    '`argc` conta os argumentos com o nome do programa; tudo chega como string.',
    'Ponteiro para função: `int (*f)(int, int) = soma;` e depois `f(2, 3)`.',
    'Callback é uma função passada como argumento. Assim o `qsort` ordena qualquer tipo.',
    'Comparador devolve negativo, zero ou positivo. `bsearch` exige array ordenado.',
    'Variádicas usam `va_list`, `va_start`, `va_arg` e `va_end`; `float` chega como `double`.',
    '`goto` só para limpeza. `exit` encerra de qualquer lugar; `atexit` roda em ordem inversa.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'O programa foi executado com `.\\prog.exe abc 12`. Quanto vale `argc`?',
      op: ['2', '3', '1', '4'],
      c: 1,
      exp: 'argv[0] é o programa, argv[1] é "abc", argv[2] é "12". Três ao todo.',
    },
    {
      tipo: 'quiz',
      p: 'O que declara `int *f(int);`?',
      op: ['Um ponteiro para função que recebe int e devolve int', 'Uma função que recebe int e devolve um ponteiro para int', 'Um array de ponteiros', 'Um erro de sintaxe'],
      c: 1,
      exp: 'Sem parênteses em volta de `*f`, f é uma função, e o `*` faz parte do tipo de retorno. Ponteiro para função seria `int (*f)(int);`.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int inc(int x) { return x + 1; }
int dobra(int x) { return x * 2; }
int nega(int x) { return -x; }

int main(void) {
    int (*f[3])(int) = {inc, dobra, nega};
    int v = 5;
    for (int i = 0; i < 3; i++) {
        v = f[i](v);
        printf("%d\n", v);
    }
    return 0;
}
`,
      resposta: '6\n12\n-12',
      exp: 'As funções são aplicadas em sequência sobre o resultado anterior: inc(5) = 6, dobra(6) = 12, nega(12) = -12.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int conta(void) {
    static int n = 0;
    n += 2;
    return n;
}

int main(void) {
    conta();
    conta();
    printf("%d\n", conta());
    return 0;
}
`,
      resposta: '6',
      exp: 'Como `n` é `static`, ele não volta a 0 a cada chamada: vale 2, depois 4, depois 6. O valor da terceira chamada é impresso.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete para ordenar o array em ordem crescente com a função da biblioteca padrão.',
      codigo: String.raw`
#include <stdio.h>
#include <stdlib.h>

int compara(const void *a, const void *b) {
    int x = *(const [[1]] *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int v[] = {30, 10, 20};
    [[2]](v, 3, sizeof v[0], compara);
    printf("%d %d %d\n", v[0], v[1], v[2]);
    return 0;
}
`,
      respostas: [['int'], ['qsort']],
      saida: '10 20 30',
      exp: 'O comparador converte o `const void *` para `const int *` antes de ler. A função de ordenação da biblioteca é `qsort(base, n, tamanho, comparador)`.',
    },
    {
      tipo: 'erro',
      p: 'Rodado sem argumentos, este programa quebra. Qual linha precisava vir protegida por uma verificação?',
      codigo: String.raw`
#include <stdio.h>
#include <stdlib.h>

int main(int argc, char *argv[]) {
    long n = strtol(argv[1], NULL, 10);
    printf("%ld ao quadrado = %ld\n", n, n * n);
    return 0;
}
`,
      linha: 5,
      exp: 'Sem argumentos, argc = 1 e `argv[1]` é `NULL`. Passar `NULL` para `strtol` derruba o programa. Antes, teste `if (argc < 2)` e mostre uma mensagem de uso.',
    },
    {
      tipo: 'erro',
      p: 'Esta função compila (com aviso) mas tem comportamento indefinido. Qual linha está errada?',
      codigo: String.raw`
#include <stdio.h>
#include <stdarg.h>

double soma(int n, ...) {
    va_list args;
    va_start(args, n);
    double total = 0;
    for (int i = 0; i < n; i++) {
        total += va_arg(args, float);
    }
    va_end(args);
    return total;
}

int main(void) {
    printf("%.1f\n", soma(2, 1.5f, 2.5f));
    return 0;
}
`,
      linha: 9,
      exp: 'Nas reticências, `float` é promovido a `double`. O correto é `va_arg(args, double)`. O gcc avisa: “float is promoted to double when passed through ...”.',
    },
    {
      tipo: 'programa',
      p: 'Leia um inteiro n (1 a 100) e depois n inteiros. Usando `qsort`, mostre os números em ordem **decrescente**, separados por um espaço, numa única linha.',
      exemplos: 2,
      testes: [
        { entrada: '5\n3 9 -2 7 0\n', saida: '9 7 3 0 -2\n' },
        { entrada: '1\n42\n', saida: '42\n' },
        { entrada: '4\n5 5 1 5\n', saida: '5 5 5 1\n' },
        { entrada: '3\n-1 -10 -5\n', saida: '-1 -5 -10\n' },
      ],
      dicas: [
        'Guarde os números num `int v[100]`.',
        'O comparador decrescente é o crescente ao contrário: `return (x < y) - (x > y);`.',
        'Para não sobrar espaço, imprima o espaço **antes** de cada número, menos o primeiro.',
      ],
      solucao: String.raw`
#include <stdio.h>
#include <stdlib.h>

int decrescente(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x < y) - (x > y);              //> Invertido: se x é MENOR, devolve positivo e x vai para depois.
}

int main(void) {
    int n, v[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &v[i]);
    qsort(v, n, sizeof v[0], decrescente);  //> Ordena o array todo com o nosso critério.
    for (int i = 0; i < n; i++) {
        if (i > 0) printf(" ");             //> Espaço só entre os números.
        printf("%d", v[i]);
    }
    printf("\n");
    return 0;
}
`,
      exp: 'O `qsort` não muda; só o comparador. É a grande vantagem do callback: o algoritmo de ordenação fica pronto, e você só diz o critério.',
    },
    {
      tipo: 'programa',
      p: 'Leia uma conta `a op b` (a e b inteiros; op é um de `+ - * / %`). Escolha a função da operação com um **ponteiro para função** e mostre o resultado (divisão inteira). Operador desconhecido: mostre `operador invalido`. `/` ou `%` com b = 0: mostre `divisao por zero`.',
      exemplos: 2,
      testes: [
        { entrada: '7 + 5\n', saida: '12\n' },
        { entrada: '7 / 2\n', saida: '3\n' },
        { entrada: '7 % 0\n', saida: 'divisao por zero\n' },
        { entrada: '3 ^ 4\n', saida: 'operador invalido\n' },
        { entrada: '-4 * 6\n', saida: '-24\n' },
        { entrada: '17 % 5\n', saida: '2\n' },
      ],
      dicas: [
        'Leia com `scanf("%d %c %d", &a, &op, &b)`: o espaço antes de `%c` pula o espaço digitado.',
        'Declare `int (*f)(int, int) = NULL;` e use um `switch (op)` para apontar `f` para a função certa.',
        'Depois do switch: se `f == NULL`, operador inválido. Antes de chamar `f(a, b)`, trate a divisão por zero.',
      ],
      solucao: String.raw`
#include <stdio.h>

int somar(int a, int b) { return a + b; }
int subtrair(int a, int b) { return a - b; }
int multiplicar(int a, int b) { return a * b; }
int dividir(int a, int b) { return a / b; }
int resto(int a, int b) { return a % b; }

int main(void) {
    int a, b;
    char op;
    scanf("%d %c %d", &a, &op, &b);
    int (*f)(int, int) = NULL;               //> Começa sem apontar para nada.
    switch (op) {                            //> Escolhe a função conforme o operador.
        case '+': f = somar; break;
        case '-': f = subtrair; break;
        case '*': f = multiplicar; break;
        case '/': f = dividir; break;
        case '%': f = resto; break;
    }
    if (f == NULL) {                         //> Nenhum case bateu: operador desconhecido.
        printf("operador invalido\n");
    } else if ((op == '/' || op == '%') && b == 0) {
        printf("divisao por zero\n");        //> Dividir inteiro por zero derrubaria o programa.
    } else {
        printf("%d\n", f(a, b));             //> Uma única chamada, qualquer que seja a operação.
    }
    return 0;
}
`,
      exp: 'Separar “escolher a operação” de “executar a operação” é o padrão por trás de interpretadores, menus e plugins.',
    },
  ],
  flashcards: [
    ['Assinatura do main que recebe argumentos?', '`int main(int argc, char *argv[])`'],
    ['`.\\prog.exe a b`: quanto vale argc?', '3: o nome do programa também conta.'],
    ['Como converter `argv[1]` para número?', '`strtol(argv[1], NULL, 10)`, depois de conferir `argc >= 2`.'],
    ['Declare um ponteiro p para função que recebe dois int e devolve int.', '`int (*p)(int, int);`'],
    ['Diferença entre `int *f(int)` e `int (*f)(int)`?', 'O primeiro é uma função que devolve `int *`; o segundo, um ponteiro para função.'],
    ['O que é um callback?', 'Uma função passada como argumento para outra, que a chama quando precisar.'],
    ['O que o comparador do qsort devolve?', 'Negativo se a vem antes, 0 se empatam, positivo se a vem depois.'],
    ['Pré-requisito do bsearch?', 'Array já ordenado pelo mesmo comparador.'],
    ['Os quatro nomes de stdarg.h?', '`va_list`, `va_start`, `va_arg`, `va_end`.'],
    ['Que tipo pedir no `va_arg` para ler um float?', '`double`: nas reticências, float é promovido.'],
    ['Efeito de `static` numa variável local? E numa global?', 'Local: guarda o valor entre chamadas. Global: visível só no próprio arquivo.'],
    ['Em que ordem rodam as funções do atexit?', 'Na ordem inversa do registro.'],
  ],
  termos: [
    ['argc', 'Primeiro parâmetro do main: quantos argumentos de linha de comando vieram, incluindo o nome do programa.'],
    ['argv', 'Segundo parâmetro do main: array de strings com os argumentos de linha de comando.'],
    ['Ponteiro para função', 'Variável que guarda o endereço de uma função e permite chamá-la: `int (*f)(int)`.'],
    ['Callback', 'Função passada como argumento para outra função, que a chama no momento certo.'],
    ['qsort', 'Função de `stdlib.h` que ordena arrays de qualquer tipo usando uma função de comparação.'],
    ['bsearch', 'Função de `stdlib.h` que faz busca binária num array ordenado.'],
    ['Função variádica', 'Função que aceita número variável de argumentos, declarada com `...`, como `printf`.'],
    ['volatile', 'Qualificador que impede o compilador de otimizar acessos a uma variável que pode mudar por fora do programa.'],
    ['Literal composto', 'Valor anônimo de struct ou array criado numa expressão: `(Ponto){1, 2}`.'],
    ['Inicializador designado', 'Inicialização que nomeia o campo ou índice: `{ .x = 1 }`, `{ [2] = 5 }`.'],
  ],
});
