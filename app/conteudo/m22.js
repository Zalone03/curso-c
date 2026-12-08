CURSO.modulo({
  id: 'm22',
  num: 22,
  titulo: 'A biblioteca padrão',
  resumo: 'As ferramentas prontas de todo compilador C: converter texto, sortear, ordenar, copiar bytes, calcular e medir o tempo.',
  tempo: 20,
  objetivos: [
    'Saber qual cabeçalho incluir para cada tarefa',
    'Converter texto em número com `strtol` e montar textos com `snprintf`',
    'Usar `rand`, `qsort`, `bsearch`, as funções `mem*` e `ctype.h`',
    'Usar `math.h` e `time.h`, e ler a documentação de uma função',
  ],
  secoes: [
    {
      titulo: 'A caixa de ferramentas do C',
      blocos: [
        ['p', '`printf`, `malloc`, `strlen` e `sqrt` não fazem parte da linguagem. São funções prontas da **biblioteca padrão**, que todo compilador C precisa trazer. O `#include` ensina ao compilador como chamá-las; o código delas, já compilado, entra no seu programa na hora de ligar ([[m16]]).'],
        ['tabela', {
          cab: ['Cabeçalho', 'Para que serve', 'Veja'],
          linhas: [
            ['`<stdio.h>`', 'Tela, teclado, arquivos, `snprintf`, `sscanf`', '[[m04]], [[m15]]'],
            ['`<stdlib.h>`', 'Memória, `strtol`, `rand`, `qsort`, `exit`', '[[m13]], aqui'],
            ['`<string.h>`', 'Strings (`str*`) e blocos de bytes (`mem*`)', '[[m10]], aqui'],
            ['`<math.h>`', '`sqrt`, `pow`, `fabs`, trigonometria', '[[m05]], aqui'],
            ['`<ctype.h>`', 'Classificar caracteres: `isdigit`, `toupper`', 'aqui'],
            ['`<time.h>`', 'Data, hora e cronômetro', 'aqui'],
            ['`<limits.h>`, `<float.h>`', 'Maior e menor valor de cada tipo', '[[m03]]'],
            ['`<stdint.h>`, `<inttypes.h>`', 'Inteiros de tamanho exato e seus formatos', '[[m17]]'],
            ['`<stddef.h>`', '`size_t`, `NULL`, `offsetof`', 'aqui'],
            ['`<stdbool.h>`, `<assert.h>`', '`bool`, `true`, `false`; `assert`', '[[m06]], [[m21]]'],
            ['`<errno.h>`', '`errno`: o motivo do último erro', 'aqui'],
            ['`<stdarg.h>`', 'Funções com número variável de argumentos', '[[m18]]'],
          ],
        }],
        ['codigo', {
          arquivo: 'limites.c',
          fonte: String.raw`
#include <stdio.h>
#include <limits.h>                                                        //> Limites dos inteiros.
#include <stdint.h>                                                        //> Inteiros de tamanho exato.
#include <inttypes.h>                                                      //> Formatos de printf para eles.
#include <stddef.h>                                                        //> «size_t» e «offsetof».

struct Produto {
    char tipo;
    int estoque;
    double preco;
};

int main(void) {
    printf("INT_MAX  = %d\n", INT_MAX);                                    //> Passou disso, estoura ([[m17]]).
    printf("LONG_MAX = %ld (%zu bytes)\n", LONG_MAX, sizeof(long));        //> No Windows, «long» tem só 4 bytes. No Linux 64 bits, 8.
    int64_t populacao = INT64_C(8100000000);                               //> «int64_t»: 64 bits em qualquer sistema.
    printf("populacao: %" PRId64 "\n", populacao);                         //> «PRId64» vira o formato certo do sistema. Strings vizinhas se juntam.
    printf("preco comeca no byte %zu\n", offsetof(struct Produto, preco)); //> 8, e não 5: o compilador alinhou os campos ([[m14]]).
    return 0;
}
`,
          saida: 'INT_MAX  = 2147483647\nLONG_MAX = 2147483647 (4 bytes)\npopulacao: 8100000000\npreco comeca no byte 8',
        }],
        ['nota', 'Nem tudo que vem com o compilador é padrão. `Sleep` (Windows), `fork` (Linux) e `<conio.h>` pertencem ao sistema ou a um compilador: código que os usa não compila em outro lugar. Tudo neste módulo funciona em qualquer compilador C. No seu PC, o código pronto da biblioteca vem da **UCRT**, a biblioteca C do Windows.'],
        ['checagem', {
          p: 'Um programa usa `getch()` de `<conio.h>`. No Windows compila; no Linux, não. Por quê?',
          op: ['O Linux não tem compilador C', '`<conio.h>` não é da biblioteca padrão', 'Faltou `-std=c17`', '`getch` só funciona dentro de laços'],
          c: 1,
          exp: 'Só os cabeçalhos do padrão ISO C existem em todo compilador. `<conio.h>` vem de compiladores antigos do Windows; no Linux ele não existe.',
        }],
      ],
    },
    {
      titulo: 'Texto vira número, número vira texto',
      blocos: [
        ['p', 'Tudo que chega do teclado ou de um arquivo é texto. Três funções fazem a ponte: `sscanf` lê valores de dentro de uma string, `snprintf` escreve numa string sem estourar, e `strtol` converte texto em número avisando quando algo dá errado.'],
        ['codigo', {
          arquivo: 'ponte.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>                                                    //> «strtol» e «atoi».
#include <string.h>                                                    //> «strerror».
#include <errno.h>                                                     //> «errno» e «ERANGE».

int main(void) {
    int dia, mes, ano;
    int lidos = sscanf("03/12/2026", "%d/%d/%d", &dia, &mes, &ano);    //> Como o «scanf», mas lê da string. Devolve quantos valores leu.
    char iso[16];
    snprintf(iso, sizeof iso, "%d-%02d-%02d", ano, mes, dia);          //> Escreve em «iso» sem nunca passar de «sizeof iso» bytes.
    printf("%d valores, data ISO: %s\n", lidos, iso);

    char *fim;                                                         //> «strtol» aponta aqui onde parou de ler.
    long peso = strtol("15kg", &fim, 10);                              //> Base 10. Converte o que pode e para no «k».
    printf("peso = %ld, sobrou \"%s\"\n", peso, fim);                  //> Se «*fim» não for «'\0'», sobrou lixo depois do número.

    errno = 0;                                                         //> Zere antes: «strtol» só mexe em «errno» quando falha.
    long grande = strtol("99999999999999999999", &fim, 10);            //> Não cabe num «long».
    if (errno == ERANGE) {
        printf("devolveu %ld, errno diz: %s\n", grande, strerror(errno)); //> «strerror» traduz o código do erro em texto.
    }
    printf("atoi: %d e %d\n", atoi("0"), atoi("abc"));                 //> Os dois dão 0. O «atoi» não tem como avisar erro.
    return 0;
}
`,
          saida: '3 valores, data ISO: 2026-12-03\npeso = 15, sobrou "kg"\ndevolveu 2147483647, errno diz: Result too large\natoi: 0 e 0',
        }],
        ['regra', 'Monte strings com `snprintf(dest, sizeof dest, ...)`, nunca com `sprintf`, que não sabe o tamanho do destino. Converta números com `strtol`, nunca com `atoi`.'],
        ['nota', '`errno` é uma variável global de `<errno.h>` onde a biblioteca guarda o **motivo** de uma falha. Só leia depois que o retorno da função indicar erro. `perror("fopen")` imprime em `stderr` a sua mensagem e o motivo, como `fopen: No such file or directory`. Da família do `strtol`: `strtoll` (`long long`), `strtoul` (sem sinal) e `strtod` (`double`).'],
        ['checagem', {
          p: 'Depois de `v = strtol(s, &fim, 10);`, como saber que `s` era **só** um número?',
          op: ['`fim == s`', '`fim != s` e `*fim == \'\\0\'`', 'Basta `v != 0`', 'Basta `errno == 0`'],
          c: 1,
          exp: '`fim != s` garante que leu algum dígito; `*fim == \'\\0\'` garante que nada sobrou. Para pegar número grande demais, confira também `errno != ERANGE`.',
        }],
      ],
    },
    {
      titulo: 'Sortear, ordenar e buscar',
      blocos: [
        ['p', '`rand()` devolve um número de 0 a `RAND_MAX` (32767 no Windows). Os números saem de uma fórmula a partir de uma **semente**: mesma semente, mesma sequência. Por isso `srand` usa o relógio como semente, **uma vez**, no início.'],
        ['codigo', {
          arquivo: 'dado.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>
#include <time.h>                          //> Para «time».

int main(void) {
    srand((unsigned) time(NULL));          //> Semente = segundos desde 1970. Uma vez só, fora do laço.
    for (int i = 0; i < 5; i++) {
        printf("%d ", rand() % 6 + 1);     //> «% 6» dá de 0 a 5; o «+ 1» desloca para 1 a 6.
    }
    printf("\n");
    return 0;
}
`,
          saida: '4 1 6 6 2',
          variavel: true,
        }],
        ['atencao', '`srand` dentro do laço repete números, porque `time` só muda a cada segundo. E `rand` é previsível: nunca use para senhas.'],
        ['p', '`qsort` ordena qualquer array. Como não sabe o tipo, pede uma **função de comparação** ([[m18]]): negativo se o primeiro vem antes, zero se empatam, positivo se vem depois.'],
        ['codigo', {
          arquivo: 'placar.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>

int crescente(const void *a, const void *b) {        //> Recebe ponteiros genéricos para dois elementos.
    int x = *(const int *)a;                         //> Converte para ponteiro de «int» e lê o valor.
    int y = *(const int *)b;
    return (x > y) - (x < y);                        //> Dá -1, 0 ou 1. «x - y» pode estourar com números grandes.
}

int main(void) {
    int pontos[] = {42, -7, 15, 0, 88, 3};           //> O placar, fora de ordem.
    size_t n = sizeof pontos / sizeof pontos[0];     //> 6 elementos.
    qsort(pontos, n, sizeof pontos[0], crescente);   //> Array, quantidade, tamanho de UM elemento, comparador (sem parênteses).
    for (size_t i = 0; i < n; i++) {
        printf("%d ", pontos[i]);
    }
    int chave = 42;                                  //> O «bsearch» recebe o ENDEREÇO do valor procurado.
    int *achou = bsearch(&chave, pontos, n, sizeof pontos[0], crescente);   //> Busca binária: exige array ordenado. Devolve o endereço ou NULL.
    if (achou != NULL) {
        printf("\n42 esta na posicao %d\n", (int)(achou - pontos));         //> Diferença de ponteiros = distância em elementos ([[m12]]).
    }
    return 0;
}
`,
          saida: '-7 0 3 15 42 88\n42 esta na posicao 4',
        }],
        ['tabela', {
          cab: ['Também em stdlib.h', 'O que faz'],
          linhas: [
            ['`abs(x)`', 'Valor absoluto de `int`. Para `double`, é `fabs` (de `math.h`)'],
            ['`exit(EXIT_FAILURE)`', 'Encerra o programa de dentro de qualquer função'],
            ['`malloc`, `realloc`, `free`', 'Memória dinâmica ([[m13]])'],
          ],
        }],
        ['checagem', {
          p: 'Como fazer `crescente` virar **decrescente**?',
          op: ['Trocar os papéis: `return (y > x) - (y < x);`', 'Passar `n` negativo ao `qsort`', 'Usar `bsearch` no lugar', 'Não dá: `qsort` só ordena crescente'],
          c: 0,
          exp: 'O `qsort` só obedece ao sinal que o comparador devolve. Invertendo `x` e `y`, o maior passa a vir antes.',
        }],
      ],
    },
    {
      titulo: 'Bytes e caracteres: string.h e ctype.h',
      blocos: [
        ['p', '`copia = notas` não copia um array: nem compila. Para copiar, zerar ou comparar **blocos de bytes**, `<string.h>` tem as funções `mem*`. E `<ctype.h>` diz se um caractere é letra, dígito ou espaço.'],
        ['codigo', {
          arquivo: 'bytes.c',
          fonte: String.raw`
#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main(void) {
    int notas[4] = {7, 8, 5, 10};
    int copia[4];
    memcpy(copia, notas, sizeof notas);                   //> Copia 16 bytes (4 ints). É assim que se copia um array.
    memmove(notas + 1, notas, 3 * sizeof notas[0]);       //> Empurra 3 ints uma casa para a direita. As áreas se sobrepõem: só «memmove» aguenta.
    printf("%d %d %d %d\n", notas[0], notas[1], notas[2], notas[3]);
    printf("iguais? %s\n", memcmp(notas, copia, sizeof notas) == 0 ? "sim" : "nao");   //> Compara byte a byte; 0 = idênticos.
    memset(copia, 0, sizeof copia);                       //> Zera todos os bytes do array.

    const char *senha = "Abc2026!";                       //> Vamos analisar uma senha caractere por caractere.
    int maiusculas = 0, digitos = 0;
    for (int i = 0; senha[i] != '\0'; i++) {
        unsigned char c = (unsigned char)senha[i];        //> As funções de ctype.h exigem «unsigned char». Converter evita comportamento indefinido.
        if (isupper(c)) {
            maiusculas++;
        }
        if (isdigit(c)) {
            digitos++;
        }
        putchar(toupper(c));                              //> Devolve a maiúscula, ou o próprio caractere se não for letra.
    }
    printf("\nmaiusculas=%d digitos=%d zerado=%d\n", maiusculas, digitos, copia[0]);
    return 0;
}
`,
          saida: '7 7 8 5\niguais? nao\nABC2026!\nmaiusculas=1 digitos=4 zerado=0',
        }],
        ['tabela', {
          cab: ['Função', 'Faz', 'Cuidado'],
          linhas: [
            ['`memcpy(dest, orig, n)`', 'Copia n bytes', 'As áreas não podem se sobrepor'],
            ['`memmove(dest, orig, n)`', 'Copia n bytes', 'Aguenta sobreposição'],
            ['`memset(p, valor, n)`', 'Preenche n bytes', 'O valor vale por **byte**: use 0'],
            ['`memcmp(a, b, n)`', 'Compara n bytes', '0 = iguais'],
            ['`isalpha`, `isdigit`, `isspace`', 'Letra? Dígito? Espaço, `\\t`, `\\n`?', 'Passe `unsigned char`'],
            ['`isupper`, `islower`, `isalnum`', 'Maiúscula? Minúscula? Letra ou dígito?', ''],
            ['`toupper`, `tolower`', 'Converte para maiúscula ou minúscula', ''],
          ],
        }],
        ['atencao', '`memset(v, 1, sizeof v)` num array de `int` **não** põe 1 em cada número: põe 1 em cada byte, e cada `int` vira 16843009.'],
        ['nota', 'Também em `<string.h>`: `strtok(linha, ",")` divide um texto em pedaços. Ela **modifica** o texto (nunca passe um literal), pula campos vazios e guarda estado escondido entre chamadas. Para formatos como CSV, percorra o texto com `strchr`.'],
        ['checagem', {
          p: 'Para empurrar os elementos de um array uma casa para a direita, dentro dele mesmo, qual função usar?',
          op: ['`memcpy`, que é mais rápida', '`memmove`, porque as áreas se sobrepõem', '`memset`', '`strcpy`'],
          c: 1,
          exp: 'Com sobreposição, `memcpy` tem comportamento indefinido: pode copiar dados já sobrescritos. `memmove` existe exatamente para esse caso.',
        }],
      ],
    },
    {
      titulo: 'Contas e relógio: math.h e time.h',
      blocos: [
        ['p', 'Muitos tutoriais usam `M_PI`. Compile com `-std=c17` e ele some: **não é padrão**. O jeito portável é calcular π:'],
        ['codigo', {
          arquivo: 'contas.c',
          fonte: String.raw`
#include <stdio.h>
#include <math.h>

int main(void) {
    const double PI = acos(-1.0);                                         //> O arco-cosseno de -1 é exatamente π.
    printf("PI = %.6f\n", PI);
    printf("sqrt(2) = %.4f, pow(2, 10) = %.0f\n", sqrt(2.0), pow(2.0, 10.0));   //> Raiz e potência. Sempre devolvem «double».
    printf("sin(90 graus) = %.1f\n", sin(90 * PI / 180));                 //> Trigonometria usa **radianos**: graus vezes π/180.
    printf("fabs(-2.5) = %.1f, floor(-2.7) = %.1f, round(2.5) = %.1f\n", fabs(-2.5), floor(-2.7), round(2.5));
    //> «fabs»: valor absoluto de double. «floor»: arredonda para baixo. «round»: o meio vai para longe do zero.
    printf("sqrt(-1) e NaN? %s, 1.0 / 0.0 = %f\n", isnan(sqrt(-1.0)) ? "sim" : "nao", 1.0 / 0.0);
    //> Com double nada quebra: dá NaN (*not a number*) ou infinito.
    return 0;
}
`,
          saida: 'PI = 3.141593\nsqrt(2) = 1.4142, pow(2, 10) = 1024\nsin(90 graus) = 1.0\nfabs(-2.5) = 2.5, floor(-2.7) = -3.0, round(2.5) = 3.0\nsqrt(-1) e NaN? sim, 1.0 / 0.0 = inf',
        }],
        ['p', '`<time.h>` guarda o tempo de dois jeitos: `time_t`, um número de segundos desde 1970, e `struct tm`, com os campos separados.'],
        ['codigo', {
          arquivo: 'relogio.c',
          fonte: String.raw`
#include <stdio.h>
#include <time.h>

int main(void) {
    time_t agora = time(NULL);                                    //> Segundos desde 1º de janeiro de 1970.
    struct tm *t = localtime(&agora);                             //> Quebra em dia, mês, hora... no fuso local.
    char texto[32];
    strftime(texto, sizeof texto, "%d/%m/%Y %H:%M", t);           //> Formata: %d dia, %m mês, %Y ano, %H hora, %M minuto.
    printf("Agora: %s (ano %d)\n", texto, t->tm_year + 1900);     //> Pegadinha: «tm_year» conta desde 1900 e «tm_mon» vai de 0 a 11.

    clock_t inicio = clock();                                     //> Cronômetro do tempo de processador.
    volatile double soma = 0;                                     //> «volatile» impede o compilador de apagar o laço.
    for (long i = 0; i < 30000000; i++) {                         //> Trabalho só para gastar tempo.
        soma += i;
    }
    double seg = (double)(clock() - inicio) / CLOCKS_PER_SEC;     //> Tiques gastos divididos por tiques por segundo.
    printf("Laco: %.2f s, soma %.0f\n", seg, soma);               //> Usar «soma» evita o aviso de variável inútil.
    printf("Pelo relogio: %.0f s\n", difftime(time(NULL), agora)); //> «difftime»: diferença entre dois «time_t», em segundos.
    return 0;
}
`,
          saida: 'Agora: 03/12/2026 14:05 (ano 2026)\nLaco: 0.07 s, soma 449999985000000\nPelo relogio: 0 s',
          variavel: true,
        }],
        ['nota', 'No Linux, programas com `math.h` precisam de `-lm` no fim do comando: `gcc prog.c -o prog -lm`. No MinGW não é necessário, mas também não atrapalha. Para contas com datas, preencha uma `struct tm` e chame `mktime`: ela calcula o dia da semana (`tm_wday`, 0 = domingo).'],
        ['checagem', {
          p: 'Com `-std=c17`, o gcc diz `\'M_PI\' undeclared`. Qual a melhor correção?',
          op: ['Trocar para `-std=c89`', 'Criar a constante: `const double PI = acos(-1.0);`', 'Incluir `<math.h>` duas vezes', 'Usar `PI` sem declarar'],
          c: 1,
          exp: '`M_PI` não faz parte do padrão. Uma constante sua funciona em qualquer compilador e em qualquer modo.',
        }],
      ],
    },
    {
      titulo: 'Versões do C e documentação',
      blocos: [
        ['p', 'O C muda devagar. Cada versão do padrão ISO leva o nome do ano e quase nunca quebra código antigo. Este curso usa **C17** (`-std=c17`), a mais difundida.'],
        ['tabela', {
          cab: ['Versão', 'Novidades principais'],
          linhas: [
            ['**K&R** (1978)', 'O C do livro de Kernighan e Ritchie, antes do padrão'],
            ['**C89 / C90**', 'Primeiro padrão: protótipos, `void`, `const`, biblioteca padrão'],
            ['**C99**', 'Comentário `//`, `bool`, `long long`, `stdint.h`, variável no `for`, `snprintf`'],
            ['**C11**', '`_Static_assert`, `_Generic`, threads opcionais'],
            ['**C17**', 'Só correções do C11. **O padrão deste curso**'],
            ['**C23**', '`bool`, `true`, `false`, `nullptr` viram palavras-chave; `constexpr`, `typeof`, `#embed`, `0b1010`'],
          ],
        }],
        ['codigo', {
          arquivo: 'c23 (trecho)',
          fonte: String.raw`
bool ativo = true;              //> Em C23, sem «#include <stdbool.h>».
int *p = nullptr;               //> O ponteiro nulo com tipo próprio.
constexpr int TAM = 10;         //> Constante calculada ao compilar.
int mascara = 0b1010'0101;      //> Literal binário, com separador de dígitos.
typeof(TAM) copia = TAM;        //> «typeof»: o mesmo tipo que TAM.
`,
        }],
        ['p', 'Esse trecho só compila com `-std=c23`. Desde o gcc 15, quem não passa `-std` já recebe C23 com extensões.'],
        ['sub', 'Como ler a documentação'],
        ['p', 'Ninguém decora a biblioteca. Consulte **cppreference.com** (seção C) ou, no Linux, `man 3 strtol`. Leia nesta ordem:'],
        ['passos', [
          '**Cabeçalho**: qual `#include` é necessário.',
          '**Protótipo**: tipos dos parâmetros e do retorno. `const` num ponteiro = a função não altera o dado.',
          '**Retorno**: o que volta no sucesso e, principalmente, no erro (NULL? -1? EOF?).',
          '**Versão**: desde quando existe e se é padrão ou extensão.',
        ]],
        ['checagem', {
          p: 'A documentação diz: `int fclose(FILE *f);` devolve 0 no sucesso e `EOF` no erro. O que isso significa para você?',
          op: ['`fclose` nunca falha', 'Dá para checar `if (fclose(f) == EOF)`', '`fclose` devolve o arquivo fechado', 'É preciso passar `EOF` como argumento'],
          c: 1,
          exp: 'O valor de retorno documentado diz exatamente como detectar o erro. Ao gravar, um `fclose` que falha pode significar dados não salvos.',
        }],
      ],
    },
  ],
  resumoFinal: [
    'Biblioteca padrão: cabeçalhos com declarações mais código já compilado, igual em todo compilador.',
    'Monte strings com `snprintf(dest, sizeof dest, ...)`; leia de strings com `sscanf`.',
    'Converta com `strtol`, conferindo `fim` e `errno`. Nunca com `atoi`.',
    '`srand` uma vez só; `rand() % n + 1` sorteia de 1 a n.',
    '`qsort` e `bsearch` pedem um comparador; `memmove` aguenta sobreposição, `memset` preenche bytes.',
    '`M_PI` não é padrão; trigonometria usa radianos; `tm_year` conta desde 1900.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Qual cabeçalho você inclui para usar `qsort`, `strtol`, `rand` e `malloc`?',
      op: ['`<stdio.h>`', '`<string.h>`', '`<stdlib.h>`', '`<math.h>`'],
      c: 2,
      exp: '`stdlib.h` (*standard library*) reúne utilidades gerais: memória, conversões, aleatórios, ordenação e `exit`.',
    },
    {
      tipo: 'quiz',
      p: 'Onde deve ficar `srand(time(NULL));` num programa que sorteia 100 números?',
      op: ['Dentro do laço, antes de cada `rand()`', 'Uma única vez, no início do programa', 'Depois do último `rand()`', 'Em lugar nenhum: `rand` já varia sozinho'],
      c: 1,
      exp: 'Uma vez basta. Dentro do laço, `time` só muda a cada segundo: a semente se repete e os números também. Sem `srand`, toda execução sorteia a mesma sequência.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int h, m, s;
    int lidos = sscanf("12:30:45", "%d:%d:%d", &h, &m, &s);
    printf("%d %d\n", lidos, h * 3600 + m * 60 + s);
    return 0;
}
`,
      resposta: '3 45045',
      exp: '`sscanf` leu 3 valores. Em segundos: 12×3600 + 30×60 + 45 = 43200 + 1800 + 45 = 45045.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata? Repare nos espaços no começo do texto.',
      codigo: String.raw`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    char *fim;
    long v = strtol("  -42kg", &fim, 10);
    printf("%ld [%s]\n", v, fim);
    return 0;
}
`,
      resposta: '-42 [kg]',
      exp: '`strtol` pula os espaços iniciais, aceita o sinal, converte `42` e para no `k`. `fim` aponta para `"kg"`, o que sobrou.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete o comparador e a chamada do `qsort` para ordenar em ordem crescente.',
      codigo: String.raw`
