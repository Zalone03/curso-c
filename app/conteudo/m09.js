CURSO.modulo({
  id: 'm09',
  num: 9,
  titulo: 'Arrays: vetores e matrizes',
  resumo: 'Guarde muitos valores sob um só nome, percorra com laços e use os algoritmos clássicos: maior, busca, ordenação e matrizes.',
  tempo: 20,
  objetivos: [
    'Declarar, inicializar e percorrer arrays começando do índice 0',
    'Evitar acesso fora dos limites e copiar arrays corretamente',
    'Passar arrays para funções junto com o tamanho',
    'Usar maior, busca, bubble sort, busca binária e matrizes',
  ],
  secoes: [
    {
      titulo: 'Um nome, muitas caixas',
      blocos: [
        ['p', 'Notas de 500 alunos em 500 variáveis? Impossível. Um **array** guarda vários valores do **mesmo tipo**, colados na memória, sob um nome só. Cada um é acessado pelo **índice**, entre colchetes:'],
        ['codigo', {
          arquivo: 'notas.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int notas[5];                          //> Array de **5** «int». O número entre colchetes é o tamanho.
    notas[0] = 7;                          //> O primeiro é o índice **0**.
    notas[1] = 9;
    notas[2] = 6;
    notas[3] = 10;
    notas[4] = 8;                          //> O último é o 4 (tamanho - 1). Não existe «notas[5]».
    printf("Primeira: %d\n", notas[0]);    //> Cada elemento funciona como um «int» comum.
    printf("Última: %d\n", notas[4]);
    return 0;
}
`,
          saida: 'Primeira: 7\nÚltima: 8',
        }],
        ['memoria', {
          titulo: '`notas` na memória: 5 caixas `int` coladas, 4 bytes cada',
          celulas: [
            { nome: 'notas[0]', valor: '7', tipo: 'int', end: '0x1000' },
            { nome: 'notas[1]', valor: '9', tipo: 'int', end: '0x1004' },
            { nome: 'notas[2]', valor: '6', tipo: 'int', end: '0x1008' },
            { nome: 'notas[3]', valor: '10', tipo: 'int', end: '0x100C' },
            { nome: 'notas[4]', valor: '8', tipo: 'int', end: '0x1010' },
          ],
          nota: 'Como estão colados (**contíguos**), o endereço de `notas[i]` é *início + i × 4*: acesso instantâneo. Por isso o índice começa em 0: o primeiro está a 0 passos do início. (Endereços ilustrativos.)',
        }],
        ['checagem', {
          p: 'Quais são os índices válidos de `double precos[8];`?',
          op: ['De 1 a 8', 'De 0 a 8', 'De 0 a 7', 'De 1 a 7'],
          c: 2,
          exp: 'São 8 elementos e o primeiro é o 0, então o último é o 7. `precos[8]` já está **fora** do array.',
        }],
      ],
    },
    {
      titulo: 'Inicializar e percorrer',
      blocos: [
        ['p', 'Dá para dar os valores na declaração, entre chaves. O poder de verdade aparece com o `for`: a variável do laço vira o índice, e o mesmo código trata todos os elementos.'],
        ['tabela', {
          cab: ['Declaração', 'Conteúdo'],
          linhas: [
            ['`int v[5] = {1, 2, 3, 4, 5};`', '1 2 3 4 5'],
            ['`int v[5] = {7, 8};`', '7 8 0 0 0 (o que falta vira 0)'],
            ['`int v[5] = {0};`', '0 0 0 0 0 (o jeito clássico de zerar)'],
            ['`int v[] = {10, 20, 30};`', 'O compilador conta: tamanho 3'],
            ['`int v[5];`', '**Lixo**: não começa zerado'],
          ],
        }],
        ['codigo', {
          arquivo: 'gols.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    int gols[] = {2, 0, 3, 1, 4, 2};                 //> Gols por rodada. Sem tamanho: o compilador conta 6.
    int n = sizeof(gols) / sizeof(gols[0]);          //> Bytes do array ÷ bytes de um elemento: 24 ÷ 4 = 6.
    int soma = 0;                                    //> **Acumulador**: começa em 0.
    for (int i = 0; i < n; i++) {                    //> «i» vai de 0 a 5. Repare no «<», não «<=».
        soma += gols[i];                             //> Soma o elemento da vez.
    }
    printf("Total: %d gols\n", soma);
    printf("Média: %.2f\n", (double) soma / n);      //> «(double)» evita a divisão inteira ([[m05]]).
    return 0;
}
`,
          saida: 'Total: 12 gols\nMédia: 2.00',
        }],
        ['dica', 'Para não espalhar o tamanho pelo código, dê um nome a ele: `#define TAM 6` (sem `;` e sem `=`). Mudou o tamanho? Muda num lugar só. Detalhes no [[m16]].'],
        ['checagem', {
          p: 'O que imprime este trecho?',
          codigo: String.raw`
int v[4] = {5};
printf("%d %d\n", v[0], v[3]);
`,
          op: ['5 5', '5 0', '5 e um valor lixo', 'Erro de compilação'],
          c: 1,
          exp: 'Inicialização parcial: só `v[0]` recebe 5, o resto vira 0. `{5}` **não** preenche tudo com 5.',
        }],
      ],
    },
    {
      titulo: 'C não confere os limites',
      blocos: [
        ['p', 'Muitas linguagens avisam quando o índice não existe. C não: `v[10]` num array de 5 calcula o endereço e mexe no que estiver lá.'],
        ['codigo', {
          arquivo: 'limites.c',
          fonte: String.raw`
int v[3] = {1, 2, 3};                //> Índices válidos: 0, 1 e 2.
v[3] = 99;                           //> **Fora** do array: escreve na memória vizinha, sem aviso nenhum.
int w[3];
w = v;                               //> Nem compila: array não aceita «=».
for (int i = 0; i < 3; i++) {        //> Para copiar, vá elemento por elemento.
    w[i] = v[i];                     //> Cada elemento é um «int» comum: esse «=» pode.
}
`,
        }],
        ['p', 'Ler ou escrever fora do array é **comportamento indefinido**: pode dar lixo, corromper outra variável ou derrubar o programa, às vezes semanas depois. Muitas falhas de segurança famosas começaram assim ([[m19]]).'],
        ['regra', 'Array de `N` elementos: laço de `0` enquanto `i < N`. Desconfie de todo `<=`: é o erro "um a mais" (*off-by-one*).'],
        ['checagem', {
          p: 'Como copiar `a` para `b`, ambos `int[3]`?',
          op: ['`b = a;`', '`b[] = a[];`', 'Um laço com `b[i] = a[i];`', '`b = {a};`'],
          c: 2,
          exp: 'Array não aceita `=`: copie elemento por elemento. A função `memcpy` faz o mesmo de uma vez ([[m22]]).',
        }],
      ],
    },
    {
      titulo: 'Arrays em funções',
      blocos: [
        ['p', 'Passar um array **não copia** os elementos: a função recebe o endereço do primeiro e trabalha no original. Então ela pode alterá-lo, e precisa receber o tamanho. Três algoritmos clássicos:'],
        ['codigo', {
          arquivo: 'temperaturas.c',
          fonte: String.raw`
#include <stdio.h>

int pos_maior(const int v[], int n) {             //> «const»: promete só ler. «n» informa o tamanho.
    int p = 0;                                    //> Supõe que o primeiro é o maior. Nunca comece com o valor 0.
    for (int i = 1; i < n; i++) {
        if (v[i] > v[p]) {                        //> Achou alguém maior que o campeão?
            p = i;                                //> Guarda a nova posição.
        }
    }
    return p;
}

int buscar(const int v[], int n, int alvo) {      //> **Busca linear**: olha um por um.
    for (int i = 0; i < n; i++) {
        if (v[i] == alvo) {
            return i;                             //> Achou: devolve a posição.
        }
    }
    return -1;                                    //> -1 quer dizer "não achei": nenhum índice é negativo.
}

void inverter(int v[], int n) {                   //> Sem «const»: vai mudar o array de quem chamou.
    for (int i = 0, j = n - 1; i < j; i++, j--) { //> Um índice em cada ponta, até se cruzarem.
        int tmp = v[i];                           //> Troca usando uma variável temporária.
        v[i] = v[j];
        v[j] = tmp;
    }
}

int main(void) {
    int t[] = {18, 25, 31, 22, 27};               //> Temperaturas da semana.
    int p = pos_maior(t, 5);                      //> Passa só o nome do array, mais o tamanho.
    printf("Mais quente: %d graus (dia %d)\n", t[p], p);
    printf("22 está no dia %d\n", buscar(t, 5, 22));
    printf("40 está no dia %d\n", buscar(t, 5, 40));
    inverter(t, 5);                               //> Muda o «t» original.
    printf("%d %d %d %d %d\n", t[0], t[1], t[2], t[3], t[4]);
    return 0;
}
`,
          saida: 'Mais quente: 31 graus (dia 2)\n22 está no dia 3\n40 está no dia -1\n27 22 31 25 18',
        }],
        ['atencao', 'Dentro da função, `sizeof(v)` mede só o endereço (8 bytes), não o array. Calcule o tamanho onde o array foi declarado e passe adiante.'],
        ['checagem', {
          p: 'Uma função `void zerar(int v[], int n)` põe 0 em tudo. Depois de `zerar(dados, 5);`, como fica `dados`?',
          op: ['Igual: a função recebeu uma cópia', 'Os 5 elementos valem 0', 'Só `dados[0]` vira 0', 'Erro: array não vai para função'],
          c: 1,
          exp: 'Array não é copiado na chamada: a função recebe o endereço e mexe no original. Com um `int` comum, aí sim seria cópia.',
        }],
      ],
    },
    {
      titulo: 'Ordenar e buscar rápido',
      blocos: [
        ['p', '**Bubble sort**: compare vizinhos e troque os que estão fora de ordem. A cada passada, o maior "borbulha" até o fim. Com o array ordenado, a **busca binária** olha o meio e descarta metade a cada passo, como achar uma palavra no dicionário.'],
        ['codigo', {
          arquivo: 'ordenar.c',
          fonte: String.raw`
#include <stdio.h>

void ordenar(int v[], int n) {                          //> Bubble sort: altera o array original.
    for (int passada = 0; passada < n - 1; passada++) { //> n - 1 passadas bastam.
        for (int i = 0; i < n - 1 - passada; i++) {     //> O fim já ordenado cresce a cada passada.
            if (v[i] > v[i + 1]) {                      //> Vizinhos fora de ordem?
                int tmp = v[i];                         //> Troca os dois.
                v[i] = v[i + 1];
                v[i + 1] = tmp;
            }
        }
    }
}

int busca_binaria(const int v[], int n, int alvo) {     //> Só funciona com «v» **ordenado**.
    int ini = 0;                                        //> Faixa onde o alvo ainda pode estar:
    int fim = n - 1;                                    //> do «ini» ao «fim».
    while (ini <= fim) {                                //> Enquanto a faixa não estiver vazia.
        int meio = (ini + fim) / 2;                     //> Olha o meio.
        if (v[meio] == alvo) {
            return meio;                                //> Achou.
        }
        if (v[meio] < alvo) {
            ini = meio + 1;                             //> Alvo é maior: descarta a metade esquerda.
        } else {
            fim = meio - 1;                             //> Alvo é menor: descarta a direita.
        }
    }
    return -1;                                          //> Faixa vazia: não está lá.
}

int main(void) {
    int v[] = {5, 1, 4, 2, 8};
    ordenar(v, 5);
    for (int i = 0; i < 5; i++) {
        printf("%d ", v[i]);
    }
    printf("\n");
    printf("O 4 está na posição %d\n", busca_binaria(v, 5, 4));
    return 0;
}
`,
          saida: '1 2 4 5 8\nO 4 está na posição 2',
        }],
        ['tabela', {
          cab: ['Teste de mesa', 'Compara', 'Troca?', 'Array depois'],
          linhas: [
            ['Início', '', '', '5 1 4 2 8'],
            ['Passada 0, i = 0', '5 > 1', 'sim', '1 5 4 2 8'],
            ['Passada 0, i = 1', '5 > 4', 'sim', '1 4 5 2 8'],
            ['Passada 0, i = 2', '5 > 2', 'sim', '1 4 2 5 8'],
            ['Passada 0, i = 3', '5 > 8', 'não', '1 4 2 5 **8**'],
            ['Fim da passada 1', '', '4 e 2', '1 2 4 **5 8**'],
          ],
        }],
        ['nota', 'O bubble sort faz cerca de n²/2 comparações: para 1 milhão de elementos, 500 bilhões. O `qsort` da biblioteca ([[m18]]) faz cerca de n × log₂(n), umas 20 milhões. Essa notação de custo aparece no [[m20]].'],
        ['checagem', {
          p: 'Num array ordenado de 1000 elementos, quantos passos a busca binária leva, no máximo?',
          op: ['1000', '500', 'Cerca de 10', '1'],
          c: 2,
          exp: 'Cada passo corta pela metade: 1000, 500, 250... até 1. São uns 10 passos. A busca linear poderia precisar de 1000.',
        }],
      ],
    },
    {
      titulo: 'Matrizes: linhas e colunas',
      blocos: [
        ['p', 'Uma **matriz** é um array de arrays, como uma planilha. `vendas[1][2]` é a linha 1, coluna 2, contando de 0. Linha primeiro, sempre.'],
        ['codigo', {
          arquivo: 'vendas.c',
          fonte: String.raw`
#include <stdio.h>

#define COLS 3                                          //> Número de colunas, usado na declaração e no parâmetro.

int soma_linha(const int m[][COLS], int lin) {          //> Linhas podem ficar vazias; colunas são obrigatórias.
    int s = 0;
    for (int c = 0; c < COLS; c++) {                    //> Linha fixa, coluna variando.
        s += m[lin][c];
    }
    return s;
}

int main(void) {
    int vendas[2][COLS] = {                             //> 2 linhas (lojas) × 3 colunas (meses).
        {10, 20, 30},                                   //> Linha 0: loja A.
        {5, 15, 25}                                     //> Linha 1: loja B.
    };
    printf("vendas[1][2] = %d\n", vendas[1][2]);        //> Loja B, terceiro mês: 25.
    for (int l = 0; l < 2; l++) {                       //> Laço externo nas linhas...
        printf("Loja %d: %d\n", l, soma_linha(vendas, l)); //> ...e a função percorre as colunas.
    }
    return 0;
}
`,
          saida: 'vendas[1][2] = 25\nLoja 0: 60\nLoja 1: 45',
        }],
        ['memoria', {
          titulo: 'Na memória, a matriz é uma fila só: linha 0, depois linha 1',
          celulas: [
            { nome: '[0][0]', valor: '10', end: '0x2000' },
            { nome: '[0][1]', valor: '20', end: '0x2004' },
            { nome: '[0][2]', valor: '30', end: '0x2008' },
            { nome: '[1][0]', valor: '5', end: '0x200C', dest: true },
            { nome: '[1][1]', valor: '15', end: '0x2010' },
            { nome: '[1][2]', valor: '25', end: '0x2014' },
          ],
          nota: 'C guarda matrizes linha a linha (*row-major*). Para achar `m[l][c]` o compilador calcula *l × COLS + c*: por isso precisa saber o número de colunas.',
        }],
        ['dica', 'Os laços seguem a mesma ordem dos índices: o externo nas linhas, o interno nas colunas.'],
      ],
    },
  ],
  resumoFinal: [
    'Array: elementos do mesmo tipo, colados na memória. Índices de `0` a `N - 1`.',
    '`{0}` zera tudo; o que falta na inicialização vira 0; sem inicializar, é lixo.',
    'Elementos: `sizeof(v) / sizeof(v[0])`, só onde o array foi declarado.',
    'C não confere limites: fora do array é comportamento indefinido. Array não aceita `=`.',
    'Função recebe o endereço do array: pode alterá-lo e precisa do tamanho.',
    'Busca binária só em array ordenado. Matriz: linha primeiro, colunas obrigatórias em funções.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Qual é o último índice válido de `int v[10];`?',
      op: ['10', '9', '11', '1'],
      c: 1,
      exp: 'São 10 elementos, de 0 a 9. `v[10]` está fora do array.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int v[5] = {3, 1, 4};
    for (int i = 0; i < 5; i++) {
        printf("%d", v[i]);
    }
    printf("\n");
    printf("%d\n", v[1] + v[2]);
    return 0;
}
`,
      resposta: '31400\n5',
      exp: 'Inicialização parcial: 3, 1, 4, 0, 0. Sem espaço no `printf`, saem colados: `31400`. Depois, 1 + 4 = 5.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

void zera_pares(int v[], int n) {
    for (int i = 0; i < n; i++) {
        if (v[i] % 2 == 0) {
            v[i] = 0;
        }
    }
}

int main(void) {
    int v[] = {1, 2, 3, 4, 5, 6};
    zera_pares(v, 6);
    for (int i = 0; i < 6; i++) {
        printf("%d ", v[i]);
    }
    printf("\n");
    return 0;
}
`,
      resposta: '1 0 3 0 5 0',
      exp: 'A função recebe o endereço do array e altera o original: os pares viram 0.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int m[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
    for (int i = 0; i < 3; i++) {
        printf("%d ", m[i][i]);
    }
    printf("\n");
    printf("%d\n", m[2][0] + m[0][2]);
    return 0;
}
`,
      resposta: '1 5 9\n10',
      exp: '`m[i][i]` é a diagonal: 1, 5, 9. Depois, `m[2][0]` (linha 2, coluna 0) = 7 e `m[0][2]` = 3: soma 10.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete a função que soma os `n` elementos do array.',
      codigo: String.raw`
