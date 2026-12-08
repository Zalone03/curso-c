CURSO.modulo({
  id: 'm13',
  num: 13,
  titulo: 'Memória dinâmica: malloc e free',
  resumo: 'Com `malloc` você pede memória com o programa rodando, do tamanho que precisar. Devolver com `free` é com você.',
  tempo: 20,
  objetivos: [
    'Diferenciar pilha e heap',
    'Alocar e liberar com `malloc`, `calloc`, `realloc` e `free`',
    'Construir vetores, strings e matrizes de tamanho decidido na execução',
    'Evitar vazamento, uso após `free`, `free` duplo e o `+1` esquecido',
  ],
  secoes: [
    {
      titulo: 'Pilha e heap',
      blocos: [
        ['p', 'Este programa quebra antes de imprimir qualquer coisa. O motivo: variáveis locais moram na **pilha**, e ela é pequena (1 a 2 MB no Windows).'],
        ['codigo', {
          arquivo: 'pilha_estoura.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int grande[1000000];          //> 1 milhão de ints = 4 MB na pilha. Não cabe.
    grande[0] = 1;
    printf("%d\n", grande[0]);    //> Nunca chega aqui: o Windows encerra com 0xC00000FD (estouro de pilha).
    return 0;
}
`,
        }],
        ['tabela', {
          cab: ['Região', 'Guarda', 'Vive até'],
          linhas: [
            ['**Código**', 'as instruções do programa', 'o fim do programa'],
            ['**Dados**', 'globais, `static` e literais de string', 'o fim do programa'],
            ['**Heap**', 'o que você pede com `malloc`', 'você chamar `free`'],
            ['**Pilha**', 'locais e parâmetros', 'a função terminar'],
          ],
        }],
        ['analogia', 'A pilha é a mesa do escritório: rápida, pequena e limpa sozinha quando a tarefa acaba. O heap é um depósito alugado: cabe muito, mas só é devolvido quando **você** entrega a chave.'],
        ['p', 'Use o heap quando o tamanho só aparece na execução, quando o dado precisa sobreviver à função que o criou, ou quando ele é grande demais para a pilha.'],
        ['checagem', {
          p: 'Uma variável local (sem `static`) mora onde, e até quando?',
          op: ['No heap, até o `free`', 'Na região de dados, até o programa terminar', 'Na pilha, até a função terminar', 'Na região de código, para sempre'],
          c: 2,
          exp: 'Locais ficam na pilha e somem no `return`. Por isso não se devolve o endereço delas ([[m12]]).',
        }],
      ],
    },
    {
      titulo: 'malloc e free',
      blocos: [
        ['p', '`malloc(bytes)` reserva um bloco no heap e devolve o endereço dele, ou `NULL` se faltar memória. `free` devolve o bloco. O padrão é sempre este:'],
        ['codigo', {
          arquivo: 'malloc_basico.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>                            //> Onde moram «malloc» e «free».

int main(void) {
    int n;                                     //> Quantos alunos a turma tem?
    scanf("%d", &n);                           //> Só se sabe agora, na execução.
    int *notas = malloc(n * sizeof *notas);    //> «n» elementos do tamanho de «*notas» (4 bytes cada).
    if (notas == NULL) return 1;               //> Sempre confira: sem memória, vem NULL.
    for (int i = 0; i < n; i++) {
        notas[i] = (i + 1) * 2;                //> Usa como um array comum.
    }
    for (int i = 0; i < n; i++) printf("%d ", notas[i]);
    printf("\n");
    free(notas);                               //> Devolve o bloco. Daqui em diante ele não é seu.
    notas = NULL;                              //> Evita usar o endereço velho por engano.
    return 0;
}
`,
          entrada: '5\n',
          saida: '2 4 6 8 10',
        }],
        ['memoria', {
          titulo: 'Depois do malloc com n = 5',
          celulas: [
            { nome: 'n (pilha)', valor: '5', tipo: 'int', end: '0x1000' },
            { nome: 'notas (pilha)', valor: '0x9000', tipo: 'int *', end: '0x1008', aponta: 'o bloco no heap' },
            { nome: 'heap [0]', valor: '2', tipo: 'int', end: '0x9000', dest: true },
            { nome: 'heap [1]', valor: '4', tipo: 'int', end: '0x9004', dest: true },
            { nome: 'heap [2..4]', valor: '6 8 10', tipo: 'int', end: '0x9008', dest: true },
          ],
          nota: 'O bloco do heap não tem nome: só se chega a ele pelo endereço em `notas`. Perca esse endereço sem `free` e o bloco fica preso: é um **vazamento**.',
        }],
        ['lista', [
          '`malloc` conta **bytes**: `malloc(n)` dá espaço para só `n / 4` ints.',
          '`sizeof *notas` se ajusta sozinho se o tipo mudar. Nunca escreva `4` à mão.',
          'O bloco novo vem com **lixo**. Para começar zerado, use `calloc`.',
        ]],
        ['regra', 'Cada bloco pedido é devolvido **uma** vez. C não tem coletor de lixo: ninguém limpa por você.'],
        ['nota', 'Não precisa de cast: em C, o `void *` do `malloc` vira `int *` sozinho. O `(int *)malloc(...)` que você vai ver por aí vem de C++ ou de código antigo.'],
        ['checagem', {
          p: 'Com `double *d`, qual chamada reserva espaço para **20 números**?',
          op: ['`d = malloc(20);`', '`d = malloc(20 * sizeof(int));`', '`d = malloc(sizeof d * 20);`', '`d = malloc(20 * sizeof *d);`'],
          c: 3,
          exp: '20 × `sizeof *d` (8) = 160 bytes. `malloc(20)` dá só 20 bytes, `sizeof(int)` é o tipo errado e `sizeof d` é o tamanho do ponteiro, não do `double`.',
        }],
      ],
    },
    {
      titulo: 'Um vetor que cresce sozinho',
      blocos: [
        ['p', 'Quantos números o usuário vai digitar? Não dá para saber. A solução: começar pequeno e **dobrar** o bloco com `realloc` sempre que encher. As listas do Python funcionam assim por dentro.'],
        ['codigo', {
          arquivo: 'vetor_cresce.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int capacidade = 2, tamanho = 0;                 //> Quantos cabem e quantos estão guardados.
    int *v = malloc(capacidade * sizeof *v);         //> Começa pequeno.
    if (v == NULL) return 1;
    int x;
    while (scanf("%d", &x) == 1 && x != 0) {         //> Lê até aparecer 0.
        if (tamanho == capacidade) {                 //> Encheu: hora de crescer.
            int *tmp = realloc(v, 2 * capacidade * sizeof *v);   //> Pede o dobro. O resultado vai para um ponteiro **temporário**.
            if (tmp == NULL) {                       //> Falhou: o bloco antigo ainda existe e ainda é seu.
                free(v);
                return 1;
            }
            v = tmp;                                 //> Deu certo: talvez em outro endereço, com o conteúdo copiado.
            capacidade *= 2;                         //> Atualiza quantos cabem.
            printf("(cresceu para %d)\n", capacidade);   //> Só para você ver quando cresce.
        }
        v[tamanho++] = x;                            //> Guarda na primeira posição livre e conta.
    }
    printf("lidos: %d, capacidade: %d\n", tamanho, capacidade);
    free(v);                                         //> Um bloco, mesmo realocado, leva um «free».
    return 0;
}
`,
          entrada: '5 8 1 9 4 7 0\n',
          saida: '(cresceu para 4)\n(cresceu para 8)\nlidos: 6, capacidade: 8',
        }],
        ['tabela', {
          cab: ['Função', 'O que faz'],
          linhas: [
            ['`malloc(bytes)`', 'reserva um bloco com lixo dentro'],
            ['`calloc(qtd, tamanho)`', 'reserva `qtd` elementos, todos zerados'],
            ['`realloc(p, bytes)`', 'muda o tamanho, preservando o conteúdo'],
            ['`free(p)`', 'devolve o bloco; `free(NULL)` não faz nada'],
          ],
        }],
        ['atencao', 'Nunca escreva `v = realloc(v, ...)`. Se falhar, ele devolve `NULL`, o bloco antigo continua lá e você acabou de perder o endereço dele. Use um ponteiro temporário.'],
        ['nota', 'Por que dobrar e não somar 1? Cada `realloc` pode copiar o bloco inteiro. Dobrando, mil números custam só uns 10 crescimentos. E `realloc(NULL, n)` age como `malloc(n)`, então dá para começar com `int *v = NULL;`.'],
        ['checagem', {
          p: 'Começando com capacidade 1 e dobrando, quantas vezes o vetor cresce para guardar 9 números?',
          op: ['3 vezes', '4 vezes', '8 vezes', '9 vezes'],
          c: 1,
          exp: 'Cresce no 2º (1→2), no 3º (2→4), no 5º (4→8) e no 9º (8→16) número. Quatro vezes.',
        }],
      ],
    },
    {
      titulo: 'Strings no heap',
      blocos: [
        ['p', 'Uma string no heap precisa de **um byte a mais** que o número de letras: o do `\\0`. Esta função copia um texto (no C23 ela já vem pronta, como `strdup`):'],
        ['codigo', {
          arquivo: 'copia_texto.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* Devolve uma cópia de s no heap. Quem chamar libera com free. */   //> Quando uma função devolve memória, diga quem libera.
char *copia_texto(const char *s) {
    char *nova = malloc(strlen(s) + 1);    //> «strlen» não conta o «\0»: o «+ 1» é dele.
    if (nova == NULL) return NULL;         //> Repassa a falha para quem chamou.
    strcpy(nova, s);                       //> Copia as letras e o «\0».
    return nova;                           //> Seguro: o bloco do heap sobrevive ao «return».
}

int main(void) {
    char senha[] = "abc123";
    char *backup = copia_texto(senha);     //> Bloco novo, independente de «senha».
    if (backup == NULL) return 1;
    senha[0] = 'X';                        //> Mexer na original não afeta a cópia.
    printf("%s %s\n", senha, backup);
    free(backup);                          //> O «main» recebeu a memória, o «main» libera.
    return 0;
}
`,
          saida: 'Xbc123 abc123',
        }],
        ['atencao', '`malloc(strlen(s))` sem o `+ 1` é um dos erros mais comuns em C. O `strcpy` escreve o `\\0` fora do bloco: costuma “funcionar” nos testes e corromper a memória depois.'],
        ['regra', 'Para cada bloco, saiba responder: **quem é o dono**, e onde ele é liberado?'],
        ['checagem', {
          p: 'Quantos bytes o `malloc` precisa para guardar uma cópia de `"gato"`?',
          op: ['4', '5', '8', '3'],
          c: 1,
          exp: 'Quatro letras mais o `\\0`: `strlen("gato") + 1`, que dá 5.',
        }],
      ],
    },
    {
      titulo: 'Matriz dinâmica',
      blocos: [
        ['p', 'Para uma matriz de tamanho decidido na execução, faça um **array de ponteiros**, um por linha ([[m12]]). O ponteiro principal é um `int **`:'],
        ['codigo', {
          arquivo: 'matriz_dinamica.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int linhas = 3, colunas = 4;                      //> Poderiam vir do usuário.
    int **m = malloc(linhas * sizeof *m);             //> Primeiro, 3 ponteiros: um por linha.
    if (m == NULL) return 1;                          //> Confere o primeiro pedido.
    for (int i = 0; i < linhas; i++) {                //> Para cada linha...
        m[i] = malloc(colunas * sizeof *m[i]);        //> ...um bloco de 4 ints.
        if (m[i] == NULL) return 1;                   //> (Num programa real, liberaria as linhas já criadas.)
    }
    for (int i = 0; i < linhas; i++) {
        for (int j = 0; j < colunas; j++) {
            m[i][j] = (i + 1) * (j + 1);              //> Uso igual ao de uma matriz comum: uma tabuada.
            printf("%3d", m[i][j]);                   //> «%3d» alinha em colunas de 3.
        }
        printf("\n");
    }
    for (int i = 0; i < linhas; i++) free(m[i]);      //> Libera cada linha primeiro...
    free(m);                                          //> ...e só depois o array de ponteiros, senão perde os endereços das linhas.
    return 0;
}
`,
          saida: '  1  2  3  4\n  2  4  6  8\n  3  6  9 12',
        }],
        ['memoria', {
          titulo: 'A matriz 3 × 4 por dentro',
          celulas: [
            { nome: 'm (pilha)', valor: '0x8000', tipo: 'int **', end: '0x1000', aponta: '`m[0..2]`' },
            { nome: 'm[0] (heap)', valor: '0x9000', tipo: 'int *', end: '0x8000', aponta: 'linha 0: `1 2 3 4`' },
            { nome: 'm[1] (heap)', valor: '0x9100', tipo: 'int *', end: '0x8008', aponta: 'linha 1: `2 4 6 8`' },
            { nome: 'm[2] (heap)', valor: '0x9200', tipo: 'int *', end: '0x8010', aponta: 'linha 2: `3 6 9 12`' },
          ],
          nota: 'São 4 blocos separados no heap (1 de ponteiros e 3 linhas), por isso são 4 `free`.',
        }],
        ['dica', 'Mais rápido: **um único bloco** de `linhas * colunas` ints, acessando `v[i * colunas + j]`. Um `malloc`, um `free` e os dados ficam vizinhos.'],
      ],
    },
    {
      titulo: 'Os erros clássicos',
      blocos: [
        ['p', 'Memória dinâmica é a maior fonte de bugs em C e de falhas de segurança no mundo real. Quase todos caem nesta lista:'],
        ['tabela', {
          cab: ['Erro', 'Exemplo', 'O que acontece'],
          linhas: [
            ['**Vazamento**', '`malloc` sem `free`', 'memória presa até o programa terminar'],
            ['**Uso após free**', '`free(p); *p = 1;`', 'comportamento indefinido'],
            ['**free duplo**', '`free(p); free(p);`', 'corrompe o heap; no Windows, código `0xC0000374`'],
            ['**Ponteiro pendurado**', 'outra variável guarda o endereço liberado', 'o mesmo uso após free, mais escondido'],
            ['**Esquecer o +1**', '`malloc(strlen(s))`', 'o `\\0` vai para fora do bloco'],
            ['**Tamanho errado**', '`malloc(sizeof p)` para n ints', 'bloco pequeno, escrita fora dele'],
            ['**Não conferir NULL**', 'usar o retorno direto', 'se faltar memória, o programa quebra'],
            ['**free no que não veio do heap**', '`int x; free(&x);`', 'comportamento indefinido'],
          ],
        }],
        ['codigo', {
          arquivo: 'apos_free.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *p = malloc(sizeof *p);
    if (p == NULL) return 1;
    *p = 42;                  //> Certo: o bloco ainda é seu.
    free(p);                  //> «p» continua com o endereço antigo: virou ponteiro pendurado.
    printf("%d\n", *p);       //> Uso após free: indefinido.
    free(p);                  //> Free duplo: o Windows encerra o programa.
    return 0;
}
`,
          semRodar: true,
        }],
        ['p', 'Escrever `p = NULL;` logo após `free(p);` neutraliza os dois: `*p` quebraria de forma previsível e `free(NULL)` não faz nada.'],
        ['passos', [
          'Confira `NULL` depois de todo `malloc`.',
          'Tamanho: `quantidade * sizeof *ponteiro`; para strings, `strlen + 1`.',
          'Use `realloc` sempre com ponteiro temporário.',
          'Depois de `free(p)`, faça `p = NULL;`.',
          'Um `free` por bloco, na ordem inversa da criação.',
        ]],
        ['nota', 'Se o sistema recupera toda a memória quando o programa termina, por que liberar? Porque servidores, jogos e editores rodam por dias: um vazamento pequeno por chamada vira gigabytes. Ferramentas que apontam a linha do erro: **Valgrind** e **AddressSanitizer** (`-fsanitize=address`), no Linux e no macOS. O gcc MinGW do Windows não tem o AddressSanitizer; aqui existe o **Dr. Memory**.'],
        ['checagem', {
          p: 'Logo depois de `free(p);`, quanto vale `p`?',
          op: ['`NULL`, automaticamente', 'Zero bytes', 'O mesmo endereço, que não pertence mais a você', 'O valor que estava no bloco'],
          c: 2,
          exp: '`free` recebe uma cópia do ponteiro e não consegue mudar o seu `p`. Ele guarda o endereço antigo, agora inválido. Por isso o `p = NULL;`.',
        }],
      ],
    },
  ],
  resumoFinal: [
    'Pilha: locais, pequena e automática. Heap: blocos do `malloc`, vivos até o `free`.',
    '`int *v = malloc(n * sizeof *v);` e confira `NULL`. O conteúdo começa como lixo.',
    '`calloc` zera; `realloc` muda o tamanho. Use `realloc` com ponteiro temporário.',
    'Vetor dinâmico: separe tamanho de capacidade e dobre quando encher.',
    'String no heap: `malloc(strlen(s) + 1)`. O `+ 1` é do `\\0`.',
    'Cada bloco, exatamente um `free`. Depois dele, `p = NULL;`.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Onde fica o bloco devolvido por `malloc`, e quando ele deixa de existir?',
      op: ['Na pilha, quando a função termina', 'No heap, quando você chama `free`', 'Na região de dados, nunca', 'No heap, quando a função que chamou `malloc` termina'],
      c: 1,
      exp: 'Blocos do heap não dependem de função: vivem do `malloc` até o `free`. Por isso uma função pode devolver memória alocada, e esquecer o `free` causa vazamento.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *v = calloc(4, sizeof *v);
    if (v == NULL) return 1;
    v[1] = 5;
    int *t = realloc(v, 6 * sizeof *v);
    if (t == NULL) {
        free(v);
        return 1;
    }
    v = t;
    v[5] = 9;
    for (int i = 0; i < 4; i++) printf("%d ", v[i]);
    printf("%d\n", v[5]);
    free(v);
    return 0;
}
`,
      resposta: '0 5 0 0 9',
      exp: '`calloc` zera os 4 ints e `v[1]` vira 5. O `realloc` preserva os 4 primeiros (0 5 0 0) e `v[5]` recebe 9. O programa nunca lê `v[4]`, que tem lixo.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete o padrão de uso da memória dinâmica.',
      codigo: String.raw`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n = 3;
    int *v = [[1]](n * sizeof *v);
    if (v == [[2]]) return 1;
    int soma = 0;
    for (int i = 0; i < n; i++) {
        v[i] = i * i;
        soma += v[i];
    }
    printf("%d\n", soma);
    [[3]](v);
    return 0;
}
`,
      respostas: [['malloc'], ['NULL'], ['free']],
      saida: '5',
      exp: '`malloc` reserva, a comparação com `NULL` detecta falta de memória e `free` devolve o bloco. A soma é 0 + 1 + 4 = 5.',
    },
    {
      tipo: 'erro',
      p: 'Esta função de copiar texto às vezes funciona e às vezes corrompe a memória. Qual linha tem o defeito?',
      codigo: String.raw`
