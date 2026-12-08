CURSO.modulo({
  id: 'm02',
  num: 2,
  titulo: 'Seu primeiro programa',
  resumo: 'Escreva, compile e rode um programa em C, entendendo cada caractere dele.',
  tempo: 20,
  objetivos: [
    'Explicar cada linha do “Olá, mundo”',
    'Compilar e rodar no terminal com o gcc',
    'Ler uma mensagem de erro do compilador',
    'Usar `printf`, sequências de escape e comentários',
  ],
  secoes: [
    {
      titulo: 'O programa mais famoso do mundo',
      blocos: [
        ['p', 'Quase todo programador começou com estas 6 linhas, publicadas em 1978 pelo próprio criador do C. Cada uma tem um motivo:'],
        ['codigo', {
          arquivo: 'ola.c',
          fonte: String.raw`
#include <stdio.h>              //> Traz o «printf» (*standard input/output*). Sem isso o compilador não conhece essa função.

int main(void) {                //> O programa começa aqui. Sempre. «int»: devolve um inteiro. «(void)»: não recebe nada.
    printf("Olá, mundo!\n");    //> Escreve o texto. «\n» pula linha. O «;» encerra a instrução.
    return 0;                   //> Devolve 0 ao sistema: “terminei sem erro”.
}                               //> Fecha o bloco que a «{» abriu.
`,
          saida: 'Olá, mundo!',
        }],
        ['checagem', {
          p: 'Qual é a **primeira instrução executada**?',
          op: ['`#include <stdio.h>`', '`int main(void) {`', '`printf(...)`', '`return 0;`'],
          c: 2,
          exp: 'O `#include` age antes de compilar e o `main` só marca o início. A primeira instrução de verdade é o `printf`.',
        }],
      ],
    },
    {
      titulo: 'Cada símbolo tem um motivo',
      blocos: [
        ['tabela', {
          cab: ['Símbolo', 'Para que serve'],
          linhas: [
            ['`#`', 'Ordem para o **pré-processador**, que age antes de compilar'],
            ['`< >`', 'Envolvem um arquivo da biblioteca, como `<stdio.h>`'],
            ['`( )`', 'Depois de um nome, indicam uma **função**'],
            ['`{ }`', 'Abrem e fecham um **bloco** de código'],
            ['`" "`', 'Envolvem um **texto** (em C, *string*)'],
            ['`;`', 'Termina uma instrução, como o ponto termina a frase'],
          ],
        }],
        ['p', 'C diferencia maiúsculas de minúsculas: `printf` existe, `Printf` não. Já espaços e quebras de linha fora das aspas não importam. Isto funciona igual:'],
        ['codigo', {
          arquivo: 'feio.c',
          fonte: String.raw`
#include <stdio.h>
int main(void){printf("Olá, mundo!\n");return 0;}     //> Roda, mas ninguém consegue ler. O compilador não liga para espaços; pessoas ligam.
`,
          saida: 'Olá, mundo!',
        }],
        ['regra', 'Recue com 4 espaços tudo que estiver dentro de `{ }`. Bate o olho e você vê o que pertence a cada bloco.'],
      ],
    },
    {
      titulo: 'Do texto ao executável',
      blocos: [
        ['p', 'A CPU não entende C, só linguagem de máquina. Quem traduz é o **compilador**. O do seu PC se chama **gcc**.'],
        ['fluxo', [['ola.c', 'o texto que você escreve'], ['gcc', 'traduz e confere'], ['ola.exe', 'linguagem de máquina'], ['execução', 'o Windows roda o .exe']]],
        ['p', 'Fora da plataforma: salve `ola.c`, abra o **PowerShell** na pasta (digite `powershell` na barra de endereço do Explorador) e rode:'],
        ['terminal', String.raw`
> gcc -Wall -Wextra -std=c17 ola.c -o ola.exe
> .\ola.exe
Olá, mundo!`],
        ['tabela', {
          cab: ['Parte', 'Significa'],
          linhas: [
            ['`-Wall -Wextra`', 'Liga os avisos sobre código suspeito. Use sempre'],
            ['`-std=c17`', 'Usa o padrão C17, como a plataforma'],
            ['`-o ola.exe`', 'Nome do executável (sem isso, vira `a.exe`)'],
            ['`.\\ola.exe`', 'Roda o programa que está nesta pasta'],
          ],
        }],
        ['atencao', 'Mudou o `.c`? **Compile de novo.** Senão você roda o `.exe` velho e não entende por que nada mudou.'],
        ['nota', 'Apareceu `OlÃ¡` em vez de `Olá`? O terminal está usando outra codificação. Rode `chcp 65001` antes, ou evite acentos no `printf`. Na plataforma isso não acontece.'],
      ],
    },
    {
      titulo: 'Lendo o erro do compilador',
      blocos: [
        ['p', 'Erro de compilação é rotina, até para quem programa há anos. A diferença é saber ler. Aqui falta o `;` da linha 4. Clique em **Rodar** e veja:'],
        ['codigo', {
          arquivo: 'ola.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    printf("Olá, mundo!\n")     //> Faltou o «;».
    return 0;                   //> O gcc só percebe a falta quando chega aqui.
}
`,
          erroCompilacao: true,
        }],
        ['terminal', String.raw`
> gcc -Wall -Wextra -std=c17 ola.c -o ola.exe
ola.c: In function 'main':
ola.c:4:28: error: expected ';' before 'return'
    4 |     printf("Olá, mundo!\n")
      |                            ^
      |                            ;
    5 |     return 0;
      |     ~~~~~~`],
        ['passos', [
          '`ola.c:4:28`: **arquivo:linha:coluna**. Linha 4, coluna 28.',
          '`error`: o programa **não** foi criado. Um `warning` (aviso) cria, mas desconfia de algo.',
          '`expected \';\' before \'return\'`: “esperava `;` antes do `return`”. O `^` aponta o lugar.',
        ]],
        ['regra', 'Corrija o **primeiro** erro e compile de novo. Um único erro pode gerar uma cascata de mensagens falsas logo abaixo.'],
        ['checagem', {
          p: 'O gcc mostrou `notas.c:12:9: error: \'media\' undeclared`. Onde está o problema?',
          op: ['Linha 9, coluna 12', 'Linha 12, coluna 9', 'Na 12ª função do arquivo', 'Em 9 linhas diferentes'],
          c: 1,
          exp: 'O formato é sempre **arquivo:linha:coluna**: linha 12, coluna 9. “undeclared” quer dizer que o nome `media` não foi declarado.',
        }],
      ],
    },
    {
      titulo: 'Comentários: notas para humanos',
      blocos: [
        ['p', 'O compilador **ignora** comentários. Eles existem para quem lê o código, inclusive você daqui a três meses:'],
        ['codigo', {
          arquivo: 'comentarios.c',
          fonte: String.raw`
#include <stdio.h>

/* Comentário de bloco:                 //> Tudo entre «/*» e «*/» é ignorado, mesmo em várias linhas.
   pode ocupar várias linhas. */

int main(void) {
    // Comentário de linha                 //> «//» transforma o resto da linha em comentário.
    printf("Só isto aparece.\n");       // vale no fim da linha   //> O código roda; o comentário, não.
    // printf("Desligado.\n");             //> Comentar uma linha a desliga sem apagar.
    return 0;
}
`,
          saida: 'Só isto aparece.',
        }],
        ['dica', 'Comente o **porquê**, não o **o quê**. `// soma 1 em x` não ajuda ninguém. `// pula o cabeçalho do arquivo` explica uma intenção que o código não mostra.'],
      ],
    },
    {
      titulo: 'printf e os caracteres especiais',
      blocos: [
        ['p', 'O `printf` não pula linha sozinho: o cursor para onde o texto acabou. Para isso e para símbolos especiais existem as **sequências de escape**, que começam com `\\`:'],
        ['codigo', {
          arquivo: 'escapes.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    printf("Linha 1");            //> Sem «\n»: o cursor fica parado logo depois do «1».
    printf("Linha 2\n");          //> Por isso este texto gruda no anterior.
    printf("A\tB\tC\n");          //> «\t» é a tabulação: pula para a próxima coluna. Bom para alinhar.
    printf("Ela disse \"oi\"\n"); //> Uma aspa solta fecharia o texto. «\"» mostra a aspa.
    printf("Barra: \\\n");        //> «\\» mostra UMA barra invertida. Depois vem o «\n».
    printf("100%%\n");            //> «%» é especial no printf (Módulo 04). «%%» mostra o símbolo.
    return 0;
}
`,
          saida: 'Linha 1Linha 2\nA\tB\tC\nEla disse "oi"\nBarra: \\\n100%',
        }],
        ['nota', 'Mais um escape que você vai encontrar: `\\0`, o caractere nulo, que marca o fim de toda string ([[m10]]). Caminhos do Windows dentro de aspas também precisam de barra dupla: `"C:\\\\pasta"`.'],
        ['checagem', {
          p: 'O que este trecho mostra na tela?',
          codigo: String.raw`
printf("Oi");
printf("Tchau\n");
`,
          op: ['Oi (pula linha) Tchau', 'OiTchau', 'Oi Tchau', 'Oi\\nTchau'],
          c: 1,
          exp: 'Sem `\\n` no primeiro `printf`, o cursor fica logo depois do “Oi” e o “Tchau” sai colado. Espaço só aparece se estiver dentro das aspas.',
        }],
      ],
    },
  ],
  resumoFinal: [
    'Todo programa C começa a executar na função `main`.',
    '`#include <stdio.h>` traz o `printf`. Toda instrução termina com `;`.',
    '`return 0;` no `main` significa “terminou com sucesso”.',
    'Compile com `gcc -Wall -Wextra -std=c17 ola.c -o ola.exe`. Mudou o código? Compile de novo.',
    'Erro do gcc: **arquivo:linha:coluna**. Corrija sempre o primeiro.',
    '`printf` não pula linha sozinho: use `\\n`. Outros escapes: `\\"`, `\\\\` e `%%`.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'O que acontece se você apagar `#include <stdio.h>` de um programa que usa `printf`?',
      op: ['Nada, funciona igual', 'O compilador não conhece `printf` e dá erro', 'Roda, mas não mostra nada', 'O `printf` vira comentário'],
      c: 1,
      exp: 'É o `stdio.h` que apresenta o `printf` ao compilador. Sem ele, o gcc dá erro de “implicit declaration of function”.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete o programa para que ele mostre `Oi` na tela.',
      codigo: String.raw`
#[[1]] <stdio.h>

int [[2]](void) {
    printf("Oi\n")[[3]]
    return [[4]];
}
`,
      respostas: [['include'], ['main'], [';'], ['0']],
      saida: 'Oi',
      exp: '`#include` traz o `stdio.h`; `main` é onde o programa começa; `;` termina a instrução; `return 0` indica sucesso.',
    },
    {
      tipo: 'erro',
      p: 'Este programa não compila. Em qual linha está o erro?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    Printf("Bom dia!\n");
    return 0;
}
`,
      linha: 4,
      exp: 'C diferencia maiúsculas: a função é `printf`, com p minúsculo. O gcc até sugere: `did you mean \'printf\'?`',
    },
    {
      tipo: 'erro',
      p: 'Este também tem um erro. Onde?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    printf("Linha de cima\n");
    printf("Linha de baixo\n);
    return 0;
}
`,
      linha: 5,
      exp: 'Faltou fechar as aspas: depois do `\\n` vem `)` sem o `"`. O gcc avisa: `missing terminating " character`.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata? Atenção às sequências de escape.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    printf("\"C\"\n");
    printf("50%%\n");
    printf("a\\b\n");
    return 0;
}
`,
      resposta: '"C"\n50%\na\\b',
      exp: '`\\"` vira aspa, `%%` vira `%` e `\\\\` vira uma barra só. Resultado: `"C"`, `50%` e `a\\b`.',
    },
    {
      tipo: 'quiz',
      p: 'Você editou `ola.c`, salvou e rodou `.\\ola.exe`, mas aparece o texto antigo. Por quê?',
      op: ['O Windows guardou um cache', 'Faltou compilar: o .exe ainda é o antigo', 'O gcc está com defeito', 'O printf demora para atualizar'],
      c: 1,
      exp: 'O `.exe` só muda quando você compila de novo. Editar o `.c` não mexe no executável que já existe.',
    },
    {
      tipo: 'programa',
      p: 'Escreva um programa que mostre exatamente estas duas linhas:\n\n`Bom dia!`\n`Estou aprendendo C.`',
      inicial: String.raw`
#include <stdio.h>

int main(void) {

    return 0;
}
`,
      testes: [{ entrada: '', saida: 'Bom dia!\nEstou aprendendo C.\n' }],
      dicas: ['Use um `printf` para cada linha.', 'Não esqueça o `\\n` no fim de cada texto e o `;` no fim de cada instrução.'],
      solucao: String.raw`
#include <stdio.h>                    //> Necessário para usar «printf».

int main(void) {                      //> O programa começa aqui.
    printf("Bom dia!\n");             //> Primeira linha, com «\n» para descer.
    printf("Estou aprendendo C.\n");  //> Segunda linha.
    return 0;                         //> Tudo certo.
}
`,
      exp: 'Um único `printf("Bom dia!\\nEstou aprendendo C.\\n");` daria o mesmo resultado. Dois `printf` são mais fáceis de ler.',
    },
    {
      tipo: 'programa',
      p: 'Desenhe exatamente esta moldura (3 linhas):\n\n`+--------+`\n`| Eu e C |`\n`+--------+`',
      testes: [{ entrada: '', saida: '+--------+\n| Eu e C |\n+--------+\n' }],
      dicas: ['Três `printf`, um por linha, cada um terminando com `\\n`.', 'São 8 traços entre os `+`. Na linha do meio há um espaço depois do primeiro `|` e antes do último.'],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    printf("+--------+\n");   //> «+», 8 traços, «+».
    printf("| Eu e C |\n");   //> «|», «+» e «-» não são especiais no printf: saem como estão.
    printf("+--------+\n");   //> Igual à de cima.
    return 0;
}
`,
      exp: 'Desenho com caracteres treina atenção: um espaço a mais e a saída já não bate.',
    },
  ],
  flashcards: [
    ['Onde um programa C começa a executar?', 'Na função `main`.'],
    ['Para que serve `#include <stdio.h>`?', 'Apresenta ao compilador as funções de entrada e saída, como `printf`.'],
    ['O que significa `return 0;` no `main`?', 'Que o programa terminou com sucesso.'],
    ['Comando para compilar `ola.c` com avisos, padrão C17, gerando `ola.exe`?', '`gcc -Wall -Wextra -std=c17 ola.c -o ola.exe`'],
    ['Como rodar `ola.exe` no PowerShell, na pasta dele?', '`.\\ola.exe`'],
    ['O que é `\\n`?', 'O caractere de nova linha. Dois símbolos no código, um caractere só.'],
    ['Como mostrar `%`, `"` e `\\` com `printf`?', '`%%`, `\\"` e `\\\\`'],
    ['Como ler `ola.c:4:28: error: ...`?', 'Arquivo ola.c, linha 4, coluna 28. `error` impede de gerar o programa; `warning` não.'],
    ['Quais são os dois tipos de comentário em C?', '`// até o fim da linha` e `/* entre estes símbolos */`'],
    ['Mudei o `.c`. O que fazer para o `.exe` mudar?', 'Compilar de novo.'],
    ['Diante de 10 erros do compilador, qual corrigir primeiro?', 'O primeiro. Os outros podem ser consequência dele.'],
  ],
  termos: [
    ['Código-fonte', 'O texto do programa, escrito pelo programador. Fica em arquivos `.c` e `.h`.'],
    ['Compilador', 'Programa que traduz o código-fonte para linguagem de máquina e aponta erros. Aqui, o gcc.'],
    ['Executável', 'Arquivo com o programa já traduzido, pronto para rodar (no Windows, `.exe`).'],
    ['Função', 'Bloco de código com nome que executa uma tarefa. `main` e `printf` são funções.'],
    ['main', 'A função principal: todo programa C começa a executar por ela.'],
    ['Instrução', 'Um comando do programa. Em C, termina com `;`.'],
    ['String', 'Um texto. Em C, escrito entre aspas duplas: `"Olá"`.'],
    ['Sequência de escape', 'Combinação iniciada por `\\` que representa um caractere especial, como `\\n` e `\\t`.'],
    ['Aviso (warning)', 'Mensagem do compilador sobre algo suspeito. O programa é gerado, mas provavelmente há um bug.'],
    ['Comentário', 'Texto no código ignorado pelo compilador, escrito para pessoas: `// ...` ou `/* ... */`.'],
  ],
});
