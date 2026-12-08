CURSO.modulo({
  id: 'm17',
  num: 17,
  titulo: 'Bits, bytes e números por dentro',
  resumo: 'Binário, hexadecimal, negativos, overflow, operadores de bits, ordem dos bytes e por que 0.1 + 0.2 não dá 0.3.',
  tempo: 20,
  objetivos: [
    'Converter números entre decimal, binário e hexadecimal',
    'Explicar complemento de dois e overflow',
    'Ligar, desligar, inverter e testar bits com máscaras',
    'Usar `stdint.h` e comparar números com vírgula do jeito certo',
  ],
  secoes: [
    {
      titulo: 'Tudo vira 0 e 1',
      blocos: [
        ['p', 'Seu nome, uma foto e o número 13 são guardados do mesmo jeito: como fileiras de **bits**, chaves que valem 0 ou 1. Oito bits formam um **byte**, a menor fatia de memória com endereço.'],
        ['tabela', {
          cab: ['Bits', 'Combinações', 'Onde aparece'],
          linhas: [
            ['1', '2', 'verdadeiro ou falso'],
            ['8', '256', 'um byte (`char`)'],
            ['32', '≈ 4,3 bilhões', '`int`'],
            ['64', '≈ 18 quintilhões', '`long long`, ponteiros'],
          ],
        }],
        ['p', 'Cada bit a mais dobra as combinações. No **binário**, cada posição vale o dobro da vizinha da direita. Some as posições que têm 1:'],
        ['tabela', {
          cab: ['Posição', '7', '6', '5', '4', '3', '2', '1', '0'],
          linhas: [
            ['Vale', '128', '64', '32', '16', '8', '4', '2', '1'],
            ['13', '0', '0', '0', '0', '1', '1', '0', '1'],
          ],
        }],
        ['p', '`00001101` = 8 + 4 + 1 = **13**. Para o caminho inverso, quebre o número em potências de 2: 13 = 8 + 4 + 1, então ligam os bits 3, 2 e 0.'],
        ['checagem', {
          p: 'Quanto vale o binário `1011`?',
          op: ['11', '1011', '13', '22'],
          c: 0,
          exp: '8 + 0 + 2 + 1 = 11. Da direita para a esquerda, as posições valem 1, 2, 4 e 8.',
        }],
      ],
    },
    {
      titulo: 'Hexadecimal, octal e letras',
      blocos: [
        ['p', 'Binário fica comprido rápido. Por isso se usa o **hexadecimal** (base 16): dígitos 0 a 9 e A a F. Cada dígito hex vale **exatamente 4 bits**, então um byte cabe em dois: `1111 1010` = `0xFA` = 250.'],
        ['tabela', {
          cab: ['Decimal', 'Binário', 'Hex', 'Decimal', 'Binário', 'Hex'],
          linhas: [
            ['0', '0000', '0', '8', '1000', '8'],
            ['1', '0001', '1', '9', '1001', '9'],
            ['2', '0010', '2', '10', '1010', 'A'],
            ['3', '0011', '3', '11', '1011', 'B'],
            ['4', '0100', '4', '12', '1100', 'C'],
            ['5', '0101', '5', '13', '1101', 'D'],
            ['6', '0110', '6', '14', '1110', 'E'],
            ['7', '0111', '7', '15', '1111', 'F'],
          ],
        }],
        ['codigo', {
          arquivo: 'bases.c',
          fonte: String.raw`
#include <stdio.h>                            //> Traz o «printf».

int main(void) {
    int a = 255;                              //> Decimal, como sempre.
    int b = 0xFF;                             //> Prefixo «0x»: hexadecimal. 15 × 16 + 15 = 255.
    int c = 010;                              //> **Armadilha**: zero à esquerda é **octal** (base 8). Vale 8, não 10.
    printf("%d %d %d\n", a, b, c);            //> «%d» sempre mostra em decimal.
    printf("%x %X %o\n", a, a, a);            //> Hexadecimal minúsculo, maiúsculo e octal.
    printf("%c %d %X\n", 'A', 'A', 'A');      //> Letra também é número: 'A' vale 65 (41 em hex).
    printf("%d\n", '7' - '0');                //> Dígitos são vizinhos na tabela: 55 - 48 = 7.
    return 0;                                 //> Fim, sem erro.
}
`,
          saida: '255 255 8\nff FF 377\nA 65 41\n7',
        }],
        ['p', 'A tabela **ASCII** dá um código de 0 a 127 a cada caractere. Maiúsculas vêm antes das minúsculas:'],
        ['tabela', {
          cab: ['Caractere', 'Decimal', 'Hex'],
          linhas: [
            ['`\'0\'`', '48', '30'],
            ['`\'9\'`', '57', '39'],
            ['`\'A\'`', '65', '41'],
            ['`\'Z\'`', '90', '5A'],
            ['`\'a\'`', '97', '61'],
            ['espaço', '32', '20'],
            ['`\'\\n\'`', '10', '0A'],
          ],
        }],
        ['nota', 'O **octal** (cada dígito vale 3 bits) quase só aparece em permissões do Linux, como `chmod 755`. Literais binários como `0b1010` e o `%b` do `printf` só viraram padrão no C23; o gcc aceita `0b` como extensão. Letras acentuadas não são ASCII: em UTF-8, `ç` ocupa 2 bytes.'],
        ['checagem', {
          p: 'Quanto vale `0x1A` em decimal?',
          op: ['10', '26', '110', '1A não é um número válido'],
          c: 1,
          exp: '1 × 16 + A (10) = 26. Em binário: `0001 1010`.',
        }],
      ],
    },
    {
      titulo: 'Negativos e overflow',
      blocos: [
        ['p', 'Não existe sinal de menos na memória. Para guardar -5, o C usa o **complemento de dois**: pegue o 5, inverta todos os bits e some 1.'],
        ['passos', [
          '5 em 8 bits: `00000101`',
          'Invertendo: `11111010`',
          'Somando 1: `11111011`, que é -5',
        ]],
        ['tabela', {
          cab: ['Bits', 'Sem sinal', 'Com sinal'],
          linhas: [
            ['`00000000`', '0', '0'],
            ['`01111111`', '127', '127, o maior'],
            ['`10000000`', '128', '-128, o menor'],
            ['`11111011`', '251', '-5'],
            ['`11111111`', '255', '-1'],
          ],
        }],
        ['p', 'O bit da esquerda vira **bit de sinal**. E quando a conta passa do limite? Num tipo sem sinal ela **dá a volta**, como um hodômetro velho: 255 + 1 vira 0.'],
        ['codigo', {
          arquivo: 'overflow.c',
          fonte: String.raw`
#include <stdio.h>                            //> Traz o «printf».

int main(void) {
    signed char s = -5;                       //> Na memória: 11111011.
    unsigned char u = (unsigned char)s;       //> Os mesmos bits, lidos sem sinal.
    printf("%d %d\n", s, u);                  //> -5 e 251: mesmos bits, duas leituras.
    unsigned char placar = 255;               //> O maior valor de um byte sem sinal.
    placar++;                                 //> Passa do limite e dá a volta.
    printf("%d\n", placar);                   //> 0
    unsigned int estoque = 0;                 //> Sem sinal: nunca fica negativo.
    estoque--;                                //> 0 - 1 dá a volta para o máximo.
    printf("%u\n", estoque);                  //> 4294967295, não -1.
    return 0;                                 //> Fim, sem erro.
}
`,
          saida: '-5 251\n0\n4294967295',
        }],
        ['atencao', 'Com sinal é outra história: `INT_MAX + 1` é **comportamento indefinido**. Pode parecer dar a volta, mas o compilador tem o direito de supor que isso nunca acontece ([[m19]]).'],
        ['regra', 'Não misture com sinal e sem sinal numa comparação. Em `-1 < 0u`, o -1 vira 4294967295 e o resultado é **falso**. Leve a sério o `-Wsign-compare`.'],
        ['nota', 'Até o C17 o padrão ainda aceitava outras formas de guardar negativos; o C23 passou a exigir complemento de dois, que todo PC moderno já usava. A vantagem: o mesmo circuito soma números com e sem sinal, e 5 + (-5) dá `1 00000000`, com o 1 extra descartado.'],
        ['checagem', {
          p: 'Em 8 bits **com sinal**, quanto vale `11111111`?',
          op: ['255', '-1', '-127', '-255'],
          c: 1,
          exp: 'Invertendo e somando 1 chegamos em `00000001` = 1, então `11111111` é -1. Lido **sem** sinal, seria 255.',
        }],
      ],
    },
    {
      titulo: 'Ligando e desligando bits',
      blocos: [
        ['p', 'Os operadores bit a bit trabalham em cada posição separadamente. Use-os com tipos `unsigned`, longe do bit de sinal.'],
        ['tabela', {
          cab: ['Operador', 'Cada bit vira 1 se', 'Exemplo'],
          linhas: [
            ['`&` (E)', 'os dois forem 1', '`1100 & 1010 = 1000`'],
            ['`|` (OU)', 'algum for 1', '`1100 | 1010 = 1110`'],
            ['`^` (OU exclusivo)', 'forem diferentes', '`1100 ^ 1010 = 0110`'],
            ['`~` (NÃO)', 'era 0: inverte tudo', '`~1100 = 0011`'],
            ['`<<` e `>>`', 'empurram os bits; `<< 1` dobra, `>> 1` divide por 2', '`0011 << 2 = 1100`'],
          ],
        }],
        ['p', 'O truque é a **máscara**: um número com 1 só nos bits que interessam. `1u << n` liga apenas o bit n. Assim dá para guardar várias opções de sim ou não num único inteiro, as **flags**:'],
        ['codigo', {
          arquivo: 'permissoes.c',
          fonte: String.raw`
#include <stdio.h>

#define LER      (1u << 0)                    //> 001: cada permissão ocupa um bit.
#define ESCREVER (1u << 1)                    //> 010
#define EXECUTAR (1u << 2)                    //> 100

void mostra(unsigned int p) {                 //> Testa cada bit com «&» e mostra no estilo do Linux.
    printf("%c%c%c = %u\n", (p & LER) ? 'r' : '-',
           (p & ESCREVER) ? 'w' : '-', (p & EXECUTAR) ? 'x' : '-', p);
}

int main(void) {
    unsigned int perm = LER | ESCREVER;       //> Junta duas flags com «|»: 011.
    mostra(perm);                             //> rw- = 3
    perm |= EXECUTAR;                         //> **Liga** um bit: OU com 1 força o 1.
    mostra(perm);                             //> rwx = 7
    perm &= ~ESCREVER;                        //> **Desliga**: «~ESCREVER» tem tudo 1 menos o bit 1; o E zera só ele.
    mostra(perm);                             //> r-x = 5
    perm ^= LER;                              //> **Inverte**: XOR com 1 troca o bit.
    mostra(perm);                             //> --x = 4
    return 0;
}
`,
          saida: 'rw- = 3\nrwx = 7\nr-x = 5\n--x = 4',
        }],
        ['tabela', {
          cab: ['Para', 'Escreva'],
          linhas: [
            ['ligar o bit n', '`x |= 1u << n;`'],
            ['desligar o bit n', '`x &= ~(1u << n);`'],
            ['inverter o bit n', '`x ^= 1u << n;`'],
            ['testar o bit n', '`(x >> n) & 1u` (dá 0 ou 1)'],
          ],
        }],
        ['atencao', 'Não confunda `&` com `&&`. `2 && 1` vale 1 (os dois são verdadeiros); `2 & 1` vale 0, porque `10 & 01 = 00`.'],
        ['nota', 'Deslocar um número **negativo** para a direita depende do compilador (o gcc copia o bit de sinal). Deslocar por um valor maior ou igual à largura do tipo, como `1u << 32` num unsigned de 32 bits, é comportamento indefinido.'],
        ['checagem', {
          p: 'Qual linha **desliga** o bit 4 de `x`, sem mexer nos outros?',
          op: ['`x &= 1u << 4;`', '`x |= ~(1u << 4);`', '`x &= ~(1u << 4);`', '`x ^= 1u << 4;`'],
          c: 2,
          exp: '`~(1u << 4)` tem todos os bits 1 menos o 4; o `&` zera só ele. `x &= 1u << 4` apagaria todos os **outros**; `^=` inverteria.',
        }],
      ],
    },
    {
      titulo: 'Tamanho exato e ordem dos bytes',
      blocos: [
        ['p', 'O C só garante tamanhos **mínimos**. O `long` tem 4 bytes no Windows e 8 no Linux. Quando o tamanho exato importa (arquivos binários, rede, hardware), use `stdint.h`: `int8_t`, `uint8_t`, `int32_t`, `uint64_t` e companhia.'],
        ['codigo', {
          arquivo: 'tamanhos.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdint.h>                           //> Tipos de tamanho exato.
#include <inttypes.h>                         //> Macros com o especificador certo para cada um.

int main(void) {
    uint8_t pixel = 200;                      //> Exatamente 8 bits sem sinal, em qualquer máquina.
    uint64_t grande = UINT64_MAX;             //> Exatamente 64 bits: o maior valor possível.
    printf("%" PRIu8 " %" PRIu64 "\n", pixel, grande);      //> «PRIu64» vira o «%» certo. Strings vizinhas se juntam numa só.
    printf("%zu %zu\n", sizeof(long), sizeof(long long));   //> 4 e 8 neste Windows.

    uint32_t x = 0x12345678;                  //> Quatro bytes: 12, 34, 56 e 78.
    unsigned char *p = (unsigned char *)&x;   //> Lê a memória de «x» byte a byte ([[m12]]).
    for (int i = 0; i < 4; i++) printf("%02X ", p[i]);      //> Mostra os bytes na ordem dos endereços.
    printf("\n");
    return 0;
}
`,
          saida: '200 18446744073709551615\n4 8\n78 56 34 12',
        }],
        ['p', 'A última linha sai “de trás para frente”. PCs são **little-endian**: o byte menos significativo fica no menor endereço.'],
        ['memoria', {
          titulo: 'uint32_t x = 0x12345678 num PC',
          celulas: [
            { nome: 'byte 0', valor: '78', end: '1000', dest: true },
            { nome: 'byte 1', valor: '56', end: '1001' },
            { nome: 'byte 2', valor: '34', end: '1002' },
            { nome: 'byte 3', valor: '12', end: '1003' },
          ],
          nota: 'Endereços ilustrativos.',
        }],
        ['analogia', 'Como datas: 08/12/2026 começa pela parte pequena (little-endian); 2026-12-08 começa pela grande (**big-endian**, usado em redes). Mesma data, outra ordem.'],
        ['dica', 'No dia a dia você não sente isso: o processador lê o `int` inteiro certo. Só importa ao tratar a memória como bytes soltos, em arquivos binários e pacotes de rede.'],
        ['checagem', {
          p: 'Num PC, `uint16_t v = 0x0102;`. Qual byte fica no **menor** endereço?',
          op: ['`01`', '`02`', '`0102`', 'Depende do valor'],
          c: 1,
          exp: 'Little-endian: o byte menos significativo (`02`) vem primeiro na memória.',
        }],
      ],
    },
    {
      titulo: 'Por que 0.1 + 0.2 não dá 0.3',
      blocos: [
        ['p', 'Este programa jura que 0.1 + 0.2 é diferente de 0.3. E ele está certo:'],
        ['codigo', {
          arquivo: 'flutuante.c',
          fonte: String.raw`
#include <stdio.h>
#include <math.h>                             //> Traz «fabs», o valor absoluto.

int main(void) {
    double soma = 0.1 + 0.2;                  //> Nem 0.1 nem 0.2 são exatos em binário.
    printf("%.17f\n", soma);                  //> Com 17 casas aparece o erro.
    printf("%d\n", soma == 0.3);              //> 0: são valores diferentes!
    printf("%d\n", fabs(soma - 0.3) < 1e-9);  //> 1: “estão perto o bastante?” é o jeito certo.
    float f = 16777217.0f;                    //> Precisa de 25 bits de precisão; o float só tem 24.
    printf("%.1f\n", f);                      //> Guarda o vizinho mais próximo.
    return 0;
}
`,
          saida: '0.30000000000000004\n0\n1\n16777216.0',
        }],
        ['p', '`float` e `double` seguem o padrão **IEEE 754**, uma notação científica em binário. Muitas frações decimais viram dízimas em binário, como 1/3 = 0,333... em decimal. O computador guarda o valor mais próximo que cabe.'],
        ['tabela', {
          cab: ['Tipo', 'Bits', 'Precisão'],
          linhas: [
            ['`float`', '32', '≈ 7 dígitos'],
            ['`double`', '64', '≈ 15 a 16 dígitos'],
          ],
        }],
        ['regra', 'Nunca compare `float` ou `double` com `==`: use `fabs(a - b) < 1e-9`. Para **dinheiro**, guarde centavos num inteiro: `long long centavos = 1999;`.'],
        ['nota', 'Por dentro, um `double` tem 1 bit de sinal, 11 de expoente e 52 de mantissa (os dígitos). O IEEE 754 também tem valores especiais: `1.0 / 0.0` dá `inf` e `0.0 / 0.0` dá `nan`. Um `nan` não é igual nem a si mesmo; teste com `isnan`.'],
        ['checagem', {
          p: 'Qual é o jeito seguro de verificar se o `double x` vale 0,3?',
          op: ['`if (x == 0.3)`', '`if (fabs(x - 0.3) < 1e-9)`', '`if ((int)x == 0.3)`', '`if (x = 0.3)`'],
          c: 1,
          exp: 'Ponto flutuante é aproximado: compare a **distância** com uma tolerância. `(int)x` joga fora a fração, e `x = 0.3` é atribuição.',
        }],
      ],
    },
  ],
  resumoFinal: [
    '1 byte = 8 bits = 256 valores; cada dígito hex vale 4 bits.',
    'Negativo em complemento de dois: inverta os bits e some 1.',
    'Overflow sem sinal dá a volta; com sinal é comportamento indefinido.',
    'Ligar: `x |= 1u << n`. Desligar: `x &= ~(1u << n)`.',
    'Tamanho exato com `stdint.h`. PCs guardam o byte menor primeiro (little-endian).',
    '`float` e `double` são aproximados: compare com tolerância, nunca com `==`.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Quantos valores diferentes cabem em um byte?',
      op: ['8', '255', '256', '1024'],
      c: 2,
      exp: '8 bits dão 2⁸ = 256 combinações: de 0 a 255 sem sinal. 255 é o **maior valor**, não a quantidade (o zero também conta).',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    printf("%d %d %d\n", 0x10, 010, 10);
    printf("%x %o\n", 255, 8);
    return 0;
}
`,
      resposta: '16 8 10\nff 10',
      exp: '`0x10` é hexadecimal (16), `010` é **octal** (8) e `10` é decimal. Na segunda linha, 255 em hex é `ff` e 8 em octal é `10`.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata? Converta 5 para binário primeiro.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    unsigned int x = 5;
    printf("%u %u %u %u\n", x & 3, x | 2, x ^ 1, x << 2);
    return 0;
}
`,
      resposta: '1 7 4 20',
      exp: '5 = `101`. `101 & 011 = 001` (1); `101 | 010 = 111` (7); `101 ^ 001 = 100` (4); `101 << 2 = 10100` (20, ou seja, 5 × 4).',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    unsigned char c = 255;
    c = c + 1;
    printf("%d\n", c);
    unsigned int u = 0;
    u--;
    printf("%u\n", u);
    return 0;
}
`,
      resposta: '0\n4294967295',
      exp: 'Tipos sem sinal dão a volta: 255 + 1 num `unsigned char` vira 0; 0 menos 1 num `unsigned int` de 32 bits vira 4294967295, o maior valor.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete: a linha 5 deve **ligar** o bit 2 de `x`, e a linha 6 deve **testar** se ele está ligado.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    unsigned int x = 0;
    x [[1]] 1u << 2;
    if ((x >> 2) [[2]] 1u) {
        printf("ligado: %u\n", x);
    }
    return 0;
}
`,
      respostas: [['|='], ['&']],
      saida: 'ligado: 4',
      exp: '`x |= 1u << 2` liga o bit 2 (x passa a valer 4). `(x >> 2) & 1u` traz o bit 2 para a posição 0 e isola: dá 1.',
    },
    {
      tipo: 'erro',
      p: 'Este programa devia mostrar o array de trás para frente, mas entra em laço infinito e sai do array. Qual linha causa isso?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int v[5] = {1, 2, 3, 4, 5};
    for (unsigned int i = 4; i >= 0; i--) {
        printf("%d\n", v[i]);
    }
    return 0;
}
`,
      linha: 5,
      exp: 'Um `unsigned` nunca é negativo, então `i >= 0` é sempre verdadeiro. Depois de 0, `i--` dá a volta para 4294967295 e `v[i]` sai do array. Use `int i`.',
    },
    {
      tipo: 'erro',
      p: 'O programador esperava ver “deu 1”, mas nada aparece. Qual linha tem o problema?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    double total = 0.0;
    for (int i = 0; i < 10; i++) {
        total += 0.1;
    }
    if (total == 1.0) {
        printf("deu 1\n");
    }
    return 0;
}
`,
      linha: 8,
      exp: 'Somar 0,1 dez vezes dá 0,9999999999999999 por causa dos arredondamentos. Comparar `double` com `==` falha. O certo: `if (fabs(total - 1.0) < 1e-9)`, com `#include <math.h>`.',
    },
    {
      tipo: 'programa',
      p: 'Leia um número de 0 a 255 e mostre seus 8 bits, do bit 7 ao bit 0, sem espaços. Exemplo: 5 vira `00000101`.',
      exemplos: 2,
      testes: [
        { entrada: '5\n', saida: '00000101\n' },
        { entrada: '255\n', saida: '11111111\n' },
        { entrada: '0\n', saida: '00000000\n' },
        { entrada: '128\n', saida: '10000000\n' },
        { entrada: '170\n', saida: '10101010\n' },
      ],
      dicas: [
        'Use um `for` com `i` indo de 7 até 0 (decrescente).',
        'Para cada i, o bit é `(n >> i) & 1u`. Imprima com `%u`.',
      ],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    unsigned int n;
    scanf("%u", &n);                       //> «%u» lê um inteiro sem sinal.
    for (int i = 7; i >= 0; i--) {         //> Do bit mais alto para o mais baixo, na ordem de leitura.
        printf("%u", (n >> i) & 1u);       //> Traz o bit i para a posição 0 e isola com «& 1u».
    }
    printf("\n");
    return 0;
}
`,
      exp: 'Aqui `i` precisa ser `int` (com sinal), porque o laço chega a -1 para parar. Com `unsigned`, cairia na armadilha do laço infinito.',
    },
    {
      tipo: 'programa',
      p: 'Cores da web vêm em hexadecimal, RRGGBB: dois dígitos de vermelho, dois de verde, dois de azul (`FF8000` é laranja). Leia a cor com `scanf("%x", &cor)`, sendo `cor` um `unsigned int`, e mostre os componentes em decimal no formato `R=255 G=128 B=0`.',
      testes: [
        { entrada: 'FF8000\n', saida: 'R=255 G=128 B=0\n' },
        { entrada: '000000\n', saida: 'R=0 G=0 B=0\n' },
        { entrada: 'FFFFFF\n', saida: 'R=255 G=255 B=255\n' },
        { entrada: '1E90FF\n', saida: 'R=30 G=144 B=255\n' },
        { entrada: '7F007F\n', saida: 'R=127 G=0 B=127\n' },
      ],
      dicas: [
        'Cada componente ocupa 8 bits: azul nos bits 0 a 7, verde de 8 a 15, vermelho de 16 a 23.',
        'Desloque o componente até os bits 0 a 7 e isole com a máscara `0xFF`.',
        'Vermelho: `(cor >> 16) & 0xFF`.',
      ],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    unsigned int cor;
    scanf("%x", &cor);                     //> «%x» lê um número escrito em hexadecimal.
    unsigned int r = (cor >> 16) & 0xFF;   //> Traz os bits 16 a 23 para o começo e apaga o resto com 0xFF.
    unsigned int g = (cor >> 8) & 0xFF;    //> Bits 8 a 15.
    unsigned int b = cor & 0xFF;           //> Bits 0 a 7: já estão no lugar, só isolar.
    printf("R=%u G=%u B=%u\n", r, g, b);
    return 0;
}
`,
      exp: 'Deslocar e mascarar é o jeito padrão de **extrair um campo** de dentro de um número. O caminho inverso, montar a cor, seria `(r << 16) | (g << 8) | b`.',
    },
  ],
  flashcards: [
    ['Quantos valores cabem em um byte?', '256 (8 bits). Sem sinal: 0 a 255.'],
    ['Quantos bits vale 1 dígito hexadecimal?', '4. Por isso 1 byte = 2 dígitos hex.'],
    ['O que vale `010` em C?', 'Oito: o zero à esquerda indica **octal**.'],
    ['Como obter -x em complemento de dois?', 'Inverter todos os bits de x e somar 1.'],
    ['`UINT_MAX + 1` e `INT_MAX + 1`: o que acontece?', 'Unsigned dá a volta (vira 0). Signed é comportamento indefinido.'],
    ['Por que `-1 < 0u` é falso?', 'O -1 é convertido para unsigned e vira 4294967295.'],
    ['Como ligar e desligar o bit n de x?', 'Ligar: `x |= 1u << n;` Desligar: `x &= ~(1u << n);`'],
    ['Como inverter e testar o bit n de x?', 'Inverter: `x ^= 1u << n;` Testar: `(x >> n) & 1u`.'],
    ['Diferença entre `&` e `&&`?', '`&` opera bit a bit; `&&` é o E lógico, que dá 0 ou 1.'],
    ['O que é little-endian?', 'O byte menos significativo fica no menor endereço. É o padrão dos PCs.'],
    ['Por que `0.1 + 0.2 == 0.3` é falso?', 'Esses valores não são exatos em binário. Compare com tolerância: `fabs(a - b) < 1e-9`.'],
    ["Como transformar o caractere `'7'` no número 7?", "`'7' - '0'`"],
  ],
  termos: [
    ['Bit', 'A menor unidade de informação: vale 0 ou 1.'],
    ['Byte', 'Grupo de 8 bits; a menor unidade de memória com endereço próprio.'],
    ['Hexadecimal', 'Base 16 (0 a 9 e A a F). Cada dígito vale 4 bits. Em C, prefixo `0x`.'],
    ['Complemento de dois', 'Forma de guardar negativos: inverte-se os bits do positivo e soma-se 1.'],
    ['Overflow', 'Resultado que não cabe no tipo. Em unsigned dá a volta; em signed é comportamento indefinido.'],
    ['Máscara de bits', 'Número com 1 nos bits em que se quer mexer, usado com `&`, `|` e `^`.'],
    ['Flag', 'Opção de sim ou não guardada em um único bit de um inteiro.'],
    ['Endianness', 'A ordem dos bytes de um número na memória: little-endian (menor primeiro) ou big-endian.'],
    ['Ponto flutuante', 'Representação de números com vírgula (IEEE 754) por sinal, expoente e mantissa. É aproximada.'],
    ['ASCII', 'Tabela que liga os números 0 a 127 a caracteres: `\'A\'` = 65, `\'0\'` = 48.'],
  ],
});
