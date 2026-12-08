CURSO.modulo({
  id: 'm15',
  num: 15,
  titulo: 'Arquivos',
  resumo: 'Faça seus programas lembrarem das coisas: grave e leia arquivos de texto e binários, sem as armadilhas clássicas.',
  tempo: 20,
  objetivos: [
    'Abrir e fechar arquivos com `fopen` e `fclose`, tratando falhas',
    'Escrever e ler texto testando o retorno da leitura',
    'Explicar por que `while (!feof(f))` está errado',
    'Gravar structs com `fwrite`, ler com `fread` e pular com `fseek`',
  ],
  secoes: [
    {
      titulo: 'Abrir, escrever, fechar',
      blocos: [
        ['p', 'Variáveis morrem quando o programa termina. Para um placar sobreviver até amanhã, ele precisa ir para um **arquivo** no disco. O roteiro é sempre o mesmo:'],
        ['fluxo', [['1. Abrir', '`fopen` devolve um `FILE *`'], ['2. Usar', '`fprintf`, `fgets`, `fread`...'], ['3. Fechar', '`fclose` grava o que ficou pendente']]],
        ['codigo', {
          arquivo: 'placar.c',
          fonte: String.raw`
#include <stdio.h>                                //> «FILE», «fopen» e companhia moram aqui.

int main(void) {
    FILE *f = fopen("placar.txt", "w");           //> Abre para **escrever**. «f» é o controle remoto do arquivo.
    if (f == NULL) {                              //> «fopen» devolve NULL quando falha. **Sempre teste.**
        perror("placar.txt");                     //> Mostra o motivo dado pelo sistema, como «No such file or directory».
        return 1;
    }
    fprintf(f, "Azul %d x %d Verde\n", 2, 1);     //> Igual ao «printf», mas escreve no arquivo «f».
    fputs("Fim de jogo\n", f);                    //> Texto pronto. Ordem: texto primeiro, arquivo depois.
    fputc('!', f);                                //> Um caractere só.
    fclose(f);                                    //> Fecha e garante que tudo foi para o disco.

    f = fopen("placar.txt", "r");                 //> Reabre, agora para **ler**.
    if (f == NULL) { perror("placar.txt"); return 1; }
    char linha[100];                              //> Cabe uma linha por vez.
    while (fgets(linha, sizeof linha, f) != NULL) //> Lê linha por linha até acabar (tela 3).
        printf("%s", linha);                      //> A linha já traz o «\n» do arquivo.
    fclose(f);
    printf("\n");
    return 0;
}
`,
          saida: 'Azul 2 x 1 Verde\nFim de jogo\n!',
        }],
        ['regra', 'Todo `fopen` é seguido de `if (f == NULL)`. Todo arquivo aberto com sucesso termina num `fclose`.'],
        ['nota', 'Escrever no disco é lento, então a biblioteca junta o que você escreve num **buffer** na memória e só grava quando ele enche, quando você chama `fflush(f)` ou no `fclose`. Ler o arquivo antes disso pode encontrá-lo vazio. Na plataforma, cada execução roda numa pasta temporária apagada depois: por isso os exemplos escrevem e leem na mesma execução.'],
        ['checagem', {
          p: 'O que acontece se você usar `f` sem testar e o `fopen` tiver falhado?',
          op: ['Nada: o arquivo é criado depois', 'O programa usa um ponteiro NULL e quebra', 'O gcc não compila', 'O texto vai para a tela'],
          c: 1,
          exp: 'Na falha, `f` vale NULL. Escrever ou ler por ele derruba o programa. Por isso o `if (f == NULL)` com `perror` logo depois do `fopen`.',
        }],
      ],
    },
    {
      titulo: 'Os modos: r, w e a',
      blocos: [
        ['p', 'O segundo argumento do `fopen` diz o que você vai fazer. Errar o modo pode apagar dados:'],
        ['tabela', {
          cab: ['Modo', 'Faz', 'Se não existe', 'Se já existe'],
          linhas: [
            ['`"r"`', 'Lê', 'Falha (NULL)', 'Lê do início'],
            ['`"w"`', 'Escreve', 'Cria', '**Apaga tudo** ao abrir'],
            ['`"a"`', 'Acrescenta no fim', 'Cria', 'Mantém e escreve depois'],
            ['`"r+"`, `"w+"`, `"a+"`', 'O mesmo, mas lê e escreve', 'Como sem o `+`', 'Como sem o `+`'],
          ],
        }],
        ['codigo', {
          arquivo: 'log.c',
          fonte: String.raw`
#include <stdio.h>

void anotar(const char *modo, const char *msg) {   //> Abre «log.txt» no modo pedido e escreve uma linha.
    FILE *f = fopen("log.txt", modo);              //> O modo chega como parâmetro.
    if (f == NULL) { perror("log.txt"); return; }  //> Função «void»: em caso de falha, só «return;».
    fprintf(f, "%s\n", msg);                       //> A mensagem vira uma linha.
    fclose(f);                                     //> Fecha logo: cada registro já fica no disco.
}

void mostrar(void) {                               //> Imprime o log inteiro, com recuo.
    FILE *f = fopen("log.txt", "r");
    if (f == NULL) { perror("log.txt"); return; }
    char linha[100];
    while (fgets(linha, sizeof linha, f) != NULL)  //> O laço certo (tela 3).
        printf("  %s", linha);                     //> Dois espaços de recuo antes de cada linha.
    fclose(f);
}

int main(void) {
    anotar("w", "ligou");                          //> "w": cria o log do zero.
    anotar("a", "salvou");                         //> "a": acrescenta no fim, sem apagar.
    anotar("a", "saiu");
    printf("antes:\n");
    mostrar();                                     //> As três linhas estão lá.
    anotar("w", "recomecou");                      //> "w" de novo: **apaga tudo** antes de escrever.
    printf("depois do w:\n");
    mostrar();                                     //> Só sobrou a linha nova.
    return 0;
}
`,
          saida: 'antes:\n  ligou\n  salvou\n  saiu\ndepois do w:\n  recomecou',
        }],
        ['atencao', 'O `"w"` apaga o arquivo **no momento em que abre**, mesmo sem escrever nada. Na dúvida: `"r"` para ler, `"a"` para acrescentar.'],
        ['p', 'Um `b` no fim liga o **modo binário**: `"rb"`, `"wb"`, `"r+b"` (tela 5).'],
        ['checagem', {
          p: '`contatos.txt` tem 200 linhas. Um programa faz só `FILE *f = fopen("contatos.txt", "w"); fclose(f);`. O que sobra?',
          op: ['As 200 linhas', 'Um arquivo vazio', 'Nada: o arquivo some do disco', 'Uma linha em branco'],
          c: 1,
          exp: 'O `"w"` zera o arquivo ao abrir. Ele continua existindo, com 0 bytes. Para acrescentar sem apagar, use `"a"`.',
        }],
      ],
    },
    {
      titulo: 'Ler do jeito certo',
      blocos: [
        ['p', 'Três funções de leitura, uma regra: **a própria leitura avisa que acabou**, e é esse aviso que controla o laço.'],
        ['tabela', {
          cab: ['Função', 'Lê', 'Acabou quando'],
          linhas: [
            ['`fgets(buf, n, f)`', 'Uma linha, com o `\\n`', 'devolve `NULL`'],
            ['`fscanf(f, "%d", &x)`', 'Valores formatados', 'devolve menos itens que o pedido'],
            ['`fgetc(f)`', 'Um caractere', 'devolve `EOF` (guarde num `int`)'],
          ],
        }],
        ['codigo', {
          arquivo: 'notas.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("notas.txt", "w");                  //> Primeiro, um arquivo de teste.
    if (f == NULL) { perror("notas.txt"); return 1; }
    fprintf(f, "7.5 8.0\n9.5\n6.0 10.0\n");             //> Espaço ou quebra de linha: para o «fscanf» tanto faz.
    fclose(f);                                          //> Grava antes de ler.

    f = fopen("notas.txt", "r");                        //> Agora, a leitura.
    if (f == NULL) { perror("notas.txt"); return 1; }
    double nota, soma = 0;                              //> «nota» recebe cada valor; «soma» acumula.
    int qtd = 0;                                        //> Quantas notas foram lidas.
    while (fscanf(f, "%lf", &nota) == 1) {              //> Pediu 1 item. Veio 1? Continua. Qualquer outra coisa: fim.
        soma += nota;
        qtd++;
    }
    rewind(f);                                          //> Volta ao início para ler de novo, letra a letra.
    int c, linhas = 0;                                  //> «c» é **int**: cabe todo caractere e também o EOF.
    while ((c = fgetc(f)) != EOF)                       //> Lê, guarda em «c» e compara. Os parênteses são obrigatórios.
        if (c == '\n')                                  //> Cada «\n» fecha uma linha.
            linhas++;
    fclose(f);
    printf("%d notas em %d linhas, media %.2f\n", qtd, linhas, soma / qtd);   //> 41 / 5 = 8.20.
    return 0;
}
`,
          saida: '5 notas em 3 linhas, media 8.20',
        }],
        ['dica', 'Quer a linha do `fgets` sem o `\\n` do fim? `linha[strcspn(linha, "\\n")] = \'\\0\';` ([[m10]]).'],
        ['nota', 'Por que `int c` e não `char c`? O `fgetc` devolve 256 caracteres possíveis **mais** o `EOF` (normalmente -1): 257 valores, que não cabem num `char`. Com `char`, o byte 255 pode ser confundido com o fim, ou o fim nunca ser visto. Vale o mesmo para `getchar`.'],
        ['checagem', {
          p: 'Um arquivo contém `10 20 abc 30`. O laço `while (fscanf(f, "%d", &x) == 1) soma += x;` termina com `soma` valendo quanto?',
          op: ['60', '30', '0', 'O laço nunca termina'],
          c: 1,
          exp: 'Lê 10 e 20. No `abc` não há `%d` para ler: devolve 0 e o laço para. O 30 nunca é lido. Testando `!= EOF`, o laço travaria no `abc`.',
        }],
      ],
    },
    {
      titulo: 'A armadilha do while (!feof(f))',
      blocos: [
        ['p', 'Este laço aparece em muito material por aí e parece certo. Rode e olhe a última fruta:'],
        ['codigo', {
          arquivo: 'feof_errado.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("frutas.txt", "w");    //> Três frutas, uma por linha.
    if (f == NULL) { perror("frutas.txt"); return 1; }
    fputs("pera\nbanana\nuva\n", f);       //> Cada linha termina em «\n».
    fclose(f);

    f = fopen("frutas.txt", "r");          //> Reabre para ler.
    if (f == NULL) { perror("frutas.txt"); return 1; }
    char linha[100];
    while (!feof(f)) {                     //> **ERRADO.** O fim só é detectado **depois** que uma leitura falha.
        fgets(linha, sizeof linha, f);     //> Na 4ª volta, este «fgets» falha e não mexe em «linha»...
        printf("> %s", linha);             //> ...então «uva» sai de novo.
    }
    fclose(f);
    return 0;
}
`,
          saida: '> pera\n> banana\n> uva\n> uva',
        }],
        ['p', 'Depois de ler `uva`, o arquivo está no fim, mas ninguém **tentou** ler além dele. O `feof` continua falso, o laço dá mais uma volta, o `fgets` falha e a linha velha é impressa de novo.'],
        ['regra', 'Controle o laço pelo **retorno da leitura**. Use `feof(f)` só **depois** do laço, para saber se parou por fim de arquivo ou por erro.'],
        ['checagem', {
          p: 'Quando `feof(f)` passa a valer verdadeiro?',
          op: ['Quando o arquivo é aberto vazio', 'Assim que o último byte é lido', 'Quando o arquivo é fechado', 'Depois que uma leitura falha por ter chegado ao fim'],
          c: 3,
          exp: 'O `feof` não olha para a frente: só registra que uma leitura **já tentou** passar do fim. Até num arquivo vazio, só depois da primeira leitura.',
        }],
      ],
    },
    {
      titulo: 'Binário: fwrite, fread e fseek',
      blocos: [
        ['p', 'Em modo binário, `fwrite` copia os bytes da memória direto para o disco, e `fread` faz o caminho de volta. Uma struct inteira vai e volta numa linha:'],
        ['codigo', {
          arquivo: 'jogadores.c',
          fonte: String.raw`
#include <stdio.h>

typedef struct {                                        //> Uma ficha de jogador:
    char nome[20];                                      //> 20 bytes de nome...
    int pontos;                                         //> ...e 4 de pontos.
} Jogador;                                              //> 24 bytes por ficha ([[m14]]).

int main(void) {
    Jogador grupo[3] = {{"Ana", 30}, {"Beto", 17}, {"Caio", 45}};   //> Três fichas na memória.
    FILE *f = fopen("grupo.bin", "wb+");                //> "wb+": binário, cria do zero, escreve **e** lê.
    if (f == NULL) { perror("grupo.bin"); return 1; }
    fwrite(grupo, sizeof(Jogador), 3, f);               //> (origem, tamanho de 1 item, quantos, arquivo).
    printf("arquivo: %ld bytes\n", ftell(f));           //> «ftell»: onde está o cursor. Aqui, no fim: 3 x 24.
    fseek(f, 2 * sizeof(Jogador), SEEK_SET);            //> Pula direto para a 3ª ficha, sem ler as outras.
    Jogador j;                                          //> Recebe uma ficha lida.
    fread(&j, sizeof(Jogador), 1, f);                   //> Lê 1 ficha. Devolve quantos itens leu.
    printf("3a ficha: %s, %d\n", j.nome, j.pontos);     //> Caio, sem passar por Ana e Beto.
    rewind(f);                                          //> Volta ao byte 0.
    while (fread(&j, sizeof j, 1, f) == 1)              //> Uma ficha por vez, até acabar.
        printf("%s ", j.nome);
    printf("\n");
    fclose(f);
    return 0;
}
`,
          saida: 'arquivo: 72 bytes\n3a ficha: Caio, 45\nAna Beto Caio',
        }],
        ['tabela', {
          cab: ['Origem no fseek', 'Conta a partir de'],
          linhas: [
            ['`SEEK_SET`', 'o início do arquivo'],
            ['`SEEK_CUR`', 'a posição atual (negativo volta)'],
            ['`SEEK_END`', 'o fim. `fseek(f, 0, SEEK_END)` + `ftell(f)` dá o tamanho'],
          ],
        }],
        ['atencao', 'Binário de structs não é portátil: tamanhos, padding e ordem dos bytes mudam entre máquinas. E **nunca grave ponteiros**: o endereço não vale nada na próxima execução.'],
        ['nota', 'No Windows, o modo texto troca cada `\\n` por `\\r\\n` ao gravar e desfaz ao ler. Com `"w"`, `"a\\nb\\n"` ocupa 6 bytes; com `"wb"`, 4. Por isso dados binários **sempre** usam `b`: um byte 10 no meio de um `int` seria traduzido e corrompido. Nos modos com `+`, chame `fseek`, `rewind` ou `fflush` entre escrever e ler.'],
        ['checagem', {
          p: 'O que `fread(&j, sizeof j, 1, f)` devolve quando o arquivo já acabou?',
          op: ['`EOF`', '`NULL`', '0: não conseguiu ler nenhum item', 'O número de bytes lidos'],
          c: 2,
          exp: '`fread` e `fwrite` devolvem quantos **itens** conseguiram processar. Por isso o laço `while (fread(...) == 1)`.',
        }],
      ],
    },
    {
      titulo: 'stdin, stdout, stderr e companhia',
      blocos: [
        ['p', 'Surpresa: você usa `FILE *` desde o primeiro programa. Todo programa já nasce com três abertos, e `printf(...)` é só `fprintf(stdout, ...)`:'],
        ['tabela', {
          cab: ['Nome', 'O que é', 'Normalmente'],
          linhas: [
            ['`stdin`', 'Entrada padrão', 'O teclado. `scanf` lê daqui'],
            ['`stdout`', 'Saída padrão', 'A tela. `printf` escreve aqui'],
            ['`stderr`', 'Saída de erros', 'Também a tela, em canal separado'],
          ],
        }],
        ['codigo', {
          arquivo: 'canais.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    fprintf(stdout, "resultado: 42\n");                 //> O mesmo que «printf».
    fprintf(stderr, "aviso: faltou um dado\n");         //> Canal de **erros**. Na plataforma, sai em “Saída de erro”.
    FILE *f = fopen("rascunho.txt", "w");               //> Cria um arquivo de teste.
    if (f == NULL) { perror("rascunho.txt"); return 1; }
    fclose(f);                                          //> Abrir com "w" e fechar já cria o arquivo, vazio.
    if (rename("rascunho.txt", "final.txt") == 0)       //> Renomeia (ou move). Devolve 0 se deu certo.
        printf("renomeado\n");
    if (remove("final.txt") == 0)                       //> Apaga do disco. **Não vai para a Lixeira.**
        printf("apagado\n");
    return 0;
}
`,
          saida: 'resultado: 42\nrenomeado\napagado',
        }],
        ['p', 'Canais separados permitem `.\\programa.exe > saida.txt`: o resultado vai para o arquivo e os erros continuam na tela.'],
        ['dica', 'Caminho no Windows: dobre a barra (`"C:\\\\dados\\\\notas.txt"`) ou use barra normal (`"C:/dados/notas.txt"`). Nome sem pasta vai para a pasta onde o terminal estava.'],
        ['checagem', {
          p: 'Qual chamada faz o mesmo que `printf("oi\\n")`?',
          op: ['`fputs(stdin, "oi\\n")`', '`fprintf(stderr, "oi\\n")`', '`fopen("oi", "w")`', '`fprintf(stdout, "oi\\n")`'],
          c: 3,
          exp: '`printf` escreve em `stdout`. O `stderr` é o canal de erros, e o `stdin` é entrada.',
        }],
      ],
    },
  ],
  resumoFinal: [
    'Roteiro: `fopen`, teste `if (f == NULL)` com `perror`, ler ou escrever, `fclose`.',
    '`"r"` lê, `"w"` cria ou **apaga**, `"a"` acrescenta. `+` lê e escreve; `b` é binário.',
    'Controle o laço pelo retorno: `fgets` dá `NULL`, `fgetc` dá `EOF` no fim.',
    'Nunca `while (!feof(f))`: o fim só aparece depois que uma leitura falha.',
    '`fwrite` e `fread` copiam bytes e devolvem itens. `fseek`, `ftell` e `rewind` movem o cursor.',
    '`stdin`, `stdout` e `stderr` são `FILE *` já abertos em todo programa.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'O que acontece ao abrir com `fopen("dados.txt", "w")` um arquivo que já tem conteúdo?',
      op: ['O texto novo vai para o fim', 'O `fopen` falha e devolve NULL', 'O conteúdo é apagado na abertura', 'O arquivo vira `dados.bak`'],
      c: 2,
      exp: '`"w"` zera o arquivo assim que abre. Para escrever no fim mantendo o que existe, use `"a"`.',
    },
    {
      tipo: 'quiz',
      p: 'Qual é o tipo certo da variável que recebe `fgetc(f)`?',
      op: ['`int`', '`char`', '`unsigned char`', '`FILE *`'],
      c: 0,
      exp: '`fgetc` devolve 257 valores possíveis: os 256 caracteres e o `EOF`. Só um `int` comporta todos sem confusão.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata? A última linha do arquivo não termina com `\\n`.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("a.txt", "w");
    if (f == NULL) return 1;
    fprintf(f, "um\ndois\n");
    fputs("tres", f);
    fclose(f);
    f = fopen("a.txt", "r");
    if (f == NULL) return 1;
    char linha[50];
    int n = 0;
    while (fgets(linha, sizeof linha, f) != NULL)
        printf("%d: %s", ++n, linha);
    fclose(f);
    printf("|\n");
    return 0;
}
`,
      resposta: '1: um\n2: dois\n3: tres|',
      exp: 'O `fgets` devolve cada linha **com** o `\\n`, quando ele existe. `tres` não tem, então o `|` fica grudado nela.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>

void escrever(const char *modo, const char *texto) {
    FILE *f = fopen("x.txt", modo);
    if (f == NULL) return;
    fputs(texto, f);
    fclose(f);
}

int main(void) {
    escrever("w", "A\n");
    escrever("a", "B\n");
    escrever("w", "C\n");
    escrever("a", "D\n");
    FILE *f = fopen("x.txt", "r");
    if (f == NULL) return 1;
    char linha[10];
    while (fgets(linha, sizeof linha, f) != NULL)
        printf("%s", linha);
    fclose(f);
    return 0;
}
`,
      resposta: 'C\nD',
      exp: 'O terceiro `escrever` usa `"w"` e apaga `A` e `B`. Depois o `"a"` acrescenta `D`. Sobram `C` e `D`.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete o programa que cria `saida.txt` e grava o número 42 nele.',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    [[1]] *f = fopen("saida.txt", "[[2]]");
    if (f == [[3]]) {
        perror("saida.txt");
        return 1;
    }
    [[4]](f, "%d\n", 42);
    [[5]](f);
    printf("ok\n");
    return 0;
}
`,
      respostas: [['FILE'], ['w', 'w+', 'a', 'a+'], ['NULL'], ['fprintf'], ['fclose']],
      saida: 'ok',
      exp: '`FILE *` é o tipo; `"w"` cria para escrita; `NULL` indica falha; `fprintf` escreve formatado; `fclose` grava e fecha.',
    },
    {
      tipo: 'erro',
      p: 'Este programa deveria copiar `dados.txt` para a tela, mas pode parar antes da hora ou nunca parar. Qual linha tem o defeito?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("dados.txt", "r");
    if (f == NULL) return 1;
    char c;
    while ((c = fgetc(f)) != EOF)
        putchar(c);
    fclose(f);
    return 0;
}
`,
      linha: 6,
      exp: '`c` precisa ser `int`. Num `char` não cabem os 256 caracteres **e** o `EOF`: o byte 255 pode virar fim, ou o fim nunca ser reconhecido.',
    },
    {
      tipo: 'erro',
      p: 'Este programa imprime `0` em vez de `42`. Uma linha está no lugar errado: qual?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    FILE *out = fopen("dados.txt", "w");
    if (out == NULL) return 1;
    fprintf(out, "42\n");
    FILE *in = fopen("dados.txt", "r");
    if (in == NULL) return 1;
    int x = 0;
    fscanf(in, "%d", &x);
    printf("%d\n", x);
    fclose(in);
    fclose(out);
    return 0;
}
`,
      linha: 13,
      exp: 'O `42` ainda estava no **buffer** de `out` quando o arquivo foi lido: o `fscanf` achou o arquivo vazio. O `fclose(out);` precisa vir antes de abrir para leitura.',
    },
    {
      tipo: 'programa',
      p: 'Leia N (0 a 100) e N inteiros. Grave-os em `numeros.txt`, um por linha, e **feche** o arquivo. Reabra para leitura, leia os números de lá e imprima `Lidos do arquivo: Q` e, na linha seguinte, `Soma: S`.',
      exemplos: 2,
      testes: [
        { entrada: '4\n10 20 30 40\n', saida: 'Lidos do arquivo: 4\nSoma: 100\n' },
        { entrada: '1\n-5\n', saida: 'Lidos do arquivo: 1\nSoma: -5\n' },
        { entrada: '0\n', saida: 'Lidos do arquivo: 0\nSoma: 0\n' },
        { entrada: '3\n7 7 7\n', saida: 'Lidos do arquivo: 3\nSoma: 21\n' },
      ],
      dicas: [
        'Gravar: `fopen(..., "w")`, um laço com `scanf` e `fprintf(f, "%d\\n", x)`, e `fclose`.',
        'Ler: `fopen(..., "r")` e `while (fscanf(f, "%d", &x) == 1) { soma += x; qtd++; }`.',
      ],
      solucao: String.raw`
