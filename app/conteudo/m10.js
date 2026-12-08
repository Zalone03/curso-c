CURSO.modulo({
  id: 'm10',
  num: 10,
  titulo: 'Strings: texto em C',
  resumo: "Em C, texto é um array de `char` que termina num byte zero, o `'\\0'`. O resto vem daí.",
  tempo: 20,
  objetivos: [
    "Explicar o `'\\0'` e quanto espaço uma string ocupa",
    'Ler texto com `scanf("%19s")` e `fgets` sem estourar o array',
    'Copiar, juntar, comparar e procurar com `string.h`',
    'Percorrer caracteres e converter entre texto e número',
  ],
  secoes: [
    {
      titulo: 'Texto é um array com zero no fim',
      blocos: [
        ['p', "C não tem um tipo para texto. Uma **string** é um array de `char` com um byte de valor **zero** no fim, escrito `'\\0'`. É assim que o `printf` sabe onde parar:"],
        ['codigo', {
          arquivo: 'ana.c',
          fonte: String.raw`
#include <stdio.h>

int main(void) {
    char nome[] = "Ana";                               //> O compilador conta 3 letras **+ 1** para o «'\0'», que ele põe sozinho.
    printf("%s\n", nome);                              //> «%s» imprime de «nome[0]» até topar com o «'\0'».
    printf("%zu bytes\n", sizeof(nome));               //> 4, não 3: o terminador também ocupa espaço.
    printf("%c %c %c\n", nome[0], nome[1], nome[2]);   //> Como todo array, cada letra tem seu índice. «%c» mostra um caractere.
    printf("O último vale %d\n", nome[3]);             //> O terminador visto como número: 0.
    return 0;
}
`,
          saida: 'Ana\n4 bytes\nA n a\nO último vale 0',
        }],
        ['memoria', {
          titulo: '`nome` na memória: 4 bytes, um por caractere',
          celulas: [
            { nome: 'nome[0]', valor: "'A'", tipo: '65', end: '0x3000' },
            { nome: 'nome[1]', valor: "'n'", tipo: '110', end: '0x3001' },
            { nome: 'nome[2]', valor: "'a'", tipo: '97', end: '0x3002' },
            { nome: 'nome[3]', valor: "'\\0'", tipo: '0', end: '0x3003', dest: true },
          ],
          nota: "Embaixo de cada letra, o número que está guardado de verdade (ASCII, [[m03]]). O `'\\0'` vale 0. Não confunda com o dígito `'0'`, que vale 48.",
        }],
        ['regra', 'Texto de N letras precisa de **N + 1** bytes. Esquecer o +1 é um dos erros mais comuns em C.'],
        ['atencao', "`'a'` (aspas simples) é **um caractere**, o número 97. `\"a\"` (aspas duplas) é uma **string** de 2 bytes: `'a'` e `'\\0'`."],
        ['checagem', {
          p: 'Quantos bytes ocupa o array criado por `char s[] = "casa";`?',
          op: ['4', '5', '8', 'Depende do computador'],
          c: 1,
          exp: "4 letras + o `'\\0'` = 5. `strlen(s)` diz 4 (não conta o terminador), mas `sizeof(s)` diz 5.",
        }],
      ],
    },
    {
      titulo: 'Mudar e copiar strings',
      blocos: [
        ['p', "Como é um array, dá para trocar uma letra pelo índice. Um `'\\0'` no meio corta o texto ali. Só não dá para usar `=` depois da declaração:"],
        ['codigo', {
          arquivo: 'animal.c',
          fonte: String.raw`
#include <stdio.h>
#include <string.h>                    //> Para «strcpy».

int main(void) {
    char animal[20] = "gato";          //> 20 bytes: cabe texto de até 19 letras.
    animal[0] = 'p';                   //> Aspas **simples**: um caractere. Agora é "pato".
    printf("%s\n", animal);
    animal[2] = '\0';                  //> Terminador na posição 2: o texto acaba ali.
    printf("%s\n", animal);            //> "pa". O resto continua na memória, invisível.
    strcpy(animal, "coruja");          //> «animal = "coruja";» não compila. «strcpy» copia letra a letra, com o «'\0'».
    printf("%s\n", animal);
    return 0;
}
`,
          saida: 'pato\npa\ncoruja',
        }],
        ['tabela', {
          cab: ['Declaração', 'O que cria', 'Pode mudar?'],
          linhas: [
            ['`char s[] = "Oi";`', 'Array seu, de 3 bytes', 'Sim, mas não cresce'],
            ['`char s[20] = "Oi";`', 'Array seu, de 20 bytes', 'Sim, até 19 letras'],
            ['`char *s = "Oi";`', 'Ponteiro para um texto fixo do programa', '**Não**: é só leitura'],
          ],
        }],
        ['p', 'Texto entre aspas no código é um **literal**. Com `char *s = "Oi";` você aponta para ele, numa área só de leitura: mudar `s[0]` é comportamento indefinido e costuma derrubar o programa ([[m12]]).'],
        ['checagem', {
          p: 'Qual linha guarda "Bia" em `char nome[10];` já declarado?',
          op: ['`nome = "Bia";`', '`strcpy(nome, "Bia");`', "`nome = 'Bia';`", '`nome[10] = "Bia";`'],
          c: 1,
          exp: 'Array não aceita `=` depois da declaração: copie com `strcpy`. E `nome[10]` é uma posição, ainda por cima fora do array.',
        }],
      ],
    },
    {
      titulo: 'Lendo texto do teclado',
      blocos: [
        ['p', '`scanf("%19s", nome)` lê **uma palavra**: para no primeiro espaço. Para a **linha inteira**, com espaços, use `fgets`:'],
        ['codigo', {
          arquivo: 'linha.c',
          entrada: 'Maria Silva\n',
          fonte: String.raw`
#include <stdio.h>
#include <string.h>                                  //> Para «strcspn».

int main(void) {
    char nome[50];
    if (fgets(nome, sizeof nome, stdin) != NULL) {   //> Lê a linha toda: no máximo 49 caracteres + «'\0'». NULL = nada para ler.
        printf("[%s]\n", nome);                      //> O «\n» do Enter veio junto: o «]» cai na linha de baixo.
        nome[strcspn(nome, "\n")] = '\0';            //> Acha o «\n» e troca por «'\0'». Receita padrão: decore.
        printf("[%s]\n", nome);                      //> Agora sem o «\n».
    }
    return 0;
}
`,
          saida: '[Maria Silva\n]\n[Maria Silva]',
        }],
        ['tabela', {
          cab: ['', '`scanf("%19s", s)`', '`fgets(s, sizeof s, stdin)`'],
          linhas: [
            ['Lê', 'Uma palavra', 'Uma linha, com espaços'],
            ['Guarda o `\\n`?', 'Não', 'Sim: tire com `strcspn`'],
            ['Respeita o tamanho?', 'Só com o limite (`%19s`)', 'Sempre'],
          ],
        }],
        ['atencao', '`%s` sem limite deixa o texto passar do fim do array: **estouro de buffer**. Limite = tamanho menos 1 (`char nome[20]` pede `%19s`). Sem `&`: o array já é endereço.'],
        ['nota', 'A antiga função `gets` lia sem limite nenhum. Foi tão explorada por ataques (o *Morris worm*, de 1988, usou um estouro assim) que o C11 a removeu: troque por `fgets`. Outra armadilha: depois de `scanf("%d")`, o `\\n` que sobra faz o próximo `fgets` ler uma linha vazia ([[m04]]).'],
        ['checagem', {
          p: 'Qual linha lê com segurança um nome de até 29 letras em `char nome[30];`?',
          op: ['`gets(nome);`', '`scanf("%s", nome);`', '`fgets(nome, sizeof nome, stdin);`', '`scanf("%30s", &nome);`'],
          c: 2,
          exp: "`fgets` recebe o tamanho e nunca passa dele. `gets` e `%s` não têm limite; `%30s` deixaria 30 letras + `'\\0'` = 31 bytes num array de 30.",
        }],
      ],
    },
    {
      titulo: 'Percorrer até o terminador',
      blocos: [
        ['p', "Nenhum laço precisa saber o tamanho: basta andar até o `'\\0'`. Assim nasce o seu próprio `strlen`, e com ele uma inversão:"],
        ['codigo', {
          arquivo: 'roma.c',
          fonte: String.raw`
#include <stdio.h>

int tamanho(const char s[]) {             //> Nossa versão do «strlen». Não recebe tamanho: o «'\0'» marca o fim.
    int n = 0;
    while (s[n] != '\0') {                //> Anda até achar o terminador.
        n++;
    }
    return n;                             //> «n» parou na posição do «'\0'»: é o número de letras.
}

void inverter(char s[]) {                 //> Sem «const»: vai mudar a string.
    for (int i = 0, j = tamanho(s) - 1; i < j; i++, j--) { //> «j» no último caractere, não no «'\0'».
        char tmp = s[i];                  //> Troca as pontas, como no [[m09]].
        s[i] = s[j];
        s[j] = tmp;
    }
}

int main(void) {
    char p[] = "roma";                    //> Array modificável, não um literal com «char *».
    printf("%d letras\n", tamanho(p));
    inverter(p);
    printf("%s\n", p);                    //> "amor".
    return 0;
}
`,
          saida: '4 letras\namor',
        }],
        ['p', 'Para perguntar sobre um caractere, use `ctype.h`:'],
        ['tabela', {
          cab: ['Função', 'Verdadeiro (não zero) quando...'],
          linhas: [
            ['`isalpha(c)`', 'é letra'],
            ['`isdigit(c)`', 'é dígito, de 0 a 9'],
            ['`isspace(c)`', 'é espaço, `\\t`, `\\n`...'],
            ['`isupper(c)` / `islower(c)`', 'é maiúscula / minúscula'],
            ['`toupper(c)` / `tolower(c)`', '**devolvem** a letra convertida (não mudam `c`)'],
          ],
        }],
        ['dica', 'Passe `(unsigned char) c` para essas funções: um `char` acentuado pode ser negativo, e aí o comportamento é indefinido.'],
        ['nota', 'Seu código é salvo em UTF-8, onde `é` e `ç` ocupam **2 bytes**. Para C, cada byte é um `char`: `strlen("pé")` vale 3. Tratar acentos direito exige bibliotecas próprias; nos exercícios o texto é sem acento.'],
      ],
    },
    {
      titulo: 'string.h: juntar, comparar e procurar',
      blocos: [
        ['p', "`string.h` já traz o básico. Todas as funções andam até o `'\\0'`, e **nenhuma** confere se o destino tem espaço: isso é com você."],
        ['tabela', {
          cab: ['Função', 'O que faz'],
          linhas: [
            ['`strlen(s)`', 'Conta os caracteres, sem o `\\0`. Devolve `size_t` (`%zu`)'],
            ['`strcpy(dest, orig)`', 'Copia `orig` para `dest`'],
            ['`strcat(dest, orig)`', 'Junta `orig` no fim de `dest`'],
            ['`strcmp(a, b)`', '0 se iguais; negativo se `a` vem antes; positivo se depois'],
            ['`strchr(s, c)`', 'Procura o caractere `c`: marcador ou `NULL`'],
            ['`strstr(s, t)`', 'Procura o texto `t`: marcador ou `NULL`'],
          ],
        }],
        ['codigo', {
          arquivo: 'email.c',
          fonte: String.raw`
#include <stdio.h>
#include <string.h>

int main(void) {
    char email[40] = "ana";                              //> Espaço de sobra: o texto vai crescer.
    strcat(email, "@exemplo.com");                       //> Junta no fim: "ana@exemplo.com".
    printf("%s (%zu letras)\n", email, strlen(email));   //> «strlen» devolve «size_t»: formato «%zu».
    if (strcmp(email, "ana@exemplo.com") == 0) {         //> Iguais: «strcmp» devolve **0**.
        printf("Mesmo e-mail\n");
    }
    char *arroba = strchr(email, '@');                   //> Um marcador (ponteiro, [[m11]]) para o «@», ou NULL.
    if (arroba != NULL) {                                //> Sempre teste antes de usar.
        printf("Domínio: %s\n", arroba + 1);             //> O texto a partir do caractere seguinte ao «@».
    }
    if (strstr(email, ".com") != NULL) {                 //> Procura um pedaço de texto em qualquer lugar.
        printf("Contém .com\n");
    }
    return 0;
}
`,
          saida: 'ana@exemplo.com (15 letras)\nMesmo e-mail\nDomínio: exemplo.com\nContém .com',
        }],
        ['atencao', 'Nunca compare strings com `==`: `senha == "abc123"` compara **endereços**, não o texto, e quase sempre dá falso. Use `strcmp(senha, "abc123") == 0`.'],
        ['regra', 'Antes de copiar ou juntar, pergunte: o destino tem espaço para o texto + 1? Na dúvida, use `snprintf`.'],
        ['checagem', {
          p: 'O que `strcmp("Zebra", "abelha")` devolve?',
          op: ['Positivo: Z vem depois de a', "Negativo: `'Z'` (90) é menor que `'a'` (97)", 'Zero: mesmo tamanho', 'Erro: tamanhos diferentes'],
          c: 1,
          exp: '`strcmp` compara **códigos**, não a ordem do dicionário. Maiúsculas (65 a 90) vêm antes das minúsculas (97 a 122).',
        }],
      ],
    },
    {
      titulo: 'Montar texto e converter números',
      blocos: [
        ['p', 'Número para texto: `snprintf`, um `printf` que escreve num array e nunca passa do tamanho. Texto para número: `atoi`, simples, ou `strtol`, que diz **onde parou**:'],
        ['codigo', {
          arquivo: 'converter.c',
          fonte: String.raw`
#include <stdio.h>
#include <stdlib.h>                                       //> Para «atoi» e «strtol».

int main(void) {
    char msg[30];
    snprintf(msg, sizeof msg, "Mesa %d: R$ %.2f", 7, 89.9); //> Igual ao «printf», mas escreve em «msg», no máximo «sizeof msg» bytes.
    printf("%s\n", msg);
    printf("%d\n", atoi("123"));                          //> Texto vira número: 123.
    printf("%d\n", atoi("abc"));                          //> 0. Era "0" ou lixo? «atoi» não conta.
    char *fim;                                            //> «strtol» marca aqui onde parou de ler.
    long v = strtol("42xyz", &fim, 10);                   //> Base 10. O «&» deixa a função mudar «fim».
    printf("%ld, sobrou \"%s\"\n", v, fim);               //> 42, e sobrou "xyz": havia lixo depois do número.
    return 0;
}
`,
          saida: 'Mesa 7: R$ 89.90\n123\n0\n42, sobrou "xyz"',
        }],
        ['dica', "Validando com `strtol`: se `fim == texto`, não havia número; se `*fim` não é `'\\0'` nem `'\\n'`, sobrou lixo. Mais no [[m22]]."],
        ['nota', "Se o texto não cabe, `snprintf` escreve o que cabe, fecha com `'\\0'` e devolve quantos caracteres o texto completo teria: compare com o tamanho para saber se cortou. Já `strncpy` e `strncat` limitam a cópia, mas `strncpy` pode deixar a string sem `'\\0'`. Prefira `snprintf`."],
        ['checagem', {
          p: 'Por que preferir `strtol` a `atoi`?',
          op: ['É mais rápido', 'Diz onde parou, então dá para saber se havia número', 'Aceita acentos', 'Converte para `double`'],
          c: 1,
          exp: '`atoi("abc")` e `atoi("0")` devolvem 0 igualmente. Com `strtol`, o marcador `fim` mostra se algo foi convertido e se sobrou lixo.',
        }],
      ],
    },
  ],
  resumoFinal: [
    "String: array de `char` que termina em `'\\0'`. N letras pedem N + 1 bytes.",
    'Copie com `strcpy` e compare com `strcmp(a, b) == 0`. Nunca `=` nem `==`.',
    '`char s[]` é seu e muda; `char *s = "..."` é só leitura.',
    'Palavra: `scanf("%19s", s)`. Linha: `fgets` e depois `strcspn` para tirar o `\\n`.',
    "Percorra com `s[i] != '\\0'`. Monte texto com `snprintf`; converta com `strtol`.",
    'Estouro de buffer: escrever além do array. Garanta espaço para o texto + 1.',
  ],
  exercicios: [
    {
      tipo: 'quiz',
      p: 'Quantos bytes, no mínimo, um array precisa para guardar `"Brasil"`?',
      op: ['6', '7', '5', '12'],
      c: 1,
      exp: "6 letras + 1 para o `'\\0'` = 7 bytes.",
    },
    {
      tipo: 'quiz',
      p: 'Qual é o jeito certo de testar se `a` e `b` têm o mesmo texto?',
      op: ['`if (a == b)`', '`if (strcmp(a, b))`', '`if (strcmp(a, b) == 0)`', '`if (strlen(a) == strlen(b))`'],
      c: 2,
      exp: '`strcmp` devolve **0** quando são iguais. `a == b` compara endereços, `if (strcmp(a, b))` é verdadeiro quando são **diferentes**, e mesmo tamanho não é mesmo texto.',
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[] = "banana";
    s[3] = '\0';
    printf("%s %zu\n", s, strlen(s));
    printf("%zu\n", sizeof(s));
    return 0;
}
`,
      resposta: 'ban 3\n7',
      exp: "O `'\\0'` na posição 3 corta o texto: aparece `ban`, com 3 letras. Mas o **array** continua com 7 bytes: `sizeof` mede o array, não o texto.",
    },
    {
      tipo: 'saida',
      p: 'Qual é a saída exata?',
      codigo: String.raw`
#include <stdio.h>
#include <ctype.h>

int main(void) {
    char p[] = "c99x";
    for (int i = 0; p[i] != '\0'; i++) {
        printf("%c-", toupper((unsigned char) p[i]));
    }
    printf("\n");
    return 0;
}
`,
      resposta: 'C-9-9-X-',
      exp: 'O laço passa por cada caractere até o terminador e imprime a versão maiúscula seguida de `-`. Dígitos não mudam com `toupper`.',
    },
    {
      tipo: 'lacuna',
      p: 'Complete a leitura de uma linha com `fgets` e a remoção da quebra de linha.',
      entrada: 'oi mundo\n',
      codigo: String.raw`
#include <stdio.h>
#include <string.h>

int main(void) {
    char linha[100];
    fgets(linha, [[1]] linha, stdin);
    linha[strcspn(linha, "[[2]]")] = '\0';
    printf("[%s]\n", linha);
    return 0;
}
`,
      respostas: [['sizeof'], ['\\n']],
      saida: '[oi mundo]',
      exp: '`sizeof linha` passa o tamanho (100) ao `fgets`. `strcspn(linha, "\\n")` acha a quebra de linha, onde entra o terminador.',
    },
    {
      tipo: 'erro',
      p: 'O usuário digita `abc123`, mas o acesso nunca é liberado. Em qual linha está o erro?',
      codigo: String.raw`
#include <stdio.h>

int main(void) {
    char senha[20];
    scanf("%19s", senha);
    if (senha == "abc123") {
        printf("Acesso liberado\n");
    }
    return 0;
}
`,
      linha: 6,
      exp: '`==` compara os **endereços** do array e do literal, que nunca coincidem. O certo é `strcmp(senha, "abc123") == 0`, com `<string.h>`.',
    },
    {
      tipo: 'erro',
      p: 'Esta função responde 0 até para `"arara"`. Em qual linha está o erro?',
      codigo: String.raw`
#include <string.h>

int eh_palindromo(const char s[]) {
    size_t i = 0;
    size_t j = strlen(s);
    while (i < j) {
        if (s[i] != s[j]) {
            return 0;
        }
        i++;
        j--;
    }
    return 1;
}
`,
      linha: 5,
      exp: "`strlen(s)` é a posição do **terminador**, não da última letra. Logo de cara, `s[0]` é comparado com o `'\\0'`. O certo é `strlen(s) - 1`, tratando antes a string vazia.",
    },
    {
      tipo: 'programa',
      p: 'Leia uma linha de texto (até 200 caracteres, sem acentos) e imprima **quantas vogais** ela tem (a, e, i, o, u, maiúsculas ou minúsculas).\n\nExemplo: `Programar em C` → `4`',
      testes: [
        { entrada: 'Programar em C\n', saida: '4\n' },
        { entrada: 'aeiou AEIOU\n', saida: '10\n' },
        { entrada: 'xyz\n', saida: '0\n' },
        { entrada: 'Banana\n', saida: '3\n' },
      ],
      dicas: ['Leia com `fgets(linha, sizeof linha, stdin)` num `char linha[202];`.', "Percorra até o `'\\0'`. Converta cada caractere com `tolower` e compare só com as minúsculas."],
      solucao: String.raw`
#include <stdio.h>
#include <ctype.h>

int main(void) {
    char linha[202];                                        //> 200 caracteres + «\n» + «'\0'».
    int vogais = 0;
    if (fgets(linha, sizeof linha, stdin) == NULL) {        //> Nada para ler? Fica com texto vazio.
        linha[0] = '\0';
    }
    for (int i = 0; linha[i] != '\0'; i++) {                //> O «\n» do fim não é vogal: nem precisa tirar.
        int c = tolower((unsigned char) linha[i]);          //> Tudo minúsculo: metade das comparações.
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
            vogais++;
        }
    }
    printf("%d\n", vogais);
    return 0;
}
`,
      exp: 'Normalizar antes de comparar (com `tolower`) é uma técnica geral: em vez de tratar todos os casos, transforme a entrada num caso só.',
    },
    {
      tipo: 'programa',
      p: 'Leia **uma palavra** (até 50 letras, sem acentos) e imprima `sim` se ela for palíndromo **ignorando maiúsculas e minúsculas**, ou `nao` caso contrário.\n\nExemplo: `Arara` → `sim`',
      exemplos: 2,
      testes: [
        { entrada: 'Arara\n', saida: 'sim\n' },
        { entrada: 'casa\n', saida: 'nao\n' },
        { entrada: 'a\n', saida: 'sim\n' },
        { entrada: 'Reviver\n', saida: 'sim\n' },
        { entrada: 'ab\n', saida: 'nao\n' },
      ],
      dicas: ['Leia com `scanf("%50s", p)` num `char p[51];`.', 'Use `i = 0` e `j = strlen(p) - 1` e compare o `tolower` dos dois lados enquanto `i < j`.'],
      solucao: String.raw`
#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main(void) {
    char p[51];                                              //> 50 letras + «'\0'».
    if (scanf("%50s", p) != 1) {                             //> Lê uma palavra com limite.
        return 1;
    }
    size_t i = 0;                                            //> Esquerda.
    size_t j = strlen(p) - 1;                                //> Direita: a última letra. Há pelo menos uma, então é seguro.
    int ok = 1;                                              //> Supõe que é palíndromo até provar o contrário.
    while (i < j) {
        if (tolower((unsigned char) p[i]) != tolower((unsigned char) p[j])) {
            ok = 0;                                          //> Achou diferença: não é.
            break;
        }
        i++;
        j--;
    }
    printf("%s\n", ok ? "sim" : "nao");
    return 0;
}
`,
      exp: 'Dois índices andando das pontas para o meio, a mesma técnica de inverter. O `tolower` faz `A` e `a` contarem como iguais.',
    },
  ],
  flashcards: [
    ['O que é uma string em C?', "Um array de `char` terminado pelo caractere nulo `'\\0'`."],
    ['Quanto espaço precisa uma string de N letras?', "N + 1 bytes (o +1 é do `'\\0'`)."],
    ["Diferença entre `'a'` e `\"a\"`?", "`'a'` é um caractere (97). `\"a\"` é uma string de 2 bytes: `'a'` e `'\\0'`."],
    ["Diferença entre `'\\0'` e `'0'`?", "`'\\0'` é o byte 0, o terminador. `'0'` é o dígito zero, código 48."],
    ['`strlen` e `sizeof` de `char s[] = "casa"`?', '`strlen` = 4 (sem o terminador); `sizeof` = 5.'],
    ['Como copiar e como comparar strings?', 'Copiar: `strcpy(dest, orig)`. Comparar: `strcmp(a, b) == 0`. Nunca `=` nem `==`.'],
    ['Por que `char *s = "oi"; s[0] = \'O\';` é erro?', 'O literal é só leitura: mudar é comportamento indefinido. Use `char s[] = "oi";`.'],
    ['Como ler uma palavra com segurança em `char p[20]`?', '`scanf("%19s", p);`: sem `&` e com limite = tamanho - 1.'],
    ['Como tirar o `\\n` deixado pelo `fgets`?', "`s[strcspn(s, \"\\n\")] = '\\0';`"],
    ['Laço padrão para percorrer uma string?', "`for (int i = 0; s[i] != '\\0'; i++)`"],
    ['Por que preferir `strtol` a `atoi`?', '`strtol` diz onde parou e revela texto que não é número; `atoi` devolve 0 sem avisar.'],
    ['O que é estouro de buffer?', 'Escrever além do fim de um array, invadindo a memória vizinha. Causa bugs e falhas de segurança.'],
  ],
  termos: [
    ['String', "Sequência de caracteres. Em C, um array de `char` terminado por `'\\0'`."],
    ['Terminador', "O caractere `'\\0'`, byte de valor 0, que marca o fim de uma string."],
    ['Literal de string', 'Texto entre aspas duplas no código, como `"Olá"`. Fica em memória só de leitura.'],
    ['string.h', 'Cabeçalho com funções de string: `strlen`, `strcpy`, `strcat`, `strcmp`, `strchr`, `strstr`...'],
    ['ctype.h', 'Cabeçalho que classifica e converte caracteres: `isalpha`, `isdigit`, `isspace`, `toupper`, `tolower`...'],
    ['fgets', 'Lê uma linha respeitando o tamanho do destino; guarda o `\\n` no fim.'],
    ['snprintf', 'Um `printf` que escreve num array de tamanho limitado, sempre fechando com `\'\\0\'`.'],
    ['strtol', 'Converte texto em `long` e informa onde a conversão parou.'],
    ['Estouro de buffer', 'Escrita além do tamanho de um array, que corrompe a memória vizinha e abre falhas de segurança.'],
    ['UTF-8', 'Codificação em que letras comuns ocupam 1 byte e acentuadas ocupam 2 ou mais.'],
  ],
});
