CURSO.modulo({
  id: 'm20',
  num: 20,
  titulo: 'Estruturas de dados em C',
  resumo: 'Lista ligada, pilha, fila e árvore de busca feitas do zero com struct, ponteiro e malloc.',
  tempo: 20,
  objetivos: [
    'Construir uma lista ligada: inserir, percorrer, buscar, remover e liberar',
    'Usar pilha (LIFO) e fila circular (FIFO) com arrays',
    'Comparar o custo das operações com a notação O',
    'Inserir e buscar numa árvore binária de busca',
  ],
  secoes: [
    {
      titulo: 'Lista ligada: uma caça ao tesouro',
      blocos: [
        ['p', 'Para pôr um número no começo de um array com 1 milhão de itens, você empurra 1 milhão de itens uma casa para a direita. Numa **lista ligada**, não: cada **nó** guarda um valor e o endereço do próximo. O último aponta para `NULL`.'],
        ['codigo', {
          arquivo: 'tres_nos.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>                     //> Traz «malloc» e «free».

typedef struct No {                     //> «struct No» com o apelido «No». O nome após «struct» é obrigatório aqui.
    int valor;                          //> O dado do nó.
    struct No *prox;                    //> Endereço do próximo nó. A struct não contém a si mesma: aponta para outra igual.
} No;

int main(void) {
    No *a = malloc(sizeof(No));         //> Cada nó nasce no heap, em qualquer endereço.
    No *b = malloc(sizeof(No));         //> Segundo nó.
    No *c = malloc(sizeof(No));         //> Terceiro nó.
    if (a == NULL || b == NULL || c == NULL) {   //> Algum pedido falhou?
        free(a);                        //> «free(NULL)» não faz nada: dá para liberar os três.
        free(b);
        free(c);
        return 1;
    }
    a->valor = 10;                      //> «->» acessa o campo pelo ponteiro ([[m14]]).
    a->prox = b;                        //> O 10 aponta para o nó «b».
    b->valor = 20;
    b->prox = c;                        //> O 20 aponta para «c».
    c->valor = 30;
    c->prox = NULL;                     //> O 30 é o último: NULL marca o fim.

    No *inicio = a;                     //> A lista toda se alcança por **um** ponteiro: o do primeiro nó.
    for (No *p = inicio; p != NULL; p = p->prox) {   //> O laço que você vai escrever mil vezes: começa no primeiro e pula pelo «prox».
        printf("%d -> ", p->valor);     //> Mostra o nó da vez.
    }
    printf("NULL\n");

    free(a);                            //> Cada «malloc» pede o seu «free».
    free(b);
    free(c);
    return 0;
}
`,
          saida: '10 -> 20 -> 30 -> NULL',
        }],
        ['memoria', {
          titulo: 'A lista na memória (endereços fictícios)',
          celulas: [
            { nome: 'inicio', valor: '0x2a10', tipo: 'No *', end: 'pilha', aponta: 'o nó do 10', dest: true },
            { nome: 'nó em 0x2a10', valor: '10 │ 0x7c40', tipo: 'valor │ prox', end: 'heap', aponta: 'o nó do 20' },
            { nome: 'nó em 0x7c40', valor: '20 │ 0x3b08', tipo: 'valor │ prox', end: 'heap', aponta: 'o nó do 30' },
            { nome: 'nó em 0x3b08', valor: '30 │ NULL', tipo: 'valor │ prox', end: 'heap' },
          ],
          nota: 'Os nós **não** ficam lado a lado como num array. O que os une é o campo `prox`.',
        }],
        ['analogia', 'Array é uma fileira de cadeiras parafusadas: achar a 7 é imediato, abrir espaço no começo faz todos mudarem. Lista é caça ao tesouro: cada pista diz onde está a próxima.'],
        ['atencao', 'Percorra sempre com um ponteiro auxiliar, como o `p`. Se você avançar o próprio `inicio`, ele chega a `NULL` e a lista inteira se perde (e vaza).'],
        ['checagem', {
          p: 'Como o programa sabe que chegou ao último nó?',
          op: ['O último nó tem valor 0', 'O `prox` do último nó é `NULL`', '`sizeof` diz o tamanho da lista', 'Ele fica no maior endereço'],
          c: 1,
          exp: 'Por convenção, o último aponta para `NULL`. O valor pode ser qualquer um (até 0), e a posição na memória é arbitrária.',
        }],
      ],
    },
    {
      titulo: 'Inserir, buscar, remover e liberar',
      blocos: [
        ['p', 'Funções que podem trocar o primeiro nó devolvem o novo início. Por isso o uso é sempre `lista = inserir_inicio(lista, 5);`. Rode, mude a ordem das inserções e preveja a saída antes de rodar de novo.'],
        ['codigo', {
          arquivo: 'lista.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>

typedef struct No {                          //> O nó: um valor e o endereço do próximo.
    int valor;                               //> O dado.
    struct No *prox;                         //> Próximo nó (NULL no último).
} No;

No *criar_no(int valor) {                    //> Fabrica um nó no heap, já preenchido.
    No *novo = malloc(sizeof *novo);         //> «sizeof *novo»: o tamanho de um No, mesmo se o tipo mudar.
    if (novo == NULL) {                      //> Sem memória: avisa e encerra.
        fprintf(stderr, "Sem memoria\n");    //> Mensagem na saída de erros.
        exit(1);                             //> Encerra o programa inteiro.
    }
    novo->valor = valor;                     //> Guarda o dado.
    novo->prox = NULL;                       //> Nó novo ainda não aponta para ninguém.
    return novo;                             //> Vive no heap: sobrevive ao fim da função.
}

No *inserir_inicio(No *inicio, int valor) {
    No *novo = criar_no(valor);              //> Fabrica o nó.
    novo->prox = inicio;                     //> O novo aponta para o antigo primeiro...
    return novo;                             //> ...e vira o novo início.
}

No *inserir_fim(No *inicio, int valor) {
    No *novo = criar_no(valor);              //> Nasce com «prox» NULL: será o último.
    if (inicio == NULL) {                    //> Lista vazia: o novo nó é a lista inteira.
        return novo;
    }
    No *p = inicio;                          //> Ponteiro auxiliar para caminhar.
    while (p->prox != NULL) {                //> Para **no** último nó, não depois dele.
        p = p->prox;                         //> Avança um nó.
    }
    p->prox = novo;                          //> O antigo último aponta para o novo.
    return inicio;                           //> O início não mudou.
}

void imprimir(const No *inicio) {            //> «const»: só lê os nós.
    for (const No *p = inicio; p != NULL; p = p->prox) {   //> O laço padrão de percorrer.
        printf("%d -> ", p->valor);          //> Valor e seta.
    }
    printf("NULL\n");                        //> Marca o fim.
}

No *buscar(No *inicio, int valor) {          //> Endereço do nó com o valor, ou NULL.
    for (No *p = inicio; p != NULL; p = p->prox) {         //> Visita nó por nó...
        if (p->valor == valor) {             //> ...comparando o valor.
            return p;                        //> Achou: devolve na hora.
        }
    }
    return NULL;                             //> Percorreu tudo e não achou.
}

No *remover(No *inicio, int valor) {
    No *anterior = NULL;                     //> Ninguém antes do primeiro.
    No *atual = inicio;                      //> Começa no primeiro.
    while (atual != NULL && atual->valor != valor) {   //> Se «atual» é NULL, o «&&» nem lê «atual->valor» ([[m06]]).
        anterior = atual;                    //> Os dois ponteiros andam juntos.
        atual = atual->prox;
    }
    if (atual == NULL) {                     //> Não achou: nada muda.
        return inicio;
    }
    if (anterior == NULL) {                  //> Era o primeiro: o início passa a ser o segundo.
        inicio = atual->prox;
    } else {
        anterior->prox = atual->prox;        //> O anterior pula o atual.
    }
    free(atual);                             //> Só agora, fora da corrente, o nó é liberado.
    return inicio;
}

void liberar(No *inicio) {
    while (inicio != NULL) {                 //> Até o fim da lista.
        No *seguinte = inicio->prox;         //> Guarda o próximo ANTES do «free».
        free(inicio);                        //> Libera o atual.
        inicio = seguinte;                   //> Avança. É uma cópia: o «lista» do main não muda.
    }
}

int main(void) {
    No *lista = NULL;                        //> Lista vazia. **Sempre** comece com NULL.
    lista = inserir_fim(lista, 20);          //> [20]
    lista = inserir_fim(lista, 30);          //> [20, 30]
    lista = inserir_inicio(lista, 10);       //> [10, 20, 30]
    imprimir(lista);

    printf("Tem 30? %s\n", buscar(lista, 30) ? "sim" : "nao");   //> Ponteiro não nulo conta como verdadeiro.
    printf("Tem 99? %s\n", buscar(lista, 99) ? "sim" : "nao");   //> NULL conta como falso.

    lista = remover(lista, 10);              //> Remove o primeiro: o início muda.
    imprimir(lista);
    lista = remover(lista, 30);              //> Remove o último: o 20 passa a apontar para NULL.
    imprimir(lista);

    liberar(lista);                          //> Devolve os nós que sobraram.
    lista = NULL;                            //> Nada de apontar para memória liberada.
    return 0;
}
`,
          saida: '10 -> 20 -> 30 -> NULL\nTem 30? sim\nTem 99? nao\n20 -> 30 -> NULL\n20 -> NULL',
        }],
        ['p', 'Remover pede dois ponteiros andando juntos, `anterior` e `atual`. O anterior passa a apontar para o seguinte, e só então o nó sai com `free`:'],
        ['memoria', {
          titulo: 'Removendo o 20 de [10, 20, 30]',
          celulas: [
            { nome: 'anterior → nó 10', valor: '10 │ 0x3b08', tipo: 'prox agora pula o 20', dest: true, aponta: 'o nó do 30' },
            { nome: 'atual → nó 20', valor: '20 │ 0x3b08', tipo: 'será liberado', lixo: true },
            { nome: 'nó 30', valor: '30 │ NULL', tipo: 'valor │ prox' },
          ],
          nota: 'Primeiro religa, depois libera. Na ordem inversa, você leria `atual->prox` depois do `free`.',
        }],
        ['atencao', 'Ao liberar, guarde o próximo **antes** do `free`. Ler `p->prox` depois de `free(p)` é usar memória devolvida: comportamento indefinido ([[m19]]).'],
        ['dica', 'Bug em lista? Desenhe uma caixa por nó e uma seta por `prox`. Quase todo erro é uma seta mudada na ordem errada.'],
        ['nota', 'Outra forma comum: `void inserir_inicio(No **inicio, int v)`, chamada com `inserir_inicio(&lista, 5)`. Lá dentro, `*inicio = novo;` muda a variável do `main` direto (ponteiro para ponteiro, [[m12]]).'],
        ['checagem', {
          p: 'Em `remover`, por que existe o caso especial `anterior == NULL`?',
          op: ['O nó removido é o último', 'O nó removido é o primeiro, então o início muda', 'A lista está vazia', '`free` não aceita o primeiro nó'],
          c: 1,
          exp: 'Sem anterior, o valor estava no primeiro nó. Não há `anterior->prox` para religar: quem muda é o próprio início, que a função devolve.',
        }],
      ],
    },
    {
      titulo: 'Pilha: o último a entrar sai primeiro',
      blocos: [
        ['p', 'O Ctrl+Z desfaz primeiro a última coisa que você fez. Isso é uma **pilha** (*stack*): só se mexe no topo. **Empilhar** (*push*) põe em cima, **desempilhar** (*pop*) tira de cima. Nome da regra: **LIFO**, *last in, first out*.'],
        ['p', 'Com array, basta um contador `topo`: ele diz quantos itens há e onde entra o próximo. É assim que um compilador confere se `{[(])}` fecha certo:'],
        ['codigo', {
          arquivo: 'balanceado.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdbool.h>

#define CAP 100

bool balanceado(const char *s) {
    char pilha[CAP];                         //> A pilha: um array...
    int topo = 0;                            //> ...e quantos itens há nele.
    for (int i = 0; s[i] != '\0'; i++) {     //> Percorre a string até o «'\0'» ([[m10]]).
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {          //> Abriu: empilha.
            if (topo == CAP) {
                return false;                //> Pilha cheia.
            }
            pilha[topo++] = c;               //> Guarda no topo e só depois sobe.
        } else if (c == ')' || c == ']' || c == '}') {   //> Fechou: confere com o topo.
            if (topo == 0) {
                return false;                //> Fechou sem ter aberto.
            }
            char a = pilha[--topo];          //> Desempilha: desce e pega o de cima.
            if ((c == ')' && a != '(') ||
                (c == ']' && a != '[') ||
                (c == '}' && a != '{')) {
                return false;                //> Fechou com o par errado.
            }
        }                                    //> Letras, espaços e «'\n'» são ignorados.
    }
    return topo == 0;                        //> Sobrou algo aberto? Então não fecha.
}

int main(void) {
    char linha[CAP];
    while (fgets(linha, sizeof linha, stdin) != NULL) {   //> Testa cada linha da entrada.
        printf("%s\n", balanceado(linha) ? "OK" : "ERRO");
    }
    return 0;
}
`,
          entrada: '(a + b) * [c - d]\n{[(])}\n((x)\n',
          saida: 'OK\nERRO\nERRO',
        }],
        ['atencao', 'Desempilhar de uma pilha vazia lê `pilha[-1]`, fora do array. Confira `topo > 0` antes, sempre.'],
        ['checagem', {
          p: 'Empilhe 4, 7 e 9. Desempilhe uma vez e empilhe 5. Quem está no topo, e quem sai depois dele?',
          op: ['Topo 5; depois sai o 7', 'Topo 5; depois sai o 9', 'Topo 4; depois sai o 7', 'Topo 9; depois sai o 5'],
          c: 0,
          exp: 'Desempilhar tira o 9: sobra [4, 7]. Empilhar 5 dá [4, 7, 5]. Topo 5; o próximo a sair é o 7.',
        }],
      ],
    },
    {
      titulo: 'Fila: o primeiro a entrar sai primeiro',
      blocos: [
        ['p', 'Na fila da padaria, quem chega vai para o fim e quem é atendido sai da frente. Isso é **FIFO** (*first in, first out*). Impressoras e servidores atendem pedidos assim.'],
        ['p', 'Com array, o truque é o **círculo**: quando o fim passa da última posição, volta para a 0. Quem faz a volta é o resto `%`.'],
        ['codigo', {
          arquivo: 'fila.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdbool.h>

#define CAP 4                                    //> Pequena de propósito, para ver a volta.

typedef struct {
    int itens[CAP];
    int inicio;                                  //> Posição do próximo a sair.
    int qtd;                                     //> Quantos itens há.
} Fila;

bool enfileirar(Fila *f, int valor) {
    if (f->qtd == CAP) {                         //> Cheia.
        return false;
    }
    int fim = (f->inicio + f->qtd) % CAP;        //> Primeira vaga: «qtd» casas após o início. O «% CAP» faz 4 virar 0.
    f->itens[fim] = valor;
    f->qtd++;
    return true;
}

bool desenfileirar(Fila *f, int *valor) {        //> Entrega o item por ponteiro; o retorno diz se havia item.
    if (f->qtd == 0) {                           //> Vazia.
        return false;
    }
    *valor = f->itens[f->inicio];                //> Entrega o primeiro da fila.
    f->inicio = (f->inicio + 1) % CAP;           //> O início anda uma casa, também dando a volta.
    f->qtd--;
    return true;
}

int main(void) {
    Fila f = {.inicio = 0, .qtd = 0};            //> Fila vazia.
    for (int i = 1; i <= 5; i++) {               //> Tenta pôr 10 a 50. Só cabem 4.
        if (enfileirar(&f, i * 10)) {
            printf("entrou %d\n", i * 10);
        } else {
            printf("fila cheia: %d ficou de fora\n", i * 10);
        }
    }
    int x;
    desenfileirar(&f, &x);                       //> Sai o 10, o primeiro que entrou.
    printf("saiu %d\n", x);
    desenfileirar(&f, &x);                       //> Sai o 20.
    printf("saiu %d\n", x);
    enfileirar(&f, 60);                          //> Vai para a posição 0, que o 10 liberou.
    enfileirar(&f, 70);                          //> Posição 1.
    while (desenfileirar(&f, &x)) {              //> Esvazia na ordem de chegada.
        printf("%d ", x);
    }
    printf("\n");
    return 0;
}
`,
          saida: 'entrou 10\nentrou 20\nentrou 30\nentrou 40\nfila cheia: 50 ficou de fora\nsaiu 10\nsaiu 20\n30 40 60 70',
        }],
        ['memoria', {
          titulo: 'O array no fim (inicio = 2, qtd = 4)',
          celulas: [
            { nome: 'itens[0]', valor: '60', tipo: '3º a sair' },
            { nome: 'itens[1]', valor: '70', tipo: '4º a sair' },
            { nome: 'itens[2]', valor: '30', tipo: '1º a sair', dest: true },
            { nome: 'itens[3]', valor: '40', tipo: '2º a sair' },
          ],
          nota: 'Na memória, o 60 vem **antes** do 30; na fila, depois. Quem manda na ordem é `inicio` e a conta com `%`.',
        }],
        ['checagem', {
          p: 'Com `CAP` 4, `inicio` 3 e `qtd` 2, em que posição o próximo `enfileirar` escreve?',
          op: ['5', '1', '4', '2'],
          c: 1,
          exp: '`(3 + 2) % 4` = 1. Os itens atuais estão nas posições 3 e 0; a próxima vaga é a 1.',
        }],
      ],
    },
    {
      titulo: 'Quanto custa: a notação O',
      blocos: [
        ['p', 'Com 1 milhão de dados, uma operação pode levar 1 passo ou 1 trilhão. A **notação O** não mede segundos: mede como os passos crescem quando a quantidade `n` cresce.'],
        ['tabela', {
          cab: ['Notação', 'Nome', 'Significa', 'Com n = 1 milhão'],
          linhas: [
            ['O(1)', 'constante', 'Mesmos passos, qualquer que seja n', '1 passo'],
            ['O(log n)', 'logarítmica', 'Corta o problema ao meio a cada passo', '~20 passos'],
            ['O(n)', 'linear', 'Olha cada elemento uma vez', '1 milhão de passos'],
            ['O(n²)', 'quadrática', 'Para cada elemento, olha todos os outros', '1 trilhão de passos'],
          ],
        }],
        ['tabela', {
          cab: ['Operação', 'Array', 'Lista ligada', 'Árvore de busca equilibrada'],
          linhas: [
            ['Acessar a posição i', 'O(1)', 'O(n): anda i nós', 'não se aplica'],
            ['Inserir no início', 'O(n): empurra todos', 'O(1)', 'não se aplica'],
            ['Inserir no fim', 'O(1) se houver espaço', 'O(n), ou O(1) guardando o último', 'não se aplica'],
            ['Buscar um valor', 'O(n); O(log n) se ordenado', 'O(n)', 'O(log n)'],
            ['Remover um nó já achado', 'O(n): puxa todos', 'O(1) com o anterior em mãos', 'O(log n)'],
          ],
        }],
        ['p', 'Muita inserção no começo? Lista. Muito acesso por posição? Array. Muita busca em muitos dados? Árvore, ou array ordenado com busca binária ([[m09]]).'],
        ['nota', 'Na prática, arrays vencem mais do que a tabela sugere: os elementos ficam lado a lado e o processador lê blocos vizinhos de uma vez (o *cache*). Os nós de uma lista ficam espalhados. Com poucos milhares de itens, um array simples muitas vezes ganha até em inserções. Meça antes de otimizar.'],
        ['checagem', {
          p: 'A busca binária acha um valor entre 1 milhão de itens ordenados em uns 20 passos. Qual é a notação?',
          op: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
          c: 1,
          exp: 'Cada passo corta o problema ao meio: 1 milhão, 500 mil, 250 mil... Em uns 20 cortes sobra 1. Isso é O(log n).',
        }],
      ],
    },
    {
      titulo: 'Árvore binária de busca',
      blocos: [
        ['p', 'Cada nó tem até dois filhos. A regra: à esquerda, só menores; à direita, só maiores. Buscar vira o jogo do “mais alto ou mais baixo”: cada comparação descarta metade.'],
        ['codigo', {
          arquivo: 'desenho da árvore',
          fonte: String.raw`
          50              //> A **raiz**. Inseridos nesta ordem: 50, 30, 70, 20, 40, 60, 80.
        /    \
      30      70          //> 30 < 50 foi para a esquerda; 70 > 50, para a direita.
     /  \    /  \
   20   40  60   80       //> **Folhas** (sem filhos). Achar o 60: direita, depois esquerda. 3 comparações.
`,
          semRodar: true,
        }],
        ['codigo', {
          arquivo: 'arvore.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>

typedef struct NoArv {
    int valor;
    struct NoArv *esq;                           //> Filho da esquerda (menores).
    struct NoArv *dir;                           //> Filho da direita (maiores).
} NoArv;

NoArv *inserir(NoArv *raiz, int valor) {         //> Devolve a raiz (só muda se a árvore estava vazia).
    if (raiz == NULL) {                          //> Caso base ([[m08]]): achou o lugar vazio do valor.
        NoArv *novo = malloc(sizeof *novo);
        if (novo == NULL) {
            exit(1);
        }
        novo->valor = valor;
        novo->esq = NULL;                        //> Nó novo é sempre folha.
        novo->dir = NULL;
        return novo;
    }
    if (valor < raiz->valor) {                   //> Menor: desce pela esquerda...
        raiz->esq = inserir(raiz->esq, valor);   //> ...e religa o filho com o que voltar.
    } else if (valor > raiz->valor) {            //> Maior: desce pela direita.
        raiz->dir = inserir(raiz->dir, valor);
    }                                            //> Igual: já existe, não repete.
    return raiz;
}

int contem(const NoArv *raiz, int valor) {       //> Busca sem recursão: um ponteiro descendo.
    while (raiz != NULL) {
        if (valor == raiz->valor) {
            return 1;
        }
        raiz = valor < raiz->valor ? raiz->esq : raiz->dir;   //> Escolhe o lado com o ternário ([[m06]]).
    }
    return 0;                                    //> Caiu num NULL: não está na árvore.
}

void em_ordem(const NoArv *raiz) {               //> Esquerda, nó, direita.
    if (raiz == NULL) {
        return;
    }
    em_ordem(raiz->esq);                         //> Primeiro todos os menores...
    printf("%d ", raiz->valor);                  //> ...depois o próprio nó...
    em_ordem(raiz->dir);                         //> ...depois os maiores. Sai tudo ordenado.
}

void liberar_arvore(NoArv *raiz) {
    if (raiz == NULL) {
        return;
    }
    liberar_arvore(raiz->esq);                   //> Filhos ANTES do pai: depois do «free» não dá para ler «raiz->esq».
    liberar_arvore(raiz->dir);
    free(raiz);
}

int main(void) {
    int valores[] = {50, 30, 70, 20, 40, 60, 80};
    NoArv *raiz = NULL;                          //> Árvore vazia.
    for (int i = 0; i < 7; i++) {
        raiz = inserir(raiz, valores[i]);
    }
    em_ordem(raiz);                              //> Os 7 valores em ordem crescente.
    printf("\n");
    printf("40? %s\n", contem(raiz, 40) ? "sim" : "nao");
    printf("45? %s\n", contem(raiz, 45) ? "sim" : "nao");
    liberar_arvore(raiz);
    return 0;
}
`,
          saida: '20 30 40 50 60 70 80\n40? sim\n45? nao',
        }],
        ['atencao', 'Só é rápida se estiver **equilibrada**. Inserindo valores já ordenados (10, 20, 30...), cada um vai para a direita do anterior e a árvore vira uma lista: busca O(n).'],
        ['nota', 'Outra estrutura famosa é a **tabela hash**: uma função transforma a chave (um nome, por exemplo) num índice de array, e a busca costuma ser O(1). Está por trás dos dicionários do Python. Em C, você a monta com array e listas ligadas: um ótimo projeto para depois do curso. Árvores que se reequilibram sozinhas (AVL, rubro-negra) são outro bom próximo passo.'],
        ['checagem', {
          p: 'O percurso em ordem (esquerda, nó, direita) mostra os valores de uma árvore de busca como?',
          op: ['Na ordem de inserção', 'Em ordem crescente', 'Em ordem decrescente', 'Raiz primeiro, folhas depois'],
          c: 1,
          exp: 'Tudo à esquerda é menor e tudo à direita é maior. Visitar esquerda, nó, direita dá os valores do menor para o maior, seja qual for a ordem de inserção.',
        }],
      ],
    },
  ],
  resumoFinal: [
    'Lista ligada: cada nó tem um valor e `prox`; o último aponta para `NULL`.',
    'Percorra com ponteiro auxiliar e guarde o novo início: `lista = inserir_inicio(lista, v);`.',
    'Remova religando o anterior ao seguinte; libere guardando o próximo antes do `free`.',
    'Pilha é LIFO (topo); fila é FIFO e, com array, dá a volta com `%`.',
    'Custo cresce assim: O(1) < O(log n) < O(n) < O(n²).',
    'Árvore de busca: menores à esquerda, maiores à direita; em ordem, sai ordenada.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Qual é a principal vantagem de uma lista ligada sobre um array?',
      op: ['Acessar a posição i instantaneamente', 'Gastar menos memória por elemento', 'Inserir e remover no início sem deslocar os outros', 'Elementos lado a lado na memória'],
      c: 2,
      exp: 'Na lista, inserir no início só muda ponteiros: O(1). As outras opções descrevem o array: acesso por posição rápido, sem o ponteiro extra, elementos vizinhos.',
    },
    {
      tipo: 'quiz',
      p: 'Pessoas chegam a um guichê e são atendidas por ordem de chegada. Qual estrutura modela isso?',
      op: ['Pilha', 'Fila', 'Árvore binária de busca', 'Array ordenado'],
      c: 1,
      exp: 'Primeiro a chegar, primeiro a ser atendido: FIFO, uma fila. Numa pilha (LIFO), o último a chegar seria atendido primeiro.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>
#include <stdlib.h>

typedef struct No {
    int valor;
    struct No *prox;
} No;

No *inserir_inicio(No *inicio, int valor) {
    No *novo = malloc(sizeof *novo);
    if (novo == NULL) {
        exit(1);
    }
    novo->valor = valor;
    novo->prox = inicio;
    return novo;
}

int main(void) {
    No *lista = NULL;
    for (int i = 1; i <= 4; i++) {
        lista = inserir_inicio(lista, i * i);
    }
    for (No *p = lista; p != NULL; p = p->prox) {
        printf("%d ", p->valor);
    }
    printf("\n");
    while (lista != NULL) {
        No *seguinte = lista->prox;
        free(lista);
        lista = seguinte;
    }
    return 0;
}
`,
      resposta: '16 9 4 1',
      exp: 'Entram 1, 4, 9 e 16, cada um **na frente** dos anteriores. O último inserido (16) fica primeiro.',
    },
    {
      tipo: 'saida',
      p: 'Uma pilha de inteiros começa vazia. Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

int pilha[10];
int topo = 0;

void empilhar(int v) {
    pilha[topo++] = v;
}

int desempilhar(void) {
    return pilha[--topo];
}

int main(void) {
    empilhar(5);
    empilhar(8);
    printf("%d\n", desempilhar());
    empilhar(2);
    empilhar(7);
    printf("%d\n", desempilhar());
    printf("%d\n", desempilhar());
    printf("%d\n", desempilhar());
    return 0;
}
`,
      resposta: '8\n7\n2\n5',
      exp: 'Após 5 e 8, sai o 8. Fica [5]; entram 2 e 7: [5, 2, 7]. Saem 7, 2 e 5.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete a função que conta quantos nós da lista têm valor par.',
      codigo: String.raw`
#include <stdio.h>
#include <stdlib.h>

typedef struct No {
    int valor;
    struct No *prox;
} No;

int contar_pares(const No *inicio) {
    int n = 0;
    for (const No *p = [[1]]; p != [[2]]; p = [[3]]) {
        if (p->valor % 2 == 0) {
            n++;
        }
    }
    return n;
}

int main(void) {
    No c = {6, NULL};
    No b = {3, &c};
    No a = {4, &b};
    printf("%d\n", contar_pares(&a));
    return 0;
}
`,
      respostas: [['inicio'], ['NULL'], ['p->prox', '(*p).prox']],
      saida: '2',
      exp: 'O laço começa no início, para no `NULL` e avança por `p->prox`. Aqui os nós nem usam `malloc`: uma lista pode ligar structs de qualquer lugar.',
    },
    {
      tipo: 'erro',
      p: 'A função deveria liberar todos os nós, mas tem um erro grave. Em qual linha?',
      codigo: String.raw`
void liberar(No *inicio) {
    No *p = inicio;
    while (p != NULL) {
        free(p);
        p = p->prox;
    }
}
`,
      linha: 5,
      exp: 'Depois de `free(p)`, ler `p->prox` é usar memória devolvida: comportamento indefinido. Certo: `No *seguinte = p->prox; free(p); p = seguinte;`.',
    },
    {
      tipo: 'erro',
      p: 'O programa deveria mostrar `7 -> 5 -> NULL`, mas mostra só `5 -> NULL` (e vaza memória). Qual linha tem o erro?',
      codigo: String.raw`
int main(void) {
    No *lista = NULL;
    lista = inserir_inicio(lista, 5);
    inserir_inicio(lista, 7);
    imprimir(lista);
    liberar(lista);
    return 0;
}
`,
      linha: 4,
      exp: 'O novo início devolvido foi jogado fora. `lista` continua no nó do 5 e o nó do 7 se perde no heap. Certo: `lista = inserir_inicio(lista, 7);`.',
    },
    {
      tipo: 'programa',
      p: 'Leia inteiros até aparecer um `0` (o zero não entra). Guarde-os numa **lista ligada** na ordem lida (insira no fim). Imprima a lista no formato `a -> b -> NULL` e, na linha seguinte, `soma = S`. Libere a memória no final.\n\nSem números antes do 0: imprima `NULL` e `soma = 0`.',
      exemplos: 2,
      testes: [
        { entrada: '3 1 4 0\n', saida: '3 -> 1 -> 4 -> NULL\nsoma = 8\n' },
        { entrada: '0\n', saida: 'NULL\nsoma = 0\n' },
        { entrada: '-5 10 -5 0\n', saida: '-5 -> 10 -> -5 -> NULL\nsoma = 0\n' },
        { entrada: '42 0\n', saida: '42 -> NULL\nsoma = 42\n' },
      ],
      inicial: String.raw`
#include <stdio.h>
#include <stdlib.h>

typedef struct No {
    int valor;
    struct No *prox;
} No;

int main(void) {
    No *lista = NULL;

    return 0;
}
`,
      dicas: [
        'Reaproveite `criar_no`, `inserir_fim` e `liberar` da aula. A soma cabe no mesmo laço que imprime.',
        'Leitura: `while (scanf("%d", &x) == 1 && x != 0) { lista = inserir_fim(lista, x); }`.',
        'Para cada nó, `printf("%d -> ", p->valor);`. No fim, `printf("NULL\\n");`.',
      ],
      solucao: String.raw`
#include <stdio.h>
#include <stdlib.h>

typedef struct No {
    int valor;
    struct No *prox;
} No;

No *inserir_fim(No *inicio, int valor) {           //> Cria o nó e o pendura no último.
    No *novo = malloc(sizeof *novo);
    if (novo == NULL) {
        exit(1);
    }
    novo->valor = valor;
    novo->prox = NULL;
    if (inicio == NULL) {                          //> Lista vazia: o novo nó é o início.
        return novo;
    }
    No *p = inicio;
    while (p->prox != NULL) {                      //> Para no último nó.
        p = p->prox;
    }
    p->prox = novo;
    return inicio;
}

int main(void) {
    No *lista = NULL;
    int x;
    while (scanf("%d", &x) == 1 && x != 0) {       //> Lê até o 0 (ou até a entrada acabar).
        lista = inserir_fim(lista, x);             //> Sempre guardando o início devolvido.
    }
    int soma = 0;
    for (No *p = lista; p != NULL; p = p->prox) {  //> Um só percurso imprime e soma.
        printf("%d -> ", p->valor);
        soma += p->valor;
    }
    printf("NULL\n");                              //> Lista vazia: só isto aparece.
    printf("soma = %d\n", soma);
    while (lista != NULL) {                        //> Guarda o próximo antes de cada «free».
        No *seguinte = lista->prox;
        free(lista);
        lista = seguinte;
    }
    return 0;
}
`,
      exp: 'Inserir no fim percorre a lista toda a cada vez: O(n²) no total. Para listas grandes, guarde também um ponteiro para o último nó.',
    },
    {
      tipo: 'programa',
      p: 'Faça uma **calculadora pós-fixa** com uma pilha. A entrada tem inteiros não negativos e `+`, `-`, `*` separados por espaço, como `3 4 + 2 *`. Número: empilhe. Operador: desempilhe `b` (topo) e `a`, calcule `a op b` e empilhe. No fim, imprima o topo.\n\nExemplo: `3 4 + 2 *` dá 14.',
      exemplos: 2,
      testes: [
        { entrada: '3 4 + 2 *\n', saida: '14\n' },
        { entrada: '10 2 -\n', saida: '8\n' },
        { entrada: '5 1 2 + 4 * + 3 -\n', saida: '14\n' },
        { entrada: '7\n', saida: '7\n' },
        { entrada: '2 3 4 * -\n', saida: '-10\n' },
      ],
      dicas: [
        'Leia um pedaço por vez com `scanf("%31s", tok)` num laço `while (... == 1)`.',
        'Se `tok` tem um só caractere e ele é `+`, `-` ou `*`, é operador. Senão, é número: `atoi(tok)`.',
        'No `-`, desempilhe primeiro `b`, depois `a`, e calcule `a - b`.',
      ],
      solucao: String.raw`
#include <stdio.h>
#include <stdlib.h>

int pilha[100];                                  //> Pilha com array e topo (globais para encurtar).
int topo = 0;

void empilhar(int v) {
    pilha[topo++] = v;
}

int desempilhar(void) {
    return pilha[--topo];
}

int main(void) {
    char tok[32];
    while (scanf("%31s", tok) == 1) {            //> Um pedaço por vez, separado por espaços.
        char c = tok[0];
        if (tok[1] == '\0' && (c == '+' || c == '-' || c == '*')) {   //> Um caractere só, e é operador.
            int b = desempilhar();               //> O topo é o segundo operando...
            int a = desempilhar();               //> ...e o de baixo é o primeiro.
            if (c == '+') {
                empilhar(a + b);
            } else if (c == '-') {
                empilhar(a - b);
            } else {
                empilhar(a * b);
            }
        } else {
            empilhar(atoi(tok));                 //> Número: converte o texto e empilha.
        }
    }
    printf("%d\n", desempilhar());               //> O resultado ficou sozinho no topo.
    return 0;
}
`,
      exp: 'A notação pós-fixa dispensa parênteses: a ordem dos itens já diz tudo. Calculadoras HP funcionam assim. Esta solução supõe expressões válidas.',
    },
  ],
  flashcards: [
    ['O que um nó de lista ligada contém?', 'Um valor e um ponteiro para o próximo nó (`struct No *prox`).'],
    ['Como saber que um nó é o último?', 'O `prox` dele vale `NULL`.'],
    ['Laço padrão para percorrer uma lista?', '`for (No *p = inicio; p != NULL; p = p->prox)`'],
    ['Por que `inserir_inicio` devolve um ponteiro?', 'O início muda; quem chama faz `lista = inserir_inicio(lista, v);`.'],
    ['Condição para parar NO último nó?', '`while (p->prox != NULL)`'],
    ['Ordem certa ao remover um nó?', 'Primeiro religar (`anterior->prox = atual->prox`), depois `free(atual)`.'],
    ['Erro clássico ao liberar uma lista?', 'Fazer `p = p->prox` depois de `free(p)`. Guarde o próximo antes.'],
    ['LIFO e FIFO?', 'LIFO: o último a entrar sai primeiro (pilha). FIFO: o primeiro a entrar sai primeiro (fila).'],
    ['Como a fila com array dá a volta?', 'Com o resto: `(inicio + qtd) % CAP`.'],
    ['Parênteses balanceados com pilha?', 'Empilha o que abre; ao fechar, o topo precisa ser o par; no fim, pilha vazia.'],
    ['Ordene: O(n), O(1), O(n²), O(log n).', 'O(1) < O(log n) < O(n) < O(n²).'],
    ['Regra da árvore binária de busca?', 'Menores à esquerda, maiores à direita. O percurso em ordem sai crescente.'],
  ],
  termos: [
    ['Estrutura de dados', 'Jeito organizado de guardar dados na memória para que certas operações fiquem rápidas.'],
    ['Lista ligada', 'Sequência de nós em que cada nó guarda um valor e o endereço do próximo.'],
    ['Nó', 'Cada elemento de uma lista ou árvore: uma struct com dados e ponteiros para outros nós.'],
    ['Pilha (stack)', 'Estrutura LIFO: só se empilha e desempilha no topo.'],
    ['Fila (queue)', 'Estrutura FIFO: entra no fim, sai do começo.'],
    ['Array circular', 'Array usado como se o fim emendasse no começo, com o operador `%`. Base da fila.'],
    ['Notação O', 'Como o custo de uma operação cresce com a quantidade de dados n: O(1), O(log n), O(n), O(n²).'],
    ['Árvore binária de busca', 'Árvore em que cada nó tem até dois filhos: menores à esquerda, maiores à direita.'],
    ['Raiz e folha', 'Raiz: o nó do topo da árvore, por onde tudo começa. Folha: nó sem filhos.'],
    ['Tabela hash', 'Estrutura que transforma uma chave num índice de array, permitindo buscas muito rápidas.'],
  ],
});