#include <stdio.h>

int main(void) {
    int n, x;
    scanf("%d", &n);
    FILE *f = fopen("numeros.txt", "w");               //> Cria o arquivo.
    if (f == NULL) { perror("numeros.txt"); return 1; }
    for (int i = 0; i < n; i++) {
        scanf("%d", &x);                               //> Do teclado...
        fprintf(f, "%d\n", x);                         //> ...para o arquivo.
    }
    fclose(f);                                         //> Essencial antes de reler.

    f = fopen("numeros.txt", "r");
    if (f == NULL) { perror("numeros.txt"); return 1; }
    int qtd = 0, soma = 0;
    while (fscanf(f, "%d", &x) == 1) {                 //> Lê enquanto houver números.
        soma += x;
        qtd++;
    }
    fclose(f);
    printf("Lidos do arquivo: %d\nSoma: %d\n", qtd, soma);
    return 0;
}
`,
      exp: 'Com N = 0 o arquivo fica vazio: o primeiro `fscanf` já devolve `EOF` e o laço nem começa.',
    },
    {
      tipo: 'programa',
      p: 'Leia N (1 a 50) e N linhas `nome idade`. Guarde em `struct Pessoa { char nome[30]; int idade; }` e grave tudo em `pessoas.bin` com `fwrite`. Reabra com `"rb"`, leia uma struct por vez com `fread` e imprima os maiores de idade como `nome (idade)`. No fim: `Maiores: K`.',
      exemplos: 1,
      testes: [
        { entrada: '3\nAna 30\nBeto 17\nCaio 18\n', saida: 'Ana (30)\nCaio (18)\nMaiores: 2\n' },
        { entrada: '1\nLia 5\n', saida: 'Maiores: 0\n' },
        { entrada: '2\nZe 80\nMax 19\n', saida: 'Ze (80)\nMax (19)\nMaiores: 2\n' },
      ],
      dicas: [
        'Leia tudo num `struct Pessoa v[50]` e grave de uma vez: `fwrite(v, sizeof(struct Pessoa), n, f);`',
        'Para ler uma por vez: `while (fread(&p, sizeof p, 1, f) == 1) { ... }`.',
      ],
      solucao: String.raw`
