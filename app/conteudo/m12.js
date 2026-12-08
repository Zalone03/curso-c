CURSO.modulo({
  id: 'm12',
  num: 12,
  titulo: 'Ponteiros II: arrays, strings e const',
  resumo: 'Arrays e ponteiros andam juntos. Veja como `p + 1` anda, por que strings são `char *` e o que `const` protege.',
  tempo: 20,
  objetivos: [
    'Prever para onde aponta `p + 1` e percorrer arrays com ponteiros',
    'Usar `v[i]` e `*(v + i)` como sinônimos',
    'Diferenciar `char s[]` de `const char *t` e ler declarações com `const`',
    'Evitar devolver o endereço de uma variável local',
  ],
  secoes: [
    {
      titulo: 'O nome do array é um endereço',
      blocos: [
        ['p', 'Use o nome de um array numa expressão e ele vira um **ponteiro para o primeiro elemento**. Isso se chama *decaimento*. E os colchetes são só um atalho: `v[i]` significa `*(v + i)`.'],
        ['codigo', {
          arquivo: 'array_e_ponteiro.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int notas[4] = {5, 6, 7, 8};                        //> 4 ints seguidos: 16 bytes.
    int *p = notas;                                     //> Sem «&»: «notas» já vira «&notas[0]».
    printf("%d %d\n", notas[2], *(notas + 2));          //> Dois jeitos de escrever a mesma coisa.
    printf("%d %d\n", p[3], *(p + 3));                  //> Colchetes também funcionam no ponteiro.
    printf("sizeof notas = %zu, sizeof p = %zu\n", sizeof notas, sizeof p);   //> Mas não são iguais: o array tem 16 bytes; o ponteiro, só os 8 de um endereço.
    return 0;
}
`,
          saida: '7 7\n8 8\nsizeof notas = 16, sizeof p = 8',
        }],
        ['tabela', {
          cab: ['', '`int v[4]` (array)', '`int *p = v` (ponteiro)'],
          linhas: [
            ['O que é', 'os 4 inteiros em si', 'uma variável com um endereço'],
            ['`sizeof`', '16', '8'],
            ['Muda de alvo?', 'não: `v = outro;` não compila', 'sim: `p = outro;` ou `p++`'],
          ],
        }],
        ['p', 'Isso explica o [[m10]]: `scanf("%49s", nome)` não leva `&` porque `nome` já é um endereço.'],
        ['nota', 'Como `v[i]` é `*(v + i)` e a soma é comutativa, `i[v]` também compila. É uma curiosidade famosa e um ótimo jeito de confundir quem lê. Nunca use.'],
        ['checagem', {
          p: 'Qual expressão é sempre igual a `v[i]`?',
          op: ['`*v + i`', '`&v + i`', '`*(v + i)`', '`v + *i`'],
          c: 2,
          exp: '`v[i]` é definido como `*(v + i)`: ande `i` elementos e pegue o valor. Já `*v + i` é o primeiro elemento mais `i`.',
        }],
      ],
    },
    {
      titulo: 'p + 1 anda um elemento',
      blocos: [
        ['p', 'Somar 1 a um ponteiro não soma 1 byte: soma **um elemento**. Num `int *`, `p + 1` fica 4 bytes adiante; num `double *`, 8. Por isso dá para andar pelo array com o próprio ponteiro:'],
        ['codigo', {
          arquivo: 'percorre.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int gols[] = {3, 1, 4, 1, 5};                  //> Gols por rodada.
    int n = sizeof gols / sizeof gols[0];          //> 20 bytes / 4 = 5 elementos.
    int soma = 0;
    int *maior = gols;                             //> Candidato a maior: o primeiro.
    for (int *p = gols; p < gols + n; p++) {       //> Começa no primeiro e para em «gols + n», logo depois do último.
        soma += *p;                                //> Soma o valor apontado, não o endereço.
        if (*p > *maior) maior = p;                //> Guarda o endereço do maior até agora.
    }
    printf("soma = %d, maior = %d na rodada %td\n", soma, *maior, maior - gols);   //> Diferença de ponteiros conta **elementos**. «%td» imprime esse tipo.
    return 0;
}
`,
          saida: 'soma = 14, maior = 5 na rodada 4',
        }],
        ['memoria', {
          titulo: '`gols` e o ponteiro `p` (4 bytes por int)',
          celulas: [
            { nome: 'gols[0] ← p', valor: '3', tipo: 'int', end: '0x1000', dest: true },
            { nome: 'gols[1] ← p + 1', valor: '1', tipo: 'int', end: '0x1004' },
            { nome: 'gols[2] ← p + 2', valor: '4', tipo: 'int', end: '0x1008' },
          ],
          nota: '`p + 1` vale `0x1004`, não `0x1001`: o compilador multiplica pelo `sizeof` do tipo sozinho. Somar dois ponteiros ou multiplicar um ponteiro não compila.',
        }],
        ['atencao', 'C não confere limites: `p + 10` num array de 5 compila, mas aponta para fora. Ler ou escrever lá é comportamento indefinido. Calcular `v + n` (um depois do último) pode; desreferenciar, não.'],
        ['sub', 'A pegadinha do `*p++`'],
        ['tabela', {
          cab: ['Expressão', 'O que faz'],
          linhas: [
            ['`*p++`', 'usa o valor apontado, depois avança o ponteiro'],
            ['`(*p)++`', 'soma 1 ao valor apontado; o ponteiro fica parado'],
          ],
        }],
        ['checagem', {
          p: 'Com `int v[] = {7, 8, 9}; int *p = v;`, o que acontece em `int x = *p++;`?',
          op: ['`x` vale 8 e `p` vai para `v[1]`', '`x` vale 7 e `p` vai para `v[1]`', '`x` vale 7 e `v[0]` vira 8', '`x` vale 8 e `p` fica em `v[0]`'],
          c: 1,
          exp: '`*p++` usa o valor atual (7) e depois avança o ponteiro. O array não muda. Para mudar o valor, use `(*p)++`.',
        }],
      ],
    },
    {
      titulo: 'Funções: duas armadilhas',
      blocos: [
        ['p', 'Num parâmetro, `int v[]` é só outro jeito de escrever `int *v`. A função recebe um ponteiro, e o `sizeof` não enxerga mais o array:'],
        ['codigo', {
          arquivo: 'funcao_array.c',
          fonte: String.raw`
#include <stdio.h>

int soma(int v[], int n) {                             //> «v» é um «int *» disfarçado.
    printf("na função: sizeof v = %zu\n", sizeof v);   //> 8: o tamanho de um endereço. O gcc até avisa.
    int total = 0;
    for (int i = 0; i < n; i++) total += v[i];         //> Por isso o tamanho vem em «n».
    return total;
}

int main(void) {
    int precos[5] = {1, 2, 3, 4, 5};
    printf("no main: sizeof precos = %zu\n", sizeof precos);   //> Aqui é o array de verdade: 20 bytes.
    printf("total: %d\n", soma(precos, 5));                    //> «precos» vira «&precos[0]».
    printf("3 últimos: %d\n", soma(precos + 2, 3));            //> «precos + 2» entrega só um pedaço do array.
    return 0;
}
`,
          saida: 'no main: sizeof precos = 20\nna função: sizeof v = 8\ntotal: 15\nna função: sizeof v = 8\n3 últimos: 12',
          avisos: true,
        }],
        ['regra', 'Dentro de uma função, nunca use `sizeof` para contar os elementos de um array recebido. Receba o tamanho como parâmetro.'],
        ['sub', 'Nunca devolva o endereço de uma local'],
        ['p', 'Variáveis locais somem quando a função termina ([[m08]]). Devolver o endereço de uma delas é entregar o endereço de uma casa demolida:'],
        ['codigo', {
          arquivo: 'endereco_local.c',
          fonte: String.raw`
#include <stdio.h>

int *cria_numero(void) {
    int x = 42;               //> «x» só existe enquanto a função roda.
    return &x;                //> ERRO: devolve o endereço de algo que vai sumir. O gcc avisa.
}

int main(void) {
    int *p = cria_numero();   //> «p» já nasce inválido: um ponteiro **pendurado**.
    printf("%d\n", *p);       //> Comportamento indefinido.
    return 0;
}
`,
          semRodar: true,
        }],
        ['dica', 'Saídas: devolva o **valor** (`return 42;`), receba um ponteiro onde escrever, ou aloque com `malloc` ([[m13]]).'],
      ],
    },
    {
      titulo: 'Strings: array ou literal?',
      blocos: [
        ['p', 'Há dois jeitos de criar uma string, e eles são bem diferentes. Um copia o texto para um array seu. O outro só aponta para um texto **somente leitura**:'],
        ['codigo', {
          arquivo: 'duas_strings.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    char s[] = "gato";              //> Array de 5 chars com uma **cópia** do texto. É seu: pode alterar.
    const char *t = "rato";         //> Ponteiro para um literal em memória somente leitura. Daí o «const».
    s[0] = 'p';                     //> Permitido: muda a cópia.
    t = "pato";                     //> Permitido: o ponteiro passa a apontar para outro literal.
    printf("%s %s\n", s, t);
    printf("sizeof s = %zu, sizeof t = %zu\n", sizeof s, sizeof t);   //> «s» tem 5 bytes (com o «\0»); «t» é só um endereço de 8.
    return 0;
}
`,
          saida: 'pato pato\nsizeof s = 5, sizeof t = 8',
        }],
        ['atencao', '`char *t = "rato";` sem `const` compila, mas `t[0] = \'p\';` é comportamento indefinido: no Windows o programa quebra. Declare literais sempre como `const char *`.'],
        ['sub', 'Lista de textos: array de ponteiros'],
        ['codigo', {
          arquivo: 'nomes.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    const char *nomes[] = {"Ana", "Bruno", "Carla"};          //> 3 ponteiros, cada um para um texto de tamanho diferente.
    for (int i = 0; i < 3; i++) {
        printf("%s começa com %c\n", nomes[i], nomes[i][0]);  //> «nomes[i]» é a string; «nomes[i][0]», a primeira letra.
    }
    printf("sizeof nomes = %zu\n", sizeof nomes);             //> 3 endereços de 8 bytes: 24, seja qual for o tamanho dos textos.
    return 0;
}
`,
          saida: 'Ana começa com A\nBruno começa com B\nCarla começa com C\nsizeof nomes = 24',
        }],
        ['nota', 'É a mesma estrutura do `argv` em `main(int argc, char *argv[])` ([[m18]]). Compare com `char nomes[3][6]`: ali os textos ficam dentro do array, todos com o mesmo tamanho.'],
        ['checagem', {
          p: 'Qual destas linhas é **comportamento indefinido**?',
          op: ['`char s[] = "oi"; s[0] = \'O\';`', '`char *u = "oi"; u[0] = \'O\';`', '`const char *t = "oi"; t = "tchau";`', '`char s[] = "oi"; char *p = s; p[1] = \'!\';`'],
          c: 1,
          exp: '`u` aponta para um literal, que é somente leitura. Nas outras, ou se altera um array próprio, ou só se muda o alvo do ponteiro.',
        }],
      ],
    },
    {
      titulo: 'const: quem fica protegido',
      blocos: [
        ['p', 'Com ponteiros, dá para proteger duas coisas: o **valor apontado** ou o **próprio ponteiro**. Leia da direita para a esquerda:'],
        ['tabela', {
          cab: ['Declaração', 'Lê-se', '`*p = 5;`', '`p = &y;`'],
          linhas: [
            ['`int *p`', 'ponteiro para int', 'pode', 'pode'],
            ['`const int *p`', 'ponteiro para int constante', '**não**', 'pode'],
            ['`int *const p`', 'ponteiro constante para int', 'pode', '**não**'],
            ['`const int *const p`', 'os dois constantes', '**não**', '**não**'],
          ],
        }],
        ['p', 'O uso mais comum é no parâmetro que só lê. Este `strlen` caseiro promete não mexer na string e anda até o `\\0`:'],
        ['codigo', {
          arquivo: 'meu_strlen.c',
          fonte: String.raw`
#include <stdio.h>

size_t meu_strlen(const char *s) {   //> «const»: a função só lê. Um «*s = 'x';» aqui não compilaria.
    const char *p = s;               //> Um segundo ponteiro anda; «s» marca o início.
    while (*p) {                     //> «*p» só é falso no «\0», que vale zero.
        p++;                         //> Próximo caractere.
    }
    return p - s;                    //> Distância entre os ponteiros = número de letras.
}

int main(void) {
    printf("%zu\n", meu_strlen("banana"));   //> Passa o endereço do primeiro caractere.
    return 0;
}
`,
          saida: '6',
        }],
        ['nota', '`int const *p` é o mesmo que `const int *p`. O que decide é o `const` estar antes ou depois do `*`. É assim que `strcpy(char *destino, const char *origem)` mostra qual dos dois será alterado.'],
        ['regra', 'Todo parâmetro ponteiro que a função só lê deve ser `const`. É documentação que o compilador confere.'],
        ['checagem', {
          p: 'Com `int a = 1, b = 2; int *const p = &a;`, qual linha **não** compila?',
          op: ['`*p = 10;`', '`int c = *p;`', '`a = *p + 1;`', '`p = &b;`'],
          c: 3,
          exp: 'O `const` está depois do `*`, junto do nome: o **ponteiro** é constante e fica preso em `a`. Mudar o valor apontado é permitido.',
        }],
      ],
    },
    {
      titulo: 'Ponteiro para ponteiro e void *',
      blocos: [
        ['p', 'Um ponteiro também mora num endereço, então outro ponteiro pode guardá-lo: `int **`. E `void *` guarda o endereço de qualquer tipo:'],
        ['codigo', {
          arquivo: 'duplo_e_void.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int vidas = 3;
    int *p = &vidas;                         //> «p» aponta para «vidas».
    int **pp = &p;                           //> «pp» aponta para «p»: ponteiro para ponteiro para int.
    **pp = 5;                                //> Dois saltos: «pp» leva a «p», «p» leva a «vidas».
    printf("vidas = %d\n", vidas);
    void *g = &vidas;                        //> «void *» aceita qualquer endereço, sem conversão...
    printf("via void *: %d\n", *(int *)g);   //> ...mas, para ler, é preciso dizer o tipo: «(int *)g».
    return 0;
}
`,
          saida: 'vidas = 5\nvia void *: 5',
        }],
        ['memoria', {
          titulo: 'Corrente de ponteiros',
          celulas: [
            { nome: 'vidas', valor: '5', tipo: 'int', end: '0x1000', dest: true },
            { nome: 'p', valor: '0x1000', tipo: 'int *', end: '0x1008', aponta: '`vidas`' },
            { nome: 'pp', valor: '0x1008', tipo: 'int **', end: '0x1010', aponta: '`p`' },
          ],
          nota: '`*pp` é `p`; `**pp` é `vidas`.',
        }],
        ['lista', [
          '`**` serve quando uma função precisa **alterar um ponteiro** de quem chamou: a `troca` do [[m11]], um nível acima.',
          '`void *` não pode ser lido nem somado antes de ganhar um tipo. O `malloc` devolve `void *` ([[m13]]).',
        ]],
        ['nota', 'Exemplos reais: `strtol(texto, &fim, 10)` usa um `char **` para dizer onde a leitura parou ([[m22]]); listas ligadas usam `**` para mudar o início da lista ([[m20]]); `qsort` usa `const void *` para comparar qualquer tipo ([[m18]]).'],
      ],
    },
  ],
  resumoFinal: [
    'O nome do array vira o endereço do primeiro elemento: `v[i]` é `*(v + i)`.',
    '`p + 1` anda um elemento inteiro; `p2 - p1` conta elementos.',
    'Num parâmetro, `int v[]` é `int *v`: passe sempre o tamanho.',
    '`char s[]` é cópia alterável; `const char *t` aponta para literal somente leitura.',
    '`const int *p` protege o valor; `int *const p` protege o ponteiro.',
    'Nunca devolva endereço de local. `**` altera ponteiros de quem chamou; `void *` é genérico.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Com `int v[5]; int *p = v + 2;`, para qual elemento `p` aponta?',
      op: ['`v[0]`', '`v[2]`', 'O byte 2 dentro de `v[0]`', '`v[1]`'],
      c: 1,
      exp: '`v` vira `&v[0]`, e somar 2 a um `int *` avança dois **elementos**: `v + 2 == &v[2]`.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int v[] = {2, 4, 6, 8, 10};
    int *p = v + 1;
    printf("%d %d %d\n", *p, *(p + 2), p[1]);
    p += 3;
    printf("%d %td\n", *p, p - v);
    return 0;
}
`,
      resposta: '4 8 6\n10 4',
      exp: '`p` começa em `v[1]` (4). `*(p + 2)` é `v[3]` (8) e `p[1]` é `v[2]` (6). Depois `p += 3` leva a `v[4]` (10), e `p - v` é 4 elementos.',
    },
    {
      tipo: 'saida',
      p: 'Cuidado com a precedência. Qual é a saída?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int v[] = {1, 2, 3};
    int *p = v;
    int a = *p++;
    int b = (*p)++;
    int c = *p;
    printf("%d %d %d | %d %d %d\n", a, b, c, v[0], v[1], v[2]);
    return 0;
}
`,
      resposta: '1 2 3 | 1 3 3',
      exp: '`*p++` pega 1 e avança `p` para `v[1]`. `(*p)++` pega 2 e depois faz `v[1]` virar 3. `c = *p` lê 3. O array fica `{1, 3, 3}`.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete a soma usando um ponteiro em vez de índice.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int v[] = {5, 10, 15, 20};
    int n = 4, soma = 0;
    for (int *p = v; p [[1]] v + n; [[2]]) {
        soma += [[3]];
    }
    printf("%d\n", soma);
    return 0;
}
`,
      respostas: [['<', '!='], ['p++', '++p', 'p+=1', 'p=p+1'], ['*p', 'p[0]']],
      saida: '50',
      exp: 'O laço segue enquanto `p` estiver antes de `v + n` (logo após o último), avança com `p++` e soma o valor apontado, `*p`.',
    },
    {
      tipo: 'erro',
      p: 'Este programa compila, mas quebra ao rodar. Onde está o defeito? (A causa está numa linha; o sintoma, na seguinte.)',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    char *nome = "maria";
    nome[0] = 'M';
    printf("%s\n", nome);
    return 0;
}
`,
      linha: [4, 5],
      exp: '`nome` aponta para um literal, somente leitura, e a linha 5 tenta alterá-lo. A correção é na linha 4: `char nome[] = "maria";` cria um array próprio.',
    },
    {
      tipo: 'erro',
      p: 'A função deveria devolver o maior número, mas o programa quebra. Qual linha é a culpada?',
      codigo: String.raw`
#include <stdio.h>

int *maior(int a, int b) {
    int m = a > b ? a : b;
    return &m;
}

int main(void) {
    int *p = maior(3, 8);
    printf("%d\n", *p);
    return 0;
}
`,
      linha: 5,
      exp: '`m` é local e some quando `maior` termina: `&m` vira um ponteiro pendurado. Aqui basta devolver o valor: `int maior(int a, int b)` com `return m;`.',
    },
    {
      tipo: 'quiz',
      p: 'Com `int x = 1, y = 2; const int *p = &x;`, qual linha é **permitida**?',
      op: ['`*p = 3;`', '`(*p)++;`', '`p = &y;`', 'Nenhuma delas'],
      c: 2,
      exp: '`const int *p` protege o **valor apontado**: não dá para escrever por `p`. Mas o ponteiro em si pode mudar de alvo.',
    },
    {
      tipo: 'programa',
      p: 'Leia `n` (1 a 100) e depois `n` inteiros. Inverta o array **no lugar**, com dois ponteiros (um no início, outro no fim) que trocam valores e se aproximam. Imprima o resultado separado por espaços.\n\nExemplo: entrada `5` e `1 2 3 4 5` → saída `5 4 3 2 1`.',
      testes: [
        { entrada: '5\n1 2 3 4 5\n', saida: '5 4 3 2 1\n' },
        { entrada: '1\n7\n', saida: '7\n' },
        { entrada: '2\n10 -3\n', saida: '-3 10\n' },
        { entrada: '6\n4 4 0 9 1 2\n', saida: '2 1 9 0 4 4\n' },
      ],
      dicas: ['Crie `int *ini = v;` e `int *fim = v + n - 1;`.', 'Enquanto `ini < fim`: troque `*ini` com `*fim`, depois `ini++` e `fim--`.'],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    int n, v[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &v[i]);
    int *ini = v;                 //> Primeiro elemento.
    int *fim = v + n - 1;         //> Último elemento.
    while (ini < fim) {           //> Até os dois se cruzarem.
        int t = *ini;             //> Troca os valores apontados...
        *ini = *fim;
        *fim = t;
        ini++;                    //> ...e aproxima os ponteiros.
        fim--;
    }
    for (int i = 0; i < n; i++) printf("%d ", v[i]);
    printf("\n");
    return 0;
}
`,
      exp: 'Com `n` ímpar, os ponteiros param no elemento do meio, que fica onde está. Com `n = 1`, `ini == fim` e o laço nem começa.',
    },
    {
      tipo: 'programa',
      p: 'Escreva `int conta(const char *s, char c)`, que percorre a string **com um ponteiro** (sem índice) e devolve quantas vezes `c` aparece. No `main`, leia uma palavra (até 99 caracteres) e um caractere, e imprima a contagem.\n\nExemplo: entrada `banana a` → saída `3`.',
      testes: [
        { entrada: 'banana a\n', saida: '3\n' },
        { entrada: 'Mississippi s\n', saida: '4\n' },
        { entrada: 'abc z\n', saida: '0\n' },
        { entrada: 'aaaa a\n', saida: '4\n' },
        { entrada: 'Casa c\n', saida: '0\n' },
      ],
      exemplos: 2,
      dicas: ['Leia com `scanf("%99s %c", palavra, &c);`: sem `&` na palavra (é array), com `&` no char.', 'No laço: `for (; *s != \'\\0\'; s++) if (*s == c) n++;`'],
      solucao: String.raw`
#include <stdio.h>

int conta(const char *s, char c) {
    int n = 0;
    while (*s != '\0') {           //> Até o terminador.
        if (*s == c) n++;          //> Compara o caractere apontado.
        s++;                       //> Avança. «s» é cópia: o «main» não sente.
    }
    return n;
}

int main(void) {
    char palavra[100];
    char c;
    scanf("%99s %c", palavra, &c);     //> O espaço antes de «%c» pula o espaço da entrada.
    printf("%d\n", conta(palavra, c));
    return 0;
}
`,
      exp: 'Último teste: “Casa” tem `C` maiúsculo, e `\'C\' != \'c\'`. Comparar caracteres diferencia maiúsculas de minúsculas.',
    },
  ],
  flashcards: [
    ['Se `p` é `int *` e vale `0x1000`, quanto vale `p + 1`?', '`0x1004`: anda um int (4 bytes).'],
    ['O que é o decaimento de array?', 'Numa expressão, o nome do array vira ponteiro para o primeiro elemento.'],
    ['`v[i]` é definido como...', '`*(v + i)`'],
    ['Por que `sizeof` falha com array dentro de função?', 'O parâmetro é um ponteiro: `sizeof` dá 8, o tamanho de um endereço.'],
    ['`*p++` ou `(*p)++`: qual muda o valor?', '`(*p)++`. O `*p++` usa o valor e avança o ponteiro.'],
    ['O que `p2 - p1` devolve?', 'Quantos elementos há entre eles, no mesmo array. Imprima com `%td`.'],
    ['`char s[] = "oi"` e `const char *t = "oi"`: qual a diferença?', '`s` é uma cópia alterável; `t` aponta para um literal somente leitura.'],
    ['`const int *p` protege o quê?', 'O valor apontado. O ponteiro pode mudar de alvo.'],
    ['`int *const p` protege o quê?', 'O ponteiro: fica preso ao alvo. O valor apontado pode mudar.'],
    ['Quando uma função recebe `int **`?', 'Quando precisa alterar um `int *` de quem chamou.'],
    ['O que é `void *`?', 'Ponteiro genérico: guarda qualquer endereço, mas precisa de um tipo antes de ser lido.'],
    ['Por que não devolver `&x` se `x` é local?', '`x` some no fim da função: o ponteiro fica pendurado.'],
  ],
  termos: [
    ['Aritmética de ponteiros', 'Somar ou subtrair inteiros de ponteiros. `p + n` avança `n` elementos do tipo apontado.'],
    ['Decaimento', 'Conversão automática do nome de um array num ponteiro para o seu primeiro elemento.'],
    ['ptrdiff_t', 'Tipo do resultado da subtração de dois ponteiros. Mostrado com `%td`.'],
    ['Literal de string', 'Texto entre aspas no código, como `"gato"`. Fica em memória somente leitura.'],
    ['const', 'Qualificador que impede alterações. Com ponteiros, protege o valor apontado, o ponteiro ou ambos.'],
    ['Ponteiro para ponteiro', 'Variável que guarda o endereço de outro ponteiro, como `int **pp`.'],
    ['void *', 'Ponteiro genérico. Guarda qualquer endereço, mas não pode ser desreferenciado direto.'],
    ['Ponteiro pendurado', 'Ponteiro para memória que já não vale, como a local de uma função que terminou.'],
    ['Array de ponteiros', 'Array cujos elementos são ponteiros, como `const char *nomes[]`.'],
  ],
});
