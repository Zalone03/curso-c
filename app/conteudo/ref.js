CURSO.modulo({
  id: 'ref',
  titulo: 'Referência rápida',
  resumo: 'C em tabelas e trechos curtos, para consultar enquanto programa. Os links levam ao módulo que explica cada assunto.',
  secoes: [
    {
      titulo: 'Esqueleto e compilação',
      blocos: [
        ['codigo', {
          arquivo: 'esqueleto.c',
          fonte: String.raw`
#include <stdio.h>                 //> Cabeçalhos no topo ([[m02]]).

int main(void) {                   //> O programa começa aqui.
    printf("Olá!\n");              //> Instruções terminam com «;».
    return 0;                      //> 0 = sucesso.
}
`,
          saida: 'Olá!',
        }],
        ['tabela', {
          cab: ['Comando / opção do gcc', 'Para quê'],
          linhas: [
            ['`gcc -Wall -Wextra -std=c17 arq.c -o arq.exe`', 'O comando do curso: avisos ligados, padrão C17'],
            ['`.\\arq.exe`', 'Roda o programa (PowerShell, na pasta dele)'],
            ['`-g`', 'Inclui informação de depuração (para o gdb) ([[m21]])'],
            ['`-O0` / `-O2`', 'Sem otimização (depurar) / otimizado (entregar)'],
            ['`-pedantic`', 'Avisa extensões que fogem do padrão'],
            ['`-Werror`', 'Transforma avisos em erros'],
            ['`-E` / `-S` / `-c`', 'Só pré-processa / gera assembly `.s` / gera objeto `.o` sem ligar ([[m16]])'],
            ['`gcc main.c calc.c -o app.exe`', 'Compila e liga vários arquivos'],
            ['`-lm`', 'Liga a biblioteca matemática (obrigatório no Linux)'],
            ['`-DDEBUG` / `-DN=10`', 'Define uma macro pela linha de comando'],
            ['`-I pasta`', 'Procura cabeçalhos `"..."` também nessa pasta'],
          ],
        }],
      ],
    },
    {
      titulo: 'Tipos e tamanhos (Windows 64 bits, gcc MinGW)',
      blocos: [
        ['tabela', {
          cab: ['Tipo', 'Bytes', 'Faixa / precisão', 'printf', 'scanf'],
          linhas: [
            ['`char`', '1', '-128 a 127 (com sinal no gcc x86)', '`%c` ou `%hhd`', '`%c`'],
            ['`unsigned char`', '1', '0 a 255', '`%hhu`', '`%hhu`'],
            ['`short`', '2', '-32 768 a 32 767', '`%hd`', '`%hd`'],
            ['`unsigned short`', '2', '0 a 65 535', '`%hu`', '`%hu`'],
            ['`int`', '4', '-2 147 483 648 a 2 147 483 647', '`%d`', '`%d`'],
            ['`unsigned int`', '4', '0 a 4 294 967 295', '`%u`', '`%u`'],
            ['`long`', '**4** no Windows (8 no Linux 64)', 'igual a `int` no Windows', '`%ld`', '`%ld`'],
            ['`unsigned long`', '**4** no Windows', '0 a 4 294 967 295', '`%lu`', '`%lu`'],
            ['`long long`', '8', '±9,22 × 10¹⁸', '`%lld`', '`%lld`'],
            ['`unsigned long long`', '8', '0 a 18 446 744 073 709 551 615', '`%llu`', '`%llu`'],
            ['`float`', '4', '±3,4 × 10³⁸, ~6 a 7 dígitos', '`%f`', '`%f`'],
            ['`double`', '8', '±1,8 × 10³⁰⁸, ~15 a 16 dígitos', '`%f`', '**`%lf`**'],
            ['`long double`', '16 (MinGW)', 'evite no MinGW: a impressão pode sair errada', '`%Lf`', '`%Lf`'],
            ['`size_t`', '8', '0 a ~1,8 × 10¹⁹ (tamanhos, índices)', '`%zu`', '`%zu`'],
            ['`bool` (`<stdbool.h>`)', '1', '`false` (0) ou `true` (1)', '`%d`', 'leia num `int`'],
            ['ponteiro (`int *`...)', '8', 'um endereço', '`%p` com `(void *)p`', 'não se usa'],
          ],
        }],
        ['dica', 'Tamanho exato em qualquer sistema: `<stdint.h>` (`int8_t`, `uint32_t`, `int64_t`...) ([[m17]]). Limites: `<limits.h>` (`INT_MAX`, `LLONG_MAX`...) e `<float.h>` (`DBL_EPSILON`...).'],
        ['tabela', {
          cab: ['Literal', 'Tipo', 'Observação'],
          linhas: [
            ['`42`', '`int`', 'decimal'],
            ['`42u` · `42L` · `42LL` · `42ULL`', '`unsigned` · `long` · `long long` · `unsigned long long`', 'sufixos'],
            ['`0x2A`', '`int`', 'hexadecimal (= 42)'],
            ['`052`', '`int`', '**octal** (= 42)! Zero à esquerda muda a base'],
            ['`0b101010`', '`int`', 'binário: padrão só no C23 (extensão do gcc antes)'],
            ['`3.14` · `3.14f` · `1e-3`', '`double` · `float` · `double`', 'sem `f`, é `double`'],
            ['`\'A\'`', '`int` (vale 65)', 'um caractere; aspas simples'],
            ['`"abc"`', '`char[4]`', 'string; aspas duplas; inclui o `\'\\0\'`'],
          ],
        }],
      ],
    },
    {
      titulo: 'printf, scanf e sequências de escape',
      blocos: [
        ['tabela', {
          cab: ['Formato', 'Para', 'Exemplo', 'Mostra'],
          linhas: [
            ['`%d` / `%i`', '`int`', '`printf("%d", 42)`', '`42`'],
            ['`%u`', '`unsigned`', '`printf("%u", 7u)`', '`7`'],
            ['`%ld` `%lld` `%lu` `%llu`', '`long`, `long long` e sem sinal', '`printf("%lld", 5LL)`', '`5`'],
            ['`%zu`', '`size_t` (resultado de `sizeof`, `strlen`)', '`printf("%zu", sizeof(int))`', '`4`'],
            ['`%f`', '`double` (e `float`) no printf', '`printf("%f", 1.5)`', '`1.500000`'],
            ['`%e` / `%g`', 'notação científica / a forma mais curta', '`printf("%e", 12345.678)`', '`1.234568e+04`'],
            ['`%c`', 'um caractere', '`printf("%c", 65)`', '`A`'],
            ['`%s`', 'string', '`printf("%s", "oi")`', '`oi`'],
            ['`%p`', 'endereço', '`printf("%p", (void *)&x)`', 'varia a cada execução'],
            ['`%x` `%X` `%o`', 'hexadecimal minúsculo / maiúsculo, octal', '`printf("%x", 255)`', '`ff`'],
            ['`%%`', 'o símbolo %', '`printf("100%%")`', '`100%`'],
          ],
        }],
        ['p', 'Largura, alinhamento e precisão (os colchetes mostram o espaço ocupado):'],
        ['codigo', {
          arquivo: 'formatos.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    printf("[%5d]\n", 42);                                        //> Largura 5, alinhado à direita.
    printf("[%-5d]\n", 42);                                       //> «-»: alinhado à esquerda.
    printf("[%05d]\n", 42);                                       //> «0»: completa com zeros.
    printf("[%+d]\n", 42);                                        //> «+»: sempre mostra o sinal.
    printf("[%x] [%X] [%#x] [%o]\n", 255, 255, 255, 8);           //> «#» acrescenta o prefixo «0x».
    printf("[%.2f] [%8.3f]\n", 3.14159, 3.14159);                 //> «.2» = 2 casas (arredonda); «8.3» = largura 8 com 3 casas.
    printf("[%e] [%g]\n", 12345.678, 0.0001);
    printf("[%.3s] [%10s] [%-10s]\n", "abcdef", "dir", "esq");     //> Em «%s», a precisão «.3» limita os caracteres mostrados.
    printf("[%c] [%d]\n", 'A', 'A');                              //> O mesmo valor, como caractere e como número (ASCII).
    printf("[%zu]\n", sizeof(double));
    printf("[%%]\n");
    return 0;
}
`,
          saida: '[   42]\n[42   ]\n[00042]\n[+42]\n[ff] [FF] [0xff] [10]\n[3.14] [   3.142]\n[1.234568e+04] [0.0001]\n[abc] [       dir] [esq       ]\n[A] [65]\n[8]\n[%]',
        }],
        ['tabela', {
          cab: ['scanf', 'Lê', 'Cuidado'],
          linhas: [
            ['`scanf("%d", &x)`', '`int`', 'sempre o `&` em variáveis comuns ([[m11]])'],
            ['`scanf("%lf", &d)`', '`double`', '`%lf` no scanf, `%f` no printf'],
            ['`scanf(" %c", &c)`', 'um caractere', 'o espaço antes de `%c` pula o `\'\\n\'` que sobrou'],
            ['`scanf("%19s", s)`', 'uma palavra (para no espaço)', 'sem `&` (array); limite: tamanho menos 1'],
            ['`scanf("%*d")`', 'lê e descarta', '`*` = não guarda'],
            ['retorno', 'quantos campos leu; `EOF` no fim da entrada', 'teste: `if (scanf("%d", &x) != 1)`'],
          ],
        }],
        ['tabela', {
          cab: ['Escape', 'Significa', 'Escape', 'Significa'],
          linhas: [
            ['`\\n`', 'nova linha', '`\\t`', 'tabulação'],
            ['`\\\\`', 'barra invertida', '`\\"`', 'aspas duplas'],
            ['`\\\'`', 'aspas simples', '`\\0`', 'caractere nulo (fim de string)'],
            ['`\\r`', 'volta ao início da linha', '`\\a`', 'alerta (bip)'],
            ['`\\x41`', 'caractere de código hexadecimal 41 (`A`)', '`\\101`', 'código octal 101 (`A`)'],
          ],
        }],
      ],
    },
    {
      titulo: 'Operadores e precedência',
      blocos: [
        ['p', 'Do que “gruda” mais forte (1) ao mais fraco (15). Na dúvida, **use parênteses** ([[m05]]).'],
        ['tabela', {
          cab: ['Nível', 'Operadores', 'Agrupa'],
          linhas: [
            ['1', '`()` chamada · `[]` · `.` · `->` · `x++` · `x--`', 'esquerda → direita'],
            ['2', '`++x` · `--x` · `+x` · `-x` · `!` · `~` · `(tipo)` · `*p` · `&x` · `sizeof`', 'direita → esquerda'],
            ['3', '`*` · `/` · `%`', 'esquerda → direita'],
            ['4', '`+` · `-`', 'esquerda → direita'],
            ['5', '`<<` · `>>`', 'esquerda → direita'],
            ['6', '`<` · `<=` · `>` · `>=`', 'esquerda → direita'],
            ['7', '`==` · `!=`', 'esquerda → direita'],
            ['8', '`&` (E bit a bit)', 'esquerda → direita'],
            ['9', '`^` (OU exclusivo)', 'esquerda → direita'],
            ['10', '`|` (OU bit a bit)', 'esquerda → direita'],
            ['11', '`&&`', 'esquerda → direita'],
            ['12', '`||`', 'esquerda → direita'],
            ['13', '`?:` (ternário)', 'direita → esquerda'],
            ['14', '`=` · `+=` · `-=` · `*=` · `/=` · `%=` · `<<=` · `>>=` · `&=` · `^=` · `|=`', 'direita → esquerda'],
            ['15', '`,` (vírgula)', 'esquerda → direita'],
          ],
        }],
        ['atencao', '`x & 1 == 0` é `x & (1 == 0)`: escreva `(x & 1) == 0`. `*p++` avança **o ponteiro**; para somar no valor, `(*p)++`. `a < b < c` não faz o que parece: escreva `a < b && b < c`.'],
        ['tabela', {
          cab: ['Expressão', 'Resultado', 'Por quê'],
          linhas: [
            ['`7 / 2`', '`3`', 'divisão inteira descarta a parte decimal'],
            ['`7 / 2.0`', '`3.5`', 'um operando `double` torna a conta real'],
            ['`-7 / 2` · `-7 % 2`', '`-3` · `-1`', 'a divisão trunca em direção a zero'],
            ['`(double)a / b`', 'divisão real', 'o cast vem antes da divisão'],
            ['`x++` vs `++x`', 'vale o antigo / vale o novo', 'os dois somam 1 em `x`'],
            ['`a && b`', '0 ou 1', 'se `a` é falso, `b` nem é avaliado (curto-circuito)'],
          ],
        }],
      ],
    },
    {
      titulo: 'Controle de fluxo',
      blocos: [
        ['codigo', {
          arquivo: 'decisoes (trecho)',
          fonte: String.raw`
if (nota >= 7.0) {                       //> Condição verdadeira = qualquer valor diferente de 0 ([[m06]]).
    puts("aprovado");
} else if (nota >= 5.0) {                //> Testada só se a anterior for falsa.
    puts("recuperação");
} else {
    puts("reprovado");
}

int maior = (a > b) ? a : b;             //> Ternário: «condição ? se_verdade : se_falso».

switch (opcao) {                         //> Só para valores inteiros (int, char, enum).
case 1:
    puts("um");
    break;                               //> Sem «break», a execução “cai” no próximo case.
case 2:
case 3:                                  //> Dois casos com a mesma ação.
    puts("dois ou três");
    break;
default:                                 //> Nenhum caso casou.
    puts("outro");
}
`,
        }],
        ['codigo', {
          arquivo: 'repeticoes (trecho)',
          fonte: String.raw`
while (n > 0) {                          //> Testa ANTES de cada volta; pode rodar 0 vezes ([[m07]]).
    n--;
}

do {                                     //> Roda pelo menos 1 vez; testa DEPOIS.
    scanf("%d", &n);
} while (n < 0);                         //> Repare no «;» no fim do do-while.

for (int i = 0; i < 10; i++) {           //> início; condição; passo. «i» só existe dentro do for.
    if (i == 3) continue;                //> Pula para a próxima volta.
    if (i == 8) break;                   //> Sai do laço.
}

for (;;) { /* ... */ }                   //> Laço infinito (o mesmo que «while (1)»): saia com break ou return.
`,
        }],
      ],
    },
    {
      titulo: 'Funções',
      blocos: [
        ['codigo', {
          arquivo: 'funcoes (trecho)',
          fonte: String.raw`
int somar(int a, int b);                 //> Protótipo (declaração): avisa o compilador antes do uso ([[m08]]).

int somar(int a, int b) {                //> Definição: tipo de retorno, nome, parâmetros, corpo.
    return a + b;
}

void ola(void) {                         //> «void»: não devolve nada / não recebe nada.
    puts("olá");
}

void dobrar(int *x) {                    //> Recebe um ENDEREÇO para poder alterar a variável de quem chamou ([[m11]]).
    *x = *x * 2;
}

int soma_vetor(const int v[], size_t n) {    //> Array chega como ponteiro: passe o tamanho junto ([[m09]]).
    int s = 0;
    for (size_t i = 0; i < n; i++) s += v[i];
    return s;
}

int fatorial(int n) {                    //> Recursão: caso base + chamada a si mesma.
    return (n <= 1) ? 1 : n * fatorial(n - 1);
}

int contador(void) {
    static int c = 0;                    //> «static» local: mantém o valor entre chamadas.
    return ++c;
}

int (*operacao)(int, int) = somar;       //> Ponteiro para função ([[m18]]): «operacao(2, 3)» chama «somar».
`,
        }],
        ['tabela', {
          cab: ['Palavra', 'Em variável local', 'Em variável global / função'],
          linhas: [
            ['(nada)', 'automática: nasce e morre com o bloco', 'visível em outros arquivos (com `extern`)'],
            ['`static`', 'dura o programa todo, mantém o valor', 'privada deste arquivo `.c`'],
            ['`extern`', '', 'declara algo definido em outro arquivo ([[m16]])'],
            ['`const`', 'não pode ser alterada', 'idem'],
          ],
        }],
      ],
    },
    {
      titulo: 'Arrays e strings',
      blocos: [
        ['codigo', {
          arquivo: 'arrays (trecho)',
          fonte: String.raw`
int v[5] = {1, 2, 3};                    //> Os que faltam viram 0: {1, 2, 3, 0, 0}. Índices de 0 a 4 ([[m09]]).
int zeros[100] = {0};                    //> Tudo zero.
int w[] = {4, 5, 6};                     //> Tamanho deduzido: 3.
size_t n = sizeof v / sizeof v[0];       //> Quantidade de elementos (só onde o array foi declarado).
int m[2][3] = {{1, 2, 3}, {4, 5, 6}};    //> Matriz: 2 linhas, 3 colunas; m[1][2] vale 6.

char s[] = "abc";                        //> Array de 4 chars: 'a' 'b' 'c' '\0'. Pode ser modificado ([[m10]]).
const char *lit = "abc";                 //> Aponta para um literal: NÃO pode ser modificado.
char nome[50];
fgets(nome, sizeof nome, stdin);         //> Lê uma linha inteira com limite (guarda o '\n').
nome[strcspn(nome, "\n")] = '\0';        //> Remove o '\n'.
`,
        }],
        ['tabela', {
          cab: ['Função (`<string.h>`)', 'O que faz', 'Cuidado'],
          linhas: [
            ['`strlen(s)`', 'tamanho, sem contar o `\'\\0\'`', 'devolve `size_t`'],
            ['`strcpy(d, s)`', 'copia `s` para `d`', '`d` precisa caber `s` + `\'\\0\'`; prefira `snprintf`'],
            ['`strncpy(d, s, n)`', 'copia até `n` caracteres', 'pode **não** colocar o `\'\\0\'`'],
            ['`strcat(d, s)` · `strncat(d, s, n)`', 'acrescenta `s` ao fim de `d`', 'espaço livre em `d`'],
            ['`strcmp(a, b)`', '< 0, 0 (iguais) ou > 0', 'nunca compare strings com `==`'],
            ['`strncmp(a, b, n)`', 'compara só os `n` primeiros', ''],
            ['`strchr(s, c)` · `strrchr(s, c)`', 'ponteiro para a primeira / última ocorrência de `c`', 'devolve `NULL` se não achar'],
            ['`strstr(s, sub)`', 'ponteiro para `sub` dentro de `s`', 'devolve `NULL` se não achar'],
            ['`strcspn(s, "\\n")`', 'posição do primeiro caractere do conjunto', 'o jeito de tirar o `\'\\n\'`'],
            ['`strtok(s, " ,")`', 'divide em pedaços', 'modifica `s`'],
            ['`memcpy(d, s, n)`', 'copia `n` bytes', 'regiões não podem se sobrepor'],
            ['`memmove(d, s, n)`', 'copia `n` bytes', 'pode haver sobreposição'],
            ['`memset(p, v, n)`', 'preenche `n` bytes com `v`', 'por **byte**: só serve para zerar ints'],
            ['`snprintf(d, tam, fmt, ...)`', 'monta string formatada com limite (`<stdio.h>`)', 'o jeito seguro de copiar e concatenar'],
          ],
        }],
        ['tabela', {
          cab: ['`<ctype.h>`', 'Verdadeiro se...', '`<stdlib.h>`', 'Converte'],
          linhas: [
            ['`isdigit(c)`', 'dígito de 0 a 9', '`strtol(s, &fim, 10)`', 'texto → `long`, com detecção de erro'],
            ['`isalpha(c)` · `isalnum(c)`', 'letra · letra ou dígito', '`strtod(s, &fim)`', 'texto → `double`'],
            ['`isspace(c)`', 'espaço, tab, nova linha', '`atoi(s)` · `atof(s)`', 'simples, mas sem detectar erro'],
            ['`isupper(c)` · `islower(c)`', 'maiúscula · minúscula', '`snprintf(buf, tam, "%d", n)`', 'número → texto'],
            ['`toupper(c)` · `tolower(c)`', 'devolve convertido', '', ''],
          ],
        }],
      ],
    },
    {
      titulo: 'Ponteiros',
      blocos: [
        ['tabela', {
          cab: ['Declaração', 'Leia como'],
          linhas: [
            ['`int *p`', '`p` é ponteiro para `int` ([[m11]])'],
            ['`int **pp`', 'ponteiro para ponteiro para `int` ([[m12]])'],
            ['`const int *p`', 'ponteiro para `int` constante: `*p` não pode mudar, `p` pode'],
            ['`int *const p`', 'ponteiro constante: `p` não pode mudar, `*p` pode'],
            ['`const int *const p`', 'nenhum dos dois pode mudar'],
            ['`int *v[10]`', 'array de 10 ponteiros para `int`'],
            ['`int (*v)[10]`', 'ponteiro para um array de 10 `int`'],
            ['`int *f(int)`', 'função que recebe `int` e devolve `int *`'],
            ['`int (*f)(int)`', 'ponteiro para função que recebe `int` e devolve `int` ([[m18]])'],
            ['`void *p`', 'ponteiro genérico: converta antes de desreferenciar'],
            ['`int *a, b;`', '**só `a`** é ponteiro; `b` é `int`'],
          ],
        }],
        ['tabela', {
          cab: ['Expressão', 'Significa'],
          linhas: [
            ['`&x`', 'endereço de `x`'],
            ['`*p`', 'o valor guardado no endereço `p` (desreferenciar)'],
            ['`p + 1`', 'endereço do próximo elemento (avança `sizeof *p` bytes)'],
            ['`p[i]`', 'o mesmo que `*(p + i)`'],
            ['`q - p`', 'quantos elementos de distância (`ptrdiff_t`)'],
            ['`s->campo`', 'o mesmo que `(*s).campo`'],
            ['`*p++`', 'usa `*p` e depois avança o ponteiro'],
            ['`(*p)++`', 'incrementa o valor apontado'],
            ['`p == NULL`', 'ponteiro que não aponta para nada: teste antes de usar'],
          ],
        }],
      ],
    },
    {
      titulo: 'Memória dinâmica',
      blocos: [
        ['tabela', {
          cab: ['Função (`<stdlib.h>`)', 'Faz', 'Detalhe'],
          linhas: [
            ['`malloc(n)`', 'reserva `n` bytes (com lixo)', 'devolve `NULL` se falhar ([[m13]])'],
            ['`calloc(qtd, tam)`', 'reserva `qtd × tam` bytes **zerados**', ''],
            ['`realloc(p, n)`', 'muda o tamanho do bloco (pode mover)', 'use ponteiro temporário; `realloc(NULL, n)` = `malloc(n)`'],
            ['`free(p)`', 'devolve o bloco', '`free(NULL)` é permitido; depois faça `p = NULL`'],
          ],
        }],
        ['codigo', {
          arquivo: 'padrao (trecho)',
          fonte: String.raw`
int *v = malloc(n * sizeof *v);          //> «sizeof *v» acompanha o tipo de «v» automaticamente.
if (v == NULL) {                         //> Sempre teste.
    perror("malloc");
    exit(EXIT_FAILURE);
}
/* ... use v[0] até v[n - 1] ... */
int *tmp = realloc(v, 2 * n * sizeof *v);    //> Crescer: nunca «v = realloc(v, ...)».
if (tmp != NULL) {
    v = tmp;
    n = 2 * n;
}
free(v);                                 //> Todo malloc/realloc tem um free.
v = NULL;                                //> Evita usar o ponteiro pendurado por engano.
`,
        }],
        ['tabela', {
          cab: ['Erro', 'O que é'],
          linhas: [
            ['vazamento (*leak*)', 'perder o endereço de um bloco sem `free`'],
            ['*use-after-free*', 'usar o bloco depois do `free`'],
            ['*double free*', 'chamar `free` duas vezes no mesmo bloco'],
            ['esquecer o `+ 1`', '`malloc(strlen(s))` não cabe o `\'\\0\'`: use `strlen(s) + 1`'],
            ['`sizeof p` em vez de `sizeof *p`', 'tamanho do ponteiro (8), não do dado'],
          ],
        }],
      ],
    },
    {
      titulo: 'Structs, enum, union e typedef',
      blocos: [
        ['codigo', {
          arquivo: 'tipos (trecho)',
          fonte: String.raw`
typedef struct {                         //> Struct com typedef ([[m14]]).
    char nome[50];
    int idade;
} Pessoa;

Pessoa a = {"Ana", 30};                  //> Inicialização na ordem dos campos.
Pessoa b = {.idade = 25, .nome = "Bia"}; //> Inicializadores designados: qualquer ordem.
Pessoa *p = &a;
a.idade = 31;                            //> Acesso direto: ponto.
p->idade = 32;                           //> Acesso via ponteiro: seta.
b = a;                                   //> Struct se copia com «=» (array não!).

enum Cor { VERMELHO, VERDE = 5, AZUL };  //> Constantes inteiras: 0, 5, 6.

union Valor { int i; double d; };        //> Os campos dividem a MESMA memória: só um vale por vez.

struct No {                              //> Struct que aponta para si mesma: base de listas ligadas ([[m20]]).
    int valor;
    struct No *prox;
};
`,
        }],
      ],
    },
    {
      titulo: 'Arquivos',
      blocos: [
        ['tabela', {
          cab: ['Modo do `fopen`', 'Faz', 'Se o arquivo não existe'],
          linhas: [
            ['`"r"`', 'ler', 'falha (`NULL`)'],
            ['`"w"`', 'escrever do zero (**apaga** o conteúdo)', 'cria'],
            ['`"a"`', 'acrescentar no fim', 'cria'],
            ['`"r+"`', 'ler e escrever', 'falha'],
            ['`"w+"`', 'ler e escrever, apagando antes', 'cria'],
            ['`"a+"`', 'ler e acrescentar', 'cria'],
            ['`"rb"`, `"wb"`...', 'modo binário: sem conversão de `\\n` ↔ `\\r\\n` no Windows', ''],
          ],
        }],
        ['tabela', {
          cab: ['Função (`<stdio.h>`)', 'Uso'],
          linhas: [
            ['`fopen` / `fclose`', 'abrir (teste o `NULL`) / fechar ([[m15]])'],
            ['`fprintf(f, ...)` / `fscanf(f, ...)`', 'escrever / ler formatado'],
            ['`fgets(buf, tam, f)` / `fputs(s, f)`', 'ler uma linha / escrever uma string'],
            ['`fgetc(f)` / `fputc(c, f)`', 'um caractere; guarde em `int` para comparar com `EOF`'],
            ['`fread(p, tam, qtd, f)` / `fwrite(...)`', 'blocos binários (ex.: arrays de structs)'],
            ['`fseek(f, desl, SEEK_SET)` · `ftell(f)` · `rewind(f)`', 'mover / consultar a posição'],
            ['`feof(f)` · `ferror(f)`', 'só depois de uma leitura falhar, para saber o motivo'],
            ['`perror("msg")`', 'mostra a mensagem de erro do sistema'],
            ['`remove(nome)` · `rename(a, b)`', 'apagar / renomear'],
            ['`stdin` · `stdout` · `stderr`', 'os três arquivos já abertos'],
          ],
        }],
        ['codigo', {
          arquivo: 'ler arquivo (trecho)',
          fonte: String.raw`
FILE *f = fopen("dados.txt", "r");
if (f == NULL) {
    perror("dados.txt");                 //> Ex.: «dados.txt: No such file or directory».
    return 1;
}
char linha[256];
while (fgets(linha, sizeof linha, f) != NULL) {   //> O laço certo. Nunca «while (!feof(f))».
    linha[strcspn(linha, "\n")] = '\0';
    /* ... usar a linha ... */
}
fclose(f);
`,
        }],
      ],
    },
    {
      titulo: 'Pré-processador',
      blocos: [
        ['tabela', {
          cab: ['Diretiva', 'Faz'],
          linhas: [
            ['`#include <arq.h>`', 'cabeçalho do sistema ([[m16]])'],
            ['`#include "arq.h"`', 'cabeçalho seu (procura primeiro na pasta do arquivo)'],
            ['`#define N 100`', 'constante: troca texto; sem `=` e sem `;`'],
            ['`#define QUAD(x) ((x) * (x))`', 'macro: parênteses em cada uso e em volta de tudo'],
            ['`#undef N`', 'esquece a macro'],
            ['`#if` · `#elif` · `#else` · `#endif`', 'compila um trecho só se a condição for verdadeira'],
            ['`#ifdef X` · `#ifndef X` · `defined(X)`', 'testa se uma macro existe'],
            ['`#error "msg"`', 'interrompe a compilação com a mensagem'],
            ['`#pragma once`', 'inclui o cabeçalho uma vez só (não é padrão, mas é universal)'],
            ['`#x` · `a ## b`', 'transforma em string · cola dois tokens'],
            ['`__FILE__` · `__LINE__` · `__func__`', 'arquivo, linha e nome da função atuais'],
            ['`__DATE__` · `__TIME__` · `__STDC_VERSION__`', 'data/hora da compilação · versão do padrão (`201710L` = C17)'],
          ],
        }],
        ['codigo', {
          arquivo: 'calc.h',
          fonte: String.raw`
#ifndef CALC_H                           //> Include guard: se ainda não foi incluído...
#define CALC_H                           //> ...marca como incluído...

int somar(int a, int b);                 //> ...e declara o que o calc.c oferece.

#endif                                   //> Fim do guard.
`,
        }],
      ],
    },
    {
      titulo: 'gdb, o depurador',
      blocos: [
        ['tabela', {
          cab: ['Comando', 'Faz'],
          linhas: [
            ['`gcc -g -O0 prog.c -o prog.exe`', 'compile assim antes ([[m21]])'],
            ['`gdb .\\prog.exe`', 'abre o programa no gdb'],
            ['`break main` · `break prog.c:12`', 'ponto de parada numa função / linha (`b`)'],
            ['`run` · `run < entrada.txt`', 'executa (`r`)'],
            ['`next`', 'próxima linha, sem entrar em funções (`n`)'],
            ['`step`', 'próxima linha, entrando em funções (`s`)'],
            ['`continue`', 'roda até o próximo ponto de parada (`c`)'],
            ['`print x` · `print v[2]` · `print *p` · `print s->nome`', 'mostra valores (`p`)'],
            ['`display x`', 'mostra `x` a cada passo'],
            ['`info locals`', 'todas as variáveis locais'],
            ['`backtrace`', 'pilha de chamadas: quem chamou quem (`bt`)'],
            ['`finish`', 'roda até a função atual retornar'],
            ['`watch x`', 'para quando `x` mudar'],
            ['`quit`', 'sai (`q`)'],
          ],
        }],
      ],
    },
    {
      titulo: 'Cabeçalhos da biblioteca padrão',
      blocos: [
        ['tabela', {
          cab: ['Cabeçalho', 'Principais conteúdos'],
          linhas: [
            ['`<stdio.h>`', '`printf` `scanf` `puts` `getchar` `putchar` `fgets` `fopen` `fclose` `fprintf` `fscanf` `fread` `fwrite` `snprintf` `sscanf` `perror` `EOF`'],
            ['`<stdlib.h>`', '`malloc` `calloc` `realloc` `free` `strtol` `strtod` `atoi` `rand` `srand` `abs` `qsort` `bsearch` `exit` `EXIT_SUCCESS` `EXIT_FAILURE`'],
            ['`<string.h>`', '`strlen` `strcpy` `strcat` `strcmp` `strchr` `strstr` `strcspn` `strtok` `memcpy` `memmove` `memset` `memcmp`'],
            ['`<ctype.h>`', '`isalpha` `isdigit` `isalnum` `isspace` `isupper` `islower` `toupper` `tolower`'],
            ['`<math.h>`', '`sqrt` `pow` `fabs` `floor` `ceil` `round` `fmod` `sin` `cos` `tan` `atan2` `exp` `log` `log10` `hypot`. `M_PI` **não** é padrão'],
            ['`<time.h>`', '`time` `clock` `CLOCKS_PER_SEC` `difftime` `localtime` `strftime`'],
            ['`<limits.h>` · `<float.h>`', '`INT_MAX` `INT_MIN` `LLONG_MAX` `CHAR_BIT` · `DBL_EPSILON` `DBL_MAX` `FLT_DIG`'],
            ['`<stdbool.h>`', '`bool` `true` `false` (palavras-chave nativas no C23)'],
            ['`<stdint.h>` · `<inttypes.h>`', '`int32_t` `uint8_t` `int64_t` `SIZE_MAX` · formatos `PRId64` `PRIu32`'],
            ['`<stddef.h>`', '`size_t` `ptrdiff_t` `NULL` `offsetof`'],
            ['`<assert.h>`', '`assert(condicao)`: aborta se for falsa'],
            ['`<errno.h>`', '`errno` `ERANGE` `EDOM`'],
            ['`<stdarg.h>`', '`va_list` `va_start` `va_arg` `va_end` (funções variádicas, [[m18]])'],
          ],
        }],
      ],
    },
    {
      titulo: 'Receitas prontas',
      blocos: [
        ['p', 'Leitura robusta: `fgets` + `strtol`, aceitando só linhas que são um número inteiro.'],
        ['codigo', {
          arquivo: 'leitura.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    char linha[64];
    long soma = 0;
    while (fgets(linha, sizeof linha, stdin) != NULL) {   //> Uma linha por vez, até o fim da entrada.
        linha[strcspn(linha, "\n")] = '\0';               //> Tira o «'\n'».
        char *fim;
        long n = strtol(linha, &fim, 10);                 //> Converte; «fim» aponta para onde a conversão parou.
        if (fim == linha || *fim != '\0') {               //> Nada convertido, ou sobrou texto depois do número.
            printf("ignorado: \"%s\"\n", linha);
            continue;
        }
        soma += n;
    }
    printf("soma = %ld\n", soma);
    return 0;
}
`,
          entrada: '10\n20\nabc\n5x\n-3\n',
          saida: 'ignorado: "abc"\nignorado: "5x"\nsoma = 27',
        }],
        ['codigo', {
          arquivo: 'outras receitas (trecho)',
          fonte: String.raw`
void trocar(int *a, int *b) {            //> Troca dois valores por ponteiros ([[m11]]).
    int t = *a;
    *a = *b;
    *b = t;
}

int crescente(const void *a, const void *b) {    //> Comparador para qsort ([[m18]]).
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);            //> -1, 0 ou 1, sem risco de overflow.
}
/* qsort(v, n, sizeof v[0], crescente); */

for (const char *p = s; *p != '\0'; p++) {       //> Percorrer uma string caractere a caractere ([[m12]]).
    putchar(*p);
}

printf("%p\n", (void *)&x);              //> Imprimir um endereço.
fprintf(stderr, "erro: %s\n", msg);      //> Mensagens de erro vão para stderr.
srand((unsigned) time(NULL));            //> Semente aleatória (uma vez, no início).
int dado = rand() % 6 + 1;               //> Número de 1 a 6.
`,
        }],
      ],
    },
    {
      titulo: 'Armadilhas mais comuns',
      blocos: [
        ['tabela', {
          cab: ['Errado', 'Certo', 'Por quê'],
          linhas: [
            ['`if (x = 5)`', '`if (x == 5)`', '`=` atribui; `==` compara ([[m06]])'],
            ['`if (s == "sim")`', '`if (strcmp(s, "sim") == 0)`', '`==` compara endereços ([[m10]])'],
            ['`if (a == 0.3)` com `double`', '`if (fabs(a - 0.3) < 1e-9)`', 'ponto flutuante é aproximado ([[m17]])'],
            ['`for (...);` ou `if (...);`', 'sem `;` antes do bloco', 'o `;` vira um corpo vazio'],
            ['`case` sem `break`', '`break;` no fim de cada caso', 'a execução cai no próximo'],
            ['`scanf("%d", x)`', '`scanf("%d", &x)`', 'o scanf precisa do endereço'],
            ['`scanf("%f", &d)` com `double`', '`scanf("%lf", &d)`', 'formato errado = comportamento indefinido'],
            ['`char c = getchar();`', '`int c = getchar();`', '`EOF` não cabe num `char`'],
            ['`for (i = 0; i <= n; i++) v[i]`', '`i < n`', 'índice `n` está fora do array'],
            ['`int media = soma / qtd;`', '`(double)soma / qtd`', 'divisão inteira'],
            ['`#define DOBRO(x) x * 2`', '`#define DOBRO(x) ((x) * 2)`', '`DOBRO(1 + 2)` daria 5'],
            ['`p = realloc(p, n);`', 'usar `tmp`', 'se falhar, perde o bloco'],
            ['`return &local;`', '`malloc` ou receber buffer por parâmetro', 'a variável local morre com a função ([[m12]])'],
            ['`i = i++;`', '`i++;`', 'comportamento indefinido ([[m19]])'],
          ],
        }],
        ['regra', 'Compile com `-Wall -Wextra` e trate cada aviso como erro: a maioria destas armadilhas gera aviso.'],
      ],
    },
  ],
});
