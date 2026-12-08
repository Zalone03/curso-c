CURSO.modulo({
  id: 'm01',
  num: 1,
  titulo: 'O que é programar, e por que C',
  resumo: 'O que é um programa, o que acontece dentro do computador quando ele roda, e por que o C mostra tudo isso.',
  tempo: 15,
  objetivos: [
    'Diferenciar **algoritmo** de **programa**',
    'Saber o papel de CPU, RAM, disco, entrada e saída',
    'Entender bits, bytes e endereços de memória',
    'Saber o que é compilar e de onde veio o C',
  ],
  secoes: [
    {
      titulo: 'Receita ao pé da letra',
      blocos: [
        ['p', 'Peça a um robô: “bata os ovos”. Ele bate **com casca**, porque ninguém mandou quebrar. O computador é esse robô: rapidíssimo, obediente e sem nenhum bom senso.'],
        ['p', 'Um **algoritmo** é uma receita: passos **precisos**, numa **ordem** que importa, que **terminam**. Um **programa** é esse algoritmo escrito numa linguagem que o computador executa. O maior de três números:'],
        ['passos', [
          'Leia `a`, `b` e `c`.',
          'Guarde `a` como o maior até agora.',
          'Se `b` for maior que ele, guarde `b`.',
          'Se `c` for maior que ele, guarde `c`.',
          'Mostre o maior.',
        ]],
        ['checagem', {
          p: 'Qual destas instruções serve como passo de um algoritmo?',
          op: ['“Arrume a lista do jeito certo.”', '“Some 1 ao contador.”', '“Faça o melhor para o usuário.”', '“Resolva rápido.”'],
          c: 1,
          exp: '“Some 1 ao contador” só tem um jeito de ser executado. As outras dependem de interpretação, e o computador não interpreta.',
        }],
      ],
    },
    {
      titulo: 'O computador por dentro',
      blocos: [
        ['p', 'Dois cliques em `jogo.exe` e quatro peças entram em ação:'],
        ['fluxo', [['Disco', 'guarda o jogo.exe'], ['RAM', 'o Windows copia o programa para cá'], ['CPU', 'executa as instruções, bilhões por segundo'], ['Tela', 'mostra o resultado']]],
        ['tabela', {
          cab: ['Peça', 'O que faz', 'Na cozinha'],
          linhas: [
            ['**CPU**', 'Executa instruções: contas, comparações, cópias', 'O cozinheiro'],
            ['**RAM**', 'Guarda o programa **enquanto roda**. Rápida e volátil: desligou, apagou', 'A bancada'],
            ['**Disco**', 'Guarda arquivos de forma **permanente**', 'A despensa'],
            ['**Entrada e saída**', 'Teclado e rede trazem dados; tela e som levam resultados', 'Ingredientes e prato servido'],
          ],
        }],
        ['p', 'A RAM é uma rua com bilhões de casinhas. Cada uma guarda **1 byte** e tem um número na porta: o **endereço**.'],
        ['memoria', {
          titulo: 'Cinco bytes da memória, com seus endereços',
          celulas: [
            { nome: 'byte', valor: '72', end: '1000' },
            { nome: 'byte', valor: '105', end: '1001' },
            { nome: 'byte', valor: '33', end: '1002' },
            { nome: 'byte', valor: '0', end: '1003' },
            { nome: 'byte', valor: '255', end: '1004', dest: true },
          ],
          nota: 'Cada casinha guarda só um número. O sentido depende do programa: lidos como letras, 72, 105 e 33 formam “Hi!”.',
        }],
        ['nota', 'Endereços reais são números enormes, como `0x7ffe3a4c`. Em C você pode usá-los diretamente: são os **ponteiros** do [[m11]]. Esse acesso direto é o que deixa o C poderoso, e perigoso.'],
        ['checagem', {
          p: 'Um programa está rodando. Onde ficam as instruções e os dados dele naquele momento?',
          op: ['No disco', 'Na memória RAM', 'Na tela', 'No teclado'],
          c: 1,
          exp: 'Para rodar, o programa é copiado do disco para a **RAM**, que é bem mais rápida. O disco só guarda o arquivo.',
        }],
      ],
    },
    {
      titulo: 'Tudo é número',
      blocos: [
        ['p', 'Texto, foto, música: lá dentro tudo vira número em **binário**, só 0 e 1. Um **bit** é um 0 ou 1. Um **byte** são 8 bits: 256 combinações, de **0 a 255**. Até letras são números, pela tabela **ASCII**:'],
        ['codigo', {
          arquivo: 'tudo_e_numero.c',
          fonte: String.raw`
#include <stdio.h>                            //> Traz o «printf». O Módulo 02 explica cada detalhe.

int main(void) {
    printf("A letra A vale %d\n", 'A');       //> «%d» mostra um número. Passamos a letra A: sai o código dela, 65.
    printf("O numero 66 e a letra %c\n", 66); //> «%c» faz o contrário: mostra o número 66 como letra.
    printf("Um byte vai de 0 a %d\n", 255);   //> O maior valor que cabe em 8 bits.
    return 0;
}
`,
          saida: 'A letra A vale 65\nO numero 66 e a letra B\nUm byte vai de 0 a 255',
        }],
        ['tabela', {
          cab: ['Bits', 'Combinações', 'Onde aparece'],
          linhas: [
            ['8 (1 byte)', '256', 'uma letra (`char`)'],
            ['16 (2 bytes)', '65.536', 'um `short`'],
            ['32 (4 bytes)', '≈ 4,3 bilhões', 'um `int`'],
            ['64 (8 bytes)', '≈ 18 quintilhões', 'um `long long`, um endereço'],
          ],
        }],
        ['nota', 'Cada bit a mais dobra as combinações. E por que um pendrive “de 64 GB” mostra uns 59 GB no Windows? O fabricante conta 1 GB como 1 bilhão de bytes; o Windows, como 1.024 × 1.024 × 1.024.'],
        ['checagem', {
          p: 'Quantos valores diferentes cabem em 1 byte?',
          op: ['8', '255', '256', '1.024'],
          c: 2,
          exp: 'Cada bit dobra as possibilidades: 2⁸ = **256**, de 0 a 255. O 255 é o maior valor, não a quantidade: o zero também conta.',
        }],
      ],
    },
    {
      titulo: 'Da máquina até o C',
      blocos: [
        ['p', 'A CPU só entende **linguagem de máquina**: bytes. Ninguém quer escrever assim, então existem linguagens legíveis e programas que as traduzem. A mesma soma em quatro níveis:'],
        ['tabela', {
          cab: ['Nível', '“Some a e b e devolva”', 'Quem traduz'],
          linhas: [
            ['Máquina', '`8d 04 11 c3`', 'ninguém: a CPU executa direto'],
            ['Assembly', '`lea eax, [rcx+rdx]` e `ret`', 'um **montador**'],
            ['C', '`return a + b;`', 'um **compilador**, como o gcc'],
            ['Python', '`return a + b`', 'um **interpretador**, durante a execução'],
          ],
        }],
        ['p', 'Esses bytes não são inventados: o gcc do seu PC gerou isso. Assembly é **baixo nível**, colado na máquina. Python é **alto nível**, esconde a máquina. O C fica no meio: legível, mas mexe direto em bytes e endereços.'],
        ['tabela', {
          cab: ['', 'C (compilada)', 'Python (interpretada)'],
          linhas: [
            ['Traduz quando', 'Antes de rodar, tudo de uma vez', 'Enquanto roda, trecho a trecho'],
            ['Você entrega', 'O `.exe`, que roda sozinho', 'O código e o interpretador instalado'],
            ['Velocidade', 'Muito rápida', 'Bem mais lenta em contas pesadas'],
            ['Erro de digitação', 'Aparece **antes** de rodar', 'Só quando aquela linha roda'],
          ],
        }],
        ['nota', 'Quer ver o assembly do seu código? `gcc -O1 -S -masm=intel soma.c` gera o arquivo `soma.s` ([[m16]]). Curiosidade: o interpretador Python mais usado, o CPython, é escrito em C.'],
        ['checagem', {
          p: 'Você compilou `jogo.c` no Windows e gerou `jogo.exe`. Do que seu amigo precisa para jogar no PC dele, também Windows?',
          op: ['Instalar o gcc', 'Ter o arquivo jogo.c', 'Só o arquivo jogo.exe', 'Instalar o Python'],
          c: 2,
          exp: 'O `.exe` já está em linguagem de máquina: roda sozinho. Para Linux ou Mac, porém, seria preciso compilar o `.c` de novo lá.',
        }],
      ],
    },
    {
      titulo: 'De onde veio o C',
      blocos: [
        ['p', '**1972**, laboratórios Bell, Estados Unidos. **Dennis Ritchie** cria o C para reescrever o sistema **Unix**. Deu tão certo que o Unix passou a rodar em outras máquinas só recompilando o código.'],
        ['p', 'Mais de 50 anos depois, o C segue em toda parte, quase sempre invisível:'],
        ['lista', [
          'No núcleo do **Linux** (e de todo Android) e em partes do Windows e do macOS.',
          'No **Git**, no **SQLite** e no interpretador do **Python**.',
          'Em **microcontroladores**: micro-ondas, carros, aparelhos médicos, Arduino.',
        ]],
        ['p', 'Por que aprender? O C mostra o que as outras linguagens escondem: memória, endereços, bytes. E a sintaxe dele vive em C++, Java, C# e JavaScript.'],
        ['atencao', 'O C **não te protege**: não confere limites de listas, não libera memória sozinho e deixa ler qualquer endereço. É poder e velocidade, com bugs graves quando se erra ([[m13]], [[m19]]).'],
        ['nota', 'O C tem um **padrão oficial**, revisado de tempos em tempos: C89, C99, C11, **C17** (o deste curso, `-std=c17`) e C23. As versões novas mudam pouco; quando o C23 for diferente, o curso avisa.'],
        ['checagem', {
          p: 'Qual destas afirmações sobre o C é verdadeira?',
          op: ['Foi criado nos anos 2010', 'Verifica sozinho se você acessou memória inválida', 'Está no núcleo do Linux e em microcontroladores', 'Só funciona no Windows'],
          c: 2,
          exp: 'O C nasceu por volta de 1972, roda em quase todo processador e não verifica a memória por você. Está no Linux, no Git, no SQLite e em muito mais.',
        }],
      ],
    },
    {
      titulo: 'Editar, compilar, executar',
      blocos: [
        ['fluxo', [['1. Editar', 'escrever o código no arquivo .c'], ['2. Compilar', 'o gcc traduz e aponta erros'], ['3. Executar', 'rodar o .exe'], ['4. Conferir', 'deu o esperado? se não, volte ao 1']]],
        ['p', 'Esse ciclo se repete centenas de vezes por dia. Aqui, o botão **Rodar** faz as etapas 2 e 3 juntas. Rode, clique em **Editar no laboratório**, troque o texto entre aspas e rode de novo:'],
        ['codigo', {
          arquivo: 'primeiro.c',
          fonte: String.raw`
#include <stdio.h>                               //> Traz o «printf».

int main(void) {                                 //> A execução começa aqui.
    printf("Meu primeiro contato com C!\n");     //> Escreve o texto. O «\n» pula para a linha de baixo.
    return 0;                                    //> Avisa ao sistema: deu tudo certo.
}
`,
          saida: 'Meu primeiro contato com C!',
        }],
        ['nota', 'Por dentro, compilar tem quatro etapas: **pré-processar** (as linhas com `#`), **compilar** (C vira assembly), **montar** (assembly vira máquina) e **ligar** (junta seu código com o do `printf`). Detalhes no [[m16]].'],
      ],
    },
  ],
  resumoFinal: [
    '**Algoritmo** é a receita precisa; **programa** é a receita escrita numa linguagem.',
    'O computador segue tudo **ao pé da letra**, na ordem.',
    '**CPU** executa; **RAM** guarda o que está rodando; **disco** guarda para sempre.',
    'Memória são bytes com **endereço**. 1 byte = 8 bits = 0 a 255.',
    'Tudo é número, até letras: `A` = 65 na tabela ASCII.',
    'C é **compilado**: o gcc gera um `.exe` antes de rodar. Ciclo: editar, compilar, executar.',
  ],
  exercicios: [
    {
      tipo: 'erro',
      p: 'Este algoritmo deveria **trocar** o conteúdo dos copos A e B. Um passo está errado. Qual?',
      codigo: String.raw`
1. Pegue um copo vazio C
2. Despeje o conteudo de A em C
3. Despeje o conteudo de A em B
4. Despeje o conteudo de C em B
`,
      linha: 3,
      exp: 'Depois do passo 2, A está vazio. O certo: 3. despeje B em A; 4. despeje C em B. Guarde a ideia do copo auxiliar: é assim que se troca o valor de duas variáveis.',
    },
    {
      tipo: 'quiz',
      p: 'Você salvou um trabalho e depois a energia acabou. O que se perdeu?',
      op: ['O que estava só na RAM; o salvo no disco ficou', 'Tudo o que estava no disco', 'Nada se perde nunca', 'Nada, a CPU guardou uma cópia'],
      c: 0,
      exp: 'A RAM é volátil: sem energia, apaga. O disco é permanente. “Salvar” é justamente copiar da RAM para o disco.',
    },
    {
      tipo: 'quiz',
      p: 'Por que dizemos que C é uma linguagem **compilada**?',
      op: ['Porque precisa de internet para rodar', 'Porque é traduzido inteiro para máquina **antes** de rodar', 'Porque é traduzido linha a linha enquanto roda', 'Porque o programa fica compactado'],
      c: 1,
      exp: 'O gcc gera um executável em linguagem de máquina. Linguagens interpretadas, como Python, traduzem durante a execução.',
    },
    {
      tipo: 'quiz',
      p: 'Quem criou o C, e para quê?',
      op: ['Bill Gates, para o Windows', 'Dennis Ritchie, nos Bell Labs, para reescrever o Unix', 'Guido van Rossum, para ensinar programação', 'Linus Torvalds, para o Linux'],
      c: 1,
      exp: 'Dennis Ritchie criou o C por volta de 1972 para reescrever o Unix. O Linux veio bem depois, em 1991, e é escrito em C.',
    },
    {
      tipo: 'saida',
      p: 'O `%d` dentro das aspas é trocado pelo número que vem depois da vírgula. Qual é a saída?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    printf("Um byte tem %d bits\n", 8);
    printf("e guarda %d valores\n", 2 * 2 * 2 * 2 * 2 * 2 * 2 * 2);
    return 0;
}
`,
      resposta: 'Um byte tem 8 bits\ne guarda 256 valores',
      exp: 'O computador calcula 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 = 256 e põe o resultado no lugar do `%d`. Cada `\\n` pula uma linha.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete para que o programa mostre `C nasceu em 1972`. A execução começa numa função de nome fixo, e o ano é um número.',
      codigo: String.raw`
#include <stdio.h>

int [[1]](void) {
    printf("C nasceu em %d\n", [[2]]);
    return 0;
}
`,
      respostas: [['main'], ['1972']],
      saida: 'C nasceu em 1972',
      exp: '`main` é o nome obrigatório da função onde o programa começa. O número `1972` entra no lugar do `%d`.',
    },
    {
      tipo: 'programa',
      p: 'Mude o programa para que ele mostre exatamente:\n\n`Olá, C!`\n\nTroque só o texto entre as aspas (mantenha o `\\n` no final).',
      inicial: String.raw`
#include <stdio.h>

int main(void) {
    printf("Troque este texto\n");
    return 0;
}
`,
      testes: [{ entrada: '', saida: 'Olá, C!\n' }],
      dicas: ['Só o que está entre as aspas aparece na tela.', 'A linha fica: `printf("Olá, C!\\n");`'],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    printf("Olá, C!\n");   //> O texto entre aspas é exatamente o que aparece. O «\n» pula a linha no fim.
    return 0;
}
`,
      exp: 'Esse é o ciclo na prática: você mudou o código, o gcc recompilou e a saída mudou.',
    },
    {
      tipo: 'programa',
      p: 'Mostre as três peças principais do computador, uma por linha, exatamente assim (sem acentos):\n\n`CPU: executa instrucoes`\n`RAM: guarda o programa rodando`\n`Disco: guarda arquivos`',
      inicial: String.raw`
#include <stdio.h>

int main(void) {
    printf("CPU: executa instrucoes\n");

    return 0;
}
`,
      testes: [{ entrada: '', saida: 'CPU: executa instrucoes\nRAM: guarda o programa rodando\nDisco: guarda arquivos\n' }],
      dicas: ['Copie a linha do `printf` que já existe e mude só o texto.', 'São três `printf`, cada um com `\\n` no final.'],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    printf("CPU: executa instrucoes\n");          //> Primeira linha.
    printf("RAM: guarda o programa rodando\n");   //> Mesma estrutura, outro texto.
    printf("Disco: guarda arquivos\n");           //> Terceira linha.
    return 0;
}
`,
      exp: 'Um `printf` por linha deixa o código fácil de ler e de mudar. As instruções rodam de cima para baixo.',
    },
  ],
  flashcards: [
    ['O que é um algoritmo?', 'Uma sequência finita de passos precisos, em ordem, que resolve um problema.'],
    ['Algoritmo vs programa?', 'Programa é um algoritmo escrito numa linguagem que o computador executa.'],
    ['O que faz a CPU?', 'Executa as instruções do programa, uma após a outra, bilhões por segundo.'],
    ['RAM vs disco?', 'RAM: rápida e volátil, usada enquanto o programa roda. Disco: mais lento e permanente.'],
    ['O que é um endereço de memória?', 'O número da posição (byte) da memória onde um dado está.'],
    ['Quantos bits tem um byte? Que valores guarda?', '8 bits; 256 combinações, de 0 a 255.'],
    ['Por que o computador usa binário?', 'Circuitos têm dois estados fáceis de distinguir: com e sem corrente (1 e 0).'],
    ['Quanto vale `A` na tabela ASCII?', '65 (e `a` minúsculo é 97).'],
    ['Compilada vs interpretada?', 'Compilada: traduzida inteira antes de rodar, gera executável (C). Interpretada: traduzida enquanto roda (Python).'],
    ['Quem criou o C, quando e para quê?', 'Dennis Ritchie, Bell Labs, por volta de 1972, para reescrever o Unix.'],
    ['Qual padrão de C este curso usa?', 'C17 (`-std=c17`).'],
    ['O C verifica se você acessou memória inválida?', 'Não. O cuidado é do programador.'],
  ],
  termos: [
    ['Algoritmo', 'Sequência finita de passos precisos, em ordem, que resolve um problema.'],
    ['CPU', 'Processador: executa as instruções dos programas.'],
    ['Memória RAM', 'Memória rápida e volátil que guarda os programas em execução e seus dados.'],
    ['Endereço de memória', 'Número que identifica a posição de cada byte na memória.'],
    ['Bit', 'Dígito binário: a menor unidade de informação, vale 0 ou 1.'],
    ['Byte', 'Grupo de 8 bits; guarda um valor de 0 a 255.'],
    ['ASCII', 'Tabela que associa números a caracteres: `A` = 65, `a` = 97, espaço = 32.'],
    ['Linguagem de máquina', 'Instruções em forma de bytes, executadas diretamente pela CPU.'],
    ['Assembly', 'Linguagem de baixo nível que dá nomes legíveis às instruções da máquina, como `add` e `ret`.'],
    ['Linguagem compilada', 'Linguagem traduzida inteira para linguagem de máquina antes de rodar, como o C.'],
  ],
});
