CURSO.modulo({
  id: 'm11',
  num: 11,
  titulo: 'Ponteiros I: endereços e o operador *',
  resumo: 'Toda variável mora num endereço. Um ponteiro guarda esse endereço e deixa você mexer na variável de longe.',
  tempo: 20,
  objetivos: [
    'Obter o endereço de uma variável com `&` e mostrá-lo com `%p`',
    'Declarar um ponteiro e usar `*` para ler e escrever por ele',
    'Escrever funções que alteram as variáveis de quem chamou',
    'Usar `NULL` e evitar ponteiros sem valor inicial',
  ],
  secoes: [
    {
      titulo: 'Toda variável tem um endereço',
      blocos: [
        ['p', 'A memória é uma fila enorme de bytes, e cada byte tem um número: o **endereço**. Toda variável mora em algum endereço. O operador `&` diz qual:'],
        ['codigo', {
          arquivo: 'enderecos.c',
          fonte: String.raw`
#include <stdio.h>                                                   //> Traz o «printf».

int main(void) {
    int idade = 25;                                                  //> Ocupa 4 bytes em algum ponto da memória.
    double altura = 1.75;                                            //> Ocupa 8 bytes em outro ponto.
    printf("idade  = %d, mora em %p\n", idade, (void *)&idade);      //> «&idade» lê-se "endereço de idade". «%p» mostra endereços.
    printf("altura = %.2f, mora em %p\n", altura, (void *)&altura);  //> O «(void *)» é uma formalidade que o «%p» exige ([[m12]]).
    return 0;
}
`,
          saida: 'idade  = 25, mora em 0000003C2E5FFA9C\naltura = 1.75, mora em 0000003C2E5FFA90',
          variavel: true,
        }],
        ['memoria', {
          titulo: 'A rua da memória (endereços inventados)',
          celulas: [
            { nome: 'idade', valor: '25', tipo: 'int', end: '0x1000' },
            { nome: 'altura', valor: '1.75', tipo: 'double', end: '0x1008' },
          ],
          nota: 'Endereços reais são longos e mudam a cada execução: o Windows os embaralha por segurança (ASLR). Nos desenhos usamos endereços curtos e inventados.',
        }],
        ['analogia', 'Pense numa rua. Cada variável é uma casa: o nome é o morador, o valor é o que tem dentro e o endereço é o número na porta.'],
        ['atencao', 'Só tem endereço quem mora na memória. `&25` e `&(x + 1)` não compilam: um número solto ou uma conta não têm casa.'],
        ['checagem', {
          p: 'Se `x` é um `int`, o que é `&x`?',
          op: ['O valor de `x`', 'O endereço onde `x` está guardado', 'O tamanho de `x` em bytes', 'Uma cópia de `x`'],
          c: 1,
          exp: 'O valor é `x`, o endereço é `&x` e o tamanho é `sizeof x`.',
        }],
      ],
    },
    {
      titulo: 'Ponteiro: o papel com o número da casa',
      blocos: [
        ['p', 'Um endereço é só um número, então cabe numa variável. Uma variável que guarda endereço se chama **ponteiro**. Com `*` você vai até a casa e mexe lá dentro:'],
        ['codigo', {
          arquivo: 'ponteiro.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int placar = 10;                      //> Uma variável comum.
    int *p = &placar;                     //> «p» é um **ponteiro para int** e guarda o endereço de «placar».
    printf("*p = %d\n", *p);              //> «*p»: vá ao endereço guardado em «p» e pegue o valor. Dá 10.
    *p = 99;                              //> Escreve 99 lá. «p» não muda: muda a casa para onde ele aponta.
    printf("placar = %d\n", placar);      //> Prova: «placar» virou 99 sem ninguém escrever «placar = 99».
    return 0;
}
`,
          saida: '*p = 10\nplacar = 99',
        }],
        ['memoria', {
          titulo: 'Depois de `*p = 99;`',
          celulas: [
            { nome: 'placar', valor: '99', tipo: 'int', end: '0x1000', dest: true },
            { nome: 'p', valor: '0x1000', tipo: 'int *', end: '0x1008', aponta: '`placar`' },
          ],
          nota: 'O valor de `p` é o endereço de `placar`. O próprio `p` também mora num endereço: é uma variável como outra qualquer.',
        }],
        ['analogia', '`p` é o papel com o número anotado; `*p` é a casa. `p = &outra;` troca o número do papel. `*p = 5;` muda o que tem dentro da casa.'],
        ['tabela', {
          cab: ['Onde o `*` aparece', 'Exemplo', 'Significa'],
          linhas: [
            ['Na declaração', '`int *p;`', '`p` é ponteiro para `int`'],
            ['Antes de um ponteiro', '`*p = 5;`', 'o conteúdo do endereço guardado em `p`'],
            ['Entre dois valores', '`a * b`', 'multiplicação'],
          ],
        }],
        ['nota', 'Por que o ponteiro tem tipo? O endereço diz onde o dado começa, mas não quantos bytes ler. Um `int *` lê 4 bytes como inteiro, um `double *` lê 8 e um `char *` lê 1. Para ler a declaração, vá da direita para a esquerda: `int *p` é “p é ponteiro para int”.'],
        ['regra', '`&` e `*` são opostos: `&` vai da variável ao endereço, `*` vai do endereço à variável. Logo, `*&x` é o próprio `x`.'],
        ['checagem', {
          p: 'Depois de `int a = 3; int *p = &a; *p = *p + 1;`, quanto vale `a`?',
          op: ['3', 'O endereço de `a` mais 1', '4', 'Não compila'],
          c: 2,
          exp: '`*p` é a casa de `a`. A linha lê 3 de lá, soma 1 e escreve 4 na mesma casa.',
        }],
      ],
    },
    {
      titulo: 'Para que servem: a troca',
      blocos: [
        ['p', 'C passa argumentos **por valor**: a função recebe cópias ([[m08]]). Por isso `troca_errada` não troca nada. Já `troca` recebe endereços e mexe nas variáveis originais:'],
        ['codigo', {
          arquivo: 'troca.c',
          fonte: String.raw`
#include <stdio.h>

void troca_errada(int a, int b) {   //> «a» e «b» são cópias de x e y.
    int temp = a;
    a = b;
    b = temp;                       //> Troca as cópias, que somem no fim da função.
}

void troca(int *a, int *b) {        //> Agora «a» e «b» são os endereços de x e y.
    int temp = *a;                  //> Lê o valor da casa de x.
    *a = *b;                        //> Escreve na casa de x o valor de y.
    *b = temp;                      //> Escreve na casa de y o antigo x. Trocou de verdade.
}

int main(void) {
    int x = 1, y = 2;
    troca_errada(x, y);             //> Passa os valores 1 e 2.
    printf("troca_errada: x = %d, y = %d\n", x, y);   //> Nada mudou.
    troca(&x, &y);                  //> Passa os endereços: note o «&».
    printf("troca:        x = %d, y = %d\n", x, y);   //> Agora sim: 2 e 1.
    return 0;
}
`,
          saida: 'troca_errada: x = 1, y = 2\ntroca:        x = 2, y = 1',
        }],
        ['memoria', {
          titulo: 'Dentro de `troca(&x, &y)`, antes de `*a = *b;`',
          celulas: [
            { nome: 'x (main)', valor: '1', tipo: 'int', end: '0x2000', dest: true },
            { nome: 'y (main)', valor: '2', tipo: 'int', end: '0x2004', dest: true },
            { nome: 'a (troca)', valor: '0x2000', tipo: 'int *', end: '0x1F00', aponta: '`x`' },
            { nome: 'b (troca)', valor: '0x2004', tipo: 'int *', end: '0x1F08', aponta: '`y`' },
          ],
          nota: 'A função ainda recebe cópias, mas agora são cópias de endereços. Com o endereço, ela alcança as casas do `main`.',
        }],
        ['analogia', 'Passar por valor é entregar uma fotocópia: a pessoa rabisca à vontade e o seu original não muda. Passar o endereço é entregar a chave de casa.'],
        ['p', 'Ponteiros também são a base de:'],
        ['lista', [
          'arrays e strings ([[m12]]);',
          'memória pedida durante a execução, com `malloc` ([[m13]]);',
          'passar dados grandes sem copiar ([[m14]]);',
          'listas e árvores ([[m20]]).',
        ]],
        ['checagem', {
          p: 'Na chamada `troca(&x, &y)`, o que a função recebe?',
          op: ['Cópias dos endereços de `x` e `y`', 'Os valores 1 e 2', 'As próprias variáveis, sem cópia', 'Nada: o `&` é enfeite'],
          c: 0,
          exp: 'C sempre passa cópias. Aqui são cópias de endereços, e isso basta: com `*a` a função escreve direto na casa de `x`.',
        }],
      ],
    },
    {
      titulo: 'O & do scanf e vários resultados',
      blocos: [
        ['p', 'Agora o `&` do `scanf` faz sentido: ele precisa **escrever** na sua variável, então precisa do endereço dela. A mesma ideia deixa uma função entregar dois resultados de uma vez:'],
        ['codigo', {
          arquivo: 'troco.c',
          fonte: String.raw`
#include <stdio.h>

void divide(int a, int b, int *quociente, int *resto) {   //> «a» e «b» entram. «quociente» e «resto» dizem onde escrever as respostas.
    *quociente = a / b;                                  //> Escreve na variável de quem chamou.
    *resto = a % b;                                      //> E na outra.
}

int main(void) {
    int reais, notas, sobra;                             //> «notas» e «sobra» começam vazias: a função vai preenchê-las.
    scanf("%d", &reais);                                 //> O «scanf» recebe o endereço para guardar o número lido.
    divide(reais, 5, &notas, &sobra);                    //> Mesma ideia: entrega os endereços.
    printf("%d notas de 5 e sobram %d reais\n", notas, sobra);   //> No «printf» não vai «&»: ele só lê.
    return 0;
}
`,
          entrada: '17\n',
          saida: '3 notas de 5 e sobram 2 reais',
        }],
        ['dica', 'Ponteiros usados assim se chamam **parâmetros de saída**. Costume útil: entradas primeiro, saídas no fim da lista.'],
        ['atencao', 'Sem o `&`, o `scanf` usa o **valor** da variável como se fosse endereço e escreve num lugar qualquer. O gcc avisa: `expects argument of type \'int *\'`. Nunca ignore esse aviso.'],
        ['nota', 'Com strings não vai `&`: em `scanf("%49s", nome)`, o nome do array já vira o endereço do primeiro caractere. O motivo está no [[m12]].'],
        ['checagem', {
          p: 'Por que `divide` recebe `int *quociente` e não `int quociente`?',
          op: ['Ponteiros são mais rápidos', 'O `return` não devolve inteiros', 'O resultado de `/` é um endereço', 'Para escrever na variável de quem chamou'],
          c: 3,
          exp: 'Com `int quociente`, a função receberia uma cópia e o resultado sumiria no fim. Com o endereço, `*quociente = ...` escreve direto na variável do `main`.',
        }],
      ],
    },
    {
      titulo: 'NULL e ponteiros selvagens',
      blocos: [
        ['p', 'Ponteiro declarado sem valor guarda **lixo**: um endereço qualquer. Usá-lo é **comportamento indefinido** ([[m19]]): pode travar, corromper outra variável ou “funcionar” por sorte.'],
        ['codigo', {
          arquivo: 'selvagem.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int *p;               //> Sem valor inicial: lixo. É um **ponteiro selvagem**.
    *p = 10;              //> Escreve 10 num endereço aleatório. Ninguém sabe o que acontece.
    printf("%d\n", *p);   //> Ler também é indefinido.
    return 0;
}
`,
          semRodar: true,
        }],
        ['p', 'Para dizer “não aponta para nada”, use **`NULL`**. E confira antes de usar:'],
        ['codigo', {
          arquivo: 'null.c',
          fonte: String.raw`
#include <stdio.h>

void mostra(int *p) {
    if (p == NULL) {                  //> Confere antes de tocar em «*p».
        printf("(sem recorde)\n");    //> Avisa em vez de quebrar.
        return;
    }
    printf("recorde = %d\n", *p);     //> Só chega aqui se «p» aponta para algo real.
}

int main(void) {
    int recorde = 42;
    int *p = NULL;                    //> Ainda não aponta para nada, e isso fica explícito.
    mostra(p);                        //> A função vê o NULL e não quebra.
    p = &recorde;                     //> Agora aponta para «recorde».
    mostra(p);                        //> Mostra 42.
    return 0;
}
`,
          saida: '(sem recorde)\nrecorde = 42',
        }],
        ['p', 'Usar `*p` com `p` valendo `NULL` também é erro, mas **previsível**: o Windows encerra o programa na hora (código `0xC0000005`). Lixo é pior, porque corrompe dados em silêncio.'],
        ['regra', 'Todo ponteiro nasce apontando para algo válido ou para `NULL`. Nunca com lixo.'],
      ],
    },
    {
      titulo: 'Duas pegadinhas e um resumo',
      blocos: [
        ['p', 'Em `int *a, b;` só `a` é ponteiro: o `*` gruda no nome, não no tipo. E todo ponteiro ocupa o mesmo espaço, aponte para o que for:'],
        ['codigo', {
          arquivo: 'pegadinhas.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int *a, b;                 //> Só «a» é ponteiro. «b» é um «int» comum.
    int x = 5;
    a = &x;                    //> «a» recebe um endereço.
    b = x;                     //> «b» recebe uma cópia do valor.
    *a = 8;                    //> Muda «x» pelo ponteiro. «b» continua 5.
    printf("x = %d, b = %d\n", x, b);
    printf("ponteiro: %zu bytes\n", sizeof a);   //> 8 bytes num sistema de 64 bits, seja qual for o tipo apontado.
    return 0;
}
`,
          saida: 'x = 8, b = 5\nponteiro: 8 bytes',
        }],
        ['tabela', {
          cab: ['Com `int x = 5; int *p = &x;`', 'Vale', 'Significa'],
          linhas: [
            ['`x`', '5', 'o valor de `x`'],
            ['`&x`', '`0x1000` (exemplo)', 'onde `x` mora'],
            ['`p`', '`0x1000`', 'o endereço guardado em `p`'],
            ['`*p`', '5', 'o valor na casa apontada'],
            ['`&p`', '`0x1008` (exemplo)', 'onde o próprio `p` mora'],
            ['`*p = 9;`', '`x` passa a valer 9', 'escrever pelo ponteiro'],
            ['`p = &y;`', '`p` passa a apontar para `y`', 'mudar o alvo do ponteiro'],
          ],
        }],
        ['dica', 'Ponteiros confundindo? **Desenhe**: uma caixa por variável, com nome, valor e endereço, e uma seta saindo de cada ponteiro.'],
        ['checagem', {
          p: 'Em `int *a, b;`, qual é o tipo de `b`?',
          op: ['`int *`', 'Não compila', '`int`', 'Depende do valor inicial'],
          c: 2,
          exp: 'O `*` vale só para o nome logo depois dele. Para dois ponteiros: `int *a, *b;`. Mais claro ainda: uma declaração por linha.',
        }],
      ],
    },
  ],
  resumoFinal: [
    '`&x` é o endereço de `x`; `%p` o mostra.',
    'Ponteiro guarda endereço: `int *p = &x;` faz `p` apontar para `x`.',
    '`*p` é a casa apontada: serve para ler e para escrever nela.',
    'Passando endereços, uma função altera variáveis de quem chamou. Por isso o `scanf` pede `&`.',
    'Ponteiro sem valor é lixo: inicialize com um endereço válido ou `NULL`.',
    '`int *a, b;` só faz `a` ponteiro. Todo ponteiro tem 8 bytes em 64 bits.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Com `int n = 8; int *p = &n;`, qual expressão vale **8**?',
      op: ['`p`', '`&p`', '`*p`', '`&n`'],
      c: 2,
      exp: '`*p` é o conteúdo da casa de `n`. Já `p` e `&n` são o endereço de `n`, e `&p` é o endereço do próprio ponteiro.',
    },
    {
      tipo: 'saida',
      p: 'Atenção ao que muda e ao que não muda. Qual é a saída?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int x = 1, y = 2;
    int *p = &x;
    *p = 10;
    p = &y;
    *p = 20;
    printf("%d %d\n", x, y);
    return 0;
}
`,
      resposta: '10 20',
      exp: '`p` aponta para `x` e escreve 10 nele. Depois `p = &y` troca o alvo (o papel), e `*p = 20` escreve em `y`. `x` fica com 10.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete a função que troca dois inteiros e a chamada dela.',
      codigo: String.raw`
#include <stdio.h>

void troca(int [[1]]a, int *b) {
    int t = [[2]];
    *a = *b;
    [[3]] = t;
}

int main(void) {
    int x = 3, y = 7;
    troca([[4]], &y);
    printf("%d %d\n", x, y);
    return 0;
}
`,
      respostas: [['*'], ['*a'], ['*b'], ['&x']],
      saida: '7 3',
      exp: '`a` é ponteiro (`int *a`); `t` guarda o valor apontado (`*a`); o antigo vai para a casa de `b` (`*b = t`); e a chamada passa endereços (`&x`).',
    },
    {
      tipo: 'erro',
      p: 'Este programa compila (com aviso), mas quebra ao rodar. Qual linha tem o erro?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int idade;
    scanf("%d", idade);
    printf("Você tem %d anos\n", idade);
    return 0;
}
`,
      linha: 5,
      exp: 'Faltou o `&`: o `scanf` recebe o **valor** (lixo) de `idade` e o usa como endereço. O certo é `scanf("%d", &idade);`.',
    },
    {
      tipo: 'erro',
      p: 'A função deveria zerar a variável de quem chamou, mas o `main` continua mostrando 50. Qual linha está errada?',
      codigo: String.raw`
#include <stdio.h>

void zera(int *n) {
    n = 0;
}

int main(void) {
    int pontos = 50;
    zera(&pontos);
    printf("%d\n", pontos);
    return 0;
}
`,
      linha: 4,
      exp: '`n = 0;` muda o **ponteiro**, não a variável apontada. O certo é `*n = 0;`: escrever na casa para onde `n` aponta.',
    },
    {
      tipo: 'quiz',
      p: 'Num Windows de 64 bits, quanto vale `sizeof(char *)`?',
      op: ['1, porque um char ocupa 1 byte', '4', '8', 'Depende do texto apontado'],
      c: 2,
      exp: 'Ponteiro guarda endereço, e aqui endereço tem 64 bits (8 bytes), qualquer que seja o tipo apontado.',
    },
    {
      tipo: 'programa',
      p: 'Escreva `void dobra(int *n)`, que dobra o valor da variável apontada. No `main`, leia um inteiro, chame `dobra` com o endereço dele **duas vezes** e imprima o resultado.\n\nExemplo: entrada `5` → saída `20`.',
      inicial: String.raw`
#include <stdio.h>

void dobra(int *n) {

}

int main(void) {
    int x;
    scanf("%d", &x);

    return 0;
}
`,
      testes: [
        { entrada: '5\n', saida: '20\n' },
        { entrada: '0\n', saida: '0\n' },
        { entrada: '-3\n', saida: '-12\n' },
        { entrada: '1000\n', saida: '4000\n' },
      ],
      dicas: ['Dentro de `dobra`, mude a casa apontada, não o endereço.', 'O corpo é uma linha: `*n = *n * 2;`. No `main`: `dobra(&x);` duas vezes.'],
      solucao: String.raw`
#include <stdio.h>

void dobra(int *n) {          //> Recebe o endereço da variável.
    *n = *n * 2;              //> Lê o valor apontado, dobra e escreve de volta.
}

int main(void) {
    int x;
    scanf("%d", &x);
    dobra(&x);                //> Passa o endereço: a função altera o x daqui.
    dobra(&x);                //> De novo: 4 vezes o valor inicial.
    printf("%d\n", x);
    return 0;
}
`,
      exp: 'Com `dobra(x)`, sem `&`, o gcc reclama: a função espera `int *`. O `&` é a ponte entre a variável e o ponteiro.',
    },
    {
      tipo: 'programa',
      p: 'Escreva `void divide(int a, int b, int *q, int *r)`, que guarda o quociente e o resto de `a / b` nas variáveis apontadas. No `main`, leia dois inteiros positivos e imprima quociente e resto separados por espaço.\n\nExemplo: entrada `17 5` → saída `3 2`.',
      testes: [
        { entrada: '17 5\n', saida: '3 2\n' },
        { entrada: '10 2\n', saida: '5 0\n' },
        { entrada: '3 7\n', saida: '0 3\n' },
        { entrada: '100 1\n', saida: '100 0\n' },
      ],
      exemplos: 2,
      dicas: ['Quociente é `a / b`; resto é `a % b` ([[m05]]).', 'Na função: `*q = a / b;` e `*r = a % b;`. No `main`: `divide(a, b, &q, &r);`.'],
      solucao: String.raw`
#include <stdio.h>

void divide(int a, int b, int *q, int *r) {   //> Duas entradas e duas saídas.
    *q = a / b;                               //> Escreve o quociente onde «q» aponta.
    *r = a % b;                               //> Escreve o resto onde «r» aponta.
}

int main(void) {
    int a, b, q, r;
    scanf("%d %d", &a, &b);
    divide(a, b, &q, &r);                     //> Entrega os endereços para a função preencher.
    printf("%d %d\n", q, r);
    return 0;
}
`,
      exp: 'Esse padrão de parâmetros de saída aparece em toda a biblioteca padrão. O próprio `scanf` é um exemplo.',
    },
  ],
  flashcards: [
    ['O que faz `&` antes de uma variável?', 'Dá o endereço dela: `&x` é “o endereço de x”.'],
    ['Qual especificador do `printf` mostra um endereço?', '`%p`, com o ponteiro convertido para `(void *)`.'],
    ['O que é um ponteiro?', 'Uma variável que guarda um endereço de memória.'],
    ['O que significa `*p` numa expressão?', 'O conteúdo guardado no endereço que está em `p` (desreferenciar).'],
    ['Diferença entre `p = &y;` e `*p = y;`?', '`p = &y;` muda para onde `p` aponta. `*p = y;` muda o valor da casa apontada.'],
    ['Por que `troca(int a, int b)` não troca nada?', 'Recebe cópias. Use `troca(int *a, int *b)` e chame `troca(&x, &y)`.'],
    ['Por que o `scanf` precisa de `&`?', 'Ele escreve na sua variável, então precisa saber onde ela mora.'],
    ['O que é `NULL`?', 'Valor de ponteiro que significa “não aponta para nada”.'],
    ['O que é um ponteiro selvagem?', 'Ponteiro sem valor inicial: aponta para lugar desconhecido. Usá-lo é comportamento indefinido.'],
    ['Em `int *a, b;`, quem é ponteiro?', 'Só `a`. `b` é `int`.'],
    ['Quanto ocupa um ponteiro em 64 bits?', '8 bytes, seja qual for o tipo apontado.'],
  ],
  termos: [
    ['Endereço de memória', 'Número que identifica uma posição da memória. O de uma variável é o do seu primeiro byte.'],
    ['Ponteiro', 'Variável que guarda um endereço de memória. Declarado com `*`, como `int *p`.'],
    ['Operador & (endereço de)', 'Antes de uma variável, devolve o endereço dela: `&x`.'],
    ['Desreferenciar', 'Acessar o valor no endereço apontado, com `*`: `*p`.'],
    ['NULL', 'Valor especial de ponteiro que significa “não aponta para nada”.'],
    ['Ponteiro selvagem', 'Ponteiro não inicializado, cujo valor é lixo. Usá-lo é comportamento indefinido.'],
    ['Parâmetro de saída', 'Parâmetro ponteiro que a função usa para escrever um resultado na variável de quem chamou.'],
    ['%p', 'Especificador do `printf` que mostra um endereço de memória.'],
  ],
});
