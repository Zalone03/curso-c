CURSO.modulo({
  id: 'm06',
  num: 6,
  titulo: 'Decisões: if, else e switch',
  resumo: 'Fazer o programa escolher: comparações, verdadeiro e falso em C, if/else, &&, ||, ternário e switch, com as armadilhas clássicas.',
  tempo: 20,
  objetivos: [
    'Escrever comparações sabendo que valem 0 ou 1',
    'Escolher caminhos com `if`, `else if` e `else`',
    'Combinar condições com `&&`, `||` e `!`',
    'Evitar as armadilhas clássicas e usar `switch` e ternário',
  ],
  secoes: [
    {
      titulo: 'if e else: o programa escolhe',
      blocos: [
        ['p', 'Até aqui, toda linha rodava. Agora o programa **decide**: "se tem 18 anos, é maior de idade; senão, é menor". O `if` roda um bloco só se a condição for verdadeira. O `else`, só se for falsa.'],
        ['codigo', {
          arquivo: 'idade.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int idade;                            //> Vai guardar a idade lida.
    scanf("%d", &idade);                  //> Lê 17.
    if (idade >= 18) {                    //> Condição entre parênteses. 17 >= 18 é falso...
        printf("Maior de idade\n");       //> ...então este bloco é pulado.
    } else {                              //> «else» pega o caso contrário.
        printf("Menor de idade\n");       //> Este roda.
    }
    printf("Fim\n");                      //> Fora do if/else: roda sempre.
    return 0;
}
`,
          entrada: '17\n',
          saida: 'Menor de idade\nFim',
        }],
        ['tabela', {
          cab: ['Operador', 'Pergunta', 'Verdade em'],
          linhas: [
            ['`==`', 'é igual? (dois sinais!)', '`5 == 5`'],
            ['`!=`', 'é diferente?', '`5 != 3`'],
            ['`>` / `<`', 'é maior? / é menor?', '`5 > 3` / `3 < 5`'],
            ['`>=` / `<=`', 'é maior ou igual? / menor ou igual?', '`5 >= 5` / `3 <= 5`'],
          ],
        }],
        ['regra', 'Não existe `;` depois de `if (...)` nem de `else`. E `==` compara, enquanto `=` guarda: são coisas bem diferentes.'],
        ['checagem', {
          p: 'Se a entrada fosse 18, o que o programa acima mostraria?',
          op: ['Só "Maior de idade"', '"Maior de idade" e "Fim"', 'Só "Fim"', '"Menor de idade" e "Fim"'],
          c: 1,
          exp: '18 >= 18 é verdade: roda o bloco do `if`. O "Fim" está fora do if/else e roda sempre.',
        }],
      ],
    },
    {
      titulo: 'Verdade em C é um número',
      blocos: [
        ['p', 'Em C, uma comparação vale **1** se for verdade e **0** se for falsa. E qualquer número serve de condição: **0 é falso, todo o resto é verdadeiro**, até os negativos.'],
        ['codigo', {
          arquivo: 'verdade.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdbool.h>                         //> Traz «bool», «true» e «false».

int main(void) {
    printf("%d %d\n", 5 > 3, 5 < 3);         //> Comparação vira número: 1 e 0.
    int saldo = 0;                           //> Zero...
    if (saldo) {                             //> ...é falso. «if (saldo)» é o mesmo que «if (saldo != 0)».
        printf("tem saldo\n");
    } else {
        printf("saldo zerado\n");            //> Cai aqui.
    }
    bool aprovado = 7.5 >= 7.0;              //> Guarda o resultado da comparação: 1.
    printf("%s\n", aprovado ? "passou" : "reprovou");   //> Ternário: vale «"passou"» se for verdade, senão «"reprovou"».
    return 0;
}
`,
          saida: '1 0\nsaldo zerado\npassou',
        }],
        ['p', '`stdbool.h` dá nomes legíveis: o tipo `bool`, `true` (1) e `false` (0). O **ternário** `cond ? a : b` é um if/else que devolve um valor. Bom para escolhas curtas.'],
        ['checagem', {
          p: 'O bloco de `if (-5) { ... }` executa?',
          op: ['Não, porque -5 é negativo', 'Sim, porque -5 é diferente de zero', 'Não compila: precisa ser uma comparação', 'Só com `stdbool.h`'],
          c: 1,
          exp: 'Em C, qualquer valor diferente de zero é verdadeiro, inclusive negativos. A condição pode ser qualquer expressão numérica.',
        }],
      ],
    },
    {
      titulo: 'else if: vence a primeira',
      blocos: [
        ['p', 'Mais de dois caminhos? Encadeie com `else if`. As condições são testadas de cima para baixo. A **primeira** verdadeira roda e todas as outras são ignoradas.'],
        ['codigo', {
          arquivo: 'conceito.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    double nota;                          //> A nota pode ter casas.
    scanf("%lf", &nota);                  //> Lê 7.5.
    if (nota >= 9.0) {                    //> 7,5 >= 9? Não. Próximo teste.
        printf("Conceito A\n");
    } else if (nota >= 7.0) {             //> 7,5 >= 7? **Sim.** Roda este bloco...
        printf("Conceito B\n");           //> ...e só ele.
    } else if (nota >= 5.0) {             //> Ignorado, mesmo 7,5 >= 5 sendo verdade.
        printf("Conceito C\n");
    } else {                              //> Só se nada acima for verdade.
        printf("Conceito D\n");
    }
    return 0;
}
`,
          entrada: '7.5\n',
          saida: 'Conceito B',
        }],
        ['atencao', 'A ordem importa. Se `nota >= 5.0` viesse primeiro, um 9,5 ganharia conceito C. Em faixas de valores, comece pela mais restrita.'],
        ['checagem', {
          p: 'Com `int t = 25;`, quantas linhas este trecho imprime?',
          codigo: String.raw`
if (t > 10) { printf("morno\n"); }
if (t > 20) { printf("quente\n"); }
if (t > 30) { printf("muito quente\n"); }
`,
          op: ['Uma: "morno"', 'Duas: "morno" e "quente"', 'Uma: "quente"', 'Três'],
          c: 1,
          exp: 'São três `if` independentes, sem `else`. 25 > 10 e 25 > 20 são verdade. Com `else if`, só o primeiro verdadeiro rodaria.',
        }],
      ],
    },
    {
      titulo: 'E, OU, NÃO',
      blocos: [
        ['p', 'Para combinar condições: `&&` (E) exige as duas, `||` (OU) se contenta com uma, `!` (NÃO) inverte.'],
        ['codigo', {
          arquivo: 'logicos.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int idade = 20, carteira = 0;                 //> Tem idade, mas não tem carteira (0).
    printf("%d\n", idade >= 18 && carteira);      //> 1 E 0 dá 0: precisa das duas.
    printf("%d\n", idade >= 18 || carteira);      //> 1 OU 0 dá 1: basta uma.
    printf("%d\n", !carteira);                    //> NÃO 0 dá 1.
    int x = 15;
    if (x >= 10 && x <= 20) {                     //> Faixa se escreve assim: duas comparações e um «&&».
        printf("entre 10 e 20\n");
    }
    int d = 0;                                    //> Um divisor perigoso.
    if (d != 0 && 100 / d > 1) {                  //> «d != 0» é falso: o «&&» para aí e a divisão nem acontece.
        printf("grande\n");
    } else {
        printf("divisor zero, conta evitada\n");  //> Cai aqui, sem quebrar.
    }
    return 0;
}
`,
          saida: '0\n1\n1\nentre 10 e 20\ndivisor zero, conta evitada',
        }],
        ['p', '`&&` e `||` param assim que o resultado está decidido: é o **curto-circuito**. Em `A && B`, se `A` é falso, `B` nem é calculado. Em `A || B`, se `A` é verdade, idem.'],
        ['atencao', '`1 <= x <= 10` compila, mas está errado: vira `(1 <= x) <= 10`, e 0 ou 1 é sempre menor que 10. Escreva `x >= 1 && x <= 10`.'],
        ['nota', 'Ordem: `!` primeiro, depois as comparações, depois `&&` e por último `||`. Assim, `a || b && c` é `a || (b && c)`. Na dúvida, parênteses.'],
        ['checagem', {
          p: 'Com `int a = 0, b = 5;`, quanto vale `!a && b`?',
          op: ['0', '1', '5', '-1'],
          c: 1,
          exp: '`!a` vem primeiro: `!0` = 1. Depois `1 && 5`: os dois são diferentes de zero, então vale 1. Os lógicos só produzem 0 ou 1.',
        }],
      ],
    },
    {
      titulo: 'Quatro armadilhas clássicas',
      blocos: [
        ['lista', [
          '`if (x = 5)` não compara: guarda 5 em `x` e é sempre verdade. Comparar é `==`.',
          '`if (x > 10);` com ponto e vírgula: o `;` vira o corpo, e o bloco seguinte roda sempre.',
          'Sem chaves, só a primeira linha pertence ao `if`. O recuo não significa nada para o compilador.',
          '`0.1 + 0.2 == 0.3` é falso. Compare `double` com uma tolerância.',
        ]],
        ['codigo', {
          arquivo: 'armadilhas.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int x = 0;                               //> «x» começa em 0.
    if (x = 5) {                             //> Não compara: GUARDA 5. Vale 5, então é verdade. O gcc avisa.
        printf("x virou %d\n", x);           //> Roda, e «x» agora é 5.
    }
    if (x > 10);                             //> Esse «;» é um corpo vazio. O gcc avisa de novo.
    {
        printf("x > 10?! x = %d\n", x);      //> Bloco solto: roda sempre.
    }
    return 0;
}
`,
          saida: 'x virou 5\nx > 10?! x = 5',
          avisos: true,
        }],
        ['codigo', {
          arquivo: 'double_igual.c',
          fonte: String.raw`
#include <stdio.h>
#include <math.h>                              //> Para «fabs».

int main(void) {
    double a = 0.1 + 0.2;                      //> Deveria ser 0,3...
    printf("%d\n", a == 0.3);                  //> 0: diferentes para o computador!
    printf("%.17f\n", a);                      //> Com 17 casas aparece o erro escondido.
    printf("%d\n", fabs(a - 0.3) < 1e-9);      //> Jeito certo: a diferença é minúscula? Então são iguais.
    return 0;
}
`,
          saida: '0\n0.30000000000000004\n1',
        }],
        ['regra', 'Use **sempre** chaves em `if`, `else`, `for` e `while`, mesmo com uma linha só.'],
        ['nota', 'Com `if` dentro de `if` sem chaves, o `else` pertence ao `if` **mais próximo**, não ao que o recuo sugere: é o "else pendurado". Em 2014, um `goto fail;` repetido abaixo de um `if` sem chaves deixou iPhones e Macs vulneráveis. A linha rodava sempre e pulava a checagem de segurança. Por que `0.1 + 0.2` não dá 0,3? Veja o [[m17]].'],
        ['checagem', {
          p: 'Por que `if (x = 0) { ... }` nunca executa o bloco?',
          op: ['Porque 0 é um valor inválido', 'Porque guarda 0 em `x`, e 0 é falso', 'Porque falta o `else`', 'Executa sim, sempre'],
          c: 1,
          exp: 'Com um `=` só, é atribuição: `x` passa a valer 0 e a expressão vale 0, que é falso. De bônus, você perdeu o valor de `x`.',
        }],
      ],
    },
    {
      titulo: 'switch: escolhendo pelo valor',
      blocos: [
        ['p', 'Um menu de opções numeradas pede `switch`. Ele compara um inteiro com cada `case`, **começa a executar** no que bater e segue até um `break`.'],
        ['codigo', {
          arquivo: 'menu.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int opcao;
    scanf("%d", &opcao);                             //> Lê 2.
    switch (opcao) {                                 //> Compara «opcao» com cada «case».
        case 1: printf("Abrir\n"); break;            //> «case 1:» quer dizer "se for 1, comece aqui". O «break» sai.
        case 2: printf("Salvar\n"); break;           //> Bateu: imprime e sai.
        case 3: printf("Fechar\n"); break;           //> Nem é olhado.
        default: printf("Opcao invalida\n");         //> Pega qualquer outro valor, como o «else» final.
    }
    return 0;
}
`,
          entrada: '2\n',
          saida: 'Salvar',
        }],
        ['atencao', 'Sem `break`, a execução **cai** nos `case` seguintes (*fall through*) e roda tudo até o próximo `break`. O gcc avisa: `this statement may fall through`.'],
        ['p', 'Cair de propósito também serve: vários `case` seguidos, sem nada entre eles, dividem o mesmo bloco.'],
        ['codigo', {
          arquivo: 'sim_nao.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    char resp = 's';                       //> A resposta, em minúscula.
    switch (resp) {                        //> «char» é número: funciona no switch.
        case 's':                          //> Minúscula ou...
        case 'S':                          //> ...maiúscula caem no mesmo bloco.
            printf("Sim\n");
            break;                         //> Sai do switch.
        default:
            printf("Nao\n");               //> Qualquer outro caractere.
    }
    return 0;
}
`,
          saida: 'Sim',
        }],
        ['regra', 'O `switch` só aceita inteiros (`int`, `char`, `enum`), cada `case` é uma constante e o `default` pega o resto.'],
        ['checagem', {
          p: 'Qual destes `switch` **não** compila?',
          op: ['`switch (letra) { case \'a\': ... }`', '`switch (n % 3) { case 0: ... }`', '`switch (preco) { case 9.99: ... }`', '`switch (dia) { default: ... }`'],
          c: 2,
          exp: 'O `switch` exige inteiro e `case` com constantes inteiras: um `double` como `9.99` não serve. Até um switch só com `default` compila.',
        }],
      ],
    },
  ],
  resumoFinal: [
    'Comparações valem 1 (verdade) ou 0 (falso). Só o 0 é falso.',
    'Na escada `if` / `else if` / `else`, roda só o primeiro caminho verdadeiro.',
    '`&&` exige os dois, `||` basta um, `!` inverte. O lado direito pode nem rodar.',
    'Evite `=` no lugar de `==` e `;` depois do `if`. Use sempre chaves.',
    'Ternário: `cond ? a : b` escolhe entre dois valores.',
    '`switch` compara um inteiro com `case` constantes. Sem `break`, cai no próximo.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Em C, qual é o valor da expressão `(3 > 5)`?',
      op: ['`false`', '`0`', '`-1`', 'Nenhum: comparações não têm valor'],
      c: 1,
      exp: 'Comparações produzem um `int`: 1 se verdade, 0 se falso. `false` é só um nome (de `stdbool.h`) que também vale 0.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int t = 25;
    if (t > 30) {
        printf("Quente\n");
    } else if (t > 20) {
        printf("Agradável\n");
    } else {
        printf("Frio\n");
    }
    if (t > 20) {
        printf("Sem casaco\n");
    }
    if (t > 10) {
        printf("Sem cachecol\n");
    }
    return 0;
}
`,
      resposta: 'Agradável\nSem casaco\nSem cachecol',
      exp: 'Na escada, só a primeira verdadeira roda: "Agradável". Os dois `if` de baixo são independentes e os dois são verdade.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída? Atenção aos `break`.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int n = 2;
    switch (n) {
        case 1: printf("um ");
        case 2: printf("dois ");
        case 3: printf("três ");
            break;
        case 4: printf("quatro ");
    }
    printf("\n");
    return 0;
}
`,
      resposta: 'dois três',
      avisos: true,
      exp: 'Entra no `case 2` e, sem `break`, cai no `case 3`. O `break` ali encerra o switch. O espaço no fim da linha não conta.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int a = 0, b = 5;
    printf("%d %d %d %d\n", a && b, a || b, !a, !b);
    return 0;
}
`,
      resposta: '0 1 1 0',
      exp: '`0 && 5` dá 0 (precisa dos dois). `0 || 5` dá 1 (basta um). `!0` dá 1. `!5` dá 0. Os lógicos sempre produzem 0 ou 1.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete para mostrar se `n` é par ou ímpar.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int n = 7;
    if (n [[1]] 2 [[2]] 0) {
        printf("par\n");
    } [[3]] {
        printf("ímpar\n");
    }
    return 0;
}
`,
      respostas: [['%'], ['=='], ['else']],
      saida: 'ímpar',
      exp: '`n % 2 == 0` testa se o resto por 2 é zero (par). O `else` cobre o caso contrário.',
    },
    {
      tipo: 'erro',
      p: 'O saldo é 100, mas o programa mostra `Saldo: 0`. Qual linha tem o bug?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int saldo = 100;
    if (saldo = 0) {
        printf("Sem saldo\n");
    } else {
        printf("Saldo: %d\n", saldo);
    }
    return 0;
}
`,
      linha: 5,
      exp: '`saldo = 0` é atribuição: zera o saldo e vale 0 (falso), então cai no `else` mostrando 0. O certo é `saldo == 0`.',
    },
    {
      tipo: 'erro',
      p: 'A nota é 15, mas o programa diz que é válida (de 0 a 10). Qual linha está errada?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int nota = 15;
    if (0 <= nota <= 10) {
        printf("Nota válida\n");
    } else {
        printf("Nota inválida\n");
    }
    return 0;
}
`,
      linha: 5,
      exp: '`0 <= nota <= 10` vira `(0 <= nota) <= 10`, ou seja, `1 <= 10`: sempre verdade. Escreva `nota >= 0 && nota <= 10`.',
    },
    {
      tipo: 'programa',
      p: 'Leia um ano e mostre `bissexto` ou `comum`.\n\nRegra: é bissexto se for divisível por 4, **exceto** os divisíveis por 100; mas os divisíveis por 400 são bissextos. (2000 foi bissexto; 1900 não.)',
      testes: [
        { entrada: '2024\n', saida: 'bissexto\n' },
        { entrada: '1900\n', saida: 'comum\n' },
        { entrada: '2000\n', saida: 'bissexto\n' },
        { entrada: '2023\n', saida: 'comum\n' },
        { entrada: '2100\n', saida: 'comum\n' },
      ],
      exemplos: 2,
      dicas: ['"Divisível por 4" em C é `ano % 4 == 0`.', 'Uma condição só: `(ano % 4 == 0 && ano % 100 != 0) || ano % 400 == 0`.'],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    int ano;
    scanf("%d", &ano);
    if ((ano % 4 == 0 && ano % 100 != 0) || ano % 400 == 0) {   //> Divisível por 4 e não por 100, OU divisível por 400.
        printf("bissexto\n");
    } else {
        printf("comum\n");
    }
    return 0;
}
`,
      exp: '1900 é divisível por 4 e por 100, mas não por 400: comum. 2000 é divisível por 400: bissexto pelo lado direito do `||`.',
    },
    {
      tipo: 'programa',
      p: 'Calculadora: leia `número operador número` (ex.: `8 * 3`), com inteiros e operador `+`, `-`, `*` ou `/` (divisão inteira), e mostre o resultado.\n\nDivisão por zero: mostre `erro: divisão por zero`. Outro operador: mostre `operador inválido`.',
      testes: [
        { entrada: '8 * 3\n', saida: '24\n' },
        { entrada: '7 / 2\n', saida: '3\n' },
        { entrada: '5 / 0\n', saida: 'erro: divisão por zero\n' },
        { entrada: '9 - 12\n', saida: '-3\n' },
        { entrada: '4 ^ 3\n', saida: 'operador inválido\n' },
      ],
      exemplos: 2,
      dicas: ['Leia com `scanf("%d %c %d", &a, &op, &b);`. O `op` é um `char`.', 'Use `switch (op)` com `case \'+\':` etc. No `case \'/\':`, teste `b == 0` antes de dividir.'],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    int a, b;
    char op;                                         //> O operador é um caractere.
    scanf("%d %c %d", &a, &op, &b);                  //> O espaço antes de «%c» pula os espaços digitados.
    switch (op) {
        case '+': printf("%d\n", a + b); break;
        case '-': printf("%d\n", a - b); break;
        case '*': printf("%d\n", a * b); break;
        case '/':
            if (b == 0) {                            //> Protege a divisão por zero.
                printf("erro: divisão por zero\n");
            } else {
                printf("%d\n", a / b);
            }
            break;                                   //> Vale para o case '/' inteiro.
        default:                                     //> Qualquer outro caractere.
            printf("operador inválido\n");
    }
    return 0;
}
`,
      exp: '`switch` sobre um `char` é o jeito natural de tratar menus e operadores. E um `if` cabe dentro de um `case`.',
    },
  ],
  flashcards: [
    ['Quanto vale `5 > 3` em C?', '`1` (verdade). Se fosse falso, `0`. É um `int`.'],
    ['Quais valores são falsos em C?', 'Só o 0. Qualquer outro, inclusive negativos, é verdadeiro.'],
    ['Diferença entre `=` e `==`?', '`=` guarda um valor; `==` compara.'],
    ['O que `stdbool.h` oferece?', 'O tipo `bool` e os nomes `true` (1) e `false` (0).'],
    ['Numa escada `if` / `else if` / `else`, quantos blocos rodam?', 'Exatamente um: o da primeira condição verdadeira, ou o `else`.'],
    ['Como testar se `x` está entre 1 e 10?', '`x >= 1 && x <= 10`. Nunca `1 <= x <= 10`.'],
    ['O que é curto-circuito?', '`&&` e `||` param quando o resultado já está decidido. Em `A && B`, se A é falso, B nem roda.'],
    ['O que acontece com `if (x > 0);` seguido de um bloco?', 'O `;` vira o corpo vazio do `if`. O bloco seguinte roda sempre.'],
    ['A quem pertence um `else` em `if` dentro de `if` sem chaves?', 'Ao `if` mais próximo, não importa o recuo. Use sempre chaves.'],
    ['Por que não comparar `double` com `==`?', 'Arredondamento: `0.1 + 0.2 == 0.3` é falso. Use `fabs(a - b) < 1e-9`.'],
    ['Como funciona o ternário?', '`cond ? a : b` vale `a` se a condição for verdade, senão `b`.'],
    ['O que acontece num `switch` sem `break`?', 'A execução cai nos `case` seguintes até um `break` ou o fim.'],
  ],
  termos: [
    ['Operador relacional', 'Compara valores: `==`, `!=`, `>`, `<`, `>=`, `<=`. Produz 1 ou 0.'],
    ['Operador lógico', 'Combina condições: `&&` (E), `||` (OU) e `!` (NÃO).'],
    ['Condição', 'Expressão testada por `if`, `while` etc. Em C, 0 é falso e qualquer outro valor é verdadeiro.'],
    ['bool', 'Tipo verdadeiro/falso de `stdbool.h`, com os valores `true` e `false`.'],
    ['Curto-circuito', '`&&` e `||` não calculam o lado direito quando o esquerdo já decide o resultado.'],
    ['Operador ternário', '`cond ? a : b`: vale `a` se a condição for verdadeira e `b` se for falsa.'],
    ['switch', 'Compara um valor inteiro com vários `case` constantes. Não aceita `double` nem texto.'],
    ['Fall through', 'No `switch`, quando a execução continua no `case` seguinte por falta de `break`.'],
    ['Else pendurado', 'Com `if` dentro de `if` sem chaves, o `else` pertence ao `if` mais próximo.'],
  ],
});
