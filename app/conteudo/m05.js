CURSO.modulo({
  id: 'm05',
  num: 5,
  titulo: 'Operadores e expressões',
  resumo: 'Fazer contas em C: o resto, a divisão inteira (a pegadinha nº 1), a ordem das contas, ++, conversões e math.h.',
  tempo: 20,
  objetivos: [
    'Calcular com `+ - * / %` e prever cada resultado',
    'Fugir da divisão inteira com `double` ou cast',
    'Saber a ordem das contas e usar `+=`, `++` e `--`',
    'Reconhecer overflow e usar as funções de `math.h`',
  ],
  secoes: [
    {
      titulo: 'Cinco operadores e um resto',
      blocos: [
        ['p', 'Em `a + b`, o `+` é o **operador** e `a` e `b` são os **operandos**. C tem cinco operadores de conta. Quatro você conhece. O quinto, `%`, dá o **resto** da divisão:'],
        ['codigo', {
          arquivo: 'aritmetica.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int a = 17, b = 5;                           //> Dois inteiros.
    printf("%d %d %d\n", a + b, a - b, a * b);   //> Soma, subtração e multiplicação (com «*»): 22, 12 e 85.
    printf("%d\n", a / b);                       //> Divisão entre inteiros: 3, e não 3,4. Próxima tela.
    printf("%d\n", a % b);                       //> Resto: 17 = 5 × 3 + **2**.
    int n = 1234;                                //> Um número para desmontar.
    printf("%d %d\n", n % 10, n / 10);           //> Último dígito (4) e o número sem ele (123).
    printf("%d %d\n", 10 % 2, 7 % 2);            //> Resto por 2: 0 quer dizer par, 1 quer dizer ímpar.
    return 0;
}
`,
          saida: '22 12 85\n3\n2\n4 123\n0 1',
        }],
        ['p', 'O `%` aparece em todo lugar: par ou ímpar (`n % 2 == 0`), último dígito (`n % 10`), ciclos como o relógio (`(hora + 1) % 24`).'],
        ['atencao', 'O `%` só aceita inteiros: `10.5 % 2` nem compila. E dividir inteiro por zero, com `/` ou `%`, derruba o programa.'],
        ['nota', 'Com negativos, a divisão corta em direção ao zero: `-7 / 2` dá `-3`. O resto fica com o sinal de quem é dividido: `-7 % 2` dá `-1`. Por isso, para testar ímpar, prefira `n % 2 != 0` a `n % 2 == 1`.'],
        ['checagem', {
          p: 'Quanto vale `1234 % 100`?',
          op: ['12', '34', '12.34', '4'],
          c: 1,
          exp: '1234 = 100 × 12 + 34. O resto por 100 são os dois últimos dígitos. Já `1234 / 100` daria 12.',
        }],
      ],
    },
    {
      titulo: 'Divisão inteira: a pegadinha nº 1',
      blocos: [
        ['p', 'A média de 7 e 8 dá 7? Em C, sim, se você não cuidar. **O tipo dos operandos decide o tipo do resultado**: `int / int` dá `int`, e a parte decimal é cortada, sem arredondar.'],
        ['codigo', {
          arquivo: 'media.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int nota1 = 7, nota2 = 8;                       //> Duas notas inteiras.
    double errada = (nota1 + nota2) / 2;            //> 15 / 2 entre inteiros dá 7. Só depois vira 7.0. O 0,5 sumiu.
    double certa = (nota1 + nota2) / 2.0;           //> «2.0» é «double»: a conta já sai com casas. 7.5.
    double cast = (double)(nota1 + nota2) / 2;      //> Cast: «(double)» converte a soma **antes** de dividir. 7.5.
    double d = 3.99;                                //> Um valor com casas...
    int cortado = d;                                //> ...guardado num «int»: vira 3. Corta, não arredonda.
    printf("%.2f %.2f %.2f %d\n", errada, certa, cast, cortado);
    return 0;
}
`,
          saida: '7.00 7.50 7.50 3',
        }],
        ['p', 'Numa conta mista, C converte o tipo menor para o maior: `int + double` vira `double + double`. É a **conversão implícita**. O **cast** é a conversão que você pede: `(tipo)valor`.'],
        ['regra', 'Quer casas decimais? Garanta um `double` **antes** da divisão: `soma / 2.0` ou `(double)soma / n`.'],
        ['atencao', '`(double)(a / b)` chega tarde: a divisão inteira já aconteceu dentro dos parênteses. O certo é `(double)a / b`.'],
        ['checagem', {
          p: 'Depois de `double x = 9 / 2;`, quanto vale `x`?',
          op: ['4.5', '4.0', '5.0', 'Dá erro de compilação'],
          c: 1,
          exp: '`9 / 2` é calculado entre inteiros e dá 4. Só depois o 4 vai para `x`, virando 4.0. O tipo de quem recebe não muda a conta.',
        }],
      ],
    },
    {
      titulo: 'Quem é calculado primeiro',
      blocos: [
        ['p', 'Quanto vale `2 + 3 * 4`? Como na escola: `*`, `/` e `%` vêm antes de `+` e `-`. Essa ordem é a **precedência**. Em caso de empate, a conta vai da esquerda para a direita: é a **associatividade**.'],
        ['codigo', {
          arquivo: 'precedencia.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    printf("%d\n", 2 + 3 * 4);        //> «*» antes de «+»: 2 + 12 = **14**.
    printf("%d\n", (2 + 3) * 4);      //> Parênteses mandam em tudo: 5 × 4 = **20**.
    printf("%d\n", 10 - 4 - 3);       //> Empate: da esquerda para a direita. (10 - 4) - 3 = **3**.
    printf("%d\n", 10 - (4 - 3));     //> Com parênteses: 10 - 1 = **9**.
    printf("%d\n", 100 / 10 / 5);     //> (100 / 10) / 5 = **2**.
    printf("%d\n", 2 * 3 % 4);        //> «*» e «%» empatam: 6 % 4 = **2**.
    printf("%d\n", -2 * 3);           //> O sinal de menos na frente vem antes de tudo: **-6**.
    return 0;
}
`,
          saida: '14\n20\n3\n9\n2\n2\n-6',
        }],
        ['tabela', {
          cab: ['Ordem', 'Operadores', 'Empate'],
          linhas: [
            ['1º', '`( )`, `x++`, `x--`', 'esquerda para direita'],
            ['2º', '`++x`, `--x`, `-x`, `!`, `(tipo)`, `sizeof`', 'direita para esquerda'],
            ['3º', '`*` `/` `%`', 'esquerda para direita'],
            ['4º', '`+` `-`', 'esquerda para direita'],
            ['5º', '`<` `<=` `>` `>=`, depois `==` `!=` ([[m06]])', 'esquerda para direita'],
            ['6º', '`&&`, depois `||`, depois `? :`', 'esquerda para direita'],
            ['último', '`=` `+=` `-=` `*=` `/=` `%=`', 'direita para esquerda'],
          ],
        }],
        ['dica', 'Ninguém decora a tabela inteira. Na dúvida, **use parênteses**: não mudam nada para o compilador e deixam a intenção clara para quem lê.'],
        ['checagem', {
          p: 'Quanto vale `2 + 3 * 4 - 1`?',
          op: ['19', '13', '15', '11'],
          c: 1,
          exp: 'Primeiro 3 × 4 = 12. Depois, da esquerda para a direita: 2 + 12 = 14 e 14 - 1 = 13.',
        }],
      ],
    },
    {
      titulo: 'Atalhos: +=, ++ e --',
      blocos: [
        ['p', 'O `=` não é igualdade, é **atribuição**: `placar = placar + 5` quer dizer "placar recebe placar mais 5". Como isso é muito comum, existem atalhos:'],
        ['codigo', {
          arquivo: 'composta.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int placar = 10;                      //> Começa em 10.
    placar += 5;                          //> Mesmo que «placar = placar + 5»: 15.
    placar -= 3;                          //> 12.
    placar *= 2;                          //> 24.
    placar /= 5;                          //> Divisão inteira: 24 / 5 = 4.
    placar %= 3;                          //> Resto de 4 por 3: 1.
    printf("placar = %d\n", placar);      //> Mostra 1.
    return 0;
}
`,
          saida: 'placar = 1',
        }],
        ['p', '`i++` e `++i` somam 1; `i--` e `--i` subtraem 1. Sozinhos na linha, tanto faz. Dentro de uma conta, muda o valor **entregue**:'],
        ['codigo', {
          arquivo: 'incremento.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int i = 5;                   //> «i» começa em 5.
    int a = i++;                 //> Pós: «a» recebe o valor ANTIGO (5). Depois «i» vira 6.
    int b = ++i;                 //> Pré: «i» vira 7 PRIMEIRO. «b» recebe 7.
    int c = i--;                 //> Pós: «c» recebe 7. Depois «i» vira 6.
    int d = --i;                 //> Pré: «i» vira 5 primeiro. «d» recebe 5.
    printf("a=%d b=%d c=%d d=%d i=%d\n", a, b, c, d, i);
    return 0;
}
`,
          saida: 'a=5 b=7 c=7 d=5 i=5',
        }],
        ['atencao', 'Nunca altere a mesma variável duas vezes numa expressão, como `i = i++;`. É **comportamento indefinido** ([[m19]]): cada compilador faz uma coisa.'],
        ['checagem', {
          p: 'Depois de `int x = 3; int y = x++ + 10;`, quanto valem `x` e `y`?',
          op: ['x = 4, y = 14', 'x = 4, y = 13', 'x = 3, y = 13', 'x = 3, y = 14'],
          c: 1,
          exp: '`x++` entrega o valor antigo (3) para a soma: y = 13. Depois `x` vira 4.',
        }],
      ],
    },
    {
      titulo: 'Quando o número não cabe',
      blocos: [
        ['p', 'O operador `sizeof` diz quantos bytes um tipo ocupa. Tamanho fixo quer dizer **limite**: um `int` de 4 bytes vai até 2.147.483.647 (`INT_MAX`, de `limits.h`). Passar disso é **overflow**.'],
        ['codigo', {
          arquivo: 'limites.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    printf("%zu %zu\n", sizeof(int), sizeof(double));   //> 4 e 8 bytes. O resultado é «size_t»: imprime com «%zu».
    unsigned char uc = 255;                              //> 1 byte sem sinal: de 0 a 255.
    uc = uc + 1;                                         //> 256 não cabe: dá a volta e vira 0.
    printf("%d\n", uc);                                  //> Mostra 0.
    unsigned int u = 0;                                  //> De 0 a 4294967295.
    u = u - 1;                                           //> Abaixo de zero também dá a volta: vira o maior valor.
    printf("%u\n", u);                                   //> «%u» para «unsigned int».
    long long pop = 8000000000LL;                        //> 8 bilhões só cabem em «long long». O «LL» marca o número.
    printf("%lld\n", pop * 2);                           //> «%lld» mostra «long long».
    return 0;
}
`,
          saida: '4 8\n0\n4294967295\n16000000000',
        }],
        ['analogia', 'Como o hodômetro de um carro antigo: depois de 99999 km, volta para 00000. Os tipos `unsigned` fazem exatamente isso, e o padrão garante.'],
        ['atencao', 'Com sinal é diferente: passar de `INT_MAX` num `int` é **comportamento indefinido**. Para números grandes, use `long long`. No Windows, `long` tem só 4 bytes.'],
        ['nota', 'O tipo de quem recebe não protege a conta. Em `long long r = a * b;` com `a` e `b` do tipo `int`, a multiplicação é feita em `int` e pode estourar antes. Converta um operando: `(long long)a * b`.'],
        ['checagem', {
          p: 'Um `unsigned char` vale 250. Quanto vale depois de somar 10?',
          op: ['260', '4', '255', 'Comportamento indefinido'],
          c: 1,
          exp: 'Vai até 255 e dá a volta: 256 vira 0, então 260 vira 4. Em `unsigned`, isso é garantido.',
        }],
      ],
    },
    {
      titulo: 'math.h: raiz, potência e arredondamento',
      blocos: [
        ['p', 'C não tem operador de potência (o `^` é outra coisa, [[m17]]). Raiz, potência e arredondamento moram em `math.h`. Quase tudo recebe e devolve `double`:'],
        ['codigo', {
          arquivo: 'matematica.c',
          fonte: String.raw`
#include <stdio.h>
#include <math.h>                                       //> Traz «sqrt», «pow», «fabs» e as outras.

int main(void) {
    printf("sqrt(16)     = %.2f\n", sqrt(16.0));        //> Raiz quadrada: 4.
    printf("pow(2, 10)   = %.2f\n", pow(2.0, 10.0));    //> 2 elevado a 10. Devolve «double».
    printf("fabs(-3.5)   = %.2f\n", fabs(-3.5));        //> Tira o sinal. Para «int», existe «abs» em «stdlib.h».
    printf("floor(2.7)   = %.2f\n", floor(2.7));        //> Arredonda para baixo: 2.
    printf("ceil(2.1)    = %.2f\n", ceil(2.1));         //> Arredonda para cima: 3.
    printf("round(2.5)   = %.2f\n", round(2.5));        //> Para o mais próximo. No meio, para longe do zero: 3.
    printf("round(-2.5)  = %.2f\n", round(-2.5));       //> Longe do zero também nos negativos: -3.
    printf("fmod(7.5, 2) = %.2f\n", fmod(7.5, 2.0));    //> Resto para «double»: 7,5 = 2 × 3 + 1,5.
    return 0;
}
`,
          saida: 'sqrt(16)     = 4.00\npow(2, 10)   = 1024.00\nfabs(-3.5)   = 3.50\nfloor(2.7)   = 2.00\nceil(2.1)    = 3.00\nround(2.5)   = 3.00\nround(-2.5)  = -3.00\nfmod(7.5, 2) = 1.50',
        }],
        ['atencao', '`pow` devolve `double`: `printf("%d", pow(2, 3))` mostra lixo. Use `%.0f`. Para elevar ao quadrado, `x * x` é mais simples e exato.'],
        ['nota', 'No Linux, quem usa `math.h` precisa de `-lm` no fim do comando (`gcc prog.c -o prog -lm`), senão o ligador reclama: `undefined reference to sqrt`. No MinGW funciona sem, mas não faz mal. Esta plataforma sempre coloca.'],
        ['checagem', {
          p: 'Quanto vale `floor(-1.5)`?',
          op: ['-1.0', '-2.0', '1.0', '-1.5'],
          c: 1,
          exp: '`floor` vai sempre para baixo na reta: abaixo de -1,5 vem -2. Já o cast para `int` corta em direção ao zero e daria -1.',
        }],
      ],
    },
  ],
  resumoFinal: [
    '`int / int` dá `int`: a parte decimal é cortada, sem arredondar.',
    'Para ter casas, um `double` antes da divisão: `soma / 2.0` ou `(double)soma / n`.',
    'Resto: `n % 2` testa se é par; `n % 10` dá o último dígito.',
    '`*` `/` `%` antes de `+` `-`; empate, da esquerda para a direita. Na dúvida, parênteses.',
    '`i++` entrega o valor antigo; `++i`, o novo. `x += 5` soma 5.',
    '`unsigned` dá a volta; `int` estourado é indefinido. `math.h` traz `sqrt`, `pow`, `round`.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Com `int a = 7, b = 2;`, quanto vale `a / b`?',
      op: ['3.5', '3', '4', '1'],
      c: 1,
      exp: 'Dois `int`: divisão inteira. 3,5 perde a parte decimal e fica 3, sem arredondar para 4. O 1 seria `a % b`.',
    },
    {
      tipo: 'quiz',
      p: 'Depois de `double m = 5 / 2;`, quanto vale `m`?',
      op: ['2.5', '3.0', '2.0', 'Dá erro de compilação'],
      c: 2,
      exp: '`5 / 2` é calculado entre inteiros (dá 2) antes de ir para `m`. O `double` só recebe o 2 e vira 2.0.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    printf("%d %d\n", 17 / 5, 17 % 5);
    printf("%d\n", 2 + 3 * 4);
    printf("%d\n", (2 + 3) * 4 % 7);
    return 0;
}
`,
      resposta: '3 2\n14\n6',
      exp: '17 / 5 = 3 e 17 % 5 = 2. Depois 2 + 12 = 14. Por fim 5 × 4 = 20 e 20 % 7 = 6: `*` e `%` empatam e vão da esquerda para a direita.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída? Anote o valor de `x` linha por linha.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int x = 3;
    int y = x++ * 2;
    int z = ++x * 2;
    printf("%d %d %d\n", x, y, z);
    return 0;
}
`,
      resposta: '5 6 10',
      exp: '`x++ * 2` usa o valor antigo (3): y = 6, e `x` vira 4. `++x * 2` soma antes: `x` vira 5 e z = 10.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete para que a média saia com casas decimais (5.75).',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int soma = 23;
    int n = 4;
    double media = [[1]]soma / n;
    printf("[[2]]\n", media);
    return 0;
}
`,
      respostas: [['(double)', '1.0*'], ['%.2f']],
      saida: '5.75',
      exp: 'O cast `(double)` converte `soma` antes da divisão: 23.0 / 4 = 5.75. `%.2f` mostra 2 casas.',
    },
    {
      tipo: 'erro',
      p: 'O programa compila, mas mostra `Média: 7.00` em vez de `7.50`. Qual linha está errada?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int a = 7;
    int b = 8;
    double media = (a + b) / 2;
    printf("Média: %.2f\n", media);
    return 0;
}
`,
      linha: 6,
      exp: '`(a + b) / 2` é divisão entre inteiros: 15 / 2 = 7. Guardar em `double` não traz o 0,5 de volta. Use `/ 2.0`.',
    },
    {
      tipo: 'erro',
      p: 'Este programa nem compila. Qual linha tem o problema?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    double total = 10.5;
    double resto = total % 2;
    printf("%.1f\n", resto);
    return 0;
}
`,
      linha: 5,
      exp: 'O `%` só aceita inteiros: o gcc diz `invalid operands to binary %`. Para `double`, use `fmod(total, 2.0)` com `math.h`.',
    },
    {
      tipo: 'programa',
      p: 'Leia um número inteiro de segundos (de 0 a 86399) e mostre quantas horas, minutos e segundos ele representa, no formato `Xh Ymin Zs`.\n\nExemplo: `3725` vira `1h 2min 5s`.',
      testes: [
        { entrada: '3725\n', saida: '1h 2min 5s\n' },
        { entrada: '59\n', saida: '0h 0min 59s\n' },
        { entrada: '86399\n', saida: '23h 59min 59s\n' },
        { entrada: '3600\n', saida: '1h 0min 0s\n' },
        { entrada: '0\n', saida: '0h 0min 0s\n' },
      ],
      dicas: ['Uma hora tem 3600 segundos; um minuto tem 60.', 'Horas = `total / 3600`. Sobra `total % 3600`. Desse resto: minutos = `resto / 60`, segundos = `resto % 60`.'],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    int total;
    scanf("%d", &total);                         //> Total de segundos.
    int horas = total / 3600;                    //> Quantas horas cheias cabem.
    int resto = total % 3600;                    //> O que sobra depois das horas.
    int minutos = resto / 60;                    //> Minutos cheios nesse resto.
    int segundos = resto % 60;                   //> O que sobra dos minutos.
    printf("%dh %dmin %ds\n", horas, minutos, segundos);
    return 0;
}
`,
      exp: 'É a dupla `/` e `%` em ação: a divisão diz quantos cabem, o resto diz quanto sobra.',
    },
    {
      tipo: 'programa',
      p: 'Leia um inteiro de 3 dígitos (100 a 999) e mostre os dígitos na ordem inversa, lado a lado. Exemplos: `123` vira `321`; `100` vira `001`.',
      testes: [
        { entrada: '123\n', saida: '321\n' },
        { entrada: '905\n', saida: '509\n' },
        { entrada: '100\n', saida: '001\n' },
        { entrada: '777\n', saida: '777\n' },
      ],
      exemplos: 2,
      dicas: ['Último dígito: `n % 10`. Do meio: `(n / 10) % 10`. Primeiro: `n / 100`.', 'Mostre os três colados: `printf("%d%d%d\\n", unidade, dezena, centena);`.'],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int unidade = n % 10;              //> Último dígito: 123 % 10 = 3.
    int dezena = (n / 10) % 10;        //> Tira o último (12) e pega o último disso: 2.
    int centena = n / 100;             //> 123 / 100 = 1.
    printf("%d%d%d\n", unidade, dezena, centena);   //> Colados, na ordem inversa. Assim 100 vira 001.
    return 0;
}
`,
      exp: 'Mostrar os dígitos separados com `%d%d%d` preserva os zeros. Montar o número `unidade * 100 + ...` transformaria 001 em 1.',
    },
  ],
  flashcards: [
    ['Quanto vale `7 / 2` com dois `int`?', '`3`. Divisão entre inteiros corta a parte decimal.'],
    ['Como obter 3.5 dividindo 7 por 2?', 'Um operando `double`: `7 / 2.0` ou `(double)7 / 2`.'],
    ['O que o `%` calcula?', 'O resto da divisão inteira: `17 % 5` é `2`. Só funciona com inteiros.'],
    ['Como pegar o último dígito de `n`? E tirá-lo?', '`n % 10` pega; `n / 10` tira.'],
    ['Quanto valem `-7 / 2` e `-7 % 2`?', '`-3` e `-1`. Corta em direção ao zero; o resto tem o sinal de quem é dividido.'],
    ['Em `2 + 3 * 4`, o que vem primeiro?', 'A multiplicação: `*` `/` `%` antes de `+` `-`. Dá 14.'],
    ['O que significa `x *= 3`?', '`x = x * 3`.'],
    ['Diferença entre `i++` e `++i` numa expressão?', '`i++` entrega o valor antigo e depois soma; `++i` soma e entrega o novo.'],
    ['Por que `(double)(a / b)` não resolve?', 'A divisão inteira acontece antes, dentro dos parênteses. O certo é `(double)a / b`.'],
    ['O que acontece no overflow de `unsigned` e de `int`?', '`unsigned` dá a volta, de forma garantida. `int` com sinal é comportamento indefinido.'],
    ['O que `sizeof` devolve? Como imprimir?', 'Quantos bytes um tipo ou variável ocupa. Tipo `size_t`, impresso com `%zu`.'],
    ['Onde estão `sqrt`, `pow` e `fabs`? Que tipo usam?', 'Em `math.h`. Recebem e devolvem `double`.'],
  ],
  termos: [
    ['Operador e operando', 'O operador faz a conta; os operandos são os valores. Em `a + b`, `+` é o operador.'],
    ['Divisão inteira', 'Divisão entre dois inteiros: o resultado é inteiro e a parte decimal é cortada (truncada).'],
    ['Resto (%)', 'Operador que devolve o resto da divisão inteira. Também chamado de módulo.'],
    ['Precedência', 'A ordem em que operadores diferentes são calculados, como `*` antes de `+`.'],
    ['Atribuição composta', 'Atalhos como `+=` e `*=`: `x += 2` equivale a `x = x + 2`.'],
    ['Incremento e decremento', 'Os operadores `++` e `--`, que somam ou subtraem 1 de uma variável.'],
    ['Conversão implícita', 'Mudança automática de tipo numa conta mista, como `int` virando `double`.'],
    ['Cast', 'Conversão de tipo pedida pelo programador: `(double)x`.'],
    ['Overflow', 'Resultado que não cabe no tipo. Em `unsigned` dá a volta; com sinal é comportamento indefinido.'],
    ['sizeof', 'Operador que informa quantos bytes um tipo ou variável ocupa.'],
  ],
});
