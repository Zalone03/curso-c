CURSO.modulo({
  id: 'm07',
  num: 7,
  titulo: 'Repetição: while, for e do-while',
  resumo: 'Fazer o computador repetir: os três laços de C, contar e somar, break e continue, laços aninhados e o teste de mesa.',
  tempo: 20,
  objetivos: [
    'Escrever laços com `while`, `for` e `do-while`',
    'Prever o que um laço faz com o teste de mesa',
    'Contar, somar e ler dados até a entrada acabar',
    'Usar `break`, `continue` e laços aninhados sem cair em armadilhas',
  ],
  secoes: [
    {
      titulo: 'while: repita enquanto',
      blocos: [
        ['p', 'Mostrar de 1 a 1000 com mil `printf`? Não. Um **laço** repete um bloco enquanto a condição for verdadeira. Cada repetição é uma **iteração**, ou volta.'],
        ['fluxo', [['1. Início', 'prepara a variável de controle (i = 1)'], ['2. Condição', 'testada ANTES de cada volta (i <= 5?)'], ['3. Corpo', 'o que se repete'], ['4. Atualização', 'muda a variável (i = i + 1) e volta ao passo 2']]],
        ['codigo', {
          arquivo: 'contar.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int i = 1;                       //> **Início**: a variável de controle começa em 1.
    while (i <= 5) {                 //> **Condição**: antes de cada volta, "i <= 5?". Se não, pula para depois do «}».
        printf("%d\n", i);           //> **Corpo**: mostra «i».
        i = i + 1;                   //> **Atualização**: sem ela, «i» seria 1 para sempre.
    }                                //> Volta para a linha do «while» e testa de novo.
    printf("Fim, i = %d\n", i);      //> Só chega aqui com a condição falsa. «i» termina em 6, não 5.
    return 0;
}
`,
          saida: '1\n2\n3\n4\n5\nFim, i = 6',
        }],
        ['analogia', 'Lavar louça: **enquanto** houver prato na pia, lave um. Você olha a pia antes de cada prato, e a pilha diminui. Se nunca diminuísse, você lavaria para sempre.'],
        ['nota', 'Laço que nunca para é um **laço infinito**. Aqui a plataforma corta depois de alguns segundos ("Tempo esgotado"); no terminal, aperte **Ctrl+C**. Causa traiçoeira: controlar o laço com `double` e `!=`. Somando 0.1, `x` nunca bate exatamente em 1.0. Use um contador inteiro.'],
        ['checagem', {
          p: 'O que acontece se você apagar a linha `i = i + 1;` do programa acima?',
          op: ['Mostra 1 a 5 normalmente', 'Mostra só o 1 e termina', 'Mostra 1 para sempre', 'Não compila'],
          c: 2,
          exp: 'Sem a atualização, `i <= 5` nunca fica falso: laço infinito. E compila sem erro, porque o compilador não sabe que você esqueceu.',
        }],
      ],
    },
    {
      titulo: 'Teste de mesa: rodando no papel',
      blocos: [
        ['p', 'Quantas voltas este laço dá? Difícil ver de cara. O **teste de mesa** resolve: você executa à mão e anota numa tabela o valor de cada variável a cada volta.'],
        ['codigo', {
          arquivo: 'dobra.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int x = 1;                                              //> Valor inicial.
    int voltas = 0;                                         //> Conta quantas vezes o corpo rodou.
    while (x < 100) {                                       //> Repete enquanto «x» for menor que 100.
        x = x * 2;                                          //> Dobra «x».
        voltas++;                                           //> Mais uma volta.
    }
    printf("x = %d depois de %d voltas\n", x, voltas);      //> Faça a tabela antes de olhar a saída.
    return 0;
}
`,
          saida: 'x = 128 depois de 7 voltas',
        }],
        ['tabela', {
          cab: ['Volta', 'x antes', 'x < 100 ?', 'x depois', 'voltas'],
          linhas: [
            ['1', '1', 'sim', '2', '1'],
            ['2', '2', 'sim', '4', '2'],
            ['3', '4', 'sim', '8', '3'],
            ['4', '8', 'sim', '16', '4'],
            ['5', '16', 'sim', '32', '5'],
            ['6', '32', 'sim', '64', '6'],
            ['7', '64', 'sim', '128', '7'],
            ['fim', '128', '**não**: sai', '', ''],
          ],
        }],
        ['regra', 'Não entendeu um laço? **Faça o teste de mesa**: uma coluna por variável, uma linha por volta. A dúvida costuma sumir na terceira linha.'],
        ['checagem', {
          p: 'Com `int n = 20;` e `while (n > 1) { n = n / 2; }`, quantas vezes o corpo executa?',
          op: ['3', '4', '5', '10'],
          c: 1,
          exp: '20, 10, 5, 2, 1 (divisão inteira: 5 / 2 = 2). Foram 4 voltas. Com n = 1, `n > 1` fica falso.',
        }],
      ],
    },
    {
      titulo: 'for: tudo numa linha',
      blocos: [
        ['p', 'Início, condição, atualização: o `for` junta as três partes numa linha. É o laço preferido quando você sabe **quantas vezes** vai repetir.'],
        ['codigo', {
          arquivo: 'for_basico.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 5; i++) {         //> **Início**; **condição**; **passo**. O passo roda no fim de cada volta.
        printf("%d ", i);                  //> Número e espaço, sem pular linha.
    }
    printf("\n");                          //> Depois do laço, pula a linha uma vez.
    for (int i = 10; i >= 0; i -= 2) {     //> Para trás, de 2 em 2. Este «i» é outra variável.
        printf("%d ", i);                  //> 10 8 6 4 2 0.
    }
    printf("\n");
    return 0;
}
`,
          saida: '1 2 3 4 5\n10 8 6 4 2 0',
        }],
        ['tabela', {
          cab: ['Parte', 'No for', 'No while equivalente'],
          linhas: [
            ['início', '`int i = 1`', 'linha antes do laço'],
            ['condição', '`i <= 5`', '`while (i <= 5)`'],
            ['passo', '`i++`', 'última linha do corpo'],
          ],
        }],
        ['p', 'O `i` declarado no `for` só existe dentro do laço. Precisa dele depois? Declare antes do `for`.'],
        ['atencao', 'Repetir N vezes: `for (int i = 0; i < N; i++)`. Com `<=`, dá **uma volta a mais**: o famoso **erro por um** (*off-by-one*).'],
        ['checagem', {
          p: 'Quais valores `i` assume no corpo de `for (int i = 1; i <= 10; i += 3)`?',
          op: ['1 4 7 10', '1 4 7', '1 3 6 9', '3 6 9'],
          c: 0,
          exp: 'Começa em 1 e soma 3: 1, 4, 7, 10. O 10 entra porque `10 <= 10` é verdade. O 13 já não passa.',
        }],
      ],
    },
    {
      titulo: 'Contar, somar e ler até acabar',
      blocos: [
        ['p', 'Dois padrões aparecem em quase todo laço: o **contador** (`qtd++`, responde "quantos?") e o **acumulador** (`soma += x`, responde "quanto no total?"). Este lê notas até a entrada acabar:'],
        ['codigo', {
          arquivo: 'media_notas.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    double nota, soma = 0;                    //> Acumulador nasce antes do laço, valendo 0.
    int qtd = 0;                              //> Contador também.
    while (scanf("%lf", &nota) == 1) {        //> Lê e testa: repete enquanto conseguir ler um número.
        soma += nota;                         //> Acumula.
        qtd++;                                //> Conta.
    }
    printf("%d notas, media %.2f\n", qtd, soma / qtd);   //> 31 / 4 = 7.75.
    return 0;
}
`,
          entrada: '7 8.5 6 9.5\n',
          saida: '4 notas, media 7.75',
        }],
        ['p', 'O `scanf` devolve 1 a cada número lido e `EOF` quando a entrada acaba. Outra opção é um **sentinela**: um valor especial, como 0, que marca o fim.'],
        ['atencao', 'Acumulador sem valor inicial começa com lixo. Zerado **dentro** do laço, zera a cada volta. Ele nasce antes, com 0 (ou 1, se for produto).'],
        ['dica', 'No terminal do Windows, encerre a entrada com **Ctrl+Z** e Enter (no Linux, **Ctrl+D**). Aqui, o fim da caixa de entrada já é o fim.'],
        ['checagem', {
          p: 'Um acumulador de **produto**, como no fatorial, deve começar com qual valor?',
          op: ['0', '1', '-1', 'Tanto faz'],
          c: 1,
          exp: '1 é o neutro da multiplicação. Começando em 0, todo produto daria 0.',
        }],
      ],
    },
    {
      titulo: 'do-while, break e continue',
      blocos: [
        ['p', 'O `do-while` roda o corpo **antes** de testar: roda **pelo menos uma vez**. Perfeito para "pergunte de novo enquanto a resposta for inválida":'],
        ['codigo', {
          arquivo: 'validar.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int n;
    do {                                          //> «do»: entra no corpo sem testar nada.
        printf("Numero de 1 a 10:\n");            //> A pergunta aparece ao menos uma vez.
        scanf("%d", &n);                          //> Lê 15, depois -2, depois 7.
    } while (n < 1 || n > 10);                    //> Testa DEPOIS: repete enquanto for inválido. Note o «;» no fim.
    printf("Escolheu %d\n", n);                   //> Só chega aqui com um valor válido.
    return 0;
}
`,
          entrada: '15\n-2\n7\n',
          saida: 'Numero de 1 a 10:\nNumero de 1 a 10:\nNumero de 1 a 10:\nEscolheu 7',
        }],
        ['p', '`break` sai do laço na hora. `continue` pula o resto desta volta e vai para a próxima:'],
        ['codigo', {
          arquivo: 'break_continue.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 10; i++) {
        if (i % 2 == 0) {                 //> Par?
            continue;                     //> Pula o resto da volta. O «i++» ainda acontece.
        }
        if (i > 7) {                      //> Passou de 7?
            break;                        //> Encerra o laço de vez (em i = 9).
        }
        printf("%d ", i);                 //> Só ímpares até 7.
    }
    printf("\n");
    return 0;
}
`,
          saida: '1 3 5 7',
        }],
        ['atencao', '`break` e `continue` agem só no laço **mais interno**. Com laço dentro de laço, o `break` de dentro não sai do de fora.'],
      ],
    },
    {
      titulo: 'Laço dentro de laço',
      blocos: [
        ['p', 'Para **cada** volta do laço de fora, o de dentro roda **inteiro**. É assim que se monta uma tabela: o de fora escolhe a linha, o de dentro percorre as colunas.'],
        ['codigo', {
          arquivo: 'tabela.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 3; i++) {           //> De fora: uma volta por linha.
        for (int j = 1; j <= 4; j++) {       //> De dentro: para cada «i», «j» vai de 1 a 4.
            printf("%4d", i * j);            //> «%4d» ocupa 4 posições: colunas retas.
        }
        printf("\n");                        //> Fim da linha. Isto é do laço de fora.
    }
    return 0;
}
`,
          saida: '   1   2   3   4\n   2   4   6   8\n   3   6   9  12',
        }],
        ['p', 'O de dentro pode depender do de fora. Na linha 3, três asteriscos:'],
        ['codigo', {
          arquivo: 'triangulo.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    for (int linha = 1; linha <= 4; linha++) {       //> Uma volta por linha.
        for (int k = 1; k <= linha; k++) {           //> O limite é «linha»: 1, depois 2, depois 3...
            printf("*");
        }
        printf("\n");                                //> Fim da linha.
    }
    return 0;
}
`,
          saida: '*\n**\n***\n****',
        }],
        ['dica', 'Quantas vezes o corpo de dentro roda? Limites fixos: multiplique (3 × 4 = 12). No triângulo, some: 1 + 2 + 3 + 4 = 10.'],
        ['checagem', {
          p: 'Quantos asteriscos este trecho imprime?',
          codigo: String.raw`
for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 4; j++) {
        printf("*");
    }
}
`,
          op: ['7', '12', '3', '4'],
          c: 1,
          exp: 'O de fora dá 3 voltas e, em cada uma, o de dentro dá 4. Total: 3 × 4 = 12.',
        }],
      ],
    },
  ],
  resumoFinal: [
    'Laço = início + condição + corpo + atualização. Sem atualização, laço infinito.',
    '`while` e `for` testam antes; `do-while` testa depois e roda ao menos uma vez.',
    'N vezes: `for (int i = 0; i < N; i++)`. Cuidado com `<=`.',
    'Contador e acumulador nascem antes do laço, com valor definido.',
    '`break` sai do laço; `continue` pula para a próxima volta.',
    'Ler até acabar: `while (scanf("%d", &x) == 1)`. Na dúvida: teste de mesa.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Quantas vezes o corpo de `for (int i = 0; i < 10; i++) { ... }` executa?',
      op: ['9', '10', '11', 'Infinitas'],
      c: 1,
      exp: '`i` assume 0, 1, ..., 9: dez valores. Com `i` = 10, `10 < 10` é falso e o laço termina.',
    },
    {
      tipo: 'quiz',
      p: 'Qual laço **sempre** executa o corpo pelo menos uma vez?',
      op: ['`while`', '`for`', '`do-while`', 'Todos'],
      c: 2,
      exp: 'O `do-while` testa depois do corpo. `while` e `for` testam antes e podem não rodar nenhuma vez.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int n = 3;
    while (n > 0) {
        printf("%d...\n", n);
        n--;
    }
    printf("Já!\n");
    return 0;
}
`,
      resposta: '3...\n2...\n1...\nJá!',
      exp: '`n` vale 3, 2, 1. Com `n` = 0, `0 > 0` é falso e o laço termina. Aí vem o "Já!".',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata? O laço de dentro depende do de fora.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 3; i++) {
        for (int j = 1; j <= i; j++) {
            printf("%d", j);
        }
        printf("\n");
    }
    return 0;
}
`,
      resposta: '1\n12\n123',
      exp: 'Na linha `i`, o de dentro conta de 1 até `i`: "1", depois "12", depois "123".',
    },
    {
      tipo: 'saida',
      p: 'Faça o teste de mesa (colunas `a`, `b`, `t`) e diga a saída exata.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int a = 0, b = 1;
    for (int i = 0; i < 5; i++) {
        int t = a + b;
        a = b;
        b = t;
        printf("%d ", a);
    }
    printf("\n");
    return 0;
}
`,
      resposta: '1 1 2 3 5',
      exp: 'Voltas: a vira 1, 1, 2, 3, 5, enquanto b vira 1, 2, 3, 5, 8. É a sequência de Fibonacci.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete para mostrar os pares de 0 a 10: `0 2 4 6 8 10`.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    for (int i = [[1]]; i [[2]] 10; i [[3]] 2) {
        printf("%d ", i);
    }
    printf("\n");
    return 0;
}
`,
      respostas: [['0'], ['<='], ['+=']],
      saida: '0 2 4 6 8 10',
      exp: 'Começa em 0, vai até 10 inclusive (`<=`, senão o 10 fica de fora) e anda de 2 em 2 com `i += 2`.',
    },
    {
      tipo: 'erro',
      p: 'Este programa deveria mostrar de 1 a 5, mas nunca termina. Qual linha tem o bug?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int i = 1;
    while (i <= 5) {
        printf("%d\n", i);
        i--;
    }
    return 0;
}
`,
      linha: 7,
      exp: '`i--` faz `i` diminuir: 1, 0, -1... e `i <= 5` nunca fica falso. A atualização precisa andar rumo ao fim: `i++`.',
    },
    {
      tipo: 'programa',
      p: 'Leia um inteiro `n` (de 0 a 20) e mostre `n!` (fatorial: 1 × 2 × ... × n; por definição, 0! = 1).\n\n20! não cabe em `int`: use `unsigned long long` e imprima com `%llu`.',
      testes: [
        { entrada: '5\n', saida: '120\n' },
        { entrada: '0\n', saida: '1\n' },
        { entrada: '1\n', saida: '1\n' },
        { entrada: '10\n', saida: '3628800\n' },
        { entrada: '20\n', saida: '2432902008176640000\n' },
      ],
      exemplos: 2,
      dicas: ['É um acumulador de **produto**: começa em 1, não em 0.', '`for (int i = 2; i <= n; i++) { fat *= i; }`. Com n = 0 ou 1, o laço nem roda.'],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    unsigned long long fat = 1;          //> Produto começa em 1. Esse tipo vai até uns 1,8 × 10^19.
    for (int i = 2; i <= n; i++) {       //> Multiplica 2, 3, ..., n.
        fat *= i;                        //> fat = fat * i.
    }
    printf("%llu\n", fat);               //> «%llu» para «unsigned long long».
    return 0;
}
`,
      exp: 'Começando em 0, todo produto daria 0. E com `int`, o valor estouraria já em 13! (6.227.020.800).',
    },
    {
      tipo: 'programa',
      p: 'Leia um inteiro `n` (n ≥ 1) e mostre `primo` se ele for primo, ou `não primo` caso contrário. Primo tem exatamente dois divisores: 1 e ele mesmo. O 1 **não** é primo.',
      testes: [
        { entrada: '2\n', saida: 'primo\n' },
        { entrada: '1\n', saida: 'não primo\n' },
        { entrada: '25\n', saida: 'não primo\n' },
        { entrada: '97\n', saida: 'primo\n' },
        { entrada: '7919\n', saida: 'primo\n' },
      ],
      exemplos: 2,
      dicas: ['Procure um divisor de 2 a n - 1. Achou? Não é primo, e pode dar `break`.', 'Não esqueça do caso `n == 1`. Basta testar enquanto `d * d <= n`.'],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int primo = (n >= 2);                     //> Bandeira: começa "primo", exceto para o 1.
    for (int d = 2; d * d <= n; d++) {        //> Basta ir até a raiz de n.
        if (n % d == 0) {                     //> Achou um divisor...
            primo = 0;                        //> ...então não é primo...
            break;                            //> ...e não precisa procurar mais.
        }
    }
    if (primo) {
        printf("primo\n");
    } else {
        printf("não primo\n");
    }
    return 0;
}
`,
      exp: 'O teste com 25 pega um erro comum: com `d * d < n`, o 5 nunca seria testado. A variável `primo` é uma **bandeira** (flag): começa 1 e cai para 0.',
    },
  ],
  flashcards: [
    ['Quais são as 4 partes de quase todo laço?', 'Início, condição, corpo e atualização.'],
    ['Quando o `while` testa a condição?', 'Antes de cada volta. Se for falsa logo de início, o corpo não roda nenhuma vez.'],
    ['O que o `do-while` tem de diferente?', 'Testa depois do corpo, então roda ao menos uma vez. Termina com `;` após o `while (...)`.'],
    ['O `for` padrão para repetir N vezes?', '`for (int i = 0; i < N; i++) { ... }`'],
    ['Em `for (A; B; C)`, quando roda o C?', 'No fim de cada volta, antes de testar B de novo.'],
    ['A variável declarada no `for` existe depois do laço?', 'Não. Ela só existe dentro do laço.'],
    ['O que é um teste de mesa?', 'Executar o código à mão, anotando numa tabela o valor de cada variável a cada volta.'],
    ['Contador e acumulador?', 'Contador soma 1 por evento (`qtd++`); acumulador junta valores (`soma += x`). Ambos começam antes do laço.'],
    ['Com que valor começa um acumulador de produto?', '1, o neutro da multiplicação. Com 0, tudo daria 0.'],
    ['O que fazem `break` e `continue`?', '`break` sai do laço mais interno; `continue` pula para a próxima volta.'],
    ['Quantas vezes roda `for (int i = 0; i <= 5; i++)`?', '6 vezes (0 a 5). O `<=` inclui o 5.'],
    ['Como ler números até a entrada acabar?', '`while (scanf("%d", &x) == 1) { ... }`'],
  ],
  termos: [
    ['Laço (loop)', 'Estrutura que repete um bloco enquanto uma condição for verdadeira: `while`, `for`, `do-while`.'],
    ['Iteração', 'Cada repetição (volta) de um laço.'],
    ['Teste de mesa', 'Simulação à mão de um programa, anotando numa tabela o valor das variáveis a cada passo.'],
    ['Contador', 'Variável que aumenta de 1 em 1 para contar ocorrências.'],
    ['Acumulador', 'Variável que vai somando (ou multiplicando) valores ao longo de um laço.'],
    ['Laço infinito', 'Laço cuja condição nunca fica falsa. Pode ser bug ou proposital, com `break`.'],
    ['Erro por um (off-by-one)', 'Laço que roda uma vez a mais ou a menos, geralmente por `<` no lugar de `<=`.'],
    ['Laço aninhado', 'Laço dentro de outro: o de dentro roda inteiro a cada volta do de fora.'],
    ['Sentinela', 'Valor especial que indica o fim dos dados, como 0 para terminar.'],
    ['Flag (bandeira)', 'Variável que sinaliza verdadeiro ou falso, como `primo = 0` ao achar um divisor.'],
  ],
});