#include <stdio.h>
#include <stdlib.h>

int compara(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x [[1]] y);
}

int main(void) {
    int v[] = {5, 2, 8, 1};
    qsort(v, 4, [[2]], [[3]]);
    for (int i = 0; i < 4; i++) {
        printf("%d ", v[i]);
    }
    printf("\n");
    return 0;
}
`,
      respostas: [['<'], ['sizeof v[0]', 'sizeof(v[0])', 'sizeof(int)', 'sizeof *v', 'sizeof(*v)'], ['compara']],
      saida: '1 2 5 8',
      exp: '`(x > y) - (x < y)` dá 1, 0 ou -1. O `qsort` precisa do tamanho de **um** elemento (`sizeof v[0]`) e do nome do comparador, sem parênteses.',
    },
    {
      tipo: 'erro',
      p: 'Este dado às vezes mostra 0 e nunca mostra 6. Qual linha está errada?',
      codigo: String.raw`
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int main(void) {
    srand((unsigned) time(NULL));
    int dado = rand() % 6;
    printf("Saiu %d\n", dado);
    return 0;
}
`,
      linha: 7,
      exp: '`rand() % 6` produz de 0 a 5. Para um dado de 1 a 6, some 1: `rand() % 6 + 1`.',
    },
    {
      tipo: 'erro',
      p: 'O programa deveria mostrar `2.50`, mas mostra `2.00`. Qual linha está errada?',
      codigo: String.raw`
