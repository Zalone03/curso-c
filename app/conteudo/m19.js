CURSO.modulo({
  id: 'm19',
  num: 19,
  titulo: 'Comportamento indefinido e armadilhas',
  resumo: 'O lado perigoso do C: comportamento indefinido, armadilhas clássicas e como se defender delas.',
  tempo: 20,
  objetivos: [
    'Distinguir comportamento definido pela implementação, não especificado e indefinido',
    'Reconhecer os comportamentos indefinidos mais comuns',
    'Identificar armadilhas que compilam mas fazem a coisa errada',
    'Usar avisos, `-Werror` e `-fanalyzer` para se proteger',
  ],
  secoes: [
    {
      titulo: 'Três zonas cinzentas',
      blocos: [
        ['p', 'O padrão do C é um **contrato**: siga as regras e o compilador garante o resultado. Fora delas existem três zonas cinzentas:'],
        ['tabela', {
          cab: ['Categoria', 'O que significa', 'Exemplo'],
          linhas: [
            ['**Definido pela implementação**', 'Cada compilador escolhe uma regra e a **documenta**', 'tamanho do `long`; `>>` em número negativo'],
            ['**Não especificado**', 'Há opções válidas; o compilador escolhe sem avisar', 'quem roda primeiro em `f(a(), b())`'],
            ['**Indefinido** (UB)', 'O padrão não garante **nada**', 'índice fora do array, overflow de `int`, usar `NULL`'],
          ],
        }],
        ['p', 'Comportamento indefinido (*undefined behavior*, UB) não quer dizer “trava”. Pode travar, dar lixo ou **funcionar perfeitamente** hoje e falhar amanhã, com outro compilador ou outros dados. Esse é o pior caso: o bug fica escondido.'],
        ['analogia', 'Uma praia sem salva-vidas. “Nadei ali ontem e nada aconteceu” não torna o lugar seguro. O UB é a parte do mapa onde o padrão não pôs salva-vidas.'],
        ['checagem', {
          p: 'Um programa com comportamento indefinido rodou certo 100 vezes seguidas. O que isso prova?',
          op: ['Que ele está correto', 'Que o UB não acontece nesse compilador', 'Nada: pode falhar com outro compilador, opções ou dados', 'Que basta compilar com -Wall'],
          c: 2,
          exp: 'UB pode parecer funcionar por acaso. Mudando a versão do compilador, a otimização ou os dados de entrada, o comportamento pode mudar sem aviso.',
        }],
      ],
    },
    {
      titulo: 'O compilador usa o UB contra você',
      blocos: [
        ['p', 'O compilador **supõe que seu programa não tem UB** e otimiza com base nisso. Veja uma tentativa comum, e errada, de detectar overflow:'],
        ['codigo', {
          arquivo: 'estouro.c',
          fonte: String.raw`
#include <stdio.h>
#include <limits.h>                           //> Traz «INT_MAX».

int vai_estourar(int x) {                     //> Deveria devolver 1 se x + 1 estourasse.
    return x + 1 < x;                         //> Overflow de «int» é UB. Sem UB, x + 1 nunca é menor que x...
}                                             //> ...então o compilador conclui que a função sempre devolve 0.

int main(void) {
    printf("%d\n", vai_estourar(INT_MAX));    //> O programador esperava 1.
    return 0;
}
`,
          semRodar: true,
        }],
        ['terminal', String.raw`
> gcc -std=c17 -Wall -Wextra -O0 estouro.c -o estouro.exe
> .\estouro.exe
0
> gcc -std=c17 -Wall -Wextra -O0 -fwrapv estouro.c -o estouro.exe
> .\estouro.exe
1`],
        ['p', 'Nenhum aviso, e o teste sumiu, mesmo com `-O0`. Só `-fwrapv` (que **define** que o overflow dá a volta) muda a resposta. O jeito certo é testar **antes** de fazer a conta:'],
        ['codigo', {
          arquivo: 'estouro_certo.c',
          fonte: String.raw`
#include <stdio.h>
#include <limits.h>

int vai_estourar(int x) {
    return x > INT_MAX - 1;                   //> «INT_MAX - 1» nunca estoura. Nenhuma conta perigosa é feita.
}

int main(void) {
    printf("%d\n", vai_estourar(INT_MAX));    //> 1: somar 1 ao maior int estouraria.
    printf("%d\n", vai_estourar(5));          //> 0: 5 + 1 cabe.
    return 0;
}
`,
          saida: '1\n0',
        }],
        ['dica', 'Para somas em geral: com `b > 0`, `a + b` estoura quando `a > INT_MAX - b`. O gcc também oferece `__builtin_add_overflow`, e o C23 trouxe `ckd_add`.'],
        ['checagem', {
          p: 'Por que o gcc pode simplesmente apagar o teste `x + 1 < x`?',
          op: ['Porque supõe que overflow de `int` nunca acontece', 'Porque é erro de sintaxe', 'Porque `-O0` desliga testes', 'Porque `INT_MAX` não existe'],
          c: 0,
          exp: 'Overflow com sinal é UB, e o compilador pode supor que UB não ocorre. Sem overflow, `x + 1 < x` é sempre falso, então o teste vira 0.',
        }],
      ],
    },
    {
      titulo: 'UBs de memória',
      blocos: [
        ['p', 'São os mais comuns e os mais perigosos: além de bugs, viram **falhas de segurança**. Um invasor pode usar uma escrita fora do lugar para rodar o código dele.'],
        ['tabela', {
          cab: ['Comportamento indefinido', 'Exemplo', 'Como evitar'],
          linhas: [
            ['Índice fora do array', '`int v[3]; v[3] = 1;`', 'Laços com `i < n`; tamanho sempre junto do array ([[m09]])'],
            ['Variável não inicializada', '`int n; printf("%d", n);`', 'Inicialize **na declaração**'],
            ['Desreferenciar `NULL`', '`int *p = NULL; *p = 1;`', 'Teste `if (p != NULL)` antes ([[m11]])'],
            ['Ponteiro selvagem', '`int *p; *p = 1;`', 'Todo ponteiro nasce `NULL` ou válido'],
            ['Usar depois do `free`', '`free(p); p[0] = 1;`', '`p = NULL;` logo depois do `free` ([[m13]])'],
            ['`free` duplo', '`free(p); free(p);`', 'Idem: `free(NULL)` é inofensivo'],
            ['Devolver endereço de local', '`int x; return &x;`', 'Devolva o valor ou use `malloc` ([[m12]])'],
            ['Modificar string literal', '`char *s = "abc"; s[0] = \'X\';`', 'Use `char s[] = "abc";`, uma cópia modificável'],
            ['Estourar um buffer', '`strcpy(dez_bytes, texto_de_vinte)`', '`snprintf`, `fgets`, tamanhos conferidos ([[m10]])'],
          ],
        }],
        ['codigo', {
          arquivo: 'literal.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    char s1[] = "abc";                        //> Array: uma CÓPIA modificável do texto.
    s1[0] = 'X';                              //> Permitido: mexe na cópia.
    printf("%s\n", s1);                       //> Xbc
    char *s2 = "abc";                         //> Ponteiro para o literal, em memória **só de leitura**.
    s2[0] = 'X';                              //> UB, e o gcc nem avisa. No Windows, costuma derrubar o programa.
    printf("%s\n", s2);                       //> Depois de um UB, nada é garantido.
    return 0;
}
`,
          semRodar: true,
        }],
        ['p', 'No seu PC esse programa cai. Até o `Xbc` impresso antes pode sumir: ele estava num buffer que não chegou a ser esvaziado.'],
        ['regra', 'Inicialize **tudo** na declaração. Ponteiro nasce `NULL` ou válido e volta a `NULL` depois do `free`. Array anda sempre junto com o tamanho.'],
        ['nota', 'Um UB de memória mais sutil: **aliasing estrito**. Ler um `float` através de um `int *` é UB, porque o compilador supõe que ponteiros de tipos diferentes não apontam para o mesmo lugar. Para ver os bytes de algo, use `unsigned char *` ([[m17]]) ou `memcpy`.'],
        ['checagem', {
          p: 'Qual destas linhas **não** é comportamento indefinido?',
          op: ['`char *s = "oi"; s[0] = \'O\';`', '`char s[] = "oi"; s[0] = \'O\';`', '`int v[2]; v[2] = 0;`', '`int *p = NULL; *p = 5;`'],
          c: 1,
          exp: '`char s[] = "oi"` cria uma cópia modificável. As outras: modificar literal, índice 2 num array de 2 posições (válidos: 0 e 1) e escrever em `NULL`.',
        }],
      ],
    },
    {
      titulo: 'UBs de contas e de ordem',
      blocos: [
        ['lista', [
          '**Overflow de `int`**: `INT_MAX + 1`, `INT_MIN / -1`. Com `unsigned` é definido ([[m17]]).',
          '**Divisão inteira por zero**: `x / 0` e `x % 0`. No Windows, derruba o programa.',
          '**Deslocamento** negativo, ou maior ou igual à largura do tipo: `1u << 32`.',
          '**Converter** um `double` que não cabe no inteiro: `(int)1e20`.',
        ]],
        ['p', 'Outra família: **modificar e usar** a mesma variável numa expressão, sem nada que defina a ordem.'],
        ['codigo', {
          arquivo: 'trechos',
          fonte: String.raw`
i = i++;                     //> UB: «i» muda duas vezes, sem ordem definida.
v[i] = i++;                  //> UB: o índice lê «i» enquanto o «++» o altera.
printf("%d %d\n", i, i++);   //> UB: um argumento lê, o outro modifica.
x = f() + g();               //> Válido, mas **não especificado**: f() ou g() pode rodar primeiro.
`,
        }],
        ['p', 'O gcc avisa os três primeiros (`-Wsequence-point`). A regra é simples: **uma alteração por instrução**. Se a ordem importa, quebre em linhas.'],
        ['atencao', 'Formato errado no `printf` também é UB: `printf("%d", 3.5)` passa um `double` onde se espera `int`. O gcc avisa com `-Wformat`. Nunca ignore.'],
        ['nota', 'Divisão de **ponto flutuante** por zero não é UB na prática: o IEEE 754 define `inf` ou `nan`. Os **pontos de sequência** (o `;`, `&&`, `||`, `?:` e a vírgula) garantem que tudo antes deles terminou. Em `printf("%d %d", a(), b())`, este gcc roda `b()` primeiro; outro pode fazer o contrário.'],
        ['checagem', {
          p: 'Em `printf("%d %d\\n", f(), g());`, qual função roda primeiro?',
          op: ['Sempre f(), porque está à esquerda', 'Sempre g()', 'Não especificado: depende do compilador', 'As duas ao mesmo tempo'],
          c: 2,
          exp: 'A ordem de avaliação dos argumentos não é especificada. O programa é válido, mas não conte com nenhuma ordem.',
        }],
      ],
    },
    {
      titulo: 'Armadilhas que compilam',
      blocos: [
        ['p', 'Nem todo bug é UB. Estas armadilhas fazem algo **bem definido**, só que não o que você queria. Preveja a saída antes de olhar:'],
        ['codigo', {
          arquivo: 'armadilhas.c',
          fonte: String.raw`
#include <stdio.h>

#define DOBRO(x) x * 2                        //> Macro sem parênteses: o texto é colado como está ([[m16]]).

int main(void) {
    int x = 3;
    if (x = 5) {                              //> Atribuição! x vira 5, e 5 é verdadeiro.
        printf("x agora vale %d\n", x);
    }
    if (x > 10);                              //> O «;» é o corpo do if: um comando vazio.
    {                                         //> Este bloco não pertence ao if: roda sempre.
        printf("este bloco sempre roda\n");
    }
    switch (x) {
        case 5: printf("cinco\n");            //> Sem «break», a execução cai no case seguinte.
        case 6: printf("seis\n"); break;
    }
    printf("%d\n", 1 / 2 * 10);               //> 1 / 2 é divisão inteira: 0. Vezes 10, 0.
    printf("%d\n", DOBRO(1 + 2));             //> Vira 1 + 2 * 2 = 5, não 6.
    if (x & 1 == 0) {                         //> «==» vem antes de «&»: vira x & 0. Nunca entra.
        printf("x é par\n");
    }
    return 0;                                 //> O gcc avisou de quase tudo. Por isso -Wall -Wextra.
}
`,
          saida: 'x agora vale 5\neste bloco sempre roda\ncinco\nseis\n0\n5',
          avisos: true,
        }],
        ['p', 'Mais cinco que mordem do mesmo jeito:'],
        ['tabela', {
          cab: ['Armadilha', 'O que acontece', 'Certo'],
          linhas: [
            ['Strings com `==`', '`s == "sim"` compara **endereços**', '`strcmp(s, "sim") == 0`'],
            ['`double` com `==`', '`0.1 + 0.2 == 0.3` é falso ([[m17]])', '`fabs(a - b) < 1e-9`'],
            ['`getchar` num `char`', 'Confunde EOF com um byte válido', '`int c = getchar();`'],
            ['`sizeof` de parâmetro array', 'Dá o tamanho do ponteiro (8)', 'Passe o tamanho como parâmetro'],
            ['unsigned menos 1', '`strlen("") - 1` vira um número gigante', 'Teste antes, ou use `int`'],
          ],
        }],
        ['checagem', {
          p: 'O que `if (resposta == "sim")` compara, sendo `resposta` um `char *`?',
          op: ['Se os textos são iguais', 'Se os endereços de memória são iguais', 'Só a primeira letra', 'O tamanho das strings'],
          c: 1,
          exp: '`==` compara os dois endereços, que quase sempre são diferentes. Para comparar o texto, use `strcmp(resposta, "sim") == 0`.',
        }],
      ],
    },
    {
      titulo: 'Defesas: como se proteger',
      blocos: [
        ['p', 'Ninguém evita UB só com atenção. Programadores experientes deixam **ferramentas** procurarem os erros:'],
        ['passos', [
          '**Avisos no máximo**: `-Wall -Wextra -Wpedantic`, sempre.',
          '**Avisos viram erros**: com `-Werror`, nada é gerado enquanto houver aviso.',
          '**Compile também com `-O2`**: algumas análises só rodam com otimização.',
          '**Análise estática**: `gcc -fanalyzer`, cppcheck e clang-tidy acham vazamentos e uso depois do `free`.',
          '**Sanitizers**: `-fsanitize=address,undefined` pega UB rodando. Só no Linux e macOS; no Windows, use o WSL.',
          '**`assert`** para conferir suposições durante o desenvolvimento ([[m21]]).',
        ]],
        ['terminal', String.raw`
> gcc -std=c17 -Wall -Wextra -Werror teste.c -o teste.exe
teste.c: In function 'main':
teste.c:5:9: error: suggest parentheses around assignment used as truth value [-Werror=parentheses]
    5 |     if (x = 5) {
      |         ^
cc1.exe: all warnings being treated as errors`],
        ['lista', [
          'Inicialize toda variável; ponteiro nasce `NULL`.',
          'Depois de `free(p)`, escreva `p = NULL;`.',
          'Carregue o **tamanho** junto de arrays; prefira `snprintf` e `fgets`.',
          'Confira o retorno de `scanf`, `malloc` e `fopen`.',
          'Uma alteração por linha. Código simples tem menos UB.',
        ]],
        ['regra', 'Trate todo aviso do compilador como bug até provar o contrário.'],
        ['nota', 'O valgrind e os sanitizers não funcionam no MinGW, o gcc deste PC; no Windows, o Dr. Memory é uma alternativa. O `-fanalyzer` funciona aqui e explica, passo a passo, o caminho que leva ao erro.'],
        ['checagem', {
          p: 'Qual opção faz o gcc **recusar** gerar o programa enquanto houver aviso?',
          op: ['`-Wall`', '`-Werror`', '`-O2`', '`-Wextra`'],
          c: 1,
          exp: '`-Werror` transforma avisos em erros. `-Wall` e `-Wextra` só ligam os avisos; `-O2` liga otimizações.',
        }],
      ],
    },
  ],
  resumoFinal: [
    'UB não tem garantia nenhuma: pode até parecer funcionar.',
    'O compilador supõe que não há UB. Verifique **antes** de calcular.',
    'UBs de memória: índice fora, lixo, `NULL`, uso após `free`, literal modificado.',
    'Uma alteração por instrução: nada de `i = i++`.',
    'Armadilhas: `=` no lugar de `==`, `switch` sem `break`, strings com `==`.',
    'Defesas: `-Wall -Wextra -Werror`, `-fanalyzer`, sanitizers no Linux, tudo inicializado.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Qual destas situações é **comportamento indefinido**?',
      op: ['`sizeof(long)` valer 4 no Windows e 8 no Linux', 'Ler `v[10]` num array `int v[10]`', '`f(a(), b())` chamar `b()` antes de `a()`', '`UINT_MAX + 1u` dar 0'],
      c: 1,
      exp: '`v[10]` está fora de um array de 10 (0 a 9): UB. O tamanho do `long` é definido pela implementação; a ordem dos argumentos, não especificada; o overflow de unsigned, definido.',
    },
    {
      tipo: 'quiz',
      p: 'Você precisa saber se `a + b` estoura um `int` (com `b > 0`). Qual teste é correto?',
      op: ['`if (a + b < a)`', '`if (a + b > INT_MAX)`', '`if (a > INT_MAX - b)`', '`if ((long)(a + b) > INT_MAX)`'],
      c: 2,
      exp: 'Só a opção C não faz a conta perigosa: `INT_MAX - b` nunca estoura com b positivo. As outras calculam `a + b` primeiro, e o UB acontece antes do teste.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata? (Atenção ao `switch`.)',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int n = 2;
    switch (n) {
        case 1: printf("um\n");
        case 2: printf("dois\n");
        case 3: printf("tres\n"); break;
        default: printf("outro\n");
    }
    printf("%d\n", 7 / 2 * 2);
    return 0;
}
`,
      resposta: 'dois\ntres\n6',
      avisos: true,
      exp: 'O `switch` pula para o `case 2` e, sem `break`, continua no `case 3`, onde o `break` sai. Depois, `7 / 2` é divisão inteira (3), vezes 2 = 6.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata? Expanda a macro à mão, letra por letra.',
      codigo: String.raw`
