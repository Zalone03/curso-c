// Módulo 23: Projeto final, Gerenciador de notas
// BASE = versão básica do projeto, usada como código inicial dos exercícios "programa".
const BASE_M23 = String.raw`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define TAM_NOME 32

typedef struct {
    char nome[TAM_NOME];
    double n1;
    double n2;
} Aluno;

typedef struct {
    Aluno *dados;
    size_t qtd;
    size_t cap;
} Turma;

double media(const Aluno *a) {
    return (a->n1 + a->n2) / 2.0;
}

int adicionar(Turma *t, const char *nome, double n1, double n2) {
    if (t->qtd == t->cap) {
        size_t nova = (t->cap == 0) ? 4 : t->cap * 2;
        Aluno *tmp = realloc(t->dados, nova * sizeof *tmp);
        if (tmp == NULL) {
            return 0;
        }
        t->dados = tmp;
        t->cap = nova;
    }
    Aluno *a = &t->dados[t->qtd];
    snprintf(a->nome, sizeof a->nome, "%s", nome);
    a->n1 = n1;
    a->n2 = n2;
    t->qtd++;
    return 1;
}

void listar(const Turma *t) {
    if (t->qtd == 0) {
        printf("Nenhum aluno cadastrado.\n");
        return;
    }
    for (size_t i = 0; i < t->qtd; i++) {
        const Aluno *a = &t->dados[i];
        printf("%zu. %s: %.1f e %.1f -> media %.2f\n", i + 1, a->nome, a->n1, a->n2, media(a));
    }
}

/* ESCREVA AQUI A FUNCAO NOVA (se precisar de uma) */

int main(void) {
    Turma turma = {NULL, 0, 0};
    char linha[128];

    while (fgets(linha, sizeof linha, stdin) != NULL) {
        char cmd[16];
        char nome[TAM_NOME];
        char sobra;
        double n1, n2;

        linha[strcspn(linha, "\n")] = '\0';
        if (sscanf(linha, "%15s", cmd) != 1) {
            continue;
        }

        if (strcmp(cmd, "novo") == 0) {
            if (sscanf(linha, "novo %31s %lf %lf %c", nome, &n1, &n2, &sobra) != 3) {
                printf("Uso: novo NOME NOTA1 NOTA2\n");
            } else if (adicionar(&turma, nome, n1, n2)) {
                printf("Adicionado: %s\n", nome);
            }
        } else if (strcmp(cmd, "listar") == 0) {
            listar(&turma);
        /* ADICIONE AQUI O NOVO COMANDO: } else if (strcmp(cmd, "...") == 0) { ... */
        } else if (strcmp(cmd, "sair") == 0) {
            break;
        } else {
            printf("Comando desconhecido: %s\n", cmd);
        }
    }

    free(turma.dados);
    return 0;
}
`;

// Monta a solução: troca os dois comentários-marcadores da BASE pelo código novo (anotado).
function solucaoM23(funcao, comando) {
  const limpa = (s) => s.replace(/^\n/, '').replace(/\n$/, '');
  let s = BASE_M23;
  s = s.replace('/* ESCREVA AQUI A FUNCAO NOVA (se precisar de uma) */', () => limpa(funcao));
  s = s.replace('        /* ADICIONE AQUI O NOVO COMANDO: } else if (strcmp(cmd, "...") == 0) { ... */', () => limpa(comando));
  return s;
}

