CURSO.modulo({
  id: 'm08',
  num: 8,
  titulo: 'Funções',
  resumo: 'Dê nome a um pedaço de código, chame quantas vezes quiser e veja o que acontece na memória a cada chamada.',
  tempo: 20,
  objetivos: [
    'Escrever e chamar funções com parâmetros e `return`',
    'Usar `void`, retorno antecipado e protótipos',
    'Explicar passagem por valor, escopo e `static`',
    'Escrever funções recursivas com caso base',
  ],
  secoes: [
    {
      titulo: 'Sua primeira função',
      blocos: [
        ['p', 'Você usa funções desde o primeiro dia: `printf` é uma. Agora vai criar as suas. Escreve uma vez, chama quantas vezes quiser. Esta calcula a área de um cômodo:'],
        ['codigo', {
          arquivo: 'area.c',
          fonte: String.raw`
#include <stdio.h>

int area(int largura, int altura) {        //> Devolve um «int», se chama «area» e recebe dois «int».
    return largura * altura;               //> «return» encerra a função e entrega o resultado a quem chamou.
}

int main(void) {                           //> O programa ainda começa aqui. «area» só roda quando é chamada.
    int sala = area(4, 5);                 //> 4 vai para «largura», 5 para «altura» (pela ordem). Volta 20.
    printf("Sala: %d m²\n", sala);         //> Mostra o valor guardado.
    printf("Quarto: %d m²\n", area(3, 3)); //> A chamada vale um número: pode ir direto numa expressão.
    return 0;
}
`,
          saida: 'Sala: 20 m²\nQuarto: 9 m²',
        }],
        ['tabela', {
          cab: ['Parte', 'No exemplo', 'Para que serve'],
          linhas: [
            ['Tipo de retorno', '`int`', 'O que a função devolve. `void` se não devolve nada'],
            ['Nome', '`area`', 'Como você chama a função'],
            ['Parâmetros', '`(int largura, int altura)`', 'As entradas. `(void)` se não houver'],
            ['Corpo', '`{ ... }`', 'O trabalho em si'],
          ],
        }],
        ['p', '**Parâmetro** é a variável da definição (`largura`). **Argumento** é o valor da chamada (`4`). Na chamada, o argumento é copiado para o parâmetro.'],
        ['checagem', {
          p: 'Em `double media(double a, double b)`, o que é o **primeiro** `double`?',
          op: ['O tipo do parâmetro `a`', 'O tipo do valor que a função devolve', 'O tipo de todas as variáveis', 'Um pedido de mais precisão'],
          c: 1,
          exp: 'O tipo antes do nome é o **tipo de retorno**. Os tipos dos parâmetros ficam dentro dos parênteses, um para cada.',
        }],
      ],
    },
    {
      titulo: 'Protótipos, void e return antecipado',
      blocos: [
        ['p', 'O compilador lê de cima para baixo. Para chamar uma função que só aparece depois do `main`, avise antes com um **protótipo**: o cabeçalho seguido de `;`.'],
        ['codigo', {
          arquivo: 'primos.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdbool.h>                     //> Traz «bool», «true» e «false» ([[m06]]).

bool eh_primo(int n);                    //> **Protótipo**: só o cabeçalho e «;». Promete que a função vem depois.
void linha(void);                        //> «void» antes do nome: não devolve nada. «(void)»: não recebe nada.

int main(void) {                         //> Com os protótipos acima, o «main» pode vir primeiro.
    linha();                             //> Função «void»: a chamada fica sozinha na linha.
    for (int i = 1; i <= 20; i++) {      //> Testa de 1 a 20.
        if (eh_primo(i)) {               //> Nome em forma de pergunta: lê quase como português.
            printf("%d ", i);            //> Só os primos aparecem.
        }
    }
    printf("\n");
    linha();                             //> Mesmo código, reaproveitado.
    return 0;
}

bool eh_primo(int n) {                   //> A definição de verdade: igual ao protótipo, agora com corpo.
    if (n < 2) {                         //> 0, 1 e negativos não são primos.
        return false;                    //> **Retorno antecipado**: resolve o caso simples e sai na hora.
    }
    for (int d = 2; d * d <= n; d++) {   //> Testa divisores até a raiz de «n».
        if (n % d == 0) {                //> Resto zero: «d» divide «n».
            return false;                //> Achou divisor: sai no meio do laço.
        }
    }
    return true;                         //> Só chega aqui se nenhum divisor apareceu.
}

void linha(void) {                       //> Faz algo, mas não devolve valor.
    printf("==========\n");
}
`,
          saida: '==========\n2 3 5 7 11 13 17 19\n==========',
        }],
        ['atencao', 'Sem o protótipo, o gcc acusa `implicit declaration of function`. E se uma função `int` puder terminar sem `return`, ele avisa `control reaches end of non-void function`: trate como erro.'],
        ['regra', 'Uma função, uma tarefa. Se a descrição precisa de "e", provavelmente são duas. Nomes com verbo ou pergunta: `calcular_media`, `eh_primo`.'],
        ['checagem', {
          p: 'Qual é o protótipo de `media`, que recebe dois `double` e devolve `double`?',
          op: ['`media(double a, double b);`', '`double media(double a, b);`', '`double media(double a, double b);`', '`double media(double a, double b) {}`'],
          c: 2,
          exp: 'Protótipo é o cabeçalho completo terminado em `;`. Cada parâmetro precisa do seu tipo, e o protótipo não tem corpo.',
        }],
      ],
    },
    {
      titulo: 'A função recebe uma cópia',
      blocos: [
        ['p', 'A regra mais importante do módulo. Será que este `zerar` consegue zerar o saldo?'],
        ['codigo', {
          arquivo: 'copia.c',
          fonte: String.raw`
#include <stdio.h>

void zerar(int saldo) {                  //> «saldo» aqui é uma variável **nova**, com uma cópia do valor recebido.
    saldo = 0;                           //> Zera a cópia. O original nem fica sabendo.
    printf("Dentro: %d\n", saldo);       //> Mostra 0.
}                                        //> Fim da função: a cópia deixa de existir.

int main(void) {
    int saldo = 150;                     //> Mesmo nome, outra variável: a do «main».
    zerar(saldo);                        //> Só o **valor** 150 é entregue, não a variável.
    printf("Fora:   %d\n", saldo);       //> Continua 150!
    return 0;
}
`,
          saida: 'Dentro: 0\nFora:   150',
        }],
        ['memoria', {
          titulo: 'Logo depois de `saldo = 0;` dentro de `zerar`',
          celulas: [
            { nome: 'saldo (main)', valor: '150', tipo: 'int', end: '0x7ffe10' },
            { nome: 'saldo (zerar)', valor: '0', tipo: 'int', end: '0x7ffdf4', dest: true },
          ],
          nota: 'Duas caixas em endereços diferentes. Ter o mesmo nome não liga uma à outra. (Endereços ilustrativos.)',
        }],
        ['analogia', 'É como mandar a **fotocópia** de um documento: a pessoa rabisca a cópia e o seu original continua limpo na gaveta.'],
        ['p', 'Para a função entregar um resultado, use `return` e atribua: `saldo = descontar(saldo);`. Mudar a variável original exige passar o endereço dela (o `&` do `scanf`), assunto do [[m11]].'],
        ['checagem', {
          p: 'O que este trecho imprime?',
          codigo: String.raw`
void somar_um(int v) { v = v + 1; }
/* dentro do main: */
int a = 5;
somar_um(a);
printf("%d\n", a);
`,
          op: ['6', '5', '0', 'Dá erro de compilação'],
          c: 1,
          exp: '`somar_um` soma 1 numa **cópia**, descartada no fim da função. `a` continua 5.',
        }],
      ],
    },
    {
      titulo: 'Escopo: onde cada variável vive',
      blocos: [
        ['p', 'Variável criada dentro de `{ }` só existe ali dentro e morre no `}`. A palavra `static` muda isso. Rode e compare `total` com `hoje`:'],
        ['codigo', {
          arquivo: 'static.c',
          fonte: String.raw`
#include <stdio.h>

void visita(void) {
    static int total = 0;                       //> **static**: criada uma vez só. O «= 0» não se repete nas chamadas seguintes.
    int hoje = 0;                               //> Local comum: nasce de novo, com 0, a cada chamada.
    total++;                                    //> Soma 1 ao que sobrou da chamada anterior.
    hoje++;                                     //> Sempre 0 + 1.
    printf("total=%d hoje=%d\n", total, hoje);  //> «total» acumula; «hoje» volta sempre a 1.
}

int main(void) {
    visita();                                   //> 1ª chamada.
    visita();                                   //> 2ª: «total» lembrou do 1.
    visita();                                   //> 3ª.
    return 0;
}
`,
          saida: 'total=1 hoje=1\ntotal=2 hoje=1\ntotal=3 hoje=1',
        }],
        ['tabela', {
          cab: ['Tipo', 'Onde nasce', 'Quanto vive'],
          linhas: [
            ['Local', 'Dentro de uma função ou bloco', 'Até o `}` do bloco'],
            ['Parâmetro', 'Nos parênteses da função', 'Durante a chamada'],
            ['Local `static`', 'Dentro da função, com `static`', 'O programa inteiro, mas só a função enxerga'],
            ['Global', 'Fora de qualquer função', 'O programa inteiro, e todas as funções enxergam'],
          ],
        }],
        ['atencao', 'Globais parecem práticas, mas qualquer função pode mudá-las: quando o valor sai errado, ninguém sabe quem foi. Prefira parâmetros e `return`.'],
        ['nota', 'Um bloco interno pode declarar outra variável com o mesmo nome de uma de fora: ela **esconde** a de fora até o `}`. E `static` usado fora de funções tem outro sentido (deixa a função ou variável privada do arquivo), visto no [[m16]].'],
        ['checagem', {
          p: 'Se você tirar o `static` de `total`, o que a terceira chamada mostra?',
          op: ['`total=3 hoje=1`', '`total=1 hoje=1`', '`total=0 hoje=0`', 'Erro de compilação'],
          c: 1,
          exp: 'Sem `static`, `total` nasce de novo com 0 a cada chamada, igual a `hoje`. Toda linha mostraria 1.',
        }],
      ],
    },
    {
      titulo: 'A pilha de chamadas',
      blocos: [
        ['p', 'Cada chamada ganha um **quadro** na memória: seus parâmetros, suas variáveis locais e o ponto de volta. Os quadros se empilham numa região chamada **pilha** (*stack*).'],
        ['analogia', 'Uma pilha de pratos: chamar uma função põe um prato no topo. Quando ela termina, o prato sai, e quem chamou continua de onde parou.'],
        ['codigo', {
          arquivo: 'pilha.c',
          fonte: String.raw`
#include <stdio.h>

int quadrado(int n) {
    return n * n;                        //> Neste instante há 3 quadros: «main», «soma_quadrados» e «quadrado».
}

int soma_quadrados(int a, int b) {       //> Uma função que chama outra.
    int qa = quadrado(a);                //> Empilha «quadrado» com n = 3. Volta 9 e o quadro sai.
    int qb = quadrado(b);                //> Empilha outro quadro, agora com n = 4. Volta 16.
    return qa + qb;                      //> Devolve 25 e este quadro também sai.
}

int main(void) {                         //> O quadro do «main» é o primeiro, lá embaixo.
    int r = soma_quadrados(3, 4);        //> Empilha «soma_quadrados» em cima do «main».
    printf("%d\n", r);                   //> Só resta o «main»: mostra 25.
    return 0;
}
`,
          saida: '25',
        }],
        ['memoria', {
          titulo: 'A pilha enquanto `quadrado(3)` roda (topo à direita)',
          celulas: [
            { nome: 'main: r', valor: '?', tipo: 'int', lixo: true },
            { nome: 'soma_quadrados: a', valor: '3', tipo: 'int' },
            { nome: 'soma_quadrados: b', valor: '4', tipo: 'int' },
            { nome: 'soma_quadrados: qa', valor: '?', tipo: 'int', lixo: true },
            { nome: 'quadrado: n', valor: '3', tipo: 'int', dest: true },
          ],
          nota: 'Quando `quadrado` devolve 9, o quadro dela some e `qa` recebe 9.',
        }],
        ['regra', 'Variáveis locais vivem só durante a chamada. Quando a função retorna, o quadro é descartado e aquela memória é reaproveitada.'],
      ],
    },
    {
      titulo: 'Recursão: a função que chama a si mesma',
      blocos: [
        ['p', '5! = 5 × 4!, e 4! = 4 × 3!, e assim por diante. Problema que se define por uma versão menor de si mesmo vira **recursão**:'],
        ['codigo', {
          arquivo: 'fatorial.c',
          fonte: String.raw`
#include <stdio.h>

long long fatorial(int n) {              //> «long long»: fatorial cresce rápido, 13! já não cabe em «int».
    if (n <= 1) {                        //> **Caso base**: resolve sem chamar de novo. É o que faz parar.
        return 1;
    }
    return n * fatorial(n - 1);          //> **Caso recursivo**: chama a si mesma com uma entrada **menor**.
}

int main(void) {
    printf("%lld\n", fatorial(4));       //> 4 × 3 × 2 × 1. «%lld» é o formato de «long long».
    printf("%lld\n", fatorial(20));      //> O maior fatorial que cabe em «long long».
    return 0;
}
`,
          saida: '24\n2432902008176640000',
        }],
        ['tabela', {
          cab: ['Chamada', 'Precisa de', 'Devolve'],
          linhas: [
            ['`fatorial(4)`', '4 × `fatorial(3)`', '24'],
            ['`fatorial(3)`', '3 × `fatorial(2)`', '6'],
            ['`fatorial(2)`', '2 × `fatorial(1)`', '2'],
            ['`fatorial(1)`', 'nada: caso base', '1'],
          ],
        }],
        ['p', 'As chamadas descem empilhando quadros até o caso base. Depois os resultados sobem, de baixo para cima. Cada quadro guarda o seu próprio `n`.'],
        ['atencao', 'Sem caso base, ou com chamadas que se afastam dele, a recursão nunca para: os quadros enchem a pilha (cerca de 1 MB no Windows) e vem o **estouro de pilha** (*stack overflow*).'],
        ['nota', 'Fibonacci também é recursivo: `fib(n) = fib(n - 1) + fib(n - 2)`, com `fib(0) = 0` e `fib(1) = 1`. O código fica igual à definição, mas `fib(40)` faz mais de 300 milhões de chamadas, porque recalcula os mesmos valores. Um laço que guarda os dois últimos resolve na hora.'],
        ['checagem', {
          p: 'Qual é o problema desta função?',
          codigo: String.raw`
int soma_ate(int n) {
    if (n == 0) return 0;
    return n + soma_ate(n + 1);
}
`,
          op: ['Falta o caso base', 'A chamada se afasta do caso base e nunca chega a 0', 'Não pode haver `return` dentro de `if`', 'Nenhum: `soma_ate(3)` devolve 6'],
          c: 1,
          exp: 'O caso base existe, mas `n + 1` se afasta dele: 3, 4, 5... até a pilha estourar. O certo é `soma_ate(n - 1)`.',
        }],
      ],
    },
  ],
  resumoFinal: [
    'Função = tipo de retorno, nome, parâmetros e corpo. `return` encerra e devolve o valor.',
    '`void`: não devolve nada. Protótipo (cabeçalho com `;`) permite chamar antes da definição.',
    'A função recebe uma **cópia** do argumento: mudar o parâmetro não muda o original.',
    'Locais morrem no fim do bloco. `static` local guarda o valor entre chamadas. Evite globais.',
    'Cada chamada empilha um quadro na pilha; quando a função retorna, o quadro sai.',
    'Recursão precisa de caso base e de chamadas que se aproximam dele.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Na chamada `media(7.0, 9.0)`, os valores `7.0` e `9.0` são:',
      op: ['Parâmetros', 'Argumentos', 'Protótipos', 'Retornos'],
      c: 1,
      exp: 'Valores passados **na chamada** são **argumentos**. Eles são copiados para os **parâmetros**, as variáveis da definição.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int dobrar(int x) {
    x = x * 2;
    return x;
}

int main(void) {
    int a = 5;
    dobrar(a);
    printf("%d\n", a);
    a = dobrar(a);
    printf("%d\n", a);
    return 0;
}
`,
      resposta: '5\n10',
      exp: 'Na primeira chamada o 10 devolvido é **jogado fora**: ninguém o guardou, e `a` continua 5. Na segunda, o resultado vai para `a`.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int proximo(void) {
    static int n = 10;
    n = n + 5;
    return n;
}

int main(void) {
    printf("%d\n", proximo());
    printf("%d\n", proximo());
    printf("%d\n", proximo());
    return 0;
}
`,
      resposta: '15\n20\n25',
      exp: '`n` é `static`: nasce uma vez com 10 e guarda o valor entre chamadas. Sem `static`, as três linhas mostrariam 15.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata? Atenção ao que roda **depois** da chamada recursiva.',
      codigo: String.raw`
#include <stdio.h>

void contagem(int n) {
    if (n == 0) {
        printf("Fim\n");
        return;
    }
    printf("%d\n", n);
    contagem(n - 1);
    printf("volta %d\n", n);
}

int main(void) {
    contagem(3);
    return 0;
}
`,
      resposta: '3\n2\n1\nFim\nvolta 1\nvolta 2\nvolta 3',
      exp: 'Na descida cada chamada imprime seu `n`: 3, 2, 1, Fim. Na subida cada uma retoma depois da chamada e imprime "volta", da mais recente para a mais antiga.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete a função que devolve o maior de dois números e a chamada no `main`.',
      codigo: String.raw`
#include <stdio.h>

[[1]] maior(int a, int b) {
    if (a > b) {
        [[2]] a;
    }
    return b;
}

int main(void) {
    printf("%d\n", [[3]](4, 9));
    return 0;
}
`,
      respostas: [['int'], ['return'], ['maior']],
      saida: '9',
      exp: 'A função devolve um `int`, usa `return` para entregar o valor e é chamada pelo nome: `maior(4, 9)`.',
    },
    {
      tipo: 'erro',
      p: 'Este programa compila, mas quebra ao rodar. Em qual linha está a causa?',
      codigo: String.raw`
#include <stdio.h>

int soma_ate(int n) {
    return n + soma_ate(n - 1);
}

int main(void) {
    printf("%d\n", soma_ate(5));
    return 0;
}
`,
      linha: 4,
      exp: 'Falta o **caso base**: 5, 4, 3, ..., 0, -1, -2... sem parar, até a pilha estourar. Antes do `return` recursivo faltou `if (n == 0) return 0;`.',
    },
    {
      tipo: 'erro',
      p: 'Este programa não compila. Em qual linha está o erro?',
      codigo: String.raw`
#include <stdio.h>

void definir(void) {
    int valor = 7;
    printf("%d\n", valor);
}

int main(void) {
    definir();
    printf("%d\n", valor);
    return 0;
}
`,
      linha: 10,
      exp: '`valor` é local de `definir` e morre quando ela termina. No `main` esse nome não existe: `\'valor\' undeclared`. A função deveria devolvê-lo com `return`.',
    },
    {
      tipo: 'programa',
      p: 'Escreva `int maior3(int a, int b, int c)`, que devolve o maior de três inteiros. No `main`, leia três inteiros e imprima o maior.\n\nExemplo: entrada `3 9 4` → saída `9`',
      inicial: String.raw`
#include <stdio.h>

int maior3(int a, int b, int c) {
    /* seu código aqui */
    return a;
}

int main(void) {
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);
    printf("%d\n", maior3(a, b, c));
    return 0;
}
`,
      testes: [
        { entrada: '3 9 4\n', saida: '9\n' },
        { entrada: '-1 -5 -3\n', saida: '-1\n' },
        { entrada: '7 7 2\n', saida: '7\n' },
        { entrada: '0 0 0\n', saida: '0\n' },
        { entrada: '1 2 30\n', saida: '30\n' },
      ],
      dicas: ['Guarde o primeiro número numa variável `m` e compare com os outros dois.', 'Se `b > m`, faça `m = b`. Faça o mesmo com `c`. No fim, `return m;`.'],
      solucao: String.raw`
#include <stdio.h>

int maior3(int a, int b, int c) {       //> Recebe três inteiros e devolve um.
    int m = a;                          //> Supõe que o maior é «a». Nunca comece com 0: falha com negativos.
    if (b > m) {                        //> «b» supera o maior até agora?
        m = b;
    }
    if (c > m) {                        //> Mesmo teste para «c».
        m = c;
    }
    return m;                           //> Devolve o maior dos três.
}

int main(void) {
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);      //> Lê os três números.
    printf("%d\n", maior3(a, b, c));    //> Imprime o que a função devolveu.
    return 0;
}
`,
      exp: 'Começar com `m = a` é essencial: com `m = 0`, a entrada `-1 -5 -3` daria 0. Outra forma: `return maior(maior(a, b), c);`.',
    },
    {
      tipo: 'programa',
      p: 'Escreva uma função **recursiva** `long long potencia(long long base, int exp)` que calcula `base` elevado a `exp` (com `exp >= 0`), **sem laços nem `pow`**. No `main`, leia base e expoente e imprima o resultado.\n\nExemplo: entrada `2 10` → saída `1024`',
      exemplos: 2,
      testes: [
        { entrada: '2 10\n', saida: '1024\n' },
        { entrada: '3 0\n', saida: '1\n' },
        { entrada: '5 3\n', saida: '125\n' },
        { entrada: '-2 3\n', saida: '-8\n' },
        { entrada: '10 12\n', saida: '1000000000000\n' },
      ],
      dicas: ['Caso base: qualquer base elevada a 0 vale 1.', 'Caso recursivo: `base * potencia(base, exp - 1)`. Use `%lld` para ler e imprimir `long long`.'],
      solucao: String.raw`
#include <stdio.h>

long long potencia(long long base, int exp) {
    if (exp == 0) {                              //> Caso base: b⁰ = 1.
        return 1;
    }
    return base * potencia(base, exp - 1);       //> Caso recursivo: o expoente diminui até 0.
}

int main(void) {
    long long base;
    int exp;
    scanf("%lld %d", &base, &exp);               //> «%lld» para «long long», «%d» para «int».
    printf("%lld\n", potencia(base, exp));
    return 0;
}
`,
      exp: 'São `exp` chamadas empilhadas, cada uma um pouco mais perto do caso base `exp == 0`.',
    },
  ],
  flashcards: [
    ['Quais são as 4 partes de uma função?', 'Tipo de retorno, nome, parâmetros (entre parênteses) e corpo (entre chaves).'],
    ['Parâmetro ou argumento?', 'Parâmetro: a variável da **definição** (`int x`). Argumento: o valor da **chamada** (`dobro(5)`).'],
    ['O que faz `return`?', 'Encerra a função na hora e devolve o valor para quem chamou.'],
    ['`void` antes do nome e `(void)` nos parênteses?', 'Antes do nome: não devolve valor. Nos parênteses: não recebe parâmetros.'],
    ['O que é um protótipo?', 'O cabeçalho da função terminado em `;`, sem corpo. Permite chamá-la antes da definição.'],
    ['Como C passa argumentos?', 'Por valor: a função recebe uma **cópia**. Mudar o parâmetro não altera o original.'],
    ['O que faz `static` numa variável local?', 'Ela é criada uma vez só e guarda o valor entre as chamadas.'],
    ['O que é a pilha de chamadas?', 'Onde cada chamada empilha um quadro (parâmetros, locais, ponto de volta), retirado quando a função termina.'],
    ['As duas partes de uma função recursiva?', 'Caso base (para a recursão) e caso recursivo (chama a si mesma mais perto do caso base).'],
    ['O que acontece numa recursão sem fim?', 'Os quadros enchem a pilha até o estouro de pilha (stack overflow) derrubar o programa.'],
  ],
  termos: [
    ['Parâmetro', 'Variável nos parênteses da definição de uma função, que recebe o valor passado na chamada.'],
    ['Argumento', 'Valor passado para uma função na chamada, como o `5` em `dobro(5)`.'],
    ['Protótipo', 'Declaração de uma função (tipo de retorno, nome e parâmetros) terminada em `;`, sem corpo.'],
    ['Passagem por valor', 'A função recebe uma cópia do valor, não a variável original.'],
    ['Escopo', 'Região do programa onde um nome declarado pode ser usado.'],
    ['Variável static (local)', 'Variável local declarada com `static`: criada uma vez, guarda o valor entre chamadas.'],
    ['Pilha de chamadas', 'Região da memória onde ficam os quadros das funções em execução: parâmetros, locais e ponto de volta.'],
    ['Recursão', 'Técnica em que uma função chama a si mesma para resolver versões menores do mesmo problema.'],
    ['Caso base', 'Na recursão, a situação resolvida direto, sem nova chamada. É o que faz a recursão parar.'],
    ['Estouro de pilha', 'Erro quando a pilha de chamadas passa do tamanho máximo, em geral por recursão sem fim.'],
  ],
});
