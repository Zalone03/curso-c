CURSO.modulo({
  id: 'm00',
  num: 0,
  titulo: 'Como estudar com esta plataforma',
  resumo: 'Por que reler não fixa, o que fixa de verdade e como tirar proveito de cada parte do curso.',
  tempo: 8,
  objetivos: [
    'Entender por que tentar lembrar fixa mais que reler',
    'Usar o ciclo Ler, Responder, Provar, Revisar',
    'Ter um plano de estudo realista',
  ],
  secoes: [
    {
      titulo: 'Ler não é estudar',
      blocos: [
        ['p', 'Releia um texto e ele parece fácil. Agora feche e tente explicar: quase tudo sumiu. **Reconhecer não é lembrar.**'],
        ['regra', 'Estudar é **puxar da memória**, sem olhar. Cada tentativa deixa a lembrança mais forte. Por isso este curso pergunta o tempo todo.'],
        ['checagem', {
          p: 'Você leu uma seção e achou tudo claro. Qual o melhor próximo passo?',
          op: ['Reler para garantir', 'Grifar as partes importantes', 'Fechar o texto e explicar sem olhar', 'Ir direto para o próximo módulo'],
          c: 2,
          exp: 'Achar claro é só reconhecer. Explicar sem olhar mostra o que você realmente lembra, e é esse esforço que fixa.',
        }],
      ],
    },
    {
      titulo: 'O que funciona (e onde está aqui)',
      blocos: [
        ['p', 'Uma revisão de centenas de estudos (Dunlosky e colegas, 2013) comparou dez técnicas. No topo: **testar-se** e **espaçar** o estudo. No fundo: reler e grifar. As boas estão todas aqui:'],
        ['tabela', {
          cab: ['Técnica', 'Onde está'],
          linhas: [
            ['**Tentar lembrar** antes de ver a resposta', 'Caixas “Pare e responda”, exercícios, flashcards'],
            ['**Revisar espaçado**, pouco antes de esquecer', '**Revisão de hoje**: os cards voltam em 1, 2, 4, 8, 16 e 32 dias'],
            ['**Explicar** cada passo para si mesmo', '**Modo desafio**: as explicações do código ficam borradas'],
            ['**Misturar** assuntos ao praticar', '**Simulado**: questões sorteadas de vários módulos'],
            ['**Fazer**: escrever código e ver rodar', 'Exercícios corrigidos pelo gcc e o **Laboratório**'],
          ],
        }],
      ],
    },
    {
      titulo: 'O ciclo de cada módulo',
      blocos: [
        ['fluxo', [['1. Ler', 'texto curto e código explicado'], ['2. Responder', 'perguntas no meio da lição'], ['3. Provar', 'exercícios corrigidos na hora'], ['4. Revisar', 'flashcards nos dias certos']]],
        ['passos', [
          'Leia cada linha de código junto com a explicação ao lado.',
          'Antes de clicar em **Rodar**, **preveja a saída**. Errou? Descubra por quê: é aí que se aprende.',
          'Nas caixas **Pare e responda**, responda sem rolar a tela para cima.',
          'No fim, faça **Prove que entendeu** e clique em **Concluir módulo**.',
          'Todo dia, antes de algo novo, faça a **Revisão de hoje** (5 a 15 minutos).',
        ]],
      ],
    },
    {
      titulo: 'Aprenda com as mãos',
      blocos: [
        ['p', 'Todo código do curso vem assim, explicado linha a linha. Clique em **Modo desafio** no topo do quadro: as explicações somem e você tenta explicar cada linha antes de conferir.'],
        ['codigo', {
          arquivo: 'teste.c',
          fonte: String.raw`
#include <stdio.h>            //> A explicação de cada linha fica aqui, ao lado dela.

int main(void) {              //> No Modo desafio, este texto fica borrado. Clique nele para conferir.
    printf("Teste\n");        //> Ainda não faz sentido? Normal: o Módulo 02 explica cada caractere.
    return 0;                 //> Fim do programa.
}
`,
          saida: 'Teste',
        }],
        ['lista', [
          '**Digite** os exemplos no Laboratório. Copiar e colar não ensina.',
          '**Quebre de propósito**: apague um `;` e leia o erro do compilador.',
          '**Mude um número** e preveja o resultado antes de rodar.',
          'Travou 20 minutos? Pegue uma **dica**. No dia seguinte, refaça do zero sem olhar.',
        ]],
      ],
    },
    {
      titulo: 'Um plano realista',
      blocos: [
        ['p', 'São 24 módulos, do zero a um projeto completo. Um ritmo que funciona: **um módulo por dia de estudo** e **10 minutos de revisão diária**. Dá de 4 a 6 semanas.'],
        ['tabela', {
          cab: ['Semana', 'Módulos', 'Ao final você consegue'],
          linhas: [
            ['1', '00 a 05', 'Ler dados, fazer contas e mostrar resultados'],
            ['2', '06 a 09', 'Decidir, repetir, criar funções, usar arrays'],
            ['3', '10 a 13', 'Strings, ponteiros e memória dinâmica (a parte difícil: vá devagar)'],
            ['4', '14 a 18', 'Structs, arquivos, compilação, bits e recursos avançados'],
            ['5', '19 a 23', 'Evitar armadilhas, estruturas de dados, depurar, projeto final'],
            ['6 em diante', 'Simulados', 'Refazer o que errou e criar projetos seus'],
          ],
        }],
        ['atencao', 'Sendo honesto: no fim você terá visto **a linguagem inteira** e lerá programas reais. **Fluência** (programas grandes, sem bugs de memória) vem de meses escrevendo código.'],
        ['nota', 'Atalhos: a tecla `/` abre a busca em todo o curso. **Referência rápida** e **Glossário** servem para consulta. Na barra lateral, o círculo mostra o progresso de cada módulo, salvo sozinho em `progresso.json`. O código roda no **gcc** do seu PC, com `-std=c17 -Wall -Wextra`. Nada sai do seu computador.'],
      ],
    },
  ],
  resumoFinal: [
    'Reler dá sensação de saber; **tentar lembrar** é o que fixa.',
    '**Preveja** a saída antes de rodar; **explique** a linha antes de conferir.',
    'Revisão diária curta vale mais que maratona semanal.',
    'Errar no exercício é o treino, não o fracasso.',
    'Escreva código com as próprias mãos todo dia.',
  ],
  exercicios: [
    { tipo: 'quiz', p: 'Qual destas atividades fixa **mais** o conteúdo?', op: ['Reler o módulo duas vezes', 'Grifar as partes importantes', 'Fechar o texto e tentar responder perguntas', 'Assistir a um vídeo sobre o assunto'], c: 2, exp: 'Tentar lembrar sem olhar é a técnica mais eficaz já medida. Reler e grifar dão sensação de domínio, mas fixam pouco.' },
    { tipo: 'quiz', p: 'Um flashcard novo que você acerta 3 vezes seguidas volta quando, depois do terceiro acerto?', op: ['Amanhã', 'Em 4 dias', 'Nunca mais', 'Em 1 hora'], c: 1, exp: 'Cada acerto dobra o intervalo: 1 dia, depois 2, depois 4. Errar devolve o card para o começo.' },
    { tipo: 'quiz', p: 'O que fazer **antes** de clicar em Rodar num exemplo?', op: ['Nada, é só rodar', 'Prever qual será a saída', 'Copiar o código para um arquivo', 'Ler o próximo exemplo'], c: 1, exp: 'Prever obriga você a simular o programa na cabeça. Quando a previsão erra, você descobre exatamente o que não tinha entendido.' },
    { tipo: 'quiz', p: 'Você está travado há 30 minutos num exercício. Qual a melhor atitude?', op: ['Desistir do módulo', 'Copiar a solução e seguir em frente', 'Usar uma dica e refazer do zero no dia seguinte', 'Pular os exercícios daqui para frente'], c: 2, exp: 'A dica destrava sem entregar tudo. Refazer do zero depois transforma “entendi vendo” em “sei fazer”.' },
    { tipo: 'quiz', p: 'Qual é uma expectativa **honesta** sobre este curso?', op: ['Uma leitura basta para decorar tudo', 'Você vê a linguagem toda; fluência vem com prática', 'Sem faculdade não dá para aprender C', 'Basta ler a referência rápida'], c: 1, exp: 'O curso cobre a linguagem inteira, com prática e revisão. A fluência vem de escrever programas, semana após semana.' },
  ],
  flashcards: [
    ['O que fixa mais: reler ou tentar lembrar?', 'Tentar lembrar. Reler dá sensação de domínio, mas fixa pouco.'],
    ['O que é repetição espaçada?', 'Revisar em intervalos crescentes (1, 2, 4, 8 dias), logo antes de esquecer.'],
    ['O que fazer antes de rodar um exemplo?', 'Prever a saída. Se errar, descobrir por quê.'],
    ['Para que serve o Modo desafio?', 'Esconde as explicações do código: você explica cada linha e clica para conferir.'],
    ['Como saber se entendeu um módulo?', 'Acerta os exercícios sem consultar e escreve os exemplos com a tela em branco.'],
  ],
  termos: [
    ['Prática de recuperação', 'Tentar lembrar uma informação sem olhar a resposta. A técnica de estudo com mais evidência de eficácia.'],
    ['Repetição espaçada', 'Revisar em intervalos que aumentam (1, 2, 4, 8 dias), pouco antes de esquecer.'],
    ['Prática intercalada', 'Misturar assuntos diferentes ao praticar, em vez de treinar um de cada vez.'],
  ],
});