#include <stdio.h>

#define QUADRADO(x) x * x

int main(void) {
    printf("%d\n", QUADRADO(3));
    printf("%d\n", QUADRADO(1 + 2));
    printf("%d\n", 10 / QUADRADO(5));
    return 0;
}
`,
      resposta: '9\n5\n10',
      exp: '`QUADRADO(1 + 2)` vira `1 + 2 * 1 + 2` = 5. `10 / QUADRADO(5)` vira `10 / 5 * 5` = 10. A versão segura: `#define QUADRADO(x) ((x) * (x))`.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete: a primeira lacuna deve testar o bit 0 de `x` usando `&` (com os parênteses necessários); a segunda deve comparar as strings do jeito certo.',
      codigo: String.raw`
#include <stdio.h>
#include <string.h>

int main(void) {
    int x = 6;
    const char *resp = "sim";
    if ([[1]] == 0) {
        printf("par\n");
    }
    if ([[2]](resp, "sim") == 0) {
        printf("confirmado\n");
    }
    return 0;
}
`,
      respostas: [['(x & 1)', '(x % 2)', 'x % 2'], ['strcmp']],
      saida: 'par\nconfirmado',
      exp: 'Sem parênteses, `x & 1 == 0` vira `x & (1 == 0)`, sempre 0. Com `(x & 1) == 0`, testa o bit 0 de verdade. Strings se comparam com `strcmp`, que dá 0 se iguais.',
    },
    {
      tipo: 'erro',
      p: 'Este programa às vezes mostra 42, às vezes lixo, às vezes trava. Qual linha é a culpada?',
      codigo: String.raw`
#include <stdio.h>

int *cria_numero(void) {
    int n = 42;
    return &n;
}

int main(void) {
    int *p = cria_numero();
    printf("%d\n", *p);
    return 0;
}
`,
      linha: 5,
      exp: 'A função devolve o endereço de uma variável local, que deixa de existir quando a função termina. Devolva o valor (`int cria_numero(void)`) ou aloque com `malloc`.',
    },
    {
      tipo: 'erro',
      p: 'Este programa conta as linhas digitadas até o fim da entrada. Com certos arquivos ele para cedo demais (ou nunca para). Qual linha tem o tipo errado?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    char c;
    int linhas = 0;
    while ((c = getchar()) != EOF) {
        if (c == '\n') linhas++;
    }
    printf("%d\n", linhas);
    return 0;
}
`,
      linha: 4,
      exp: '`getchar` devolve `int` para caber os 256 bytes **e** o EOF (-1). Num `char`, o byte 255 vira -1 e parece EOF; se o `char` não tiver sinal, o EOF nunca chega. Declare `int c;`.',
    },
    {
      tipo: 'programa',
      p: 'O programa inicial deveria ler n (1 a 100) e n inteiros, e mostrar a soma e o maior valor no formato `soma=S maior=M`. Ele tem **3 bugs** clássicos deste módulo. Conserte-o.',
      exemplos: 2,
      inicial: String.raw`