#include <stdlib.h>
#include <string.h>

char *copia(const char *s) {
    char *c = malloc(strlen(s));
    if (c == NULL) return NULL;
    strcpy(c, s);
    return c;
}
`,
      linha: 5,
      exp: 'Faltou o `+ 1` do `\\0`: o `strcpy` escreve um byte depois do fim do bloco. O certo é `malloc(strlen(s) + 1)`.',
    },
    {
      tipo: 'erro',
      p: 'O programa deveria guardar 10 inteiros, mas escreve fora do bloco. Onde está o erro?',
      codigo: String.raw`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n = 10;
    int *v = malloc(sizeof v);
    if (v == NULL) return 1;
    for (int i = 0; i < n; i++) v[i] = i;
    printf("%d\n", v[n - 1]);
    free(v);
    return 0;
}
`,
      linha: 6,
      exp: '`sizeof v` é o tamanho do **ponteiro** (8 bytes): cabem só 2 ints. O certo é `malloc(n * sizeof *v)`.',
    },
    {
      tipo: 'quiz',
      p: 'Por que se usa `int *tmp = realloc(v, novo);` em vez de `v = realloc(v, novo);`?',
      op: ['`realloc` não aceita o mesmo ponteiro duas vezes', 'Se falhar, vem `NULL` e você perderia o endereço do bloco antigo', 'Porque é mais rápido', 'Porque `realloc` sempre muda o endereço'],
      c: 1,
      exp: 'Na falha, o bloco original não é liberado. Com o temporário, `v` ainda aponta para ele e você pode usar ou liberar. E o `realloc` nem sempre muda o endereço.',
    },
    {
      tipo: 'programa',
      p: 'Leia `n` (1 ou mais) e depois `n` inteiros. Guarde-os num bloco de exatamente `n` elementos, alocado com `malloc`, e imprima-os **em ordem inversa**, separados por espaço. Libere a memória no fim.\n\nExemplo: entrada `4` e `10 20 30 40` → saída `40 30 20 10`.',
      testes: [
        { entrada: '4\n10 20 30 40\n', saida: '40 30 20 10\n' },
        { entrada: '1\n-7\n', saida: '-7\n' },
        { entrada: '6\n1 1 2 3 5 8\n', saida: '8 5 3 2 1 1\n' },
        { entrada: '3\n0 0 1\n', saida: '1 0 0\n' },
      ],
      dicas: ['`int *v = malloc(n * sizeof *v);` e confira se não veio `NULL`.', 'Leia com `scanf("%d", &v[i]);` e imprima com `for (int i = n - 1; i >= 0; i--)`.'],
      solucao: String.raw`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int *v = malloc(n * sizeof *v);           //> Exatamente «n» ints: o tamanho veio da entrada.
    if (v == NULL) return 1;                  //> Sem memória: sai com erro.
    for (int i = 0; i < n; i++) {
        scanf("%d", &v[i]);                   //> Endereço do elemento «i» dentro do bloco.
    }
    for (int i = n - 1; i >= 0; i--) {        //> Do último para o primeiro.
        printf("%d ", v[i]);
    }
    printf("\n");
    free(v);                                  //> Um «malloc», um «free».
    return 0;
}
`,
      exp: 'Um `int v[100]` fixo também passaria nos testes, mas quebraria com 101 números. Com `malloc`, o programa se adapta a qualquer `n` que caiba na memória.',
    },
    {
      tipo: 'programa',
      p: 'Leia inteiros até aparecer `0` (que não conta), num vetor que cresce com `realloc`. Imprima quantos foram lidos e, na linha seguinte, os **maiores que a média** na ordem lida, separados por espaço. Se nada for lido, imprima só `0`.\n\nExemplo: `4 8 6 2 0` (média 5) → saída `4` e, abaixo, `8 6`.',
      testes: [
        { entrada: '4 8 6 2 0\n', saida: '4\n8 6\n' },
        { entrada: '5 0\n', saida: '1\n' },
        { entrada: '0\n', saida: '0\n' },
        { entrada: '1 2 3 4 5 6 7 8 9 10 0\n', saida: '10\n6 7 8 9 10\n' },
        { entrada: '-3 -1 -2 0\n', saida: '3\n-1\n' },
      ],
      dicas: ['Guarde `tamanho` e `capacidade`; quando forem iguais, dobre com `realloc` usando um ponteiro temporário.', 'Calcule a média como `double`: `soma / (double)tamanho`. Com tamanho 0, não divida.', '`realloc(NULL, n)` age como `malloc`: dá para começar com `int *v = NULL;` e capacidade 0.'],
      solucao: String.raw`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *v = NULL;                                      //> Começa sem bloco nenhum.
    int tamanho = 0, capacidade = 0;
    long long soma = 0;                                 //> «long long» para não estourar.
    int x;
    while (scanf("%d", &x) == 1 && x != 0) {
        if (tamanho == capacidade) {
            int nova = capacidade == 0 ? 4 : capacidade * 2;    //> Primeira vez: 4; depois, dobra.
            int *tmp = realloc(v, nova * sizeof *v);           //> Com «v» nulo, age como «malloc».
            if (tmp == NULL) {
                free(v);
                return 1;
            }
            v = tmp;
            capacidade = nova;
        }
        v[tamanho++] = x;                               //> Guarda e conta.
        soma += x;
    }
    printf("%d\n", tamanho);
    if (tamanho > 0) {                                  //> Evita dividir por zero.
        double media = soma / (double)tamanho;          //> Divisão real.
        for (int i = 0; i < tamanho; i++) {
            if (v[i] > media) printf("%d ", v[i]);      //> Só os acima da média.
        }
        printf("\n");
    }
    free(v);                                            //> Seguro mesmo se «v» ficou NULL.
    return 0;
}
`,
      exp: 'Este problema **exige** guardar os números: a média só aparece no fim, e aí é preciso voltar a eles. É o caso típico do vetor dinâmico.',
    },
  ],
  flashcards: [
    ['Quais as 4 regiões de memória de um programa?', 'Código, dados (globais e `static`), heap (dinâmica) e pilha (locais).'],
    ['O que vive na pilha, e até quando?', 'Locais e parâmetros, enquanto a função roda. É pequena: 1 a 2 MB no Windows.'],
    ['Como alocar `n` ints em `int *v`?', '`v = malloc(n * sizeof *v);` e conferir se veio `NULL`.'],
    ['Diferença entre `malloc` e `calloc`?', '`calloc(qtd, tam)` zera o bloco; o do `malloc` vem com lixo.'],
    ['Para que serve `realloc`?', 'Mudar o tamanho de um bloco, preservando o conteúdo. O endereço pode mudar.'],
    ['Por que não `v = realloc(v, n);`?', 'Se falhar, vem `NULL`: você perde o endereço do bloco antigo e vaza memória.'],
    ['O que faz `free(NULL)`?', 'Nada. É permitido e seguro.'],
    ['O que vale `p` logo depois de `free(p)`?', 'O endereço antigo, agora inválido. Faça `p = NULL;`.'],
    ['Quantos bytes para copiar a string `s`?', '`strlen(s) + 1`: o `+1` é do `\\0`.'],
    ['Tamanho e capacidade num vetor dinâmico?', 'Tamanho: quantos estão guardados. Capacidade: quantos cabem no bloco atual.'],
    ['Como liberar uma matriz `int **m`?', '`free(m[i])` em cada linha e, por último, `free(m)`.'],
    ['Precisa de cast no retorno do `malloc` em C?', 'Não: `void *` converte sozinho. O cast só é obrigatório em C++.'],
  ],
  termos: [
    ['Heap', 'Região da memória dinâmica. Os blocos vivem do `malloc` até o `free`.'],
    ['Pilha (stack)', 'Região das variáveis locais e chamadas de função. Automática e de tamanho limitado.'],
    ['malloc', 'Reserva um bloco de bytes no heap e devolve seu endereço, ou `NULL`.'],
    ['calloc', 'Reserva um bloco para vários elementos e o preenche com zeros.'],
    ['realloc', 'Muda o tamanho de um bloco, preservando o conteúdo. Pode mudar o endereço.'],
    ['free', 'Devolve ao sistema um bloco alocado dinamicamente.'],
    ['Vazamento de memória', 'Memória alocada que nunca é liberada, em geral porque o endereço se perdeu.'],
    ['Uso após free', 'Acessar memória já liberada. Comportamento indefinido e fonte comum de falhas de segurança.'],
    ['Free duplo', 'Chamar `free` duas vezes no mesmo bloco. Corrompe o controle do heap.'],
    ['Vetor dinâmico', 'Array no heap que cresce conforme a necessidade, controlando tamanho e capacidade.'],
  ],
});
