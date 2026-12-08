CURSO.modulo({
  id: 'm03',
  num: 3,
  titulo: 'Variáveis e tipos',
  resumo: 'Como o programa guarda dados na memória: variáveis, tipos, tamanhos, limites e as armadilhas de cada um.',
  tempo: 20,
  objetivos: [
    'Declarar, inicializar e alterar variáveis',
    'Escolher entre `int`, `long long`, `double`, `char` e `bool`',
    'Conhecer tamanhos e limites com `sizeof` e `limits.h`',
    'Evitar lixo, estouro, octal acidental e vírgula decimal',
  ],
  secoes: [
    {
      titulo: 'Uma caixa com nome',
      blocos: [
        ['p', 'O programa precisa **lembrar** coisas: o placar, o troco, a nota da prova. Para isso existe a **variável**: um pedaço da memória com **nome**, **tipo** e um **valor** que pode mudar.'],
        ['codigo', {
          arquivo: 'placar.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int gols;                       //> **Declaração**: reserva 4 bytes para um inteiro chamado «gols».
    gols = 2;                       //> **Atribuição**: «=» quer dizer **recebe**, e não “é igual”.
    printf("Gols: %d\n", gols);     //> «%d» é trocado pelo valor atual de «gols».
    gols = gols + 1;                //> Calcula a direita (2 + 1) e guarda à esquerda. O 2 some.
    printf("Agora: %d\n", gols);    //> Mostra 3.
    return 0;
}
`,
          saida: 'Gols: 2\nAgora: 3',
        }],
        ['memoria', {
          titulo: 'A mesma caixa, antes e depois do gol',
          celulas: [
            { nome: 'gols', valor: '2', tipo: 'int · 4 bytes', end: '0x61fe1c' },
            { nome: 'gols', valor: '3', tipo: 'int · 4 bytes', end: '0x61fe1c', dest: true },
          ],
          nota: 'Mesmo endereço, conteúdo novo: a atribuição apaga o valor antigo. O endereço real muda a cada execução.',
        }],
        ['atencao', '`gols = gols + 1` é absurdo na matemática, mas em C o `=` é uma **ordem**: calcule a direita, guarde na esquerda. Para **comparar** existe o `==` ([[m06]]).'],
        ['checagem', {
          p: 'Qual é o valor final de `x`?',
          codigo: String.raw`
int x = 5;
x = x * 2;
x = x + 1;
`,
          op: ['5', '10', '11', '12'],
          c: 2,
          exp: '`x` começa com 5; `x * 2` dá 10, que vai para `x`; `x + 1` dá 11, que vai para `x`. Cada atribuição usa o valor **atual**.',
        }],
      ],
    },
    {
      titulo: 'Inicialize sempre',
      blocos: [
        ['tabela', {
          cab: ['Operação', 'Exemplo', 'O que faz'],
          linhas: [
            ['**Declarar**', '`int a;`', 'Cria a variável. Valor indefinido'],
            ['**Inicializar**', '`int b = 10;`', 'Cria já com o primeiro valor'],
            ['**Atribuir**', '`a = b + 3;`', 'Muda o valor de quem já existe'],
            ['Usar antes de declarar', '`x = 1; int x;`', 'Erro `undeclared`: declare primeiro'],
          ],
        }],
        ['p', 'Só declarar (`int x;`) **não** zera a variável. Ela fica com os restos que estavam naquela memória: **lixo**. Ler isso é **comportamento indefinido** ([[m19]]):'],
        ['codigo', {
          arquivo: 'lixo.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int pontos;                          //> Declarada, mas nunca recebeu valor.
    printf("Pontos: %d\n", pontos);      //> Lê lixo. O gcc avisa: «'pontos' is used uninitialized». Pode até sair 0, por azar.
    return 0;
}
`,
          variavel: true,
          avisos: true,
        }],
        ['regra', 'Inicialize toda variável ao declarar: `int contador = 0;`. Uma classe inteira de bugs some.'],
        ['atencao', 'Variável guarda **valor**, não fórmula. Depois de `total = preco * qtd;`, mudar `qtd` não atualiza `total`. É preciso refazer a conta.'],
        ['nota', 'Uma variável só existe da declaração até o `}` que fecha o bloco onde ela nasceu. Fora dali, o nome não existe. Isso se chama **escopo** ([[m08]]).'],
      ],
    },
    {
      titulo: 'Nomes e constantes',
      blocos: [
        ['p', 'Nome de variável usa letras, algarismos e `_`, mas **não começa com algarismo**. Maiúscula conta: `total` e `Total` são duas variáveis. Prefira nomes que dizem o que guardam: `preco_unitario`, não `p`.'],
        ['tabela', {
          cab: ['Nome', 'Vale?', 'Por quê'],
          linhas: [
            ['`nota_final`', 'sim', 'letras e `_`: o estilo mais comum em C'],
            ['`aluno2`', 'sim', 'algarismo no meio ou no fim pode'],
            ['`2aluno`', 'não', 'começa com algarismo'],
            ['`nota final`', 'não', 'tem espaço'],
            ['`nota-final`', 'não', 'o `-` vira subtração: “nota menos final”'],
            ['`return`', 'não', 'palavra reservada da linguagem'],
            ['`média`', 'evite', 'acento quebra em muitas ferramentas'],
          ],
        }],
        ['p', '`const` trava o valor: o compilador impede que você o mude por engano. Ótimo para o que é fixo:'],
        ['codigo', {
          arquivo: 'constante.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    const double PI = 3.14159;      //> Somente leitura. Recebe o valor na declaração, e pronto.
    PI = 3.0;                       //> Erro de compilação: «assignment of read-only variable 'PI'».
    printf("%f\n", PI);
    return 0;
}
`,
          erroCompilacao: true,
        }],
        ['nota', 'O C17 tem **44 palavras reservadas**, como `int`, `if`, `while`, `return`, `struct`, `const` e `sizeof`. Nenhuma pode virar nome. Evite também nomes que começam com `_` e maiúscula: são reservados ao compilador.'],
        ['checagem', {
          p: 'Qual destes é um nome de variável **válido**?',
          op: ['`3lados`', '`valor-total`', '`total_vendas`', '`int`'],
          c: 2,
          exp: '`total_vendas` só tem letras e `_`. `3lados` começa com algarismo, `valor-total` vira subtração e `int` é palavra reservada.',
        }],
      ],
    },
    {
      titulo: 'Inteiros: tamanho e limite',
      blocos: [
        ['p', 'Cada tipo ocupa um número fixo de bytes, e isso limita o que ele guarda. `sizeof` mostra o tamanho **no seu computador**:'],
        ['codigo', {
          arquivo: 'tamanhos.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdbool.h>                                 //> Traz «bool», «true» (1) e «false» (0).

int main(void) {
    printf("bool:      %zu\n", sizeof(bool));        //> «sizeof» dá o tamanho em bytes. Mostra-se com «%zu».
    printf("char:      %zu\n", sizeof(char));
    printf("short:     %zu\n", sizeof(short));
    printf("int:       %zu\n", sizeof(int));         //> O inteiro padrão. Use quando não houver motivo para outro.
    printf("long:      %zu\n", sizeof(long));        //> No Windows, só 4! No Linux 64 bits, 8.
    printf("long long: %zu\n", sizeof(long long));   //> No mínimo 8 bytes, em qualquer sistema.
    return 0;
}
`,
          saida: 'bool:      1\nchar:      1\nshort:     2\nint:       4\nlong:      4\nlong long: 8',
        }],
        ['tabela', {
          cab: ['Tipo', 'Bytes', 'Faixa', 'Use para'],
          linhas: [
            ['`bool`', '1', '`false` (0) ou `true` (1)', 'sim ou não'],
            ['`char`', '1', '−128 a 127', 'letras e bytes'],
            ['`short`', '2', '−32.768 a 32.767', 'raramente'],
            ['`int`', '4', '≈ ±2,1 bilhões', '**o padrão**'],
            ['`long`', '**4** (8 no Linux)', 'igual ao `int` no Windows', 'evite: muda de sistema'],
            ['`long long`', '8', '≈ ±9,2 quintilhões', 'números grandes'],
          ],
        }],
        ['p', 'Com `unsigned` (sem sinal) não há negativos, e o máximo dobra. Os limites exatos estão em `limits.h`. E se passar do limite?'],
        ['codigo', {
          arquivo: 'limites.c',
          fonte: String.raw`
#include <stdio.h>
#include <limits.h>                                //> Constantes com os limites de cada tipo.

int main(void) {
    printf("int: %d a %d\n", INT_MIN, INT_MAX);    //> Cerca de 2,1 bilhões para cada lado.
    printf("unsigned: 0 a %u\n", UINT_MAX);        //> «%u» mostra um «unsigned». Sem negativos, o teto dobra.
    unsigned int u = 0;                            //> O menor valor possível.
    u = u - 1;                                     //> Abaixo de zero não existe: dá a volta para o máximo.
    printf("0 - 1 = %u\n", u);
    return 0;
}
`,
          saida: 'int: -2147483648 a 2147483647\nunsigned: 0 a 4294967295\n0 - 1 = 4294967295',
        }],
        ['atencao', '`unsigned` dá a volta como um hodômetro, e isso é definido. Já estourar um tipo **com sinal** (`int`, `long long`) é **comportamento indefinido**. Escolha um tipo grande o bastante ([[m17]]).'],
        ['checagem', {
          p: 'Você precisa guardar a população mundial (cerca de 8 bilhões). Qual tipo usar no Windows?',
          op: ['`int`', '`long`', '`long long`', '`short`'],
          c: 2,
          exp: '`int` vai até 2,1 bilhões, e no Windows o `long` também. `long long` vai até 9,2 quintilhões. Nem `unsigned int` (4,29 bilhões) basta.',
        }],
      ],
    },
    {
      titulo: 'Números com vírgula',
      blocos: [
        ['p', 'Para 1,75 ou 3,14159 existem os tipos de **ponto flutuante**: `float` (4 bytes, uns 7 algarismos certos) e `double` (8 bytes, uns 15). Veja a diferença:'],
        ['codigo', {
          arquivo: 'precisao.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    float f = 1.0f / 3;              //> O «f» no fim faz do número um «float».
    double d = 1.0 / 3;              //> A mesma conta em «double».
    printf("float:  %.10f\n", f);    //> «%.10f» mostra 10 casas. O float erra a partir da 8ª.
    printf("double: %.17f\n", d);    //> O double acerta até a 16ª, mais ou menos.
    int inteiro = 2.7;               //> Fração num «int»: a parte decimal é **cortada**, não arredondada.
    printf("int: %d\n", inteiro);    //> Mostra 2, e não 3.
    return 0;
}
`,
          saida: 'float:  0.3333333433\ndouble: 0.33333333333333331\nint: 2',
        }],
        ['regra', 'Para números com casas decimais, use **`double`**. `float` só com um motivo concreto.'],
        ['atencao', 'Em C, o decimal é com **ponto**: `3.14`. `double preco = 10,50;` não compila, porque a vírgula separa itens.'],
        ['nota', 'Por que `0.1` não é exatamente 0,1? O computador guarda em binário, e 0,1 em binário é uma dízima infinita, como 1/3 em decimal. Por isso não se compara frações com `==` ([[m06]], [[m17]]).'],
        ['checagem', {
          p: 'O que este trecho mostra? `int n = 9.99; printf("%d", n);`',
          op: ['10', '9.99', '9', 'Erro de compilação'],
          c: 2,
          exp: 'Num `int`, a parte fracionária é **cortada**: 9,99 vira 9. Não há arredondamento (para isso existe `round`, no [[m05]]).',
        }],
      ],
    },
    {
      titulo: 'Letras são números',
      blocos: [
        ['p', 'Um `char` ocupa 1 byte e guarda o **código ASCII** de um caractere. Entre aspas simples, `\'A\'` é só um jeito legível de escrever 65. Dá até para fazer conta:'],
        ['codigo', {
          arquivo: 'ascii.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    char letra = 'A';                  //> Aspas **simples**: um caractere. Guarda 65.
    printf("%c %d\n", letra, letra);   //> A mesma variável de dois jeitos: «%c» como letra, «%d» como número.
    letra = letra + 1;                 //> 65 + 1 = 66, que é o «B».
    printf("%c %d\n", letra, letra);
    char digito = '7';                 //> O **caractere** 7, de código 55. Não é o número 7.
    int valor = digito - '0';          //> Algarismos são seguidos na tabela: 55 menos 48 dá 7.
    printf("%d %d\n", digito, valor);  //> Mostra 55 (o código) e 7 (o valor).
    return 0;
}
`,
          saida: 'A 65\nB 66\n55 7',
        }],
        ['p', 'Um **literal** é um valor escrito direto no código. O jeito de escrever define o tipo:'],
        ['tabela', {
          cab: ['Literal', 'Tipo e valor'],
          linhas: [
            ['`42`, `42u`, `42LL`', '`int`, `unsigned`, `long long`'],
            ['`3.14`, `3.14f`', '`double`, `float`'],
            ['`1e6`', '`double`: 1 × 10⁶ = 1000000.0'],
            ['`\'a\'`', '`int` em C, vale 97'],
            ['`0x1F`', '**hexadecimal** (base 16): vale 31'],
            ['`017`', '**octal** (base 8): vale 15, não 17!'],
          ],
        }],
        ['atencao', '`\'A\'` é um caractere, um número. `"A"` é uma **string**: 2 bytes, o `A` e um `\\0` de fim ([[m10]]). E nunca escreva zero à esquerda: `011` vale 9, e `09` nem compila.'],
        ['nota', 'Na tabela ASCII, `\'0\'` a `\'9\'` são 48 a 57, `\'A\'` a `\'Z\'` são 65 a 90 e `\'a\'` a `\'z\'` são 97 a 122: cada minúscula vale a maiúscula + 32. Acentos ficam de fora: `á` ocupa 2 bytes em UTF-8.'],
        ['checagem', {
          p: 'O que `printf("%d", \'C\');` mostra?',
          op: ['C', '67', '3', '99'],
          c: 1,
          exp: '`%d` mostra o código. `A` = 65, `B` = 66, `C` = **67**. O 99 seria o `c` minúsculo.',
        }],
      ],
    },
  ],
  resumoFinal: [
    'Variável = nome + tipo + valor na memória. `=` significa **recebe**.',
    'Inicialize sempre: variável local sem valor contém lixo.',
    '`int` é o padrão; `long long` para números grandes. No Windows, `long` tem 4 bytes.',
    '`unsigned` dá a volta; estourar tipo com sinal é comportamento indefinido.',
    'Frações em `double`, com ponto. Fração num `int` é **cortada**.',
    '`char` é número: `\'A\'` = 65. Zero à esquerda é octal: `010` vale 8.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'O que a linha `int x;` faz, dentro do `main`?',
      op: ['Cria `x` valendo 0', 'Reserva um inteiro `x` com valor indefinido (lixo)', 'Mostra o valor de `x`', 'Dá erro, porque falta o valor'],
      c: 1,
      exp: 'Declarar só reserva o espaço. Variáveis locais não são zeradas sozinhas: por isso a regra de sempre inicializar.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída? Pense no que acontece com `y` quando `x` muda.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int x = 5;
    int y = x;
    x = 10;
    printf("%d %d\n", x, y);
    return 0;
}
`,
      resposta: '10 5',
      exp: '`int y = x;` **copia** o 5 para `y`. Mudar `x` depois não afeta `y`: são duas caixas diferentes.',
    },
    {
      tipo: 'saida',
      p: 'Atenção ao zero à esquerda e ao `0x`. Qual é a saída?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    printf("%d %d %d\n", 7, 017, 0x1A);
    return 0;
}
`,
      resposta: '7 15 26',
      exp: '`017` é octal: 1 × 8 + 7 = 15. `0x1A` é hexadecimal: 1 × 16 + 10 = 26 (em hexadecimal, A vale 10).',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída? Lembre o que um `unsigned` faz ao passar do limite.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    unsigned char b = 250;
    b = b + 10;
    printf("%d\n", b);
    return 0;
}
`,
      resposta: '4',
      exp: '`unsigned char` vai de 0 a 255. 250 + 10 = 260 não cabe e dá a volta: 260 menos 256 = **4**.',
    },
    {
      tipo: 'quiz',
      p: 'Quantos bytes tem um `long` no Windows 64 bits, com o gcc deste curso?',
      op: ['2', '4', '8', '16'],
      c: 1,
      exp: 'No Windows, `long` tem 4 bytes, igual ao `int`. No Linux 64 bits, tem 8. Para garantir 64 bits, use `long long`.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete com os **tipos** certos e o **operador** que calcula o total da compra (3 unidades de 19,90).',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    [[1]] preco = 19.90;
    [[2]] quantidade = 3;
    double total = preco [[3]] quantidade;
    printf("%f\n", total);
    return 0;
}
`,
      respostas: [['double'], ['int'], ['*']],
      saida: '59.700000',
      exp: 'Preço tem casas decimais: `double`. Quantidade é inteira: `int`. Multiplicação em C é `*`.',
    },
    {
      tipo: 'erro',
      p: 'Este programa não compila. Qual linha tem o problema?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    double altura = 1,75;
    printf("%f\n", altura);
    return 0;
}
`,
      linha: 4,
      exp: 'Em C, o separador decimal é o **ponto**: `1.75`. Com vírgula, o compilador vê o `1` e depois um `75` solto.',
    },
    {
      tipo: 'programa',
      p: 'O programa tem `int a = 3;` e `int b = 8;`. **Troque** os valores (sem escrever 3 e 8 de novo) para que o `printf` mostre:\n\n`a = 8, b = 3`\n\nUse uma terceira variável, como o copo auxiliar do [[m01]].',
      inicial: String.raw`