#include <stdio.h>

int main(void) {
    int n, v[100];
    int soma, maior = 0;
    scanf("%d", &n);
    for (int i = 0; i <= n; i++) {
        scanf("%d", &v[i]);
    }
    for (int i = 0; i < n; i++) {
        soma += v[i];
        if (v[i] > maior) maior = v[i];
    }
    printf("soma=%d maior=%d\n", soma, maior);
    return 0;
}
`,
      testes: [
        { entrada: '3\n4 9 2\n', saida: 'soma=15 maior=9\n' },
        { entrada: '4\n-5 -2 -8 -1\n', saida: 'soma=-16 maior=-1\n' },
        { entrada: '1\n0\n', saida: 'soma=0 maior=0\n' },
        { entrada: '5\n10 20 30 40 50\n', saida: 'soma=150 maior=50\n' },
      ],
      dicas: [
        'Compile e leia os avisos: um deles aponta direto para um dos bugs.',
        'Olhe a condição do primeiro `for`: quantos números ele tenta ler?',
        'E se todos os números forem negativos? Qual valor inicial de `maior` funciona sempre?',
      ],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    int n, v[100];
    int soma = 0;                          //> Bug 1: «soma» não era inicializada (lixo + números = lixo).
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {          //> Bug 2: «i <= n» lia n + 1 números e podia sair do array.
        scanf("%d", &v[i]);
    }
    int maior = v[0];                      //> Bug 3: começar com 0 falha se todos forem negativos.
    for (int i = 0; i < n; i++) {
        soma += v[i];
        if (v[i] > maior) maior = v[i];
    }
    printf("soma=%d maior=%d\n", soma, maior);
    return 0;
}
`,
      exp: 'Os três bugs são silenciosos: com certas entradas o programa até acerta. Só casos-limite (todos negativos, n máximo) os revelam, e o aviso do gcc entrega o primeiro de graça.',
    },
    {
      tipo: 'programa',
      p: 'Leia dois inteiros `a` e `b` (cada um cabe num `int`). Mostre a soma, ou a palavra `overflow` se ela não couber num `int`. Você **não pode** calcular `a + b` antes de saber que é seguro (nem usar `long long`).',
      exemplos: 2,
      testes: [
        { entrada: '-5 12\n', saida: '7\n' },
        { entrada: '2000000000 2000000000\n', saida: 'overflow\n' },
        { entrada: '2147483647 0\n', saida: '2147483647\n' },
        { entrada: '-2147483648 -1\n', saida: 'overflow\n' },
        { entrada: '2147483646 1\n', saida: '2147483647\n' },
      ],
      dicas: [
        'Inclua `<limits.h>` para ter `INT_MAX` e `INT_MIN`.',
        'Com `b > 0`, estoura se `a > INT_MAX - b`. Com `b < 0`, se `a < INT_MIN - b`.',
      ],
      solucao: String.raw`
#include <stdio.h>
#include <limits.h>

int main(void) {
    int a, b;
    scanf("%d %d", &a, &b);
    if ((b > 0 && a > INT_MAX - b) || (b < 0 && a < INT_MIN - b)) {   //> Estas subtrações nunca estouram.
        printf("overflow\n");
    } else {
        printf("%d\n", a + b);                                         //> Só soma depois de provar que é seguro.
    }
    return 0;
}
`,
      exp: '“Verifique antes de calcular” é a única forma portátil de evitar o UB do overflow com sinal. O caso `2147483646 1` dá exatamente `INT_MAX`, que ainda cabe.',
    },
  ],
  flashcards: [
    ['O que é comportamento indefinido (UB)?', 'Situação sem nenhuma regra no padrão: pode funcionar, dar lixo, travar ou mudar com a otimização.'],
    ['Definido pela implementação × não especificado?', 'Implementação: o compilador escolhe e documenta (`sizeof(long)`). Não especificado: há opções válidas, sem garantia (ordem dos argumentos).'],
    ['“Rodou certo na minha máquina” prova que não há UB?', 'Não. Pode falhar com outro compilador, outras opções ou outros dados.'],
    ['Overflow de `int` é UB? E de `unsigned`?', '`int`: UB. `unsigned`: definido, dá a volta.'],
    ['Por que `if (x + 1 < x)` não detecta overflow?', 'O overflow já é UB; o compilador supõe que não acontece e apaga o teste.'],
    ['Como testar se `a + b` estoura, com b > 0?', 'Antes da soma: `if (a > INT_MAX - b)`.'],
    ['Por que `i = i++;` é errado?', 'Modifica `i` duas vezes sem ordem definida: UB.'],
    ['O que `if (x & 1 == 0)` realmente testa?', '`x & (1 == 0)`: sempre falso. Use `(x & 1) == 0`.'],
    ['Por que o resultado de `getchar()` vai num `int`?', 'Para distinguir EOF (-1) dos 256 valores de um byte.'],
    ['Como comparar duas strings?', '`strcmp(a, b) == 0`. Com `==` você compara endereços.'],
    ['Flags de compilação defensivas?', '`-Wall -Wextra -Wpedantic -Werror`, testar também com `-O2` e `-fanalyzer`.'],
    ['Ferramentas que pegam UB durante a execução?', 'Sanitizers (`-fsanitize=address,undefined`) e valgrind, no Linux e macOS. No MinGW não funcionam.'],
  ],
  termos: [
    ['Comportamento indefinido (UB)', 'Situação em que o padrão C não impõe nenhuma regra ao resultado; qualquer coisa pode acontecer.'],
    ['Comportamento definido pela implementação', 'Detalhe que cada compilador escolhe e documenta, como o tamanho de `int`.'],
    ['Comportamento não especificado', 'Há mais de uma opção válida, e o compilador não precisa dizer qual usa, como a ordem dos argumentos.'],
    ['Ponto de sequência', 'Ponto do programa (como o `;`, `&&`, `||`) em que todos os efeitos anteriores já terminaram.'],
    ['Ponteiro pendurado (dangling)', 'Ponteiro para memória que já deixou de existir: local de função encerrada ou bloco liberado com `free`.'],
    ['Use-after-free', 'Usar memória depois de liberá-la com `free`.'],
    ['Buffer overflow', 'Escrever além do fim de um array ou buffer, corrompendo a memória vizinha. Causa clássica de falhas de segurança.'],
    ['Off-by-one', 'Erro de um a mais ou a menos, como usar `<=` onde deveria ser `<`.'],
    ['-Werror', 'Opção do gcc que transforma todos os avisos em erros, impedindo a compilação.'],
    ['Sanitizer', 'Recurso de compilação (`-fsanitize=...`) que detecta UB durante a execução. Disponível no Linux e macOS.'],
  ],
});
