CURSO.modulo({
  id: 'm21',
  num: 21,
  titulo: 'Depuração e erros',
  resumo: 'Achar bugs com método: ler o gcc, entender por que o programa quebra, usar stderr, assert e o gdb.',
  tempo: 20,
  objetivos: [
    'Dizer se um erro é de compilação, ligação, execução ou lógica',
    'Ler as mensagens e avisos mais comuns do gcc',
    'Achar bugs com teste de mesa, stderr e assert',
    'Usar o gdb para parar, avançar e espiar variáveis',
  ],
  secoes: [
    {
      titulo: 'O computador faz o que você mandou',
      blocos: [
        ['p', 'A média de 7 e 8 é 7.5. Este programa jura que é 7.0, e não está quebrado: faz exatamente o que foi escrito.'],
        ['codigo', {
          arquivo: 'media.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int nota1 = 7, nota2 = 8;             //> A média esperada é 7.5.
    double media = (nota1 + nota2) / 2;   //> Int dividido por int dá 7 (divisão inteira, [[m05]]). Só depois vira 7.0.
    printf("Media: %.1f\n", media);       //> Mostra 7.0.
    return 0;                             //> Para o sistema, “deu certo”: erro de lógica não quebra nada.
}
`,
          saida: 'Media: 7.0',
        }],
        ['regra', 'Bug é a distância entre o que você **mandou** e o que você **quis**. Depurar é achar, com provas, onde os dois se separam.'],
        ['p', 'Saber em que etapa o erro surgiu já diz onde procurar ([[m16]]):'],
        ['tabela', {
          cab: ['Tipo', 'Quem acusa', 'Sintoma', 'Exemplo'],
          linhas: [
            ['**Compilação**', 'o compilador', '`error:` com arquivo:linha:coluna; o .exe não é criado', 'faltou `;`, variável não declarada'],
            ['**Ligação**', 'o ligador (`ld`)', '`undefined reference to ...`, sem número de linha', 'função declarada e nunca escrita'],
            ['**Execução**', 'o sistema operacional', 'o programa morre no meio', 'ponteiro NULL, divisão inteira por zero'],
            ['**Lógica**', 'só você e seus testes', 'roda até o fim, com resposta errada', 'a média acima, `<` no lugar de `<=`'],
          ],
        }],
        ['p', 'Para caçar qualquer um deles, use o método da ciência:'],
        ['passos', [
          '**Reproduza**: ache uma entrada que sempre faz o erro aparecer.',
          '**Observe**: anote a saída obtida e a esperada.',
          '**Suspeite**: “acho que `total` começa com lixo”.',
          '**Teste**: imprima, use o depurador, mude uma coisa só.',
          '**Confirme**: rode o caso que falhava e os que já passavam.',
        ]],
        ['nota', 'Engenheiros já chamavam defeitos de *bug* (inseto) no século XIX. O termo ficou famoso em 1947, quando a equipe de Grace Hopper achou uma mariposa presa num relé do computador Harvard Mark II e colou o inseto no diário de bordo.'],
        ['checagem', {
          p: 'O programa compila, roda até o fim sem mensagem nenhuma, mas a soma sai errada. Que tipo de erro é?',
          op: ['Compilação', 'Ligação', 'Execução', 'Lógica'],
          c: 3,
          exp: 'Compilou (não é compilação nem ligação) e não quebrou (não é execução). Rodar até o fim com resposta errada é a marca do erro de lógica.',
        }],
      ],
    },
    {
      titulo: 'Lendo o gcc: erros e avisos',
      blocos: [
        ['p', 'O gcc diz arquivo, linha, coluna e, às vezes, até a correção. Um erro de digitação:'],
        ['codigo', {
          arquivo: 'a.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int total = 10;           //> A variável certa.
    printf("%d\n", totl);     //> Erro de digitação: a variável se chama «total».
    return 0;
}
`,
          erroCompilacao: true,
        }],
        ['terminal', String.raw`
> gcc -Wall -Wextra -std=c17 a.c -o a.exe
a.c: In function 'main':
a.c:5:20: error: 'totl' undeclared (first use in this function); did you mean 'total'?
    5 |     printf("%d\n", totl);
      |                    ^~~~
      |                    total
a.c:5:20: note: each undeclared identifier is reported only once for each function it appears in
a.c:4:9: warning: unused variable 'total' [-Wunused-variable]
    4 |     int total = 10;
      |         ^~~~~`],
        ['p', 'Corrija sempre o **primeiro** erro. O aviso de `total` “não usada”, logo abaixo, é só consequência dele.'],
        ['tabela', {
          cab: ['Mensagem (trecho)', 'Quer dizer', 'Como corrigir'],
          linhas: [
            ['`expected \';\' before ...`', 'Faltou ponto e vírgula', 'Ponha `;` na linha apontada ou na anterior'],
            ['`\'x\' undeclared`', 'Nome desconhecido', 'Declare, ou corrija a digitação (maiúsculas contam)'],
            ['`implicit declaration of function`', 'Função desconhecida', 'Inclua o cabeçalho certo ou declare o protótipo'],
            ['`missing terminating " character`', 'Aspas não fechadas', 'Feche a string na mesma linha'],
            ['`expected declaration or statement at end of input`', 'Chave `{` sem par', 'Conte as chaves; a indentação ajuda'],
            ['`too few arguments to function`', 'Argumentos de menos', 'Confira o protótipo'],
            ['`assignment to expression with array type`', 'Tentou `vetor = ...`', 'Copie elemento a elemento ou use `strcpy` ([[m10]])'],
            ['`stray \'\\342\' in program`', 'Aspas “curvas” copiadas da internet', 'Redigite as aspas'],
          ],
        }],
        ['sub', 'Avisos: quase sempre um bug real'],
        ['codigo', {
          arquivo: 'd.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int x = 3;                       //> x começa com 3.
    if (x = 5) {                     //> «=» atribui: x vira 5, que conta como verdadeiro. O certo é «==».
        printf("x vale 5\n");        //> Sempre executa.
    }
    return 0;
}
`,
          avisos: true,
          saida: 'x vale 5',
        }],
        ['terminal', String.raw`
> gcc -Wall -Wextra -std=c17 d.c -o d.exe
d.c: In function 'main':
d.c:5:9: warning: suggest parentheses around assignment used as truth value [-Wparentheses]
    5 |     if (x = 5) {
      |         ^`],
        ['tabela', {
          cab: ['Aviso (trecho)', 'O bug por trás'],
          linhas: [
            ['`format \'%d\' expects argument of type \'int\'`', 'O formato do `printf` não combina com o tipo'],
            ['`suggest parentheses around assignment`', '`if (x = 5)`: atribuiu em vez de comparar'],
            ['`control reaches end of non-void function`', 'Algum caminho da função termina sem `return`'],
            ['`\'x\' is used uninitialized`', 'Variável usada com lixo'],
            ['`this statement may fall through`', '`case` sem `break` ([[m06]])'],
            ['`unused variable`', 'Variável sobrando, ou nome digitado errado'],
          ],
        }],
        ['regra', 'Trate aviso como erro: compile com `-Wall -Wextra -Werror`. De vez em quando, use também `-O2`: ele analisa mais fundo e acha mais coisas.'],
        ['nota', 'O compilador não pega tudo. Num teste com o gcc 16, uma variável `soma` usada sem valor inicial passou calada com `-O0`. Só com `-O2` veio o aviso `\'soma\' is used uninitialized`.'],
        ['checagem', {
          p: 'O gcc avisou: `format \'%d\' expects argument of type \'int\', but argument 2 has type \'double\'`. O que fazer?',
          op: ['Ignorar: o programa foi criado', 'Trocar `%d` por `%f`', 'Trocar a variável para `float`', 'Usar `-w` para esconder avisos'],
          c: 1,
          exp: 'O formato precisa combinar com o tipo. Com o errado, o `printf` lê bytes do lugar errado: resultado indefinido. Esconder o aviso não conserta nada.',
        }],
      ],
    },
    {
      titulo: 'Ligação e execução: quando quebra',
      blocos: [
        ['sub', 'Erro de ligação'],
        ['p', 'Sem número de linha, citando `ld` e `undefined reference`: cada arquivo compilou, mas o **ligador** não achou o corpo de uma função.'],
        ['codigo', {
          arquivo: 'g.c',
          fonte: String.raw`
#include <stdio.h>

int quadrado(int x);                  //> Protótipo: promete que a função existe...

int main(void) {
    printf("%d\n", quadrado(4));      //> ...mas ninguém escreveu o corpo dela.
    return 0;
}
`,
          erroCompilacao: true,
        }],
        ['terminal', '> gcc -Wall -Wextra -std=c17 g.c -o g.exe\nC:/Users/.../x86_64-w64-mingw32/bin/ld.exe: C:\\Users\\...\\Temp\\ccG8Wact.o:g.c:(.text+0x13): undefined reference to `quadrado\'\ncollect2.exe: error: ld returned 1 exit status'],
        ['lista', [
          'Protótipo sem definição, ou função definida com outro nome.',
          'Um .c esquecido no comando: `gcc main.c calc.c -o app` ([[m16]]).',
          '`undefined reference to WinMain`: falta a função chamada exatamente `main` (talvez escreveu `Main`).',
        ]],
        ['sub', 'Erro de execução'],
        ['p', 'O programa compila, roda e faz algo proibido, como escrever no endereço 0. O Windows o derruba e devolve um **código de saída** esquisito:'],
        ['codigo', {
          arquivo: 'seg.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int *p = NULL;                                     //> Ponteiro que não aponta para nada ([[m11]]).
    fprintf(stderr, "DEBUG: antes da atribuicao\n");   //> «stderr» sai na hora: aparece mesmo que o programa quebre logo depois.
    *p = 42;                                           //> Escrever no endereço 0: proibido. O Windows encerra o programa aqui.
    fprintf(stderr, "DEBUG: depois\n");                //> Nunca aparece. A última mensagem visível mostra onde ele morreu.
    return 0;
}
`,
        }],
        ['terminal', String.raw`
> .\seg.exe
DEBUG: antes da atribuicao
> $LASTEXITCODE
-1073741819`],
        ['p', '`$LASTEXITCODE` é o código do último programa no PowerShell. Normal é 0. Em hexadecimal ([[m17]]), os negativos enormes ficam reconhecíveis:'],
        ['tabela', {
          cab: ['Hexadecimal', 'No PowerShell', 'Significado', 'Causa típica'],
          linhas: [
            ['`0xC0000005`', '-1073741819', 'Acesso inválido à memória (*access violation*)', 'Ponteiro NULL ou lixo, índice fora do array, uso após `free`'],
            ['`0xC0000094`', '-1073741676', 'Divisão inteira por zero', '`a / b` ou `a % b` com `b == 0`'],
            ['`0xC00000FD`', '-1073741571', 'Estouro de pilha (*stack overflow*)', 'Recursão sem caso base, array local gigante'],
            ['`0xC0000409`', '-1073740791', 'Encerramento forçado pela biblioteca', '`abort()` ou `assert` que falhou'],
          ],
        }],
        ['nota', 'Por que `stderr` e não `printf`? Quando a saída não vai direto para um terminal, o `printf` junta o texto num **buffer** e envia em blocos. Se o programa morre antes, o texto some. Outra curiosidade: num teste deste curso, uma recursão infinita terminou com `0xC0000005`, não `0xC00000FD`. O Windows nem sempre identifica o estouro de pilha.'],
        ['checagem', {
          p: 'O programa terminou e `$LASTEXITCODE` mostra -1073741819 (`0xC0000005`). Qual é a suspeita principal?',
          op: ['Divisão por zero', 'Ponteiro NULL ou índice fora do array', 'Terminou normalmente', 'Faltou o `return 0`'],
          c: 1,
          exp: '`0xC0000005` é *access violation*: o programa tocou num endereço que não é dele. Procure ponteiros, índices e memória já liberada.',
        }],
      ],
    },
    {
      titulo: 'Técnicas para achar o bug',
      blocos: [
        ['sub', '1. Teste de mesa'],
        ['p', 'Simule à mão, uma coluna por variável ([[m07]]). Para `soma_ate(4)` com `for (int i = 1; i < n; i++) s += i;`:'],
        ['tabela', {
          cab: ['Passo', 'i', 'i < n?', 's'],
          linhas: [
            ['início', '1', 'sim', '0 → 1'],
            ['2ª volta', '2', 'sim', '1 → 3'],
            ['3ª volta', '3', 'sim', '3 → 6'],
            ['4ª volta', '4', '**não** (4 < 4 é falso)', '6 (para aqui)'],
          ],
        }],
        ['p', 'O 4 nunca entra: saiu 6, esperava 10. A condição certa é `i <= n`.'],
        ['sub', '2. printf de depuração em stderr'],
        ['p', 'Mostre as variáveis nos pontos suspeitos com `fprintf(stderr, ...)`. Na plataforma, `stderr` aparece num quadro separado da saída oficial.'],
        ['codigo', {
          arquivo: 'pares.c',
          fonte: String.raw`
#include <stdio.h>

int contar_pares(const int v[], int n) {
    int total = 0;
    for (int i = 1; i < n; i++) {                                             //> O bug está aqui, mas ainda não sabemos.
        fprintf(stderr, "[debug] i=%d v[i]=%d total=%d\n", i, v[i], total);   //> Linha temporária: mostra o estado a cada volta.
        if (v[i] % 2 == 0) {                                                  //> Resto 0: é par.
            total++;                                                          //> Mais um par.
        }
    }
    return total;
}

int main(void) {
    int v[] = {2, 4, 5, 8};                    //> Três pares: 2, 4 e 8.
    printf("pares: %d\n", contar_pares(v, 4)); //> Mostra 2. Esperávamos 3.
    return 0;
}
`,
          saida: 'pares: 2',
        }],
        ['p', 'O quadro de `stderr` começa em `i=1`: o `v[0]` nunca foi visto. Corrija para `i = 0` e apague as linhas de depuração.'],
        ['sub', '3. Mais três truques'],
        ['lista', [
          '**Dividir ao meio**: confira o estado no meio do programa. Certo ali? O bug está depois. Repita.',
          '**Pato de borracha**: explique cada linha em voz alta, até para um pato. Falando, você acha o erro.',
          '**Uma mudança por vez**: mudou cinco linhas e o bug sumiu? Você não sabe qual resolveu.',
        ]],
        ['checagem', {
          p: 'Por que depurar com `fprintf(stderr, ...)` em vez de `printf(...)`?',
          op: ['`stderr` é mais rápido', '`stderr` não usa buffer: a mensagem aparece mesmo se o programa quebrar', '`printf` não funciona em laços', '`stderr` grava num arquivo'],
          c: 1,
          exp: 'O `printf` pode acumular texto num buffer e perdê-lo se o programa morrer. `stderr` envia na hora e não se mistura com a saída oficial.',
        }],
      ],
    },
    {
      titulo: 'assert e o exemplo mínimo',
      blocos: [
        ['p', '`assert(condição)` escreve uma certeza no código. Se ela for falsa, o programa para na hora e diz qual condição, arquivo e linha.'],
        ['codigo', {
          arquivo: 'as2.c',
          fonte: String.raw`
#include <stdio.h>
#include <assert.h>                  //> Cabeçalho do assert.

double media(int soma, int qtd) {
    assert(qtd > 0);                 //> “Nunca vão me chamar com qtd 0.” Se chamarem, para aqui.
    return (double)soma / qtd;       //> Só chega aqui se a certeza for verdadeira.
}

int main(void) {
    double m = media(10, 0);         //> Chamada errada: o assert dispara.
    printf("%.1f\n", m);             //> Nunca executa.
    return 0;
}
`,
        }],
        ['terminal', String.raw`
> gcc -Wall -Wextra -std=c17 -g as2.c -o as2.exe
> .\as2.exe
Assertion failed: qtd > 0, file as2.c, line 5`],
        ['atencao', '`assert` é para bug do programador, não para entrada do usuário (essa se trata com `if`). Com `-DNDEBUG`, todo assert some: nunca ponha dentro dele algo que precisa acontecer.'],
        ['sub', 'Pedindo ajuda: o exemplo mínimo'],
        ['p', 'Vai perguntar a alguém? Leve o **menor programa completo** que ainda mostra o problema:'],
        ['passos', [
          'Apague tudo que não é necessário para o erro, testando a cada corte.',
          'Troque a entrada do usuário por valores fixos no código.',
          'Mostre código, comando, entrada, saída obtida, saída esperada e a mensagem de erro inteira.',
        ]],
        ['dica', 'Metade das vezes, montando o exemplo mínimo, você mesmo acha o bug.'],
        ['checagem', {
          p: 'Quando usar `assert` em vez de um `if` com mensagem de erro?',
          op: ['Para validar o que o usuário digitou', 'Para conferir certezas internas: se falhar, o bug é do programa', 'Sempre: é mais rápido', 'Nunca: é obsoleto'],
          c: 1,
          exp: 'Assert verifica certezas do programador. Erros esperados (letra digitada, arquivo inexistente) pedem tratamento normal, que continua funcionando com `-DNDEBUG`.',
        }],
      ],
    },
    {
      titulo: 'gdb: congelar o programa e espiar',
      blocos: [
        ['p', 'E se desse para congelar o programa no meio e espiar cada variável? É o que o **gdb** faz. Ele já está instalado e roda no terminal. Compile com `-g -O0`:'],
        ['codigo', {
          arquivo: 'soma.c',
          fonte: String.raw`
#include <stdio.h>

int soma_ate(int n) {                //> Deveria somar 1 + 2 + ... + n.
    int s = 0;                       //> Acumulador.
    for (int i = 1; i < n; i++) {    //> O bug: «<» em vez de «<=».
        s += i;                      //> Soma o i da vez.
    }
    return s;                        //> Devolve 6 em vez de 10.
}

int main(void) {
    int r = soma_ate(4);             //> Esperamos 10.
    printf("soma = %d\n", r);        //> O bug aparece, mas não diz onde está.
    return 0;
}
`,
          saida: 'soma = 6',
        }],
        ['tabela', {
          cab: ['Comando', 'Atalho', 'O que faz'],
          linhas: [
            ['`break soma_ate`', '`b`', 'Ponto de parada no início da função (`break 6`: na linha 6)'],
            ['`run`', '`r`', 'Roda até o primeiro ponto de parada'],
            ['`next`', '`n`', 'Executa a linha inteira, sem entrar em funções'],
            ['`step`', '`s`', 'Como `next`, mas **entra** na função chamada'],
            ['`print s`', '`p s`', 'Mostra uma variável ou expressão (`p v[2]`, `p *ptr`)'],
            ['`info locals`', '', 'Todas as variáveis locais'],
            ['`bt`', '', 'Pilha de chamadas: quem chamou quem'],
            ['`finish`', '', 'Roda até a função atual retornar e mostra o valor'],
            ['`watch x`', '', 'Para toda vez que `x` mudar'],
            ['`continue`', '`c`', 'Segue até o próximo ponto de parada'],
            ['`quit`', '`q`', 'Sai do gdb'],
          ],
        }],
        ['p', 'Sessão real (caminho encurtado). Depois de cada `(gdb)` vem o comando digitado:'],
        ['terminal', String.raw`
> gcc -Wall -Wextra -std=c17 -g -O0 soma.c -o soma.exe
> gdb -q soma.exe
Reading symbols from soma.exe...
(gdb) break soma_ate
Breakpoint 1 at 0x14000176b: file soma.c, line 4.
(gdb) run
Starting program: C:\...\soma.exe

Breakpoint 1, soma_ate (n=4) at soma.c:4
4           int s = 0;
(gdb) next
5           for (int i = 1; i < n; i++) {
(gdb) next
6               s += i;
(gdb) print i
$1 = 1
(gdb) next
5           for (int i = 1; i < n; i++) {
(gdb) next
6               s += i;
(gdb) print s
$2 = 1
(gdb) bt
#0  soma_ate (n=4) at soma.c:6
#1  0x00007ff65fd417ad in main () at soma.c:12
(gdb) finish
Run till exit from #0  soma_ate (n=4) at soma.c:6
0x00007ff65fd417ad in main () at soma.c:12
12          int r = soma_ate(4);
Value returned is $3 = 6
(gdb) continue
Continuing.
soma = 6
[Inferior 1 (process 20924) exited normally]
(gdb) quit`],
        ['passos', [
          'A linha mostrada após `next` é a **próxima** a rodar, ainda não executada.',
          '`bt` mostra quem chamou quem: `soma_ate` (#0), chamada pelo `main` na linha 12 (#1).',
          '`finish` revela o retorno: 6. Seguindo com `next`, você veria o laço parar sem somar o 4.',
        ]],
        ['p', 'Numa falha, rode dentro do gdb: ele para na linha culpada. Com o `seg.c` da tela 3:'],
        ['terminal', String.raw`
> gdb -q seg.exe
Reading symbols from seg.exe...
(gdb) run
Starting program: C:\...\seg.exe
DEBUG: antes da atribuicao

Program received signal SIGSEGV, Segmentation fault.
0x00007ff77e3b17a7 in main () at seg.c:6
6           *p = 42;
(gdb) bt
#0  0x00007ff77e3b17a7 in main () at seg.c:6
(gdb) print p
$1 = (int *) 0x0
(gdb) quit`],
        ['nota', 'O `watch maior` para o programa toda vez que `maior` muda. Numa sessão real, o primeiro aviso foi `Old value = 32759`, `New value = 0`: antes de `int maior = 0;` rodar, a variável já existia com **lixo** ([[m03]]).'],
        ['checagem', {
          p: 'O programa quebra com falha de segmentação. Você quer a linha e a sequência de chamadas até ela. O que fazer no gdb?',
          op: ['`break main` e depois `quit`', '`run` e, quando parar no erro, `bt`', '`watch main`', '`print SIGSEGV`'],
          c: 1,
          exp: '`run` executa até o erro e o gdb mostra a linha. `bt` lista a pilha de chamadas: onde quebrou e quem chamou.',
        }],
      ],
    },
  ],
  resumoFinal: [
    'Bug é a distância entre o que você mandou e o que quis. Reproduza, suspeite, teste.',
    'Quatro tipos: compilação, ligação (`undefined reference`), execução (o programa morre) e lógica (resposta errada).',
    'Corrija o primeiro erro do gcc e trate aviso como erro (`-Werror`).',
    '`0xC0000005`: memória inválida. `0xC0000094`: divisão por zero. `0xC00000FD`: estouro de pilha.',
    'Depure com `fprintf(stderr, ...)` e `assert`; o assert some com `-DNDEBUG`.',
    'No gdb (compile com `-g`): `break` para, `next` avança, `print` mostra, `bt` lista chamadas.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'O gcc terminou com `undefined reference to calcular` e `ld returned 1 exit status`. Que erro é esse?',
      op: ['Compilação: faltou `;`', 'Ligação: o código de `calcular` não foi encontrado', 'Execução: o programa quebrou', 'Lógica'],
      c: 1,
      exp: '`ld` é o ligador. Ele não achou a definição de `calcular`: nunca escrita, escrita com outro nome, ou num .c fora do comando.',
    },
    {
      tipo: 'quiz',
      p: 'Um programa compilado com `-DNDEBUG` tem a linha `assert(ler_config() == 0);`. O que acontece?',
      op: ['Funciona igual, só não verifica', 'O assert inteiro some, e `ler_config()` nem é chamada', 'Dá erro de compilação', 'O assert passa a falhar sempre'],
      c: 1,
      exp: 'Com `NDEBUG` definido, `assert(...)` vira nada, inclusive a chamada dentro dele. Por isso nunca se põe no assert algo que precisa acontecer.',
    },
    {
      tipo: 'saida',
      p: 'Faça o teste de mesa. Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int n = 5, soma = 0;
    for (int i = 1; i < n; i++) {
        soma += i;
    }
    printf("%d\n", soma);
    return 0;
}
`,
      resposta: '10',
      exp: 'O laço vai de 1 a 4 (`i < 5`): 1 + 2 + 3 + 4 = 10. Para somar até 5, seria `i <= n`: um erro “por um” (*off-by-one*).',
    },
    {
      tipo: 'lacuna',
      p: 'Complete para que o programa confira, com assert, que o divisor nunca é zero.',
      codigo: String.raw`
#include <stdio.h>
#include <[[1]]>

int dividir(int a, int b) {
    [[2]](b != 0);
    return a / b;
}

int main(void) {
    printf("%d\n", dividir(10, 2));
    return 0;
}
`,
      respostas: [['assert.h'], ['assert']],
      saida: '5',
      exp: 'O cabeçalho é `<assert.h>` e a macro é `assert(condição)`. Com `dividir(10, 0)`, o programa pararia com `Assertion failed: b != 0`.',
    },
    {
      tipo: 'erro',
      p: 'O usuário escolhe a opção 1, mas o programa mostra “Abrir” **e** “Salvar”. Em qual linha está o problema?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int opcao = 1;
    switch (opcao) {
        case 1:
            printf("Abrir\n");
        case 2:
            printf("Salvar\n");
            break;
        default:
            printf("Opcao invalida\n");
    }
    return 0;
}
`,
      linha: [7, 8],
      exp: 'Faltou `break;` depois de `printf("Abrir\\n");`. Sem ele, a execução cai no `case 2` (*fallthrough*, [[m06]]). Com `-Wextra`, o gcc até avisa: `this statement may fall through`.',
    },
    {
      tipo: 'erro',
      p: 'Este programa compila (com aviso) e quebra ao digitar a idade. Qual linha tem o erro?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int idade;
    printf("Idade: ");
    scanf("%d", idade);
    printf("Voce tem %d anos\n", idade);
    return 0;
}
`,
      linha: 6,
      exp: 'Faltou o `&`: o `scanf` precisa do **endereço** de `idade` ([[m11]]). Sem ele, o lixo de `idade` vira endereço: quase sempre, falha de segmentação.',
    },
    {
      tipo: 'programa',
      p: 'Conserte o programa. Ele deveria ler três notas inteiras e imprimir a **média com 2 casas decimais**, mas mostra um inteiro errado.\n\nExemplo: para `7 8 8`, a saída deve ser `7.67`.',
      inicial: String.raw`
#include <stdio.h>

int main(void) {
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);
    int media = (a + b + c) / 3;
    printf("%d\n", media);
    return 0;
}
`,
      testes: [
        { entrada: '7 8 8\n', saida: '7.67\n' },
        { entrada: '10 10 10\n', saida: '10.00\n' },
        { entrada: '0 0 1\n', saida: '0.33\n' },
        { entrada: '5 6 6\n', saida: '5.67\n' },
      ],
      dicas: [
        'São dois problemas: o tipo da variável `media` e o tipo da divisão.',
        'Use `double media = (a + b + c) / 3.0;` e imprima com `%.2f`.',
      ],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    int a, b, c;
    if (scanf("%d %d %d", &a, &b, &c) != 3) {    //> Bônus: confere se as 3 notas vieram.
        return 1;
    }
    double media = (a + b + c) / 3.0;            //> «3.0» é double: a divisão vira real, e «media» guarda frações.
    printf("%.2f\n", media);                     //> Duas casas decimais, arredondadas.
    return 0;
}
`,
      exp: 'Havia dois bugs juntos: a divisão inteira e a variável `int`. Consertar só um não basta, por isso teste cada hipótese separadamente.',
    },
    {
      tipo: 'programa',
      p: 'Conserte o programa. Ele lê `n` (pelo menos 1) e depois `n` inteiros, e deveria imprimir o **maior**. Funciona com positivos, mas erra quando todos são negativos.',
      exemplos: 2,
      inicial: String.raw`
#include <stdio.h>

int main(void) {
    int n, x;
    scanf("%d", &n);
    int maior = 0;
    for (int i = 0; i < n; i++) {
        scanf("%d", &x);
        if (x > maior) {
            maior = x;
        }
    }
    printf("%d\n", maior);
    return 0;
}
`,
      testes: [
        { entrada: '4\n1 7 3 7\n', saida: '7\n' },
        { entrada: '3\n-5 -2 -9\n', saida: '-2\n' },
        { entrada: '1\n-1\n', saida: '-1\n' },
        { entrada: '5\n0 0 0 0 0\n', saida: '0\n' },
      ],
      dicas: [
        'Com `-5 -2 -9`, nenhum número passa do 0 inicial. O problema é o valor de partida de `maior`.',
        'Comece `maior` com o **primeiro número lido** e compare só os demais.',
      ],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    int n, x, maior;
    if (scanf("%d", &n) != 1 || n < 1) {
        return 1;
    }
    scanf("%d", &maior);              //> O primeiro número é, por enquanto, o maior.
    for (int i = 1; i < n; i++) {     //> Começa em 1: o primeiro já foi lido.
        scanf("%d", &x);
        if (x > maior) {
            maior = x;
        }
    }
    printf("%d\n", maior);
    return 0;
}
`,
      exp: 'Começar o “maior” em 0 supõe que existe algum número acima de 0. Outra saída correta é começar com `INT_MIN` (de `<limits.h>`).',
    },
    {
      tipo: 'programa',
      p: 'Conserte o programa. Ele lê inteiros até aparecer um `0` e deveria imprimir **quantos pares** foram lidos (o 0 final não conta). Mas sempre mostra 1.',
      exemplos: 2,
      inicial: String.raw`
#include <stdio.h>

int main(void) {
    int x, pares = 0;
    while (scanf("%d", &x) == 1 && x != 0); {
        if (x % 2 == 0) {
            pares++;
        }
    }
    printf("%d\n", pares);
    return 0;
}
`,
      testes: [
        { entrada: '1 2 3 4 0\n', saida: '2\n' },
        { entrada: '0\n', saida: '0\n' },
        { entrada: '-2 -3 6 0\n', saida: '2\n' },
        { entrada: '7 9 0\n', saida: '0\n' },
      ],
      dicas: [
        'Faça o teste de mesa com a entrada `0`: quantas vezes o bloco entre chaves executa?',
        'Olhe com atenção o fim da linha do `while`. Há um caractere sobrando.',
      ],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    int x, pares = 0;
    while (scanf("%d", &x) == 1 && x != 0) {    //> Sem o «;» depois do parêntese: as chaves viram o corpo do laço.
        if (x % 2 == 0) {
            pares++;
        }
    }
    printf("%d\n", pares);
    return 0;
}
`,
      exp: 'O `;` depois do `while (...)` era um corpo vazio. O laço lia tudo sem fazer nada, e as chaves rodavam **uma vez** depois, com `x` valendo 0 (par). A indentação enganava.',
    },
  ],
  flashcards: [
    ['O que é um bug?', 'A diferença entre o que você acha que o programa faz e o que ele faz.'],
    ['Os quatro tipos de erro?', 'Compilação, ligação, execução e lógica.'],
    ['Como reconhecer um erro de ligação?', '`undefined reference to ...`, citando `ld`, sem número de linha.'],
    ['`undefined reference to WinMain` quer dizer o quê?', 'Não há função chamada exatamente `main` (ex.: escreveu `Main`).'],
    ['Vários erros do gcc: qual corrigir?', 'O primeiro. Os outros podem ser consequência dele.'],
    ['Opção do gcc que transforma avisos em erros?', '`-Werror`'],
    ['Código `0xC0000005` (-1073741819)?', 'Acesso inválido à memória: ponteiro NULL ou lixo, índice fora do array, uso após `free`.'],
    ['Código `0xC0000094`?', 'Divisão inteira por zero.'],
    ['Por que a saída do `printf` some quando o programa quebra?', 'Ela fica num buffer não enviado. Use `fprintf(stderr, ...)`.'],
    ['O que `-DNDEBUG` faz com os asserts?', 'Remove todos, inclusive o que estiver dentro deles.'],
    ['gdb: `next` x `step`?', '`next` executa a linha inteira; `step` entra na função chamada.'],
    ['gdb: como ver a pilha de chamadas?', '`bt` (backtrace).'],
  ],
  termos: [
    ['Bug', 'Defeito: o programa faz algo diferente do que o programador pretendia.'],
    ['Depuração (debugging)', 'Encontrar a causa de um bug e corrigi-la.'],
    ['Erro de ligação', 'O ligador não achou (ou achou duas vezes) uma função ou variável usada.'],
    ['Erro de execução', 'Falha com o programa rodando, como acessar memória inválida (falha de segmentação) ou dividir por zero.'],
    ['Erro de lógica', 'O programa roda até o fim, mas dá resultado errado.'],
    ['Código de saída', 'Número que o programa devolve ao terminar: 0 é sucesso; outros valores indicam erro.'],
    ['stderr', 'Saída de erros. Não usa buffer, por isso é a preferida para mensagens de depuração.'],
    ['assert', 'Macro de `<assert.h>` que para o programa se uma condição tida como sempre verdadeira for falsa.'],
    ['Depurador', 'Programa que pausa outro, executa passo a passo e mostra variáveis. Ex.: gdb.'],
    ['Breakpoint', 'Ponto de parada: linha ou função onde o depurador pausa a execução.'],
  ],
});