#include <stdio.h>

int main(void) {
    int a = 3;
    int b = 8;

    printf("a = %d, b = %d\n", a, b);
    return 0;
}
`,
      testes: [{ entrada: '', saida: 'a = 8, b = 3\n' }],
      dicas: ['Se fizer `a = b;` primeiro, o valor antigo de `a` se perde. Guarde-o antes.', 'Três passos: `int aux = a;`, depois `a = b;`, depois `b = aux;`.'],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    int a = 3;
    int b = 8;
    int aux = a;          //> Guarda o 3 no “copo auxiliar”, porque «a» vai ser sobrescrito.
    a = b;                //> Agora «a» recebe 8. O 3 está salvo em «aux».
    b = aux;              //> «b» recebe o 3 guardado.
    printf("a = %d, b = %d\n", a, b);
    return 0;
}
`,
      exp: 'A troca com auxiliar vai aparecer de novo: para ordenar listas ([[m09]]) e na troca com ponteiros ([[m11]]).',
    },
    {
      tipo: 'programa',
      p: 'O programa tem `char letra = \'g\';`. Sem escrever outras letras no código, mostre a letra, seu código, a maiúscula e o código dela:\n\n`g 103 G 71`',
      inicial: String.raw`
#include <stdio.h>

int main(void) {
    char letra = 'g';

    return 0;
}
`,
      testes: [{ entrada: '', saida: 'g 103 G 71\n' }],
      dicas: ['A maiúscula está 32 posições antes na tabela ASCII.', '`char maiuscula = letra - 32;` e mostre cada uma com `%c` e com `%d`.'],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    char letra = 'g';
    char maiuscula = letra - 32;                       //> 103 menos 32 = 71, o código de «G».
    printf("%c %d %c %d\n", letra, letra, maiuscula, maiuscula);   //> Cada variável duas vezes: como letra e como número.
    return 0;
}
`,
      exp: 'Na prática, usa-se `toupper`, de `ctype.h` ([[m10]]), que não estraga caracteres que não são letras.',
    },
  ],
  flashcards: [
    ['O que é uma variável?', 'Um espaço na memória com nome, tipo e valor, que pode mudar.'],
    ['O que significa `=` em C?', 'Atribuição: “recebe”. Calcula a direita e guarda na esquerda. Comparar é `==`.'],
    ['Declarar vs inicializar vs atribuir?', '`int a;` cria. `int a = 5;` cria com valor. `a = 7;` muda o valor.'],
    ['O que tem uma variável local declarada sem valor?', 'Lixo (restos de memória). Ler é comportamento indefinido.'],
    ['Tamanho do `long` no Windows? E no Linux 64?', '4 bytes no Windows, 8 no Linux. Para 64 bits garantidos: `long long`.'],
    ['Como ver o tamanho de um tipo, e com que especificador?', '`sizeof(tipo)`, mostrado com `%zu`.'],
    ['`unsigned` e `int` passando do limite?', '`unsigned` dá a volta (definido). `int` estourado é comportamento indefinido.'],
    ['`float` vs `double`?', '`float`: 4 bytes, uns 7 algarismos. `double`: 8 bytes, uns 15. Use `double`.'],
    ['Quanto vale `n` em `int n = 9.99;`?', '9: a parte fracionária é cortada, sem arredondar.'],
    ['Quanto valem `\'A\'`, `\'a\'` e `\'0\'`? Como virar `\'7\'` em 7?', '65, 97 e 48. `\'7\' - \'0\'` dá 7.'],
    ['Quanto vale `010` em C? E `0x10`?', '`010` é octal: 8. `0x10` é hexadecimal: 16.'],
    ['O que fazem `const` e `stdbool.h`?', '`const` deixa a variável somente leitura. `stdbool.h` traz `bool`, `true` (1) e `false` (0).'],
  ],
  termos: [
    ['Variável', 'Espaço na memória com nome, tipo e valor, que pode mudar durante a execução.'],
    ['Tipo', 'Define quantos bytes a variável ocupa, que valores aceita e como seus bits são lidos.'],
    ['Declaração', 'Instrução que cria uma variável, dando nome e tipo: `int idade;`.'],
    ['Inicialização', 'Dar o primeiro valor na própria declaração: `int idade = 25;`.'],
    ['Atribuição', 'Mudar o valor de uma variável existente com `=`: `idade = 26;`.'],
    ['sizeof', 'Operador que informa o tamanho em bytes de um tipo ou variável.'],
    ['signed / unsigned', 'Inteiro com sinal (aceita negativos) ou sem sinal (só zero e positivos, com máximo maior).'],
    ['Ponto flutuante', 'Representação de números com parte fracionária (`float`, `double`), com precisão limitada.'],
    ['Literal', 'Valor escrito diretamente no código, como `42`, `3.14`, `\'a\'` ou `"texto"`.'],
    ['Escopo', 'Região do código em que um nome existe: da declaração até o `}` do bloco.'],
  ],
});
