CURSO.modulo({
  id: 'm04',
  num: 4,
  titulo: 'Entrada e saída: printf e scanf',
  resumo: 'Mostrar valores do jeito que você quer e ler o teclado sem cair nas armadilhas clássicas.',
  tempo: 20,
  objetivos: [
    'Mostrar qualquer tipo com o especificador certo do `printf`',
    'Alinhar colunas e controlar casas decimais',
    'Ler do teclado com `scanf`, sabendo por que ele usa `&`',
    'Conferir a leitura e evitar o Enter que sobra no buffer',
  ],
  secoes: [
    {
      titulo: 'printf: um formulário com buracos',
      blocos: [
        ['p', 'Cada `%` no texto do `printf` é um buraco. Os valores depois da vírgula preenchem os buracos **na ordem**, e cada buraco aceita um tipo só:'],
        ['codigo', {
          arquivo: 'ficha.c',
          fonte: String.raw`
#include <stdio.h>                         //> Traz o «printf».

int main(void) {
    char inicial = 'M';                    //> Um caractere.
    int idade = 30;                        //> Um inteiro.
    double altura = 1.75;                  //> Um número com casas decimais.
    printf("%c tem %d anos e %f m\n", inicial, idade, altura);   //> «%c» recebe «inicial», «%d» recebe «idade», «%f» recebe «altura».
    printf("Altura: %.2f m\n", altura);    //> «%.2f»: o mesmo número, com só 2 casas.
    return 0;                              //> Terminou sem erro.
}
`,
          saida: 'M tem 30 anos e 1.750000 m\nAltura: 1.75 m',
        }],
        ['tabela', {
          cab: ['Use', 'Para', 'Exemplo de saída'],
          linhas: [
            ['`%d` ou `%i`', '`int`', '`42`'],
            ['`%u`', '`unsigned int`', '`4000000000`'],
            ['`%ld` / `%lu`', '`long` / `unsigned long`', '`42`'],
            ['`%lld` / `%llu`', '`long long` / `unsigned long long`', '`8100000000`'],
            ['`%zu`', '`size_t` (o resultado do `sizeof`)', '`4`'],
            ['`%f`', '`double` (e `float`)', '`1.500000`'],
            ['`%e` / `%g`', '`double` em notação científica / no formato mais curto', '`1.234568e+04` / `12345.7`'],
            ['`%c`', '`char`', '`A`'],
            ['`%s`', 'texto (string)', '`oi`'],
            ['`%p`', 'endereço de memória ([[m11]])', '`000000000061FE1C`'],
            ['`%x` / `%X` / `%o`', 'inteiro em hexadecimal / maiúsculo / octal', '`ff` / `FF` / `377`'],
            ['`%%`', 'o próprio símbolo', '`%`'],
          ],
        }],
        ['atencao', 'O tipo precisa bater. `printf("%d", 3.5)` não converte nada: é **comportamento indefinido** e sai lixo. O gcc com `-Wall` avisa. Nunca ignore esse aviso.'],
        ['checagem', {
          p: 'O que mostra `printf("%d + %d = %d\\n", 2, 3, 2 + 3);`?',
          op: ['`%d + %d = %d`', '`2 + 3 = 5`', '`2 + 3 = 2 + 3`', '`5 = 5`'],
          c: 1,
          exp: 'Os três `%d` recebem, na ordem, 2, 3 e o **resultado** de `2 + 3`, calculado antes de o `printf` rodar.',
        }],
      ],
    },
    {
      titulo: 'Colunas retas e casas decimais',
      blocos: [
        ['p', 'Um cupom com colunas alinhadas sai de ajustes entre o `%` e a letra: `%[opções][largura][.precisão]tipo`. Os colchetes abaixo existem só para você ver os espaços:'],
        ['codigo', {
          arquivo: 'formatacao.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    printf("[%5d]\n", 42);         //> Largura 5: no mínimo 5 posições, alinhado à direita.
    printf("[%-5d]\n", 42);        //> O «-» alinha à esquerda.
    printf("[%05d]\n", 42);        //> O «0» completa com zeros.
    printf("[%+d]\n", 42);         //> O «+» força o sinal.
    printf("[%.2f]\n", 3.14159);   //> Precisão: 2 casas, arredondando.
    printf("[%8.3f]\n", 3.14159);  //> Largura 8 (contando o ponto) e 3 casas.
    printf("[%-10s]\n", "Cafe");   //> Texto também tem largura.
    printf("[%.3s]\n", "abcdef");  //> Em texto, a precisão corta: no máximo 3 letras.
    return 0;
}
`,
          saida: '[   42]\n[42   ]\n[00042]\n[+42]\n[3.14]\n[   3.142]\n[Cafe      ]\n[abc]',
        }],
        ['p', 'Com isso, `"%-10s %3d %8.2f\\n"` monta uma linha de cupom: nome à esquerda, quantidade e preço à direita.'],
        ['nota', '`printf("%.2f", 2.675)` mostra `2.67`, não `2.68`. O 2.675 é guardado em binário como 2.67499999... ([[m17]]). Por isso sistemas de dinheiro sérios guardam **centavos em inteiros**.'],
        ['checagem', {
          p: 'O que `printf("[%04d]", 7);` mostra?',
          op: ['`[7]`', 'três espaços e o 7', '`[0007]`', '`[7000]`'],
          c: 2,
          exp: 'Largura 4 com a opção `0`: completa com zeros à esquerda. Ótimo para horários: `%02d:%02d`.',
        }],
      ],
    },
    {
      titulo: 'scanf: o caminho inverso',
      blocos: [
        ['p', 'O `scanf` espera o usuário digitar e apertar Enter, e guarda o valor na variável. Os especificadores são os mesmos, com dois detalhes: o `&` e o `%lf`.'],
        ['codigo', {
          arquivo: 'ficha_lida.c',
          fonte: String.raw`
#include <stdio.h>                                //> «scanf» também mora aqui.

int main(void) {
    int idade = 0;                                //> Vai receber o inteiro digitado.
    double altura = 0;                            //> Vai receber o número com casas.
    scanf("%d %lf", &idade, &altura);             //> «%d» para «int», «%lf» para «double». Cada variável com seu «&».
    printf("%d anos, %.2f m\n", idade, altura);   //> No «printf», «double» volta a ser «%f».
    return 0;
}
`,
          entrada: '30 1.75\n',
          saida: '30 anos, 1.75 m',
        }],
        ['analogia', 'Para receber uma encomenda, você dá o **endereço** da casa, não uma foto dela. `&idade` é o endereço da variável: o `scanf` escreve lá dentro.'],
        ['memoria', {
          titulo: 'O que o scanf recebe',
          celulas: [
            { nome: 'idade', valor: '30', tipo: 'int', end: '0x61fe1c', dest: true },
            { nome: '&idade', valor: '0x61fe1c', tipo: 'endereço', aponta: 'idade' },
          ],
          nota: 'Com o endereço, o `scanf` grava o 30 direto na caixa de `idade`. Endereços são o assunto do [[m11]].',
        }],
        ['atencao', 'Esquecer o `&` é o erro nº 1: o `scanf` escreve num lugar qualquer da memória e o programa costuma quebrar. O gcc avisa: `expects argument of type \'int *\'`.'],
        ['nota', 'Por que `%f` serve para `float` e `double` no `printf`, mas não no `scanf`? O `printf` recebe todo `float` já convertido em `double`. O `scanf` recebe um endereço e precisa saber o tamanho exato da caixa: 4 bytes (`%f`) ou 8 (`%lf`).'],
        ['checagem', {
          p: 'Qual é a leitura correta para `double preco;`?',
          op: ['`scanf("%f", preco);`', '`scanf("%lf", &preco);`', '`scanf("%d", &preco);`', '`scanf("%f", &preco);`'],
          c: 1,
          exp: '`double` no `scanf` pede `%lf`, e o `&` entrega o endereço. Com `%f`, ele gravaria um `float` de 4 bytes numa caixa de 8: valor errado.',
        }],
      ],
    },
    {
      titulo: 'O scanf conta o que leu',
      blocos: [
        ['p', 'Quem digita `25-12-2024` quando você pediu `25/12/2024`? Alguém, um dia. O `scanf` devolve **quantos valores conseguiu guardar**, e é assim que você descobre:'],
        ['codigo', {
          arquivo: 'data.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int dia = 0, mes = 0, ano = 0;                      //> Três inteiros, começando em 0.
    int lidos = scanf("%d/%d/%d", &dia, &mes, &ano);    //> As barras do formato precisam aparecer na entrada.
    if (lidos != 3) {                                   //> «if» roda o bloco se a condição for verdade ([[m06]]).
        printf("Data invalida: li %d de 3\n", lidos);   //> Leu o 25, achou «-» no lugar da barra e parou.
        return 1;                                       //> Encerra com código 1: "terminou com erro".
    }
    printf("%04d-%02d-%02d\n", ano, mes, dia);          //> Só chega aqui com a data completa.
    return 0;
}
`,
          entrada: '25-12-2024\n',
          saida: 'Data invalida: li 1 de 3',
        }],
        ['dica', 'Clique em **Editar no laboratório**, troque a entrada por `25/12/2024` e rode de novo. Depois apague a entrada inteira: o `scanf` devolve `EOF` (-1).'],
        ['regra', 'Em programa de verdade, **sempre** confira o que o `scanf` devolveu. Se não leu nada, a variável continua como estava.'],
        ['checagem', {
          p: 'Com `int r = scanf("%d %d", &a, &b);`, o usuário digita `10 x`. Quanto vale `r`?',
          op: ['0', '1', '2', '-1'],
          c: 1,
          exp: 'O primeiro `%d` leu 10. O segundo achou `x`, que não é número, e parou. Um valor lido: `r` vale 1 e `b` não mudou.',
        }],
      ],
    },
    {
      titulo: 'O Enter que sobra no buffer',
      blocos: [
        ['p', 'O que você digita vai para uma fila, o **buffer de entrada**, **incluindo o Enter** (`\\n`). Cada leitura tira só o que precisa. O `%c` lê qualquer caractere, até esse Enter esquecido:'],
        ['codigo', {
          arquivo: 'buffer.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int n = 0;                              //> Vai receber o número.
    char c = '?', d = '?';                  //> Vão receber caracteres.
    scanf("%d", &n);                        //> Leva o 5. O «\n» do Enter fica na fila.
    scanf("%c", &c);                        //> Leva o «\n» que sobrou! Nem espera o «x».
    scanf(" %c", &d);                       //> O espaço antes do «%c» pula Enters e espaços. Agora vem o «x».
    printf("n=%d c=%d d=%c\n", n, c, d);    //> «c» guardou 10: o código do Enter.
    return 0;
}
`,
          entrada: '5\nx\n',
          saida: 'n=5 c=10 d=x',
        }],
        ['regra', 'Para ler um caractere depois de outra leitura, use `scanf(" %c", &c);` com o espaço. `%d`, `%lf` e `%s` já pulam Enters sozinhos.'],
        ['p', 'Para um caractere só, também existem `getchar()` (lê um) e `putchar(c)` (escreve um):'],
        ['codigo', {
          arquivo: 'caracteres.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int c = getchar();          //> Lê um caractere. Devolve «int» para também poder devolver «EOF».
    putchar(c);                 //> Escreve esse caractere.
    putchar('\n');              //> Escreve uma quebra de linha.
    puts("Fim da leitura");     //> «puts» escreve o texto e já pula a linha.
    return 0;
}
`,
          entrada: 'Zebra\n',
          saida: 'Z\nFim da leitura',
        }],
      ],
    },
    {
      titulo: 'Texto: uma palavra ou a linha',
      blocos: [
        ['p', 'Texto fica num **array de char** ([[m10]]). `char nome[20];` guarda até 19 letras e o `\\0` que marca o fim. Array não leva `&` no `scanf`, e `%s` lê **uma palavra**:'],
        ['codigo', {
          arquivo: 'nome.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    char nome[20];                    //> 19 letras + o «\0» do fim.
    scanf("%19s", nome);              //> Uma palavra, no máximo 19 letras. Sem «&»: array já é endereço.
    printf("Ola, %s!\n", nome);       //> Só «Ana»: o «%s» parou no espaço.
    return 0;
}
`,
          entrada: 'Ana Maria\n',
          saida: 'Ola, Ana!',
        }],
        ['p', 'Para a **linha inteira**, com espaços, use `fgets`. Ele guarda também o `\\n` do Enter:'],
        ['codigo', {
          arquivo: 'linha.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    char linha[50];                       //> Até 49 caracteres + o «\0».
    fgets(linha, sizeof linha, stdin);    //> Lê do teclado («stdin») até o Enter, sem passar de 50.
    printf("Ola, %s", linha);             //> Sem «\n» aqui: a linha lida já termina com ele.
    return 0;
}
`,
          entrada: 'Ana Maria\n',
          saida: 'Ola, Ana Maria',
        }],
        ['atencao', 'Nunca use `%s` sem limite nem `gets` (removida do C em 2011). Os dois escrevem além do fim do array: é o **estouro de buffer**, falha de segurança clássica.'],
        ['tabela', {
          cab: ['Para ler', 'Use', 'Cuidado'],
          linhas: [
            ['um número', '`scanf("%d", &n)`', 'confira o retorno; `%lf` para `double`'],
            ['um caractere', '`scanf(" %c", &c)` ou `getchar()`', 'o espaço antes do `%c`'],
            ['uma palavra', '`scanf("%19s", nome)`', 'sempre com limite; sem `&`'],
            ['uma linha', '`fgets(linha, sizeof linha, stdin)`', 'o `\\n` vem junto'],
          ],
        }],
      ],
    },
  ],
  resumoFinal: [
    'Cada `%` do `printf` recebe um valor, na ordem e com o tipo certo.',
    '`%d` int, `%lld` long long, `%zu` size_t, `%f` double, `%c` char, `%s` texto.',
    '`%5d` largura, `%-5d` à esquerda, `%05d` zeros, `%.2f` duas casas.',
    '`scanf` precisa do endereço: `&variavel`. Para ler `double`, use `%lf`.',
    'Confira o retorno do `scanf` e use `" %c"` para pular o Enter.',
    'Texto: `%19s` lê uma palavra; `fgets` lê a linha toda. Nunca `gets`.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Por que `scanf("%d", &n)` usa `&` e `printf("%d", n)` não?',
      op: ['É só costume', 'O `scanf` precisa do endereço para escrever na variável', 'O `&` deixa a leitura mais rápida', 'O `&` converte texto em número'],
      c: 1,
      exp: 'O `printf` só precisa de uma cópia do valor. O `scanf` precisa **alterar** a variável, então precisa saber onde ela está: `&n`.',
    },
    {
      tipo: 'quiz',
      p: 'Você declarou `double altura;`. Qual par está correto?',
      op: ['ler com `%f`, mostrar com `%f`', 'ler com `%lf`, mostrar com `%f`', 'ler com `%d`, mostrar com `%lf`', 'ler com `%lf`, mostrar com `%d`'],
      c: 1,
      exp: 'No `scanf`, `%f` é `float` e `%lf` é `double`. No `printf`, `%f` serve para os dois.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata? Os colchetes ajudam a contar os espaços.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    printf("[%4d][%-4d][%04d]\n", 7, 7, 7);
    return 0;
}
`,
      resposta: '[   7][7   ][0007]',
      exp: 'Largura 4 à direita: 3 espaços e o 7. Com `-`, o 7 vem antes dos espaços. Com `0`, zeros no lugar dos espaços.',
    },
    {
      tipo: 'saida',
      p: 'A entrada é `3`, Enter, `z`, Enter. Qual é a saída? Pense no que sobra no buffer.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int n = 0;
    char c = '?';
    scanf("%d", &n);
    scanf("%c", &c);
    printf("%d %d\n", n, c);
    return 0;
}
`,
      entrada: '3\nz\n',
      resposta: '3 10',
      exp: 'O `%d` leva o 3 e deixa o `\\n` na fila. O `%c` sem espaço pega esse `\\n`, de código 10. Com `" %c"`, sairia `3 122`.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete para ler um `double` e mostrar o dobro com 2 casas. A entrada de teste é `2.5`.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    double valor = 0;
    scanf("[[1]]", [[2]]valor);
    printf("[[3]]\n", valor * 2);
    return 0;
}
`,
      respostas: [['%lf'], ['&'], ['%.2f', '%.2lf']],
      entrada: '2.5\n',
      saida: '5.00',
      exp: '`%lf` lê um `double`, `&valor` entrega o endereço e `%.2f` mostra com 2 casas.',
    },
    {
      tipo: 'erro',
      p: 'Este programa compila (com aviso), mas quebra ao rodar. Qual linha tem o erro?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int idade = 0;
    scanf("%d", idade);
    printf("Idade: %d\n", idade);
    return 0;
}
`,
      linha: 5,
      exp: 'Faltou o `&`: `scanf("%d", &idade);`. Sem ele, o `scanf` trata o valor 0 como endereço e tenta escrever lá.',
    },
    {
      tipo: 'erro',
      p: 'O usuário digita `1.80`, mas o valor lido sai errado. Qual linha tem o problema?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    double altura = 0;
    scanf("%f", &altura);
    printf("Altura: %.2f\n", altura);
    return 0;
}
`,
      linha: 5,
      exp: 'No `scanf`, `%f` grava um `float` de 4 bytes, mas `altura` é `double` (8 bytes). O certo é `%lf`. O `%.2f` do `printf` está certo.',
    },
    {
      tipo: 'programa',
      p: 'Leia o preço de um produto (com casas decimais) e a quantidade (inteira). Mostre o total com 2 casas neste formato:\n\n`Total: R$ 59.70`',
      exemplos: 2,
      testes: [
        { entrada: '19.90 3\n', saida: 'Total: R$ 59.70\n' },
        { entrada: '0.5 4\n', saida: 'Total: R$ 2.00\n' },
        { entrada: '100 1\n', saida: 'Total: R$ 100.00\n' },
        { entrada: '7.25 0\n', saida: 'Total: R$ 0.00\n' },
      ],
      dicas: ['Preço é `double` (`%lf`); quantidade é `int` (`%d`).', '`printf("Total: R$ %.2f\\n", preco * quantidade);`'],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    double preco = 0;                              //> Preço tem centavos: «double».
    int quantidade = 0;                            //> Quantidade é inteira.
    scanf("%lf %d", &preco, &quantidade);          //> Cada especificador combina com sua variável.
    printf("Total: R$ %.2f\n", preco * quantidade);//> Duas casas, como dinheiro.
    return 0;
}
`,
      exp: 'Em `preco * quantidade`, o `int` vira `double` automaticamente antes da conta ([[m05]]).',
    },
    {
      tipo: 'programa',
      p: 'Leia uma data no formato `dia/mes/ano` e mostre no formato `AAAA-MM-DD`, com 4 algarismos no ano e 2 no mês e no dia. Exemplo: `1/2/2023` vira `2023-02-01`.',
      exemplos: 2,
      testes: [
        { entrada: '25/12/2024\n', saida: '2024-12-25\n' },
        { entrada: '1/2/2023\n', saida: '2023-02-01\n' },
        { entrada: '9/9/999\n', saida: '0999-09-09\n' },
        { entrada: '31/01/2000\n', saida: '2000-01-31\n' },
      ],
      dicas: ['Leia com `scanf("%d/%d/%d", &dia, &mes, &ano);`.', 'Zeros à esquerda: `%04d` para o ano e `%02d` para mês e dia.'],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    int dia = 0, mes = 0, ano = 0;
    scanf("%d/%d/%d", &dia, &mes, &ano);           //> As barras do formato consomem as barras da entrada.
    printf("%04d-%02d-%02d\n", ano, mes, dia);     //> Ano primeiro, com zeros à esquerda.
    return 0;
}
`,
      exp: 'Na **entrada**, `%d` lê `01` como 1 sem problema. No **código**, nunca escreva `01`: seria octal ([[m03]]).',
    },
  ],
  flashcards: [
    ['Especificadores de `int`, `long long`, `size_t` e `double` no `printf`?', '`%d`, `%lld`, `%zu` e `%f`.'],
    ['`double` no `printf` e no `scanf`?', '`printf`: `%f`. `scanf`: `%lf`.'],
    ['Especificadores de `char`, texto, endereço e hexadecimal?', '`%c`, `%s`, `%p` e `%x`.'],
    ['Como mostrar o símbolo `%`?', '`%%`.'],
    ['O que fazem `%5d`, `%-5d` e `%05d`?', 'Largura 5 à direita; à esquerda; completando com zeros.'],
    ['Como mostrar 2 casas decimais?', '`%.2f`, que arredonda.'],
    ['Por que o `scanf` precisa do `&`?', 'Precisa do endereço da variável para escrever nela.'],
    ['O que o `scanf` devolve?', 'Quantos valores leu: 0 se falhou, `EOF` (-1) se a entrada acabou.'],
    ['Como ler um caractere depois de um número?', '`scanf(" %c", &c);` O espaço descarta o Enter que sobrou.'],
    ['Como ler uma palavra em `char nome[20]`?', '`scanf("%19s", nome);` com limite e sem `&`.'],
    ['Como ler uma linha inteira, com espaços?', '`fgets(linha, sizeof linha, stdin);` O `\\n` vem junto.'],
    ['Por que `getchar` devolve `int`?', 'Para poder devolver também `EOF`, que não é um caractere.'],
  ],
  termos: [
    ['printf', 'Função de `stdio.h` que escreve texto formatado na tela.'],
    ['scanf', 'Função de `stdio.h` que lê dados do teclado e os guarda em variáveis.'],
    ['Especificador de formato', 'Sequência como `%d` ou `%.2f` que diz onde e como um valor aparece ou é lido.'],
    ['stdin', 'A entrada padrão: de onde o programa lê. Normalmente o teclado.'],
    ['Buffer de entrada', 'Fila onde fica o que foi digitado, inclusive o Enter, até o programa ler.'],
    ['Operador &', 'Dá o endereço de memória de uma variável. Necessário no `scanf`.'],
    ['EOF', 'Constante (vale -1) que indica fim da entrada. Devolvida por `scanf` e `getchar`.'],
    ['fgets', 'Lê uma linha inteira, com limite de tamanho, incluindo o `\\n`.'],
    ['Estouro de buffer', 'Escrever além do fim de um array, estragando outros dados. Falha grave de segurança.'],
  ],
});