CURSO.modulo({
  id: 'm23',
  num: 23,
  titulo: 'Projeto final: Gerenciador de notas',
  resumo: 'Structs, memória dinâmica, strings e arquivos juntos num programa de verdade, construído em etapas.',
  tempo: 25,
  objetivos: [
    'Planejar um programa: dados, operações, interação e testes',
    'Montar um vetor dinâmico de structs que cresce com `realloc`',
    'Ler comandos com `fgets` e `sscanf` sem travar',
    'Salvar, recarregar e estender o projeto com comandos novos',
  ],
  secoes: [
    {
      titulo: 'O que vamos construir',
      blocos: [
        ['p', 'Você digita `novo Ana 8.5 7` e o programa responde `Adicionado: Ana`. Digita `melhor` e ele diz quem tem a maior média. É um **interpretador de comandos**, como o terminal onde você chama o gcc. E ele usa quase tudo do curso.'],
        ['tabela', {
          cab: ['Comando', 'O que faz', 'Resposta'],
          linhas: [
            ['`novo NOME NOTA1 NOTA2`', 'Cadastra um aluno (notas de 0 a 10)', '`Adicionado: Ana`'],
            ['`listar`', 'Mostra os alunos e suas médias', '`1. Ana: 8.5 e 7.0 -> media 7.75`'],
            ['`media`', 'Média da turma', '`Media da turma: 7.58 (3 alunos)`'],
            ['`melhor`', 'Aluno com a maior média', '`Melhor: Carla (9.25)`'],
            ['`salvar ARQUIVO`', 'Grava a turma num arquivo de texto', '`Salvo em turma.txt (3 alunos)`'],
            ['`carregar ARQUIVO`', 'Troca a turma pelo conteúdo do arquivo', '`Carregado de turma.txt (3 alunos)`'],
            ['`ajuda`', 'Lista os comandos', ''],
            ['`sair`', 'Encerra', '`Ate mais!`'],
          ],
        }],
        ['p', 'Antes de digitar código, responda no papel:'],
        ['passos', [
          '**Dados**: um aluno tem nome e duas notas; a turma tem quantos alunos vierem.',
          '**Operações**: média, adicionar, listar, melhor, salvar, carregar. Cada uma vira uma função.',
          '**Interação**: uma linha por comando; a primeira palavra diz o que fazer.',
          '**Testes**: os comandos num texto e a saída exata esperada.',
        ]],
        ['nota', 'As mensagens do programa estão **sem acentos** (`media`, `Ate mais!`) de propósito: assim aparecem certas em qualquer terminal do Windows, mesmo sem o `chcp 65001` do [[m02]].'],
        ['checagem', {
          p: 'Por que a turma precisa de **memória dinâmica**, e não de `Aluno turma[30];`?',
          op: ['Arrays comuns não guardam structs', 'Não sabemos quantos alunos virão', 'Memória dinâmica é mais rápida', '`printf` não funciona com arrays'],
          c: 1,
          exp: 'O tamanho de um array comum é decidido ao compilar. Com 30 posições, o 31º aluno não cabe; com 10 000, quase tudo fica vazio. Um vetor dinâmico cresce conforme precisa.',
        }],
      ],
    },
    {
      titulo: 'Uma turma que cresce',
      blocos: [
        ['p', 'Quantos alunos virão? Ninguém sabe. Por isso a turma é um **vetor dinâmico** ([[m13]]): um bloco no heap que dobra de tamanho quando enche. Três campos o controlam: onde ele está, quantos alunos tem e quantos cabem.'],
        ['codigo', {
          arquivo: 'turma.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>                                  //> Para «realloc» e «free».

#define TAM_NOME 32                                  //> 31 letras + o «'\0'».

typedef struct {                                     //> Um aluno ([[m14]]).
    char nome[TAM_NOME];                             //> O nome mora DENTRO da struct.
    double n1;
    double n2;
} Aluno;

typedef struct {                                     //> A turma inteira.
    Aluno *dados;                                    //> Endereço do bloco no heap. NULL enquanto vazio.
    size_t qtd;                                      //> Quantos alunos estão guardados.
    size_t cap;                                      //> Quantos cabem no bloco (a **capacidade**).
} Turma;

double media(const Aluno *a) {                       //> Recebe o endereço: não copia a struct. «const» = só leitura.
    return (a->n1 + a->n2) / 2.0;                    //> «a->n1»: campo do aluno apontado.
}

int adicionar(Turma *t, const char *nome, double n1, double n2) {  //> Devolve 1 (ok) ou 0 (faltou memória).
    if (t->qtd == t->cap) {                          //> Cheio? Na primeira vez também: 0 == 0.
        size_t nova = (t->cap == 0) ? 4 : t->cap * 2;          //> 4 na primeira vez; depois, o dobro.
        Aluno *tmp = realloc(t->dados, nova * sizeof *tmp);    //> Pede um bloco maior. «realloc(NULL, n)» age como «malloc(n)».
        if (tmp == NULL) {                           //> Falhou: o bloco antigo continua intacto...
            return 0;                                //> ...e nenhum aluno se perde.
        }
        t->dados = tmp;                              //> O bloco pode ter mudado de endereço.
        t->cap = nova;
    }
    Aluno *a = &t->dados[t->qtd];                    //> Primeira posição livre: índice «qtd».
    snprintf(a->nome, sizeof a->nome, "%s", nome);   //> Copia o nome sem passar de 32 bytes.
    a->n1 = n1;
    a->n2 = n2;
    t->qtd++;                                        //> Um aluno a mais.
    return 1;
}

int main(void) {
    Turma turma = {NULL, 0, 0};                      //> Turma vazia: sem bloco, 0 alunos, capacidade 0.
    const char *nomes[] = {"Ana", "Bruno", "Carla", "Davi", "Eva"};
    for (int i = 0; i < 5; i++) {
        adicionar(&turma, nomes[i], 5.0 + i, 7.0);   //> Notas inventadas, só para o teste.
        printf("%s entrou: qtd=%zu cap=%zu\n", nomes[i], turma.qtd, turma.cap);  //> Mostra o vetor crescendo.
    }
    printf("Media da Eva: %.2f\n", media(&turma.dados[4]));
    free(turma.dados);                               //> Todo «realloc» tem seu «free».
    return 0;
}
`,
          saida: 'Ana entrou: qtd=1 cap=4\nBruno entrou: qtd=2 cap=4\nCarla entrou: qtd=3 cap=4\nDavi entrou: qtd=4 cap=4\nEva entrou: qtd=5 cap=8\nMedia da Eva: 8.00',
        }],
        ['memoria', {
          titulo: 'Depois de 3 alunos: `turma` (na pilha) aponta para o bloco no heap',
          celulas: [
            { nome: 'turma.dados', valor: 'endereço', tipo: 'Aluno *', aponta: 'dados[0]', dest: true },
            { nome: 'turma.qtd', valor: '3', tipo: 'size_t' },
            { nome: 'turma.cap', valor: '4', tipo: 'size_t' },
            { nome: 'dados[0]', valor: 'Ana', tipo: 'heap' },
            { nome: 'dados[1]', valor: 'Bruno', tipo: 'heap' },
            { nome: 'dados[2]', valor: 'Carla', tipo: 'heap' },
            { nome: 'dados[3]', valor: '?', tipo: 'heap, livre', lixo: true },
          ],
          nota: '`dados[3]` existe, mas ainda tem lixo: por isso os laços vão só até `qtd`, nunca até `cap`.',
        }],
        ['atencao', 'Nunca escreva `t->dados = realloc(t->dados, ...)`. Se falhar, ele devolve `NULL` e você perde o único endereço do bloco antigo, com todos os alunos dentro.'],
        ['nota', 'Por que **dobrar**? Cada `realloc` pode copiar o vetor inteiro. Dobrando, chegar a 1000 alunos custa só 9 alocações (4, 8, 16, ..., 1024); crescendo de 1 em 1, seriam 1000. Na média, cada inserção custa tempo constante: custo **amortizado** O(1) ([[m20]]).'],
        ['checagem', {
          p: 'Com essa regra, qual é a capacidade depois do **9º** aluno?',
          op: ['9', '12', '16', '32'],
          c: 2,
          exp: 'A capacidade vai de 4 para 8 no 5º aluno e para 16 no 9º, porque com 8 alunos o bloco estava cheio. Ela só muda quando `qtd == cap`.',
        }],
      ],
    },
    {
      titulo: 'Lendo comandos sem travar',
      blocos: [
        ['p', 'Se o usuário digitar `novo Bia oito 7`, um `scanf` direto falha e deixa `oito` preso na entrada, travando as leituras seguintes. A saída: `fgets` tira a linha inteira e `sscanf` analisa a cópia, conferindo o retorno.'],
        ['codigo', {
          arquivo: 'comandos.c',
          fonte: String.raw`
#include <stdio.h>
#include <string.h>                                     //> «strcmp» e «strcspn».

int main(void) {
    char linha[128];                                    //> Uma linha digitada (até 127 caracteres).
    while (fgets(linha, sizeof linha, stdin) != NULL) { //> Uma linha por volta. NULL = fim da entrada.
        char cmd[16], nome[32], sobra;
        double n1, n2;
        linha[strcspn(linha, "\n")] = '\0';             //> Troca o «'\n'» final por «'\0'».
        if (sscanf(linha, "%15s", cmd) != 1) {          //> Primeira palavra. Linha vazia devolve -1...
            continue;                                   //> ...e é ignorada.
        }
        if (strcmp(cmd, "novo") == 0) {                 //> Strings se comparam com «strcmp», nunca com «==».
            int lidos = sscanf(linha, "novo %31s %lf %lf %c", nome, &n1, &n2, &sobra);
            //> «%31s» cabe em «nome[32]». O «%c» final pega texto sobrando: aí o retorno vira 4.
            if (lidos == 3) {                           //> Só 3 é uma linha perfeita.
                printf("ok: %s %.1f %.1f\n", nome, n1, n2);
            } else {
                printf("Uso: novo NOME NOTA1 NOTA2 (lidos=%d)\n", lidos);
            }
        } else if (strcmp(cmd, "sair") == 0) {
            break;                                      //> Sai do laço.
        } else {
            printf("Comando desconhecido: %s\n", cmd);
        }
    }
    return 0;
}
`,
          entrada: 'novo Ana 8.5 7\nnovo Bia oito 7\nnovo Caio 6 7 9\n\npular\nsair\nnovo Davi 5 5\n',
          saida: 'ok: Ana 8.5 7.0\nUso: novo NOME NOTA1 NOTA2 (lidos=1)\nUso: novo NOME NOTA1 NOTA2 (lidos=4)\nComando desconhecido: pular',
        }],
        ['p', 'Confira: `oito` não é número, então só o nome foi lido (1). Em `Caio 6 7 9`, o `%c` pegou o 9 (4). A linha vazia sumiu, e depois de `sair` nada mais é lido.'],
        ['dica', 'O programa não pergunta "Digite um comando:" de propósito: a saída tem só respostas, e um teste automático compara tudo de uma vez. O próprio gcc trabalha assim.'],
        ['checagem', {
          p: 'Por que `%31s` e não só `%s` para ler o nome em `char nome[32]`?',
          op: ['Para ler até 31 palavras', 'Para nunca passar de 31 letras e sobrar lugar para o `\'\\0\'`', 'Porque `%s` não lê letras maiúsculas', 'Tanto faz'],
          c: 1,
          exp: 'Com `%s` puro, um nome de 50 letras escreveria além do array: estouro de buffer ([[m10]]). O limite 31 deixa o último byte para o `\'\\0\'`.',
        }],
      ],
    },
    {
      titulo: 'O programa completo',
      blocos: [
        ['p', 'Junte a turma com o laço de comandos e acrescente validação das notas, `media`, `melhor`, `ajuda` e arquivo. Este é o resultado. Leia com calma: você já conhece cada peça.'],
        ['codigo', {
          arquivo: 'notas.c',
          fonte: String.raw`
#include <stdio.h>                                   //> «printf», «fgets», «sscanf», «fopen», «fprintf».
#include <stdlib.h>                                  //> «realloc» e «free».
#include <string.h>                                  //> «strcmp» e «strcspn».

#define TAM_NOME 32                                  //> Definido num lugar só: mudar aqui muda tudo.

typedef struct {                                     //> Os dados de UM aluno.
    char nome[TAM_NOME];                             //> O nome mora dentro da struct.
    double n1;                                       //> Primeira nota.
    double n2;                                       //> Segunda nota.
} Aluno;

typedef struct {                                     //> Vetor dinâmico de alunos.
    Aluno *dados;                                    //> Bloco no heap (NULL enquanto vazio).
    size_t qtd;                                      //> Alunos guardados.
    size_t cap;                                      //> Capacidade do bloco atual.
} Turma;

double media(const Aluno *a) {                       //> Média de um aluno. «const» = só leitura.
    return (a->n1 + a->n2) / 2.0;                    //> «->» acessa o campo pelo ponteiro.
}

int adicionar(Turma *t, const char *nome, double n1, double n2) {  //> Igual à etapa anterior.
    if (t->qtd == t->cap) {                          //> Cheio? Precisa crescer.
        size_t nova = (t->cap == 0) ? 4 : t->cap * 2;  //> 4 na primeira vez; depois, o dobro.
        Aluno *tmp = realloc(t->dados, nova * sizeof *tmp);  //> Sempre num ponteiro TEMPORÁRIO.
        if (tmp == NULL) {
            return 0;
        }
        t->dados = tmp;
        t->cap = nova;
    }
    Aluno *a = &t->dados[t->qtd];                    //> Primeira posição livre.
    snprintf(a->nome, sizeof a->nome, "%s", nome);   //> Cópia segura do nome.
    a->n1 = n1;
    a->n2 = n2;
    t->qtd++;
    return 1;
}

void listar(const Turma *t) {
    if (t->qtd == 0) {                               //> Turma vazia: avise. Silêncio confunde o usuário.
        printf("Nenhum aluno cadastrado.\n");
        return;                                      //> Saída antecipada ([[m08]]).
    }
    for (size_t i = 0; i < t->qtd; i++) {            //> Só as posições usadas.
        const Aluno *a = &t->dados[i];               //> Apelido curto para o aluno atual.
        printf("%zu. %s: %.1f e %.1f -> media %.2f\n", i + 1, a->nome, a->n1, a->n2, media(a));  //> «i + 1»: pessoas contam a partir de 1.
    }
}

void media_turma(const Turma *t) {
    if (t->qtd == 0) {                               //> Sem este teste, dividiríamos por zero.
        printf("Turma vazia.\n");
        return;
    }
    double soma = 0.0;                               //> Acumulador ([[m07]]).
    for (size_t i = 0; i < t->qtd; i++) {
        soma += media(&t->dados[i]);                 //> Soma a média de cada aluno.
    }
    printf("Media da turma: %.2f (%zu alunos)\n", soma / t->qtd, t->qtd);  //> «double / size_t» dá double: a divisão tem decimais.
}

void melhor_aluno(const Turma *t) {
    if (t->qtd == 0) {                               //> Sem isso, «t->dados[0]» abaixo nem existiria.
        printf("Turma vazia.\n");
        return;
    }
    const Aluno *melhor = &t->dados[0];              //> Supõe que o primeiro é o melhor...
    for (size_t i = 1; i < t->qtd; i++) {            //> ...e compara com os demais.
        if (media(&t->dados[i]) > media(melhor)) {   //> «>» e não «>=»: no empate, fica o primeiro cadastrado.
            melhor = &t->dados[i];                   //> Guarda o ENDEREÇO do campeão, sem copiar a struct.
        }
    }
    printf("Melhor: %s (%.2f)\n", melhor->nome, media(melhor));
}

int salvar(const Turma *t, const char *arquivo) {    //> Devolve 1 (ok) ou 0 (erro).
    FILE *f = fopen(arquivo, "w");                   //> «"w"» cria o arquivo ou APAGA o conteúdo anterior ([[m15]]).
    if (f == NULL) {                                 //> Pasta inexistente, falta de permissão...
        return 0;
    }
    for (size_t i = 0; i < t->qtd; i++) {
        fprintf(f, "%s %.2f %.2f\n", t->dados[i].nome, t->dados[i].n1, t->dados[i].n2);  //> Uma linha por aluno, ex.: «Ana 8.50 7.00».
    }
    fclose(f);                                       //> Fechar garante que tudo foi gravado.
    return 1;
}

int carregar(Turma *t, const char *arquivo) {
    FILE *f = fopen(arquivo, "r");                   //> «"r"»: só leitura. Arquivo inexistente dá NULL.
    if (f == NULL) {
        return 0;                                    //> A turma atual fica intacta.
    }
    t->qtd = 0;                                      //> Só esvazia depois de abrir. O bloco é reaproveitado.
    char linha[128];
    char nome[TAM_NOME];
    double n1, n2;
    while (fgets(linha, sizeof linha, f) != NULL) {  //> Linha por linha até o fim: o jeito certo de ler texto.
        if (sscanf(linha, "%31s %lf %lf", nome, &n1, &n2) == 3) {  //> Linhas estragadas são ignoradas.
            adicionar(t, nome, n1, n2);              //> Reaproveita a função do comando «novo».
        }
    }
    fclose(f);                                       //> Terminou de ler: fecha.
    return 1;
}

void ajuda(void) {                                   //> Lista os comandos.
    printf("Comandos:\n");
    printf("  novo NOME NOTA1 NOTA2\n");
    printf("  listar | media | melhor\n");           //> A barra aqui é só texto.
    printf("  salvar ARQUIVO | carregar ARQUIVO\n");
    printf("  ajuda | sair\n");
}

int main(void) {
    Turma turma = {NULL, 0, 0};                      //> Turma vazia.
    char linha[128];

    while (fgets(linha, sizeof linha, stdin) != NULL) {  //> Uma linha por volta, até acabar a entrada ou vir «sair».
        char cmd[16];                                //> Primeira palavra da linha.
        char nome[TAM_NOME];
        char arquivo[64];                            //> Nome do arquivo de «salvar» e «carregar».
        char sobra;                                 //> Só serve para detectar lixo no fim da linha.
        double n1, n2;

        linha[strcspn(linha, "\n")] = '\0';          //> Remove o «'\n'» do fim.
        if (sscanf(linha, "%15s", cmd) != 1) {       //> Linha vazia é ignorada.
            continue;
        }

        if (strcmp(cmd, "novo") == 0) {
            if (sscanf(linha, "novo %31s %lf %lf %c", nome, &n1, &n2, &sobra) != 3) {  //> Formato errado ou texto sobrando.
                printf("Uso: novo NOME NOTA1 NOTA2\n");
            } else if (n1 < 0 || n1 > 10 || n2 < 0 || n2 > 10) {  //> Formato certo, mas valor fora da faixa.
                printf("Notas devem estar entre 0 e 10.\n");
            } else if (adicionar(&turma, nome, n1, n2)) {  //> Passa o ENDEREÇO: «adicionar» altera a turma.
                printf("Adicionado: %s\n", nome);
            } else {
                printf("Sem memoria.\n");            //> O «realloc» falhou.
            }
        } else if (strcmp(cmd, "listar") == 0) {     //> Cada comando é um ramo. O «main» decide; as funções fazem.
            listar(&turma);
        } else if (strcmp(cmd, "media") == 0) {
            media_turma(&turma);
        } else if (strcmp(cmd, "melhor") == 0) {
            melhor_aluno(&turma);
        } else if (strcmp(cmd, "salvar") == 0) {
            if (sscanf(linha, "salvar %63s", arquivo) != 1) {  //> Até 63 caracteres: cabe em «arquivo[64]».
                printf("Uso: salvar ARQUIVO\n");
            } else if (salvar(&turma, arquivo)) {
                printf("Salvo em %s (%zu alunos)\n", arquivo, turma.qtd);
            } else {
                printf("Erro ao salvar %s\n", arquivo);
            }
        } else if (strcmp(cmd, "carregar") == 0) {   //> Mesma estrutura: validar, tentar, informar.
            if (sscanf(linha, "carregar %63s", arquivo) != 1) {
                printf("Uso: carregar ARQUIVO\n");
            } else if (carregar(&turma, arquivo)) {
                printf("Carregado de %s (%zu alunos)\n", arquivo, turma.qtd);
            } else {
                printf("Erro ao abrir %s\n", arquivo);
            }
        } else if (strcmp(cmd, "ajuda") == 0) {
            ajuda();
        } else if (strcmp(cmd, "sair") == 0) {
            break;                                   //> Sai do laço; o «free» abaixo ainda roda.
        } else {
            printf("Comando desconhecido: %s (digite ajuda)\n", cmd);
        }
    }

    free(turma.dados);                               //> «free(NULL)» é permitido e não faz nada.
    printf("Ate mais!\n");                           //> Sem acento: funciona em qualquer terminal.
    return 0;
}
`,
          entrada: 'ajuda\nnovo Ana 8.5 7\nnovo Bruno 5 6.5\nnovo Carla 9 9.5\nnovo Davi 11 5\nnovo Eva oito 7\nlistar\nmedia\nmelhor\nsalvar turma.txt\nnovo Fabio 6 6\nlistar\ncarregar turma.txt\nlistar\ncarregar nada.txt\nvoar\n\nsair\nlistar\n',
          saida: 'Comandos:\n  novo NOME NOTA1 NOTA2\n  listar | media | melhor\n  salvar ARQUIVO | carregar ARQUIVO\n  ajuda | sair\nAdicionado: Ana\nAdicionado: Bruno\nAdicionado: Carla\nNotas devem estar entre 0 e 10.\nUso: novo NOME NOTA1 NOTA2\n1. Ana: 8.5 e 7.0 -> media 7.75\n2. Bruno: 5.0 e 6.5 -> media 5.75\n3. Carla: 9.0 e 9.5 -> media 9.25\nMedia da turma: 7.58 (3 alunos)\nMelhor: Carla (9.25)\nSalvo em turma.txt (3 alunos)\nAdicionado: Fabio\n1. Ana: 8.5 e 7.0 -> media 7.75\n2. Bruno: 5.0 e 6.5 -> media 5.75\n3. Carla: 9.0 e 9.5 -> media 9.25\n4. Fabio: 6.0 e 6.0 -> media 6.00\nCarregado de turma.txt (3 alunos)\n1. Ana: 8.5 e 7.0 -> media 7.75\n2. Bruno: 5.0 e 6.5 -> media 5.75\n3. Carla: 9.0 e 9.5 -> media 9.25\nErro ao abrir nada.txt\nComando desconhecido: voar (digite ajuda)\nAte mais!',
        }],
        ['p', 'Na sessão: `Davi 11 5` cai na validação da faixa, `Eva oito 7` no `sscanf`. Depois de `salvar`, o Fabio entra; `carregar` volta ao arquivo e ele some. `carregar nada.txt` falha sem estragar a turma. O arquivo gravado fica assim:'],
        ['terminal', String.raw`
Ana 8.50 7.00
Bruno 5.00 6.50
Carla 9.00 9.50`],
        ['atencao', 'Limites honestos: nomes com espaço (`Ana Maria`) não funcionam, porque `%31s` para no espaço; linhas acima de 127 caracteres se partem em duas leituras.'],
        ['checagem', {
          p: 'Depois de `carregar nada.txt` falhar, o que acontece com a turma que estava na memória?',
          op: ['Fica vazia', 'Continua igual', 'O programa encerra', 'Ganha um aluno vazio'],
          c: 1,
          exp: '`carregar` só zera `qtd` depois que o `fopen` dá certo. Se o arquivo não abre, devolve 0 antes de tocar na turma.',
        }],
      ],
    },
    {
      titulo: 'Tente quebrar o seu programa',
      blocos: [
        ['p', 'Um programa só está pronto quando você tentou quebrá-lo e não conseguiu. Teste cada comando com quatro tipos de caso:'],
        ['tabela', {
          cab: ['Caso', 'Exemplo neste projeto'],
          linhas: [
            ['**Vazio**', '`listar`, `media` e `melhor` sem nenhum aluno'],
            ['**Um só**', 'Um aluno: ele é o melhor e a média da turma é a dele'],
            ['**Muitos**', 'Mais de 4 alunos, para forçar o `realloc`'],
            ['**Inválido**', 'Nota 11, nota `oito`, texto sobrando, linha vazia, comando inexistente'],
          ],
        }],
        ['p', 'Fora da plataforma, compile e mande um arquivo de comandos como se fosse o teclado:'],
        ['terminal', String.raw`
> gcc -Wall -Wextra -std=c17 notas.c -o notas.exe
> Get-Content comandos.txt | .\notas.exe
Adicionado: Ana
Adicionado: Bruno
...`],
        ['dica', 'Guarde `comandos.txt` e a saída esperada. A cada mudança, rode tudo de novo: é o **teste de regressão**, que garante que nada que funcionava quebrou. É o que o botão **Corrigir** faz.'],
        ['nota', 'No `cmd` e no Linux, o clássico é `notas.exe < comandos.txt`; o PowerShell não aceita `<`. Digitando à mão, **Ctrl+Z e Enter** encerra a entrada no Windows (Ctrl+D no Linux). Para caçar vazamentos, Valgrind e AddressSanitizer funcionam no Linux; no Windows existe o Dr. Memory. Sem ferramenta, a disciplina resolve: aqui há um único `free`, no fim do `main`.'],
      ],
    },
    {
      titulo: 'Próximos passos',
      blocos: [
        ['p', 'Você viu a linguagem C inteira. Fluência vem de escrever programas. Ideias, da mais fácil para a mais difícil:'],
        ['tabela', {
          cab: ['Projeto', 'O que você treina'],
          linhas: [
            ['Jogo da forca', 'Strings, laços, `ctype.h`'],
            ['Agenda com arquivo binário', 'Structs, `fwrite`/`fread`, `fseek` ([[m15]])'],
            ['Calculadora RPN (`3 4 + 2 *`)', 'Pilha, `strtod`, tratamento de erros ([[m20]])'],
            ['Compressor RLE (`AAAB` vira `3A1B`)', 'Arquivos byte a byte'],
            ['Jogo da Vida de Conway', 'Matrizes 2D, simulação'],
            ['Lista de tarefas com lista ligada', 'Ponteiros, `malloc`/`free` ([[m20]])'],
            ['Avaliador de expressões (`2*(3+4)`)', 'Recursão e análise de texto'],
          ],
        }],
        ['sub', 'Para continuar estudando'],
        ['lista', [
          '**The C Programming Language** (Kernighan e Ritchie): o clássico, curto e denso.',
          '**C Programming: A Modern Approach** (K. N. King): o livro-texto mais didático.',
          '**cppreference.com** (seção C): a referência de cada função ([[m22]]).',
          '**Beej\'s Guide to C Programming**: gratuito e leve.',
        ]],
        ['nota', 'Assuntos para depois: Linux e o terminal (o habitat natural do C), Git, make e CMake ([[m16]]), algoritmos e estruturas de dados, sistemas embarcados e sistemas operacionais. E C++ ou Rust: depois do C, você vai entender o *porquê* de muitas decisões dessas linguagens. Para o C moderno em profundidade, **Modern C**, de Jens Gustedt, é gratuito.'],
        ['regra', 'Daqui a alguns dias, reescreva este projeto do zero, sem olhar. Se conseguir, você sabe C de verdade.'],
      ],
    },
  ],
  resumoFinal: [
    'Planeje antes de digitar: dados, operações, interação e testes.',
    'Vetor dinâmico = ponteiro + `qtd` + `cap`; cresça com `realloc` num ponteiro temporário.',
    'Leia linhas com `fgets` e separe os campos com `sscanf`, conferindo o retorno.',
    'Compare strings com `strcmp(a, b) == 0`, nunca com `==`.',
    'Teste o vazio, o um, o muitos e o inválido, a cada mudança.',
    'Todo `realloc` tem um `free`; todo `fopen` que deu certo tem um `fclose`.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Por que ler cada linha com `fgets` e só depois separar com `sscanf`, em vez de usar `scanf` direto?',
      op: [
        'Porque `scanf` não lê números com casas decimais',
        'Linha errada é descartada inteira; com `scanf`, o lixo ficaria preso',
        'Porque `fgets` é muito mais rápido que `scanf`',
        'Porque `sscanf` converte o comando para minúsculas',
      ],
      c: 1,
      exp: '`scanf("%lf", ...)` diante de `oito` falha e deixa `oito` na entrada: a próxima leitura tropeça nele de novo. Com `fgets`, a linha inteira já saiu; o `sscanf` só analisa a cópia.',
    },
    {
      tipo: 'quiz',
      p: 'Por que `adicionar` guarda o resultado do `realloc` em `tmp` antes de atribuir a `t->dados`?',
      op: [
        'Porque `realloc` sempre devolve o mesmo endereço',
        'Por estilo; atribuir direto daria no mesmo',
        'Para poder chamar `free(tmp)` logo depois',
        'Se falhar, devolve `NULL`; atribuir direto perderia o bloco antigo',
      ],
      c: 3,
      exp: 'Com `t->dados = realloc(...)`, uma falha trocaria o endereço por `NULL`: vazamento do bloco e perda de todos os alunos. Com `tmp`, a função só devolve 0 e a turma fica intacta.',
    },
    {
      tipo: 'saida',
      p: 'Este programa simula só a regra de crescimento da capacidade. Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    size_t qtd = 0, cap = 0;
    for (int i = 1; i <= 9; i++) {
        if (qtd == cap) {
            cap = (cap == 0) ? 4 : cap * 2;
            printf("cresceu para %zu\n", cap);
        }
        qtd++;
    }
    printf("qtd=%zu cap=%zu\n", qtd, cap);
    return 0;
}
`,
      resposta: 'cresceu para 4\ncresceu para 8\ncresceu para 16\nqtd=9 cap=16',
      exp: 'Cresce na 1ª volta (0 == 0, vira 4), na 5ª (4 == 4, vira 8) e na 9ª (8 == 8, vira 16). No fim, 9 itens num bloco para 16.',
    },
    {
      tipo: 'saida',
      p: 'Quanto o `sscanf` devolve em cada caso? Escreva a saída exata.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    char nome[32];
    double n1, n2;
    char sobra;
    const char *formato = "novo %31s %lf %lf %c";
    printf("%d\n", sscanf("novo Ana 8 7", formato, nome, &n1, &n2, &sobra));
    printf("%d\n", sscanf("novo Ana oito 7", formato, nome, &n1, &n2, &sobra));
    printf("%d\n", sscanf("novo Ana 8 7 x", formato, nome, &n1, &n2, &sobra));
    printf("%d\n", sscanf("novo", formato, nome, &n1, &n2, &sobra));
    return 0;
}
`,
      resposta: '3\n1\n4\n-1',
      exp: 'Linha certa: 3. `oito` não é número: para depois do nome (1). Texto sobrando: o `%c` pega o `x` (4). Só `novo`: a entrada acaba antes da primeira conversão e o retorno é `EOF` (-1).',
    },
    {
      tipo: 'lacuna',
      p: 'Complete o vetor dinâmico de inteiros (o mesmo padrão da `Turma`, com `int` no lugar de `Aluno`).',
      codigo: String.raw`
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int *dados;
    size_t qtd;
    size_t cap;
} Vetor;

int empilhar(Vetor *v, int x) {
    if (v->qtd [[1]] v->cap) {
        size_t nova = (v->cap == 0) ? 4 : v->cap * 2;
        int *tmp = [[2]](v->dados, nova * sizeof *tmp);
        if (tmp == [[3]]) {
            return 0;
        }
        v->dados = tmp;
        v->cap = nova;
    }
    v->dados[v->qtd] = x;
    v->qtd[[4]];
    return 1;
}

int main(void) {
    Vetor v = {NULL, 0, 0};
    for (int i = 1; i <= 5; i++) {
        empilhar(&v, i * 10);
    }
    for (size_t i = 0; i < v.qtd; i++) {
        printf("%d ", v.dados[i]);
    }
    printf("\n(qtd=%zu, cap=%zu)\n", v.qtd, v.cap);
    [[5]](v.dados);
    return 0;
}
`,
      respostas: [['=='], ['realloc'], ['NULL'], ['++', '+= 1'], ['free']],
      saida: '10 20 30 40 50\n(qtd=5, cap=8)',
      exp: 'Cresce quando está cheio (`==`), com `realloc` num temporário testado contra `NULL`; depois de gravar, `qtd++`; no fim, `free` devolve o bloco.',
    },
    {
      tipo: 'erro',
      p: 'Esta função `listar` às vezes mostra um aluno-fantasma com nome estranho, ou trava. Onde está o erro?',
      codigo: String.raw`
void listar(const Turma *t) {
    for (size_t i = 0; i <= t->qtd; i++) {
        const Aluno *a = &t->dados[i];
        printf("%zu. %s: media %.2f\n", i + 1, a->nome, media(a));
    }
}
`,
      linha: 2,
      exp: 'Clássico *off-by-one* ([[m07]]): os alunos vão de 0 até `qtd - 1`. Com `<=`, a última volta lê `dados[qtd]`, que é lixo ou fica fora do bloco. O certo é `i < t->qtd`.',
    },
    {
      tipo: 'erro',
      p: 'Este laço nunca para quando o usuário digita `sair`. Clique na linha culpada.',
      codigo: String.raw`
#include <stdio.h>
#include <string.h>

int main(void) {
    char linha[128];
    char cmd[16];
    while (fgets(linha, sizeof linha, stdin) != NULL) {
        if (sscanf(linha, "%15s", cmd) != 1) {
            continue;
        }
        if (cmd == "sair") {
            break;
        }
        printf("Comando: %s\n", cmd);
    }
    return 0;
}
`,
      linha: 11,
      exp: '`cmd == "sair"` compara **endereços** (o do array e o do literal), que nunca são iguais; o gcc até avisa. Para comparar o conteúdo: `strcmp(cmd, "sair") == 0`.',
    },
    {
      tipo: 'programa',
      p: 'O código inicial é a versão básica do gerenciador (`novo`, `listar`, `sair`). Acrescente o comando `aprovados`: mostra, na ordem de cadastro, cada aluno com média **maior ou igual a 6.0**, no formato `Nome (media)` com 2 casas, como `Ana (7.75)`. Se ninguém passar, mostre `Nenhum aprovado.`',
      inicial: BASE_M23,
      exemplos: 2,
      testes: [
        { entrada: 'novo Ana 8.5 7\nnovo Bruno 5 6.5\nnovo Carla 9 9.5\naprovados\n', saida: 'Adicionado: Ana\nAdicionado: Bruno\nAdicionado: Carla\nAna (7.75)\nCarla (9.25)\n' },
        { entrada: 'novo Davi 6 6\nnovo Eva 5.9 6\naprovados\n', saida: 'Adicionado: Davi\nAdicionado: Eva\nDavi (6.00)\n' },
        { entrada: 'aprovados\n', saida: 'Nenhum aprovado.\n' },
        { entrada: 'novo Gil 2 3\naprovados\n', saida: 'Adicionado: Gil\nNenhum aprovado.\n' },
      ],
      dicas: [
        'Escreva `void aprovados(const Turma *t)` no lugar do comentário `ESCREVA AQUI A FUNCAO NOVA` e chame-a num novo `else if`.',
        'Percorra de 0 até `t->qtd` usando `media(&t->dados[i])`. Uma variável `achou` (0 ou 1) diz se alguém foi mostrado.',
        'Média exatamente 6.0 é aprovado: a condição é `>=`.',
      ],
      solucao: solucaoM23(String.raw`
void aprovados(const Turma *t) {                     //> Só lê a turma, por isso «const».
    int achou = 0;                                   //> 0 = ninguém mostrado ainda.
    for (size_t i = 0; i < t->qtd; i++) {            //> Na ordem de cadastro.
        double m = media(&t->dados[i]);              //> Calcula uma vez e reaproveita.
        if (m >= 6.0) {                              //> «>=»: quem tem exatamente 6.0 também passa.
            printf("%s (%.2f)\n", t->dados[i].nome, m);
            achou = 1;
        }
    }
    if (!achou) {                                    //> Ninguém passou, ou a turma está vazia.
        printf("Nenhum aprovado.\n");
    }
}
`, String.raw`
        } else if (strcmp(cmd, "aprovados") == 0) {  //> Novo comando...
            aprovados(&turma);                       //> ...que só chama a função.
`),
      exp: 'O teste com `Davi 6 6` (média exatamente 6.00) e `Eva 5.9 6` (5.95) pega o erro clássico de usar `>` no lugar de `>=`. Casos-limite são os que mais pegam bugs.',
    },
    {
      tipo: 'programa',
      p: 'Acrescente o comando `remove NOME`: remove o aluno **mantendo a ordem dos demais** e mostra `Removido: NOME`. Se não existir: `Nao encontrado: NOME`. Sem nome: `Uso: remove NOME`.',
      inicial: BASE_M23,
      exemplos: 2,
      testes: [
        { entrada: 'novo Ana 8 7\nnovo Bia 5 5\nnovo Caio 9 9\nremove Bia\nlistar\n', saida: 'Adicionado: Ana\nAdicionado: Bia\nAdicionado: Caio\nRemovido: Bia\n1. Ana: 8.0 e 7.0 -> media 7.50\n2. Caio: 9.0 e 9.0 -> media 9.00\n' },
        { entrada: 'novo Ana 8 7\nnovo Bia 5 5\nremove Bia\nlistar\nremove Ana\nlistar\n', saida: 'Adicionado: Ana\nAdicionado: Bia\nRemovido: Bia\n1. Ana: 8.0 e 7.0 -> media 7.50\nRemovido: Ana\nNenhum aluno cadastrado.\n' },
        { entrada: 'remove Ana\nnovo Ana 8 7\nremove Zeca\nremove\nlistar\n', saida: 'Nao encontrado: Ana\nAdicionado: Ana\nNao encontrado: Zeca\nUso: remove NOME\n1. Ana: 8.0 e 7.0 -> media 7.50\n' },
        { entrada: 'novo A 1 1\nnovo B 2 2\nnovo C 3 3\nremove A\nnovo D 4 4\nlistar\n', saida: 'Adicionado: A\nAdicionado: B\nAdicionado: C\nRemovido: A\nAdicionado: D\n1. B: 2.0 e 2.0 -> media 2.00\n2. C: 3.0 e 3.0 -> media 3.00\n3. D: 4.0 e 4.0 -> media 4.00\n' },
      ],
      dicas: [
        'Ache o índice `i` do aluno. Para manter a ordem, cada aluno à direita dele anda uma casa para a esquerda.',
        'Desloque com `t->dados[j] = t->dados[j + 1];`. Structs se copiam com `=`, e o nome vai junto.',
        'No fim, `t->qtd--`. A condição `j + 1 < t->qtd` evita a armadilha de `t->qtd - 1` com `size_t` quando `qtd` é 0.',
      ],
      solucao: solucaoM23(String.raw`
int remover(Turma *t, const char *nome) {            //> 1 se removeu, 0 se não achou. Altera a turma: sem «const».
    for (size_t i = 0; i < t->qtd; i++) {            //> Procura o aluno.
        if (strcmp(t->dados[i].nome, nome) == 0) {   //> Achou na posição «i».
            for (size_t j = i; j + 1 < t->qtd; j++) {    //> Puxa os da direita uma casa para a esquerda.
                t->dados[j] = t->dados[j + 1];       //> Copiar struct com «=» copia todos os campos, inclusive o nome.
            }
            t->qtd--;                                //> Um a menos. A capacidade continua a mesma.
            return 1;
        }
    }
    return 0;                                        //> Não existia.
}
`, String.raw`
        } else if (strcmp(cmd, "remove") == 0) {
            if (sscanf(linha, "remove %31s", nome) != 1) {   //> Sem nome depois de «remove».
                printf("Uso: remove NOME\n");
            } else if (remover(&turma, nome)) {      //> Passa o endereço: «remover» modifica a turma.
                printf("Removido: %s\n", nome);
            } else {
                printf("Nao encontrado: %s\n", nome);
            }
`),
      exp: 'Remover do meio de um array custa O(n): os seguintes precisam andar. Se a ordem não importasse, bastaria copiar o último para o buraco, em O(1). Listas ligadas ([[m20]]) removem sem deslocar nada.',
    },
  ],
  flashcards: [
    ['Quais as 4 perguntas para planejar um programa?', 'Que dados existem? Que operações? Como o usuário interage? Como vou testar?'],
    ['Quais campos controlam um vetor dinâmico?', 'Ponteiro para o bloco (`dados`), quantidade usada (`qtd`) e capacidade (`cap`). Sempre `qtd <= cap`.'],
    ['Quando o vetor dinâmico precisa crescer?', 'Quando `qtd == cap`: está cheio ou ainda não tem bloco.'],
    ['Por que fazer `realloc` num ponteiro temporário?', 'Se falhar, devolve `NULL` e o bloco antigo continua válido. Atribuir direto perderia o endereço.'],
    ['Por que dobrar a capacidade em vez de somar 1?', 'Poucas realocações: custo médio constante por inserção.'],
    ['Por que ler comandos com `fgets` + `sscanf`?', 'A linha errada sai inteira da entrada e é descartada, sem travar as próximas.'],
    ['O que `sscanf` devolve?', 'Quantos campos converteu. `EOF` (-1) se o texto acabou antes da primeira conversão.'],
    ['Para que serve o `%c` final em `"novo %31s %lf %lf %c"`?', 'Detectar texto sobrando: se houver, o retorno vira 4 e a linha é recusada.'],
    ['Como remover o `\'\\n\'` que o `fgets` guarda?', '`linha[strcspn(linha, "\\n")] = \'\\0\';`'],
    ['Como comparar o comando com `"sair"`?', '`strcmp(cmd, "sair") == 0`. Nunca `cmd == "sair"`, que compara endereços.'],
    ['Quais 4 tipos de caso testar?', 'Vazio, um só, muitos e inválido.'],
    ['O que é teste de regressão?', 'Rodar de novo todos os testes antigos após uma mudança, para garantir que nada quebrou.'],
  ],
  termos: [
    ['Interpretador de comandos', 'Programa que lê comandos de texto, um por linha, e executa a ação de cada um.'],
    ['Vetor dinâmico', 'Array no heap que cresce conforme precisa, controlado por um ponteiro, uma quantidade e uma capacidade.'],
    ['Capacidade', 'Quantos elementos cabem no bloco alocado (diferente de quantos estão em uso).'],
    ['Custo amortizado', 'Custo médio de uma operação ao longo de muitas execuções. Dobrar a capacidade torna a inserção O(1) amortizado.'],
    ['Persistência', 'Guardar dados em arquivo para que sobrevivam ao fim do programa.'],
    ['Validação de entrada', 'Conferir formato e valores de tudo o que vem de fora antes de usar.'],
    ['Caso-limite', 'Situação na fronteira do esperado: lista vazia, valor exatamente no limite, um só elemento. É onde os bugs moram.'],
    ['Teste de regressão', 'Repetir os testes antigos depois de uma mudança para garantir que nada que funcionava quebrou.'],
    ['Redirecionamento de entrada', 'Fazer um programa ler de um arquivo como se fosse o teclado: `programa < arquivo`.'],
  ],
});