#include <stdio.h>

struct Pessoa {
    char nome[30];
    int idade;
};

int main(void) {
    struct Pessoa v[50];
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        scanf("%29s %d", v[i].nome, &v[i].idade);         //> Preenche o array.
    FILE *f = fopen("pessoas.bin", "wb");                 //> Binário: bytes das structs direto para o disco.
    if (f == NULL) { perror("pessoas.bin"); return 1; }
    fwrite(v, sizeof(struct Pessoa), n, f);               //> Grava os n registros de uma vez.
    fclose(f);

    f = fopen("pessoas.bin", "rb");
    if (f == NULL) { perror("pessoas.bin"); return 1; }
    struct Pessoa p;
    int maiores = 0;
    while (fread(&p, sizeof p, 1, f) == 1) {              //> Devolve 1 enquanto houver registro completo.
        if (p.idade >= 18) {
            printf("%s (%d)\n", p.nome, p.idade);
            maiores++;
        }
    }
    fclose(f);
    printf("Maiores: %d\n", maiores);
    return 0;
}
`,
      exp: 'Ler um registro por vez com `fread(..., 1, f) == 1` funciona com 1 ou 1 milhão de registros, sem saber quantos são.',
    },
  ],
  flashcards: [
    ['Qual é o roteiro para usar um arquivo?', '`fopen`, testar `if (f == NULL)`, ler ou escrever, `fclose`.'],
    ['O que `fopen` devolve quando falha?', '`NULL`.'],
    ['O que faz `perror("msg")`?', 'Imprime em `stderr` a sua mensagem, dois-pontos e o motivo do erro dado pelo sistema.'],
    ['Modos `"r"`, `"w"` e `"a"`', '`"r"` lê (o arquivo precisa existir); `"w"` cria ou **apaga**; `"a"` acrescenta no fim.'],
    ['Para que serve o `b` em `"rb"` e `"wb"`?', 'Modo binário: bytes sem tradução. No Windows, o modo texto troca `\\n` por `\\r\\n`.'],
    ['Por que o `fclose` importa?', 'A escrita fica num buffer. Só vai para o disco ao fechar, dar `fflush` ou encher o buffer.'],
    ['Laço certo com `fgets`', '`while (fgets(linha, sizeof linha, f) != NULL) { ... }`'],
    ['Laço certo com `fgetc`', '`int c; while ((c = fgetc(f)) != EOF) { ... }`'],
    ['Por que `while (!feof(f))` está errado?', 'O `feof` só fica verdadeiro depois que uma leitura falha: o último item é processado duas vezes.'],
    ['O que devolvem `fwrite` e `fread`?', 'Quantos **itens** (não bytes) foram gravados ou lidos.'],
    ['Como descobrir o tamanho de um arquivo?', '`fseek(f, 0, SEEK_END);` e depois `ftell(f)`.'],
    ['Quais `FILE *` já vêm abertos?', '`stdin` (entrada), `stdout` (saída) e `stderr` (erros).'],
  ],
  termos: [
    ['Persistência', 'Dados que continuam existindo depois que o programa termina, por estarem gravados em disco.'],
    ['Arquivo binário', 'Arquivo que guarda bytes exatamente como estão na memória, sem conversão para texto.'],
    ['FILE', 'Tipo de `<stdio.h>` que representa um arquivo aberto, sempre usado por meio de um `FILE *`.'],
    ['Modo de abertura', 'Texto passado ao `fopen` (`"r"`, `"w"`, `"a"`, com `+` e `b` opcionais) que define o uso do arquivo.'],
    ['Buffer de arquivo', 'Área de memória onde a biblioteca junta dados antes de gravá-los no disco, para ganhar velocidade.'],
    ['EOF', 'Constante, normalmente -1, devolvida pelas leituras quando não há mais dados. Vem de *end of file*.'],
    ['perror', 'Imprime em `stderr` uma mensagem sua seguida da descrição do último erro do sistema.'],
    ['stdin, stdout, stderr', 'Os três fluxos já abertos em todo programa: entrada, saída e saída de erros.'],
    ['Cursor de posição', 'Ponto do arquivo onde ocorre a próxima leitura ou escrita. Lido com `ftell`, movido com `fseek`.'],
    ['Fim de linha (CRLF)', 'No Windows, a quebra de linha em arquivos de texto tem dois bytes, `\\r\\n`. No Linux, só `\\n`.'],
  ],
});