#include <stdio.h>

int soma(const int v[], int n) {
    int s = 0;
    for (int i = [[1]]; i [[2]] n; i++) {
        s += v[[[3]]];
    }
    return s;
}

int main(void) {
    int dados[] = {10, 20, 30};
    printf("%d\n", soma(dados, 3));
    return 0;
}
`,
      respostas: [['0'], ['<'], ['i']],
      saida: '60',
      exp: 'O índice começa em `0`, vai enquanto `i < n` (nunca `<=`) e cada volta soma `v[i]`.',
    },
    {
      tipo: 'erro',
      p: 'Este programa às vezes mostra um número estranho. Em qual linha está o erro?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int v[5] = {1, 2, 3, 4, 5};
    int soma = 0;
    for (int i = 0; i <= 5; i++) {
        soma += v[i];
    }
    printf("%d\n", soma);
    return 0;
}
`,
      linha: 6,
      exp: 'O clássico **um a mais**: com `i <= 5`, a última volta lê `v[5]`, fora do array. O certo é `i < 5`.',
    },
    {
      tipo: 'erro',
      p: 'Deveria mostrar o maior valor, mas mostra 0. Em qual linha está o erro?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    int v[] = {-5, -2, -9, -4};
    int maior = 0;
    for (int i = 0; i < 4; i++) {
        if (v[i] > maior) {
            maior = v[i];
        }
    }
    printf("%d\n", maior);
    return 0;
}
`,
      linha: 5,
      exp: 'Com todos negativos, ninguém supera o 0, que nem está no array. O certo é começar com `int maior = v[0];`.',
    },
    {
      tipo: 'programa',
      p: 'Leia `N` (1 a 100) e depois `N` inteiros. Imprima, em linhas separadas, a **média** com 2 casas e **quantos** números são maiores que ela.\n\nExemplo: `5` e `7 3 9 5 6` → `6.00` e `2`.',
      exemplos: 2,
      testes: [
        { entrada: '5\n7 3 9 5 6\n', saida: '6.00\n2\n' },
        { entrada: '1\n10\n', saida: '10.00\n0\n' },
        { entrada: '4\n1 2 3 4\n', saida: '2.50\n2\n' },
        { entrada: '3\n-1 -2 -3\n', saida: '-2.00\n1\n' },
      ],
      dicas: ['Você precisa passar pelos números **duas vezes**: uma para a média, outra para contar. Guarde-os em `int v[100];`.', 'Média com `(double) soma / n`, impressa com `%.2f`. Na segunda passada, compare cada `v[i]` com a média.'],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    int n;
    int v[100];                                //> Espaço para o máximo permitido.
    scanf("%d", &n);
    int soma = 0;                              //> Acumulador.
    for (int i = 0; i < n; i++) {              //> Primeira passada: lê e soma.
        scanf("%d", &v[i]);                    //> «&v[i]»: o endereço do elemento, como «&x».
        soma += v[i];
    }
    double media = (double) soma / n;          //> Divisão real, não inteira.
    int acima = 0;                             //> Contador.
    for (int i = 0; i < n; i++) {              //> Segunda passada: agora a média é conhecida.
        if (v[i] > media) {
            acima++;
        }
    }
    printf("%.2f\n%d\n", media, acima);
    return 0;
}
`,
      exp: 'Sem guardar os números, seria impossível compará-los com uma média que só se conhece depois de ler todos. É para isso que arrays existem.',
    },
    {
      tipo: 'programa',
      p: 'Leia `N` (1 a 100) e `N` inteiros. Imprima-os em **ordem crescente**, separados por espaço, numa linha. Escreva uma função `void ordenar(int v[], int n)`.',
      testes: [
        { entrada: '5\n5 1 4 2 8\n', saida: '1 2 4 5 8\n' },
        { entrada: '3\n3 3 1\n', saida: '1 3 3\n' },
        { entrada: '1\n7\n', saida: '7\n' },
        { entrada: '6\n-2 10 0 -7 3 3\n', saida: '-7 -2 0 3 3 10\n' },
      ],
      dicas: ['Dois laços: o externo repete as passadas; o interno compara `v[i]` com `v[i + 1]`.', 'Fora de ordem? Troque: `int tmp = v[i]; v[i] = v[i + 1]; v[i + 1] = tmp;`.'],
      solucao: String.raw`
#include <stdio.h>

void ordenar(int v[], int n) {                           //> Bubble sort: altera o array original.
    for (int p = 0; p < n - 1; p++) {                    //> n - 1 passadas.
        for (int i = 0; i < n - 1 - p; i++) {            //> Compara vizinhos na parte desordenada.
            if (v[i] > v[i + 1]) {
                int tmp = v[i];                          //> Troca com a temporária.
                v[i] = v[i + 1];
                v[i + 1] = tmp;
            }
        }
    }
}

int main(void) {
    int n;
    int v[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &v[i]);
    }
    ordenar(v, n);                                       //> Passa o array e o tamanho.
    for (int i = 0; i < n; i++) {
        printf("%d ", v[i]);
    }
    printf("\n");
    return 0;
}
`,
      exp: 'Use `>` e não `>=`: com `>=`, valores iguais seriam trocados à toa. O resultado sairia certo, mas com trabalho desnecessário.',
    },
  ],
  flashcards: [
    ['O que é um array?', 'Vários elementos do mesmo tipo, colados na memória, acessados por um nome e um índice.'],
    ['Índices válidos num array de N elementos?', 'De 0 até N - 1.'],
    ['O que vale `int v[5] = {7, 8};`?', '7, 8, 0, 0, 0: os não listados viram 0.'],
    ['Como contar os elementos de `v`?', '`sizeof(v) / sizeof(v[0])`, só onde o array foi declarado.'],
    ['O que acontece fora dos limites?', 'Comportamento indefinido: C não verifica. Pode dar lixo, corromper dados ou quebrar.'],
    ['Por que `b = a;` não funciona com arrays?', 'Array não aceita atribuição. Copie elemento por elemento (ou com `memcpy`).'],
    ['O que a função recebe quando você passa um array?', 'O endereço do primeiro elemento. Ela mexe no original e não sabe o tamanho.'],
    ['Como achar o maior corretamente?', 'Começar com `v[0]` (nunca 0) e comparar com os demais.'],
    ['Como trocar `v[i]` e `v[j]`?', '`int tmp = v[i]; v[i] = v[j]; v[j] = tmp;`'],
    ['Condição para a busca binária?', 'O array precisa estar ordenado. Em 1000 elementos, cerca de 10 passos.'],
    ['Em `m[2][3]`, o que é o 2 e o 3?', '2 linhas e 3 colunas. Linha primeiro.'],
    ['O que é obrigatório ao passar matriz para função?', 'O número de colunas: `int m[][3]`.'],
  ],
  termos: [
    ['Array (vetor)', 'Sequência de elementos do mesmo tipo, lado a lado na memória, acessados por índice.'],
    ['Índice', 'Posição de um elemento no array, começando em 0.'],
    ['Contíguo', 'Colado, sem espaço entre si. Os elementos de um array ficam contíguos na memória.'],
    ['Acumulador', 'Variável que começa neutra (0 para somas) e é atualizada a cada volta do laço.'],
    ['Off-by-one', 'Erro de uma volta a mais ou a menos, como usar `<=` onde deveria ser `<`.'],
    ['Busca linear', 'Procurar um valor olhando os elementos um por um, do início ao fim.'],
    ['Busca binária', 'Procurar num array ordenado olhando o meio e descartando metade a cada passo.'],
    ['Bubble sort', 'Ordenação que troca vizinhos fora de ordem até nenhuma troca ser necessária.'],
    ['Matriz', 'Array de duas dimensões, em linhas e colunas: `int m[linhas][colunas]`.'],
    ['Row-major', 'Como C guarda matrizes: uma linha inteira depois da outra.'],
  ],
});