#include <stdio.h>
#include <stdlib.h>
#include <math.h>

int main(void) {
    double diferenca = -2.5;
    double distancia = abs(diferenca);
    printf("%.2f\n", distancia);
    return 0;
}
`,
      linha: 7,
      exp: '`abs` é para `int`: o -2.5 vira -2 antes, e o resultado é 2. Para `double`, use `fabs` (de `math.h`). O gcc com `-Wextra` até avisa.',
    },
    {
      tipo: 'programa',
      p: 'Leia linhas até o fim da entrada. Para cada uma, imprima `ok N` se ela for **exatamente** um inteiro (com sinal opcional) que cabe num `long`, ou `invalido` caso contrário. Linhas vazias, com letras ou com números grandes demais são inválidas. Cada linha tem no máximo 100 caracteres.',
      exemplos: 1,
      testes: [
        { entrada: '42\n-7\n12abc\n\n99999999999999999999\n', saida: 'ok 42\nok -7\ninvalido\ninvalido\ninvalido\n' },
        { entrada: '0\n+5\n-0\n', saida: 'ok 0\nok 5\nok 0\n' },
        { entrada: 'abc\n3.5\n2147483647\n', saida: 'invalido\ninvalido\nok 2147483647\n' },
      ],
      dicas: [
        'Leia com `fgets` num laço e remova o `\'\\n\'` com `linha[strcspn(linha, "\\n")] = \'\\0\';`.',
        'Use `strtol(linha, &fim, 10)` com `errno = 0;` antes. Válido se `fim != linha`, `*fim == \'\\0\'` e `errno != ERANGE`.',
      ],
      solucao: String.raw`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <errno.h>

int main(void) {
    char linha[128];                                       //> Espaço para 100 caracteres, o '\n' e o '\0'.
    while (fgets(linha, sizeof linha, stdin) != NULL) {    //> Uma linha por volta, até acabar a entrada.
        linha[strcspn(linha, "\n")] = '\0';                //> Corta o '\n' do fim.
        char *fim;
        errno = 0;                                         //> Zera antes de converter.
        long v = strtol(linha, &fim, 10);
        if (fim != linha && *fim == '\0' && errno != ERANGE) {   //> Leu dígitos, nada sobrou e coube no long.
            printf("ok %ld\n", v);
        } else {
            printf("invalido\n");
        }
    }
    return 0;
}
`,
      exp: 'As três verificações cobrem os três jeitos de falhar: nenhum número, lixo depois do número e número grande demais. Repare que `3.5` é inválido: o `strtol` para no ponto.',
    },
    {
      tipo: 'programa',
      p: 'Leia `n` e depois `n` inteiros. Ordene-os em ordem **crescente** com `qsort` e imprima-os numa linha, separados por um espaço.',
      exemplos: 2,
      testes: [
        { entrada: '5\n3 -1 4 1 5\n', saida: '-1 1 3 4 5\n' },
        { entrada: '1\n7\n', saida: '7\n' },
        { entrada: '4\n2 2 1 1\n', saida: '1 1 2 2\n' },
        { entrada: '6\n100 -100 0 50 -50 25\n', saida: '-100 -50 0 25 50 100\n' },
      ],
      inicial: String.raw`
#include <stdio.h>
#include <stdlib.h>

int compara(const void *a, const void *b) {

    return 0;
}

int main(void) {

    return 0;
}
`,
      dicas: [
        'Guarde os números num array alocado com `malloc` (ou `int v[1000];`).',
        'Comparador: `int x = *(const int *)a, y = *(const int *)b; return (x > y) - (x < y);`.',
        'Chamada: `qsort(v, n, sizeof v[0], compara);`.',
      ],
      solucao: String.raw`
#include <stdio.h>
#include <stdlib.h>

int compara(const void *a, const void *b) {
    int x = *(const int *)a;                   //> Lê os dois inteiros apontados.
    int y = *(const int *)b;
    return (x > y) - (x < y);                  //> -1, 0 ou 1: ordem crescente.
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n < 1) {
        return 1;
    }
    int *v = malloc(n * sizeof *v);            //> Array do tamanho exato pedido ([[m13]]).
    if (v == NULL) {
        return 1;
    }
    for (int i = 0; i < n; i++) {
        scanf("%d", &v[i]);
    }
    qsort(v, n, sizeof v[0], compara);         //> Ordena no próprio array.
    for (int i = 0; i < n; i++) {
        printf(i == 0 ? "%d" : " %d", v[i]);   //> Espaço só antes dos elementos depois do primeiro.
    }
    printf("\n");
    free(v);
    return 0;
}
`,
      exp: 'O `qsort` costuma fazer O(n log n) comparações, contra O(n²) do bubble sort do [[m09]]. Para 1 milhão de números, é a diferença entre segundos e horas.',
    },
  ],
  flashcards: [
    ['O que é a biblioteca padrão?', 'Funções, tipos e macros que todo compilador C oferece: cabeçalhos (declarações) mais código já compilado.'],
    ['Qual cabeçalho tem `qsort`, `strtol`, `rand`, `exit`?', '`<stdlib.h>`'],
    ['Como montar uma string formatada com segurança?', '`snprintf(destino, sizeof destino, "formato", ...)`'],
    ['Três verificações após `strtol(s, &fim, 10)`?', '`fim != s` (leu algo), `*fim == \'\\0\'` (nada sobrou), `errno != ERANGE` (coube).'],
    ['Problema do `atoi`?', 'Não informa erro: `atoi("abc")` dá 0, igual a `atoi("0")`.'],
    ['Número aleatório de 1 a 6?', '`rand() % 6 + 1`, com `srand` chamado uma vez no início.'],
    ['Argumentos do `qsort`?', 'Array, quantidade, `sizeof` de um elemento, função de comparação.'],
    ['`memcpy` ou `memmove`?', '`memmove` quando origem e destino se sobrepõem; `memcpy` não aguenta.'],
    ['`M_PI` é padrão?', 'Não. Com `-std=c17` não existe. Use `acos(-1.0)`.'],
    ['Campos traiçoeiros da `struct tm`?', '`tm_year` desde 1900, `tm_mon` de 0 a 11, `tm_wday` 0 = domingo.'],
    ['Como imprimir um `int64_t` de forma portável?', '`printf("%" PRId64 "\\n", x);` com `<inttypes.h>`.'],
    ['Versão do C usada no curso e a mais nova?', 'C17 (`-std=c17`); a mais nova é C23.'],
  ],
  termos: [
    ['Biblioteca padrão', 'Funções, tipos e macros definidos pelo padrão ISO C, disponíveis em todo compilador.'],
    ['Cabeçalho (header)', 'Arquivo `.h` com declarações (protótipos, tipos, constantes), incluído com `#include`.'],
    ['Pseudoaleatório', 'Número gerado por uma fórmula a partir de uma semente: parece aleatório, mas a sequência se repete com a mesma semente.'],
    ['Semente (seed)', 'Valor inicial do gerador pseudoaleatório, definido com `srand`.'],
    ['Função de comparação', 'Função passada ao `qsort`/`bsearch` que diz a ordem entre dois elementos: negativo, zero ou positivo.'],
    ['NaN', '*Not a Number*: valor de ponto flutuante para resultados indefinidos, como `sqrt(-1)`.'],
    ['errno', 'Variável global de `<errno.h>` onde a biblioteca registra o código do último erro.'],
    ['size_t', 'Tipo inteiro sem sinal para tamanhos e contagens; resultado de `sizeof`. Imprime com `%zu`.'],
    ['offsetof', 'Macro de `<stddef.h>` que dá a posição, em bytes, de um campo dentro de uma struct.'],
    ['cppreference', 'Site de referência gratuito sobre C e C++, com cada função da biblioteca documentada.'],
  ],
});
