CURSO.modulo({
  id: 'm14',
  num: 14,
  titulo: 'Structs, typedef, enum e union',
  resumo: 'Crie seus próprios tipos: fichas com vários campos, apelidos, nomes para números e espaços compartilhados.',
  tempo: 20,
  objetivos: [
    'Criar structs e acessar campos com `.` e `->`',
    'Usar arrays de structs e passar structs para funções',
    'Explicar por que o `sizeof` de uma struct engorda',
    'Usar `enum` para dar nomes e `union` com etiqueta',
  ],
  secoes: [
    {
      titulo: 'Uma ficha com vários campos',
      blocos: [
        ['p', 'Nome, idade e nota em três arrays separados funcionam até alguém ordenar um deles e esquecer os outros. Aí a nota da Ana vai parar no Beto. Uma **struct** junta tudo numa ficha só:'],
        ['codigo', {
          arquivo: 'aluno.c',
          fonte: String.raw`
#include <stdio.h>

struct Aluno {                                       //> O **modelo** da ficha. Nenhum aluno existe ainda na memória.
    char nome[30];                                   //> Cada item é um **campo**, com seu próprio tipo.
    int idade;                                       //> Idade inteira...
    double nota;                                     //> ...e nota com casas decimais.
};                                                   //> O «;» depois da «}» é obrigatório. Esquecer é erro clássico.

int main(void) {
    struct Aluno a = {"Ana", 20, 8.5};               //> Preenche os campos **na ordem** da definição.
    struct Aluno b = {.nota = 7.0, .nome = "Beto"};  //> Pelo nome do campo, em qualquer ordem. O que faltar vira 0.
    struct Aluno c = a;                              //> **Copia a ficha inteira**, nome incluído. «c» é outra caixa.
    c.nota = 2.0;                                    //> O **ponto** entra na ficha. Aqui, muda só a cópia.
    printf("%s: %.1f\n", a.nome, a.nota);            //> A Ana original continua com 8.5.
    printf("%s: %.1f\n", c.nome, c.nota);            //> A cópia tem nota nova.
    printf("%s, %d anos\n", b.nome, b.idade);        //> «idade» não foi citada: vale 0.
    return 0;
}
`,
          saida: 'Ana: 8.5\nAna: 2.0\nBeto, 0 anos',
        }],
        ['atencao', 'Campo `char nome[30]` é array, e array não aceita `=` depois de criado. `a.nome = "Bia";` não compila. Use `strcpy(a.nome, "Bia");` ([[m10]]).'],
        ['p', 'Copiar com `=` funciona, inclusive os arrays de dentro. Já `a == b` **não compila**: compare campo a campo.'],
        ['nota', 'Texto também pode ser `char *nome`: aí a struct guarda só o endereço de um texto que mora fora dela. Então `b = a` copia só o endereço, e as duas fichas passam a dividir o mesmo texto. Isso é **cópia rasa**. Para começar, prefira `char nome[N]`; textos de tamanho variável pedem `malloc` ([[m13]]).'],
        ['checagem', {
          p: 'Uma struct tem o campo `int gols[3]`. Você faz `b = a;` e depois `b.gols[0] = 9;`. O que acontece com `a.gols[0]`?',
          op: ['Vira 9 também', 'Não compila: struct com array não copia', 'Não muda: `b` ganhou um array próprio', 'Vira lixo'],
          c: 2,
          exp: 'A atribuição copia **todos os bytes** da struct, arrays incluídos. `a` e `b` ficam independentes.',
        }],
      ],
    },
    {
      titulo: 'typedef e a turma inteira',
      blocos: [
        ['p', 'Escrever `struct Aluno` toda hora cansa. O `typedef` dá um **apelido** ao tipo. Com ele, uma turma vira um array de fichas, e uma ficha pode ter outra ficha dentro:'],
        ['codigo', {
          arquivo: 'turma.c',
          fonte: String.raw`
#include <stdio.h>

typedef struct {                       //> «typedef» antes da struct...
    int dia, mes;                      //> (dois campos «int» numa linha)
} Data;                                //> ...e o apelido depois. Agora basta escrever «Data».

typedef struct {                       //> Mais um tipo com apelido:
    char nome[20];                     //> nome,
    double nota;                       //> nota
    Data niver;                        //> e **struct dentro de struct**: o aniversário é uma «Data».
} Aluno;

int main(void) {
    Aluno turma[3] = {                 //> Array de fichas. Cada par de chaves é um aluno.
        {"Ana", 8.5, {12, 3}},         //> As chaves de dentro preenchem o «niver».
        {"Beto", 6.0, {30, 11}},
        {"Caio", 9.5, {7, 7}},
    };
    int melhor = 0;                    //> Índice do melhor até agora.
    for (int i = 1; i < 3; i++)        //> Compara do segundo em diante.
        if (turma[i].nota > turma[melhor].nota)   //> O índice escolhe a ficha; o ponto escolhe o campo.
            melhor = i;
    Aluno m = turma[melhor];           //> Copia a ficha do campeão.
    printf("Melhor: %s (%.1f)\n", m.nome, m.nota);   //> Nome e nota vieram juntos.
    printf("Niver: %02d/%02d\n", m.niver.dia, m.niver.mes);   //> Dois pontos seguidos: da ficha, o «niver»; dele, o «dia».
    return 0;
}
`,
          saida: 'Melhor: Caio (9.5)\nNiver: 07/07',
        }],
        ['dica', 'Leia da esquerda para a direita: `turma[2].niver.dia` é "da turma, o aluno 2; dele, o aniversário; dele, o dia".'],
        ['nota', 'O nome depois de `struct` é a *tag*. Tag e apelido vivem em listas de nomes separadas, então `typedef struct Aluno { ... } Aluno;` é válido e comum. A tag é obrigatória quando a struct aponta para si mesma (próxima tela). O `typedef` serve para qualquer tipo: `typedef unsigned int uint;`.'],
        ['checagem', {
          p: 'Ordenar a `turma` por nota exige trocar o quê?',
          op: ['Só as notas', 'Fichas inteiras, com `tmp = turma[i]; turma[i] = turma[j]; turma[j] = tmp;`', 'Nomes e notas, em dois laços', 'Nada: o `typedef` ordena'],
          c: 1,
          exp: 'Como a ficha pode ser copiada com `=`, trocar duas fichas leva nome, nota e aniversário juntos. Nunca mais a nota se separa do dono.',
        }],
      ],
    },
    {
      titulo: 'Funções, ponteiros e a seta ->',
      blocos: [
        ['p', 'C passa **cópias** para funções ([[m08]]), e com structs não é diferente. Para alterar a original, mande o endereço dela:'],
        ['codigo', {
          arquivo: 'conta.c',
          fonte: String.raw`
#include <stdio.h>

struct Conta {                                      //> Uma conta bancária simplificada.
    char titular[20];
    double saldo;
};

void depositar_errado(struct Conta c, double v) {   //> Recebe uma **cópia** da conta.
    c.saldo += v;                                   //> Altera a cópia, que some quando a função termina.
}

void depositar(struct Conta *c, double v) {         //> Recebe o **endereço** da conta original.
    c->saldo += v;                                  //> «c->saldo»: o saldo da struct **apontada** por «c».
}

int main(void) {
    struct Conta lia = {"Lia", 100.0};              //> A Lia começa com 100 reais.
    depositar_errado(lia, 50.0);                    //> Manda uma cópia...
    printf("%.2f\n", lia.saldo);                    //> ...então continua 100.00.
    depositar(&lia, 50.0);                          //> Manda o endereço, com «&».
    printf("%.2f\n", lia.saldo);                    //> Agora sim: 150.00.
    return 0;
}
`,
          saida: '100.00\n150.00',
        }],
        ['tabela', {
          cab: ['Você escreve', 'O compilador entende', 'Resultado'],
          linhas: [
            ['`*c.saldo`', '`*(c.saldo)`: o ponto vem antes do `*`', 'Erro'],
            ['`(*c).saldo`', 'a struct apontada, depois o campo', 'Certo, mas feio'],
            ['`c->saldo`', 'o mesmo que `(*c).saldo`', 'O jeito usado na prática'],
          ],
        }],
        ['regra', 'Tem a struct na mão? **Ponto**: `conta.saldo`. Tem um ponteiro? **Seta**: `p->saldo`.'],
        ['dica', 'Função que só lê uma struct grande? Receba `const struct Conta *c`: nada é copiado e o `const` impede alterações.'],
        ['p', 'Uma struct não pode conter a si mesma (teria tamanho infinito). Mas pode guardar o **endereço** de outra do mesmo tipo. É a base das listas do [[m20]]:'],
        ['codigo', {
          arquivo: 'corrente.c',
          fonte: String.raw`
#include <stdio.h>

struct No {                           //> Um elo de corrente:
    int valor;                        //> o dado que ele guarda...
    struct No *prox;                 //> Endereço do próximo elo. Precisa da tag «struct No».
};

int main(void) {
    struct No c = {30, NULL};         //> Último elo: não aponta para ninguém.
    struct No b = {20, &c};           //> «b» guarda o endereço de «c».
    struct No a = {10, &b};           //> Corrente montada: a, b, c.
    for (struct No *p = &a; p != NULL; p = p->prox)   //> Pula de elo em elo até achar NULL.
        printf("%d ", p->valor);      //> «p» é ponteiro: seta.
    printf("\n");
    return 0;
}
`,
          saida: '10 20 30',
        }],
        ['checagem', {
          p: '`void zerar(struct Conta c) { c.saldo = 0; }` é chamada com `zerar(minha);`. O que acontece com `minha.saldo`?',
          op: ['Vira 0', 'Vira lixo', 'O programa trava', 'Não muda: a função zerou uma cópia'],
          c: 3,
          exp: 'Passagem por valor. Para funcionar: `void zerar(struct Conta *c) { c->saldo = 0; }` chamada com `zerar(&minha);`.',
        }],
      ],
    },
    {
      titulo: 'Por dentro: o padding',
      blocos: [
        ['p', 'Um `char`, um `int` e outro `char` somam 6 bytes. Então por que o `sizeof` diz 12?'],
        ['codigo', {
          arquivo: 'padding.c',
          fonte: String.raw`
#include <stdio.h>

struct A { char c; int i; char d; };   //> 1 + 4 + 1 bytes, nesta ordem.
struct B { int i; char c; char d; };   //> Os mesmos campos, do maior para o menor.

int main(void) {
    printf("A: %zu bytes\n", sizeof(struct A));   //> «%zu» é o formato do «sizeof».
    printf("B: %zu bytes\n", sizeof(struct B));   //> Mesmos dados, tamanho diferente.
    return 0;
}
`,
          saida: 'A: 12 bytes\nB: 8 bytes',
        }],
        ['p', 'O processador lê mais rápido quando cada dado começa num endereço múltiplo do próprio tamanho: é o **alinhamento**. Para garantir isso, o compilador enfia bytes vazios entre os campos, o **padding**.'],
        ['memoria', {
          titulo: '`struct A` byte a byte: 6 de dados, 6 de padding',
          celulas: [
            { nome: 'c', valor: 'c', tipo: 'byte 0' },
            { nome: 'padding', valor: '···', tipo: 'bytes 1 a 3', lixo: true },
            { nome: 'i', valor: 'i i i i', tipo: 'bytes 4 a 7', dest: true },
            { nome: 'd', valor: 'd', tipo: 'byte 8' },
            { nome: 'padding', valor: '···', tipo: 'bytes 9 a 11', lixo: true },
          ],
          nota: 'O `i` precisa começar num múltiplo de 4. O fim também ganha padding, para o total ser múltiplo de 4 e os `i` continuarem alinhados num array.',
        }],
        ['dica', 'Declare os campos do maior para o menor (`double`, `int`, `char`). Com milhões de structs, a economia aparece.'],
        ['nota', 'O padding guarda lixo, então não compare structs com `memcmp`: compare campo a campo. E os tamanhos mostrados valem para esta plataforma (Windows 64 bits, gcc). Outro compilador ou processador pode alinhar diferente. Para ver onde cada campo começa, use `offsetof(struct A, i)`, de `<stddef.h>`.'],
        ['checagem', {
          p: 'Nesta plataforma, quanto vale `sizeof(struct { int a; char b; })`?',
          op: ['5', '8', '4', '6'],
          c: 1,
          exp: '4 + 1 = 5, mas o total precisa ser múltiplo do maior alinhamento (4). Entram 3 bytes de padding no fim: 8.',
        }],
      ],
    },
    {
      titulo: 'enum: nomes no lugar de números',
      blocos: [
        ['p', 'O que significa `status = 4`? Daqui a um mês, ninguém lembra. Um **enum** dá nomes a constantes inteiras e combina muito bem com `switch`:'],
        ['codigo', {
          arquivo: 'enum.c',
          fonte: String.raw`
#include <stdio.h>

enum Dia { DOMINGO, SEGUNDA, TERCA, QUARTA, QUINTA, SEXTA, SABADO };   //> Nomes para 0, 1, 2... Por convenção, em MAIÚSCULAS.
enum Status { OK = 0, AVISO = 10, ERRO = 20, FATAL };                  //> Valores escolhidos. «FATAL» continua a conta: 21.

const char *texto(enum Status s) {
    switch (s) {                                   //> Cada «case» tem um nome legível, não um número mágico.
        case OK:    return "ok";                   //> O «return» já sai da função: não precisa de «break».
        case AVISO: return "aviso";
        case ERRO:  return "erro";
        case FATAL: return "fatal";
    }
    return "?";                                    //> C não impede valores fora da lista.
}

int main(void) {
    enum Dia hoje = QUARTA;
    printf("QUARTA vale %d\n", hoje);              //> Por baixo, enum é um inteiro.
    if (hoje == SABADO || hoje == DOMINGO)         //> Compara com nomes: o código se explica sozinho.
        printf("fim de semana\n");
    else
        printf("dia util\n");
    printf("%s vale %d\n", texto(FATAL), FATAL);
    return 0;
}
`,
          saida: 'QUARTA vale 3\ndia util\nfatal vale 21',
        }],
        ['atencao', 'C não confere enums: `enum Dia d = 42;` compila. E os nomes são globais: dois enums diferentes não podem ter, cada um, um `ERRO`.'],
        ['dica', 'Com `-Wall`, o gcc avisa quando um `switch` sobre enum esquece algum valor. Mais um motivo para trocar números soltos por enum.'],
        ['checagem', {
          p: 'Em `enum Cor { AZUL = 1, VERDE, ROXO = 7, CINZA };`, quanto vale `CINZA`?',
          op: ['4', '3', '7', '8'],
          c: 3,
          exp: 'Quem não recebe valor continua a conta do anterior. `ROXO` vale 7, então `CINZA` vale 8.',
        }],
      ],
    },
    {
      titulo: 'union: um espaço, vários tipos',
      blocos: [
        ['p', 'Uma **union** se escreve igual a uma struct, mas todos os campos **dividem os mesmos bytes**. Só um vale por vez, e o tamanho é o do maior campo.'],
        ['analogia', 'A struct é uma estante com uma prateleira para cada coisa. A union é uma prateleira só: guardar o vaso tira o livro de lá.'],
        ['codigo', {
          arquivo: 'union.c',
          fonte: String.raw`
#include <stdio.h>

enum Tipo { INTEIRO, REAL, TEXTO };

struct Valor {                        //> *Tagged union*: uma etiqueta + uma union.
    enum Tipo tipo;                   //> A etiqueta diz qual campo está valendo.
    union {                           //> Os três campos começam no mesmo endereço.
        int i;                        //> Vale quando tipo == INTEIRO.
        double d;                     //> Vale quando tipo == REAL.
        char s[16];                  //> O maior: a union inteira tem 16 bytes.
    } dado;
};

void imprimir(struct Valor v) {
    switch (v.tipo) {                 //> Consulta a etiqueta antes de ler: sempre o campo certo.
        case INTEIRO: printf("inteiro: %d\n", v.dado.i); break;   //> Da struct, a union «dado»; dela, o campo «i».
        case REAL:    printf("real: %.2f\n", v.dado.d); break;
        case TEXTO:   printf("texto: %s\n", v.dado.s); break;
    }
}

int main(void) {
    struct Valor lista[3] = {         //> Tipos diferentes no mesmo array: impossível num array comum.
        {INTEIRO, {.i = 7}},          //> O designador escolhe qual campo da union preencher.
        {REAL, {.d = 2.5}},
        {TEXTO, {.s = "oi"}},
    };
    for (int k = 0; k < 3; k++)
        imprimir(lista[k]);
    printf("union: %zu bytes\n", sizeof lista[0].dado);   //> 16, o tamanho do maior campo. Não a soma.
    return 0;
}
`,
          saida: 'inteiro: 7\nreal: 2.50\ntexto: oi\nunion: 16 bytes',
        }],
        ['p', 'Ler um campo diferente do último escrito mostra os mesmos bytes interpretados como outro tipo ([[m17]]). Por isso a union quase sempre anda com uma **etiqueta**.'],
        ['checagem', {
          p: 'Quanto vale `sizeof(union { char c; int i; })` nesta plataforma?',
          op: ['5', '1', '4', '8'],
          c: 2,
          exp: 'Os campos dividem a mesma memória: vale o maior, o `int`, com 4 bytes. Numa struct seriam 8, por causa do padding.',
        }],
      ],
    },
  ],
  resumoFinal: [
    'Uma **struct** agrupa campos num tipo novo. A definição termina com `};`.',
    'Ponto na variável (`a.nota`), seta no ponteiro (`p->nota`).',
    'Structs copiam com `=` mas não comparam com `==`. Texto em `char[]` usa `strcpy`.',
    'Para a função alterar a struct, passe `&x`. Para só ler, `const Tipo *`.',
    '`typedef` cria apelidos. O padding pode deixar a struct maior que a soma.',
    '`enum` nomeia inteiros a partir de 0. `union` divide os bytes: use com etiqueta.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Sendo `p` um ponteiro para uma struct com o campo `nota`, qual expressão é igual a `p->nota`?',
      op: ['`*p.nota`', '`&p.nota`', '`(*p).nota`', '`p.nota`'],
      c: 2,
      exp: 'A seta é atalho para "pega a struct apontada e depois o campo". Já `*p.nota` vira `*(p.nota)` e não compila.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

struct Caixa {
    int valores[3];
};

int main(void) {
    struct Caixa a = {{1, 2, 3}};
    struct Caixa b = a;
    b.valores[0] = 99;
    printf("%d %d\n", a.valores[0], b.valores[0]);
    return 0;
}
`,
      resposta: '1 99',
      exp: '`b = a` copia a struct inteira, inclusive o array de dentro. Mudar `b` não afeta `a`.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

enum Nivel { BAIXO, MEDIO = 5, ALTO, MAXIMO = 10 };

int main(void) {
    printf("%d %d %d %d\n", BAIXO, MEDIO, ALTO, MAXIMO);
    return 0;
}
`,
      resposta: '0 5 6 10',
      exp: 'O primeiro vale 0. `MEDIO` foi fixado em 5; `ALTO` continua a conta: 6. `MAXIMO` foi fixado em 10.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete: o programa cria o tipo `Produto` com `typedef`, dá 25% de desconto através de um ponteiro e imprime o novo preço.',
      codigo: String.raw`
#include <stdio.h>

[[1]] {
    char nome[30];
    double preco;
} Produto;

void aplicar_desconto(Produto [[2]]p, double pct) {
    p[[3]]preco = p[[3]]preco * (1 - pct / 100);
}

int main(void) {
    Produto x = {"Mouse", 80.0};
    aplicar_desconto([[4]]x, 25);
    printf("%s: %.2f\n", x.nome, x.[[5]]);
    return 0;
}
`,
      respostas: [['typedef struct'], ['*'], ['->'], ['&'], ['preco']],
      saida: 'Mouse: 60.00',
      exp: 'A função recebe `Produto *p` e usa a seta. A chamada passa `&x`. No `main`, `x` é a própria struct: ponto.',
    },
    {
      tipo: 'erro',
      p: 'Este programa não compila. Qual linha está errada?',
      codigo: String.raw`
#include <stdio.h>

struct Pessoa {
    char nome[40];
    int idade;
};

int main(void) {
    struct Pessoa p;
    p.nome = "Carla";
    p.idade = 31;
    printf("%s, %d\n", p.nome, p.idade);
    return 0;
}
`,
      linha: 10,
      exp: '`nome` é array, e array não aceita `=`. Use `strcpy(p.nome, "Carla");` ou inicialize na declaração: `struct Pessoa p = {"Carla", 31};`.',
    },
    {
      tipo: 'erro',
      p: 'Este programa compila, mas imprime `0` em vez de `2`. Qual linha causa o problema?',
      codigo: String.raw`
#include <stdio.h>

typedef struct {
    int pontos;
} Jogador;

void marcar_ponto(Jogador j) {
    j.pontos++;
}

int main(void) {
    Jogador ana = {0};
    marcar_ponto(ana);
    marcar_ponto(ana);
    printf("%d\n", ana.pontos);
    return 0;
}
`,
      linha: [6, 7],
      exp: 'A função recebe o `Jogador` **por valor** e incrementa uma cópia. Conserto: `void marcar_ponto(Jogador *j) { j->pontos++; }` chamada com `marcar_ponto(&ana);`.',
    },
    {
      tipo: 'quiz',
      p: 'Nesta plataforma, quanto vale `sizeof(struct { char a; double b; char c; })`?',
      op: ['10', '16', '24', '12'],
      c: 2,
      exp: '`b` precisa começar num múltiplo de 8 (byte 8). `c` fica no byte 16, e o total sobe para o múltiplo de 8 seguinte: 24. Na ordem `double, char, char`, seriam 16.',
    },
    {
      tipo: 'programa',
      p: 'Leia N (1 a 100) e N linhas com um nome (uma palavra, até 29 letras) e uma nota. Guarde num array de `struct Aluno` e imprima `Melhor: NOME (NOTA)`, nota com 1 casa. No empate, vale quem veio primeiro.',
      exemplos: 2,
      inicial: String.raw`
#include <stdio.h>

struct Aluno {
    char nome[30];
    double nota;
};

int main(void) {

    return 0;
}
`,
      testes: [
        { entrada: '3\nAna 7.5\nBeto 9.0\nCaio 8.0\n', saida: 'Melhor: Beto (9.0)\n' },
        { entrada: '1\nZe 5\n', saida: 'Melhor: Ze (5.0)\n' },
        { entrada: '4\nLu 8.5\nMax 8.5\nIvo 2\nBia 8.4\n', saida: 'Melhor: Lu (8.5)\n' },
        { entrada: '2\nRui 0\nEva 0.1\n', saida: 'Melhor: Eva (0.1)\n' },
      ],
      dicas: [
        'Leia cada aluno com `scanf("%29s %lf", turma[i].nome, &turma[i].nota);`. O nome é array: sem `&`.',
        'Guarde o **índice** do melhor e troque só com nota estritamente maior (`>`).',
      ],
      solucao: String.raw`
#include <stdio.h>

struct Aluno {
    char nome[30];
    double nota;
};

int main(void) {
    struct Aluno turma[100];                          //> Espaço para até 100 fichas.
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        scanf("%29s %lf", turma[i].nome, &turma[i].nota);   //> Nome sem «&» (é array); nota com «&».
    int melhor = 0;                                   //> Supõe que o primeiro é o melhor.
    for (int i = 1; i < n; i++)
        if (turma[i].nota > turma[melhor].nota)       //> Só estritamente maior: no empate, fica o primeiro.
            melhor = i;
    printf("Melhor: %s (%.1f)\n", turma[melhor].nome, turma[melhor].nota);
    return 0;
}
`,
      exp: 'Guardar o índice, e não só a maior nota, permite recuperar o nome no fim. Nome e nota andam juntos na ficha.',
    },
    {
      tipo: 'programa',
      p: 'Leia um inteiro de 0 a 6 (0 = domingo). Com `enum Dia { DOMINGO, SEGUNDA, TERCA, QUARTA, QUINTA, SEXTA, SABADO };`, imprima o nome sem acento (`domingo`, `segunda`, `terca`...) e, na linha seguinte, `fim de semana` ou `dia util`. Fora de 0 a 6, imprima só `invalido`.',
      exemplos: 2,
      testes: [
        { entrada: '0\n', saida: 'domingo\nfim de semana\n' },
        { entrada: '3\n', saida: 'quarta\ndia util\n' },
        { entrada: '6\n', saida: 'sabado\nfim de semana\n' },
        { entrada: '7\n', saida: 'invalido\n' },
        { entrada: '-1\n', saida: 'invalido\n' },
      ],
      dicas: [
        'Um array `const char *nomes[] = {"domingo", "segunda", ...};` na ordem do enum permite imprimir `nomes[d]`.',
        'Valide antes de usar o número como índice: fora do array é comportamento indefinido.',
      ],
      solucao: String.raw`
#include <stdio.h>

enum Dia { DOMINGO, SEGUNDA, TERCA, QUARTA, QUINTA, SEXTA, SABADO };

int main(void) {
    const char *nomes[] = {"domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"};   //> Mesma ordem do enum.
    int n;
    scanf("%d", &n);
    if (n < DOMINGO || n > SABADO) {                  //> Valida antes de indexar.
        printf("invalido\n");
        return 0;
    }
    enum Dia d = n;
    printf("%s\n", nomes[d]);
    if (d == SABADO || d == DOMINGO)
        printf("fim de semana\n");
    else
        printf("dia util\n");
    return 0;
}
`,
      exp: 'O enum não impede valores inválidos. Por isso a validação explícita antes de usar o número como índice.',
    },
  ],
  flashcards: [
    ['O que é uma struct?', 'Um tipo criado por você que agrupa vários campos, de tipos possivelmente diferentes, sob um nome.'],
    ['A definição de uma struct reserva memória?', 'Não. Só cria o molde. A memória surge ao declarar uma variável do tipo.'],
    ['O que vem depois da `}` que fecha uma struct?', 'Um ponto e vírgula: `};`'],
    ['Campo `nota` na variável `a` e no ponteiro `p`', '`a.nota` e `p->nota` (que é `(*p).nota`).'],
    ['`b = a;` funciona com structs? E `a == b`?', 'Cópia sim, inclusive arrays internos. Comparação com `==` não compila.'],
    ['Como mudar um campo `char nome[30]`?', '`strcpy(x.nome, "texto");`. Com `=` não compila.'],
    ['Exemplo de inicializador designado', '`{.y = 2, .x = 1}`: qualquer ordem, e o que faltar vira zero.'],
    ['Como uma função altera a struct de quem chamou?', 'Recebe `struct T *p`, é chamada com `f(&x)` e usa `p->campo`.'],
    ['O que é padding?', 'Bytes vazios que o compilador insere para alinhar campos. Por isso o `sizeof` cresce.'],
    ['Valores de `enum { A, B = 5, C };`', 'A = 0, B = 5, C = 6.'],
    ['Qual o tamanho de uma union?', 'O do maior campo, porque todos dividem a mesma memória.'],
    ['Uma struct pode ter um campo do próprio tipo?', 'Não. Mas pode ter um ponteiro para o próprio tipo: a base das listas ligadas.'],
  ],
  termos: [
    ['Struct', 'Tipo criado pelo programador que agrupa vários campos sob um nome, como uma ficha.'],
    ['Campo (membro)', 'Cada item de uma struct ou union, com nome e tipo próprios.'],
    ['Operador seta (->)', 'Acessa um campo através de um ponteiro para struct: `p->nota` é `(*p).nota`.'],
    ['Inicializador designado', 'Inicialização pelo nome do campo, como `{.nota = 9.5}`. Campos não citados viram zero.'],
    ['typedef', 'Cria um apelido para um tipo existente.'],
    ['Cópia rasa', 'Cópia que duplica ponteiros, mas não os dados apontados: as duas cópias dividem os mesmos dados.'],
    ['Padding', 'Bytes de enchimento entre campos, ou no fim, para respeitar o alinhamento.'],
    ['enum', 'Tipo com constantes inteiras nomeadas. A primeira vale 0 e cada seguinte vale 1 a mais.'],
    ['union', 'Tipo em que todos os campos ocupam a mesma memória. Só um vale por vez.'],
    ['Tagged union', 'Struct com uma etiqueta, em geral um enum, que diz qual campo da union está em uso.'],
  ],
});
