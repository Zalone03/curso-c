// =====================================================================
//  Validador do conteúdo do curso
//  Compila e executa com o gcc TODO código do curso e confere as saídas.
//  Uso:  node ferramentas/validar.js            (todos os módulos)
//        node ferramentas/validar.js m03 m04    (só alguns)
// =====================================================================
//
//  FORMATO DE UM MÓDULO (app/conteudo/mNN.js)
//  CURSO.modulo({
//    id: 'm04', num: 4, titulo: '...', resumo: '...', tempo: 40,
//    objetivos: ['...'],
//    secoes: [{ titulo: '...', blocos: [ [tipo, valor], ... ] }],
//    resumoFinal: ['...'],
//    exercicios: [ {tipo:'quiz'|'saida'|'lacuna'|'erro'|'programa', ...} ],
//    flashcards: [['frente', 'verso']],
//    termos: [['Termo', 'definição']],
//  });
//
//  Blocos: p, sub, lista, passos, analogia, atencao, dica, nota, regra,
//          codigo {arquivo, fonte, saida, entrada, variavel, erroCompilacao, avisos, semRodar},
//          terminal, memoria {titulo, celulas:[{nome,valor,tipo,end,dest,lixo,aponta}], nota},
//          tabela {cab, linhas}, fluxo [..], checagem {p, op, c, exp, codigo}
//
//  Código C SEMPRE em String.raw`...`; explicação por linha com  //>  ;
//  linha só com //> continua a explicação da linha anterior.
//  Texto: `código` em strings normais; «código» dentro de String.raw.
// =====================================================================
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const os = require('os');
const { spawn } = require('child_process');

const PASTA = path.join(__dirname, '..', 'app', 'conteudo');
const FLAGS = ['-std=c17', '-Wall', '-Wextra', '-O0'];
const filtro = process.argv.slice(2);

const erros = [];
const avisos = [];
const erro = (onde, msg) => erros.push(`${onde}: ${msg}`);
const aviso = (onde, msg) => avisos.push(`${onde}: ${msg}`);

// ---- mesmas regras do app.js ----
function normalizarCodigo(s) {
  let linhas = String(s == null ? '' : s).replace(/\r\n/g, '\n').replace(/\t/g, '    ').split('\n');
  while (linhas.length && linhas[0].trim() === '') linhas.shift();
  while (linhas.length && linhas[linhas.length - 1].trim() === '') linhas.pop();
  const recuos = linhas.filter((l) => l.trim() && !/^\s*\/\/>/.test(l)).map((l) => l.match(/^ */)[0].length);
  const min = recuos.length ? Math.min(...recuos) : 0;
  if (min > 0) linhas = linhas.map((l) => l.slice(Math.min(min, l.match(/^ */)[0].length)));
  return linhas.map((l) => l.replace(/\s+$/, '')).join('\n');
}
function parseAnotado(fonte) {
  const out = [];
  for (const l of normalizarCodigo(fonte).split('\n')) {
    const k = l.indexOf('//>');
    if (k < 0) { out.push({ c: l, e: '' }); continue; }
    const c = l.slice(0, k).replace(/\s+$/, ''), e = l.slice(k + 3).trim();
    if (c.trim() === '' && !e) out.push({ c: '', e: '' });
    else if (c.trim() === '' && out.length) { const a = out[out.length - 1]; a.e = a.e ? a.e + ' ' + e : e; }
    else out.push({ c, e });
  }
  return out;
}
const codigoLimpo = (f) => parseAnotado(f).map((l) => l.c).join('\n');
const programaCompleto = (c) => /\bmain\s*\(/.test(c);
const normSaida = (s) => String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');

// ---- execução ----
function rodar(cmd, args, cwd, entrada, tempo) {
  return new Promise((resolve) => {
    const p = spawn(cmd, args, { cwd, windowsHide: true });
    let out = '', err = '', esgotado = false;
    const t = setTimeout(() => { esgotado = true; p.kill('SIGKILL'); }, tempo);
    p.stdout.on('data', (d) => { if (out.length < 200000) out += d; });
    p.stderr.on('data', (d) => { if (err.length < 200000) err += d; });
    p.stdin.on('error', () => {});
    p.on('error', (e) => { err += e.message; });
    p.on('close', (codigo) => { clearTimeout(t); resolve({ codigo, out, err, esgotado }); });
    if (entrada) p.stdin.write(entrada);
    p.stdin.end();
  });
}
async function compilarERodar(codigo, entradas) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'valida-c-'));
  try {
    fs.writeFileSync(path.join(pasta, 'programa.c'), codigo);
    const exe = path.join(pasta, 'programa.exe');
    const c = await rodar('gcc', [...FLAGS, 'programa.c', '-o', exe, '-lm'], pasta, '', 60000);
    if (c.codigo !== 0) return { compilou: false, msg: c.err };
    const res = [];
    for (const e of entradas) res.push(await rodar(exe, [], pasta, e, 15000));
    return { compilou: true, msg: c.err, res };
  } finally { fs.rm(pasta, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }, () => {}); }
}

// fila com concorrência limitada
const tarefas = [];
function agendar(fn) { tarefas.push(fn); }
async function executarFila(n) {
  let i = 0;
  const trab = async () => { while (i < tarefas.length) { const t = tarefas[i++]; await t(); } };
  await Promise.all(Array.from({ length: n }, trab));
}

// ---- limites de tamanho (texto curto, uma ideia por tela) ----
let semLimites = false; // a Referência rápida é consulta: só valem as regras de formato
const palavras = (s) => String(s || '').replace(/[`«»*]/g, ' ').split(/\s+/).filter(Boolean).length;
function limite(onde, s, max) {
  if (semLimites || typeof s !== 'string') return;
  const n = palavras(s);
  if (n > max) erro(onde, `longo demais: ${n} palavras (máximo ${max}). Corte: o aluno acha cansativo.`);
}
const LIM = { p: 50, sub: 8, analogia: 35, atencao: 35, dica: 35, regra: 30, nota: 80, item: 20, anot: 20, celula: 16, quizP: 35, op: 15, exp: 40, progP: 60, dicaEx: 25, resumo: 22, titulo: 8, objetivo: 12, resumoFinal: 16, card: 30, termo: 30, secao: 170, modulo: 850 };

// ---- checagens de texto ----
const TIPOS_BLOCO = new Set(['p', 'sub', 'lista', 'passos', 'analogia', 'atencao', 'dica', 'nota', 'regra', 'codigo', 'terminal', 'memoria', 'tabela', 'fluxo', 'checagem']);
function checarTexto(onde, s, permitirQuebra) {
  if (typeof s !== 'string') { erro(onde, 'esperava texto (string), veio ' + typeof s); return; }
  if (!s.trim()) erro(onde, 'texto vazio');
  if (!permitirQuebra && /\n/.test(s)) erro(onde, 'texto contém quebra de linha real: se queria mostrar \\n, escreva \'\\\\n\' na string');
  if (s.split('`').some((seg, i) => i % 2 === 1 && seg.includes('\n'))) erro(onde, 'quebra de linha real dentro de `código`: provavelmente queria escrever \'\\\\n\' na string');
  if ((s.match(/`/g) || []).length % 2) erro(onde, 'número ímpar de crases ` (código inline quebrado)');
  if ((s.match(/«/g) || []).length !== (s.match(/»/g) || []).length) erro(onde, '« » desbalanceados');
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s)) erro(onde, 'caractere de controle no texto (provável \\t, \\b, \\0 ou \\v sem escapar a barra)');
}
function checarQuiz(onde, q) {
  checarTexto(onde + ' p', q.p, true); limite(onde + ' p', q.p, LIM.quizP);
  (q.op || []).forEach((o, i) => limite(`${onde} op[${i}]`, o, LIM.op));
  limite(onde + ' exp', q.exp, LIM.exp);
  if (!Array.isArray(q.op) || q.op.length < 2) erro(onde, 'op precisa ter 2+ opções');
  else q.op.forEach((o, i) => checarTexto(`${onde} op[${i}]`, o));
  if (!Number.isInteger(q.c) || !q.op || q.c < 0 || q.c >= q.op.length) erro(onde, 'c (índice da resposta certa) inválido');
  if (q.exp) checarTexto(onde + ' exp', q.exp); else aviso(onde, 'quiz sem exp (explicação)');
  if (q.codigo) checarCodigoTexto(onde, q.codigo);
}
function checarCodigoTexto(onde, fonte) {
  if (typeof fonte !== 'string') { erro(onde, 'código deve ser string (use String.raw`...`)'); return; }
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(fonte)) erro(onde, 'código tem caractere de controle: use String.raw`...` para código C');
  if (/[“”‘’]/.test(codigoLimpo(fonte))) erro(onde, 'aspas curvas no código C');
  for (const l of parseAnotado(fonte)) if (l.e) { checarTexto(onde + ' anotação', l.e); limite(onde + ' anotação', l.e, LIM.anot); }
}

function testarPrograma(onde, codigo, entrada, esperado, opcoes = {}) {
  agendar(async () => {
    const r = await compilarERodar(codigo, [entrada || '']);
    if (opcoes.deveFalhar) { if (r.compilou) erro(onde, 'marcado erroCompilacao, mas COMPILOU'); return; }
    if (!r.compilou) { erro(onde, 'NÃO COMPILOU:\n' + indent(r.msg)); return; }
    if (r.msg.trim() && !opcoes.avisos) erro(onde, 'compilou com AVISOS (corrija ou marque avisos:true se for proposital):\n' + indent(r.msg));
    const x = r.res[0];
    if (x.esgotado) { erro(onde, 'programa não terminou (timeout)'); return; }
    if (opcoes.semComparar || esperado == null) return;
    if (normSaida(x.out) !== normSaida(esperado)) erro(onde, 'SAÍDA DIFERENTE\n  esperado:\n' + indent(esperado, 4) + '\n  obtido:\n' + indent(x.out, 4));
  });
}
function testarSolucao(onde, codigo, testes) {
  agendar(async () => {
    const r = await compilarERodar(codigo, testes.map((t) => t.entrada || ''));
    if (!r.compilou) { erro(onde, 'solução NÃO COMPILOU:\n' + indent(r.msg)); return; }
    if (r.msg.trim()) erro(onde, 'solução compilou com AVISOS:\n' + indent(r.msg));
    r.res.forEach((x, i) => {
      if (x.esgotado) erro(`${onde} teste ${i + 1}`, 'timeout');
      else if (normSaida(x.out) !== normSaida(testes[i].saida)) erro(`${onde} teste ${i + 1}`, 'SAÍDA DIFERENTE\n  entrada:\n' + indent(testes[i].entrada || '', 4) + '\n  esperado:\n' + indent(testes[i].saida, 4) + '\n  obtido:\n' + indent(x.out, 4));
    });
  });
}
function testarCompila(onde, codigo) {
  agendar(async () => {
    const r = await compilarERodar(codigo, []);
    if (!r.compilou) aviso(onde, 'código inicial não compila (o aluno começa com erro):\n' + indent(r.msg));
  });
}
const indent = (s, n = 2) => String(s).split('\n').map((l) => ' '.repeat(n) + l).join('\n');

// ---- validação de um módulo ----
function validarModulo(m, arquivo) {
  const id = m.id || arquivo;
  const base = path.basename(arquivo, '.js');
  if (m.id !== base) erro(id, `id "${m.id}" diferente do nome do arquivo "${base}"`);
  if (base !== 'ref' && !Number.isInteger(m.num)) erro(id, 'num ausente');
  semLimites = base === 'ref';
  checarTexto(id + ' titulo', m.titulo); limite(id + ' titulo', m.titulo, LIM.titulo);
  if (m.resumo) { checarTexto(id + ' resumo', m.resumo); limite(id + ' resumo', m.resumo, LIM.resumo); }
  (m.objetivos || []).forEach((o, i) => { checarTexto(`${id} objetivos[${i}]`, o); limite(`${id} objetivos[${i}]`, o, LIM.objetivo); });
  (m.resumoFinal || []).forEach((o, i) => { checarTexto(`${id} resumoFinal[${i}]`, o); limite(`${id} resumoFinal[${i}]`, o, LIM.resumoFinal); });
  if (!semLimites) {
    const ns = (m.secoes || []).length, ne = (m.exercicios || []).length, nc = (m.flashcards || []).length;
    if (ns < 3 || ns > 6) erro(id, `${ns} seções: use de 3 a 6 (cada seção vira uma tela da lição)`);
    if (ne < 5 || ne > 9) erro(id, `${ne} exercícios: use de 5 a 9`);
    if (nc < 5 || nc > 12) erro(id, `${nc} flashcards: use de 5 a 12`);
    if ((m.termos || []).length > 10) erro(id, 'mais de 10 termos no glossário');
    if ((m.objetivos || []).length > 4) erro(id, 'mais de 4 objetivos');
    if ((m.resumoFinal || []).length > 6) erro(id, 'mais de 6 itens no resumo final');
  }
  let palavrasModulo = 0;
  if (!Array.isArray(m.secoes) || !m.secoes.length) erro(id, 'sem secoes');
  let nProg = 0, nLinhas = 0, nAnot = 0;
  (m.secoes || []).forEach((s, si) => {
    const os_ = `${id} §${si + 1} "${s.titulo}"`;
    checarTexto(os_ + ' titulo', s.titulo); limite(os_ + ' titulo', s.titulo, LIM.titulo);
    let palavrasSecao = 0;
    (s.blocos || []).forEach((b, bi) => {
      const onde = `${os_} bloco ${bi + 1}`;
      if (!Array.isArray(b) || b.length !== 2) { erro(onde, 'bloco deve ser [tipo, valor]'); return; }
      const [t, v] = b;
      if (!TIPOS_BLOCO.has(t)) { erro(onde, 'tipo de bloco desconhecido: ' + t); return; }
      const ondeT = `${onde} (${t})`;
      if (['p', 'sub', 'analogia', 'atencao', 'dica', 'nota', 'regra'].includes(t)) { checarTexto(ondeT, v); limite(ondeT, v, LIM[t]); if (t !== 'nota') palavrasSecao += palavras(v); }
      else if (t === 'lista' || t === 'passos') { if (!Array.isArray(v)) erro(ondeT, 'esperava array'); else v.forEach((x, i) => { checarTexto(`${ondeT}[${i}]`, x); limite(`${ondeT}[${i}]`, x, LIM.item); palavrasSecao += palavras(x); }); }
      else if (t === 'terminal') { if (typeof v !== 'string') erro(ondeT, 'esperava string'); }
      else if (t === 'fluxo') { if (!Array.isArray(v)) erro(ondeT, 'esperava array'); else v.forEach((x, i) => { const [a, b] = Array.isArray(x) ? x : [x]; checarTexto(`${ondeT}[${i}]`, a); if (b) checarTexto(`${ondeT}[${i}] desc`, b); }); }
      else if (t === 'tabela') {
        if (!v || !Array.isArray(v.linhas)) erro(ondeT, 'tabela precisa de linhas');
        else v.linhas.forEach((l, i) => { if (v.cab && l.length !== v.cab.length) erro(`${ondeT} linha ${i + 1}`, `tem ${l.length} colunas, cabeçalho tem ${v.cab.length}`); l.forEach((c) => { if (String(c).trim()) { checarTexto(`${ondeT} linha ${i + 1}`, String(c)); limite(`${ondeT} linha ${i + 1}`, String(c), LIM.celula); } }); });
      }
      else if (t === 'memoria') { if (!v || !Array.isArray(v.celulas)) erro(ondeT, 'memoria precisa de celulas'); }
      else if (t === 'checagem') checarQuiz(ondeT, v);
      else if (t === 'codigo') {
        const cfg = typeof v === 'string' ? { fonte: v } : v;
        checarCodigoTexto(ondeT, cfg.fonte);
        const linhas = parseAnotado(cfg.fonte);
        const reais = linhas.filter((l) => l.c.trim() && !/^[{}();\s]*$/.test(l.c));
        nLinhas += reais.length; nAnot += reais.filter((l) => l.e).length;
        const limpo = linhas.map((l) => l.c).join('\n');
        if (programaCompleto(limpo) && !cfg.semRodar) {
          nProg++;
          testarPrograma(ondeT + (cfg.arquivo ? ` [${cfg.arquivo}]` : ''), limpo, cfg.entrada, cfg.saida, { deveFalhar: cfg.erroCompilacao, avisos: cfg.avisos, semComparar: cfg.variavel });
        } else if (cfg.saida != null && !cfg.semRodar) aviso(ondeT, 'tem saida mas não é programa completo (sem main): saída não verificada');
      }
    });
    if (!semLimites && palavrasSecao > LIM.secao) erro(os_, `${palavrasSecao} palavras de texto nesta tela (máximo ${LIM.secao}). Resuma ou divida.`);
    palavrasModulo += palavrasSecao;
  });
  if (!semLimites && palavrasModulo > LIM.modulo) erro(id, `${palavrasModulo} palavras de texto nas lições (máximo ${LIM.modulo}).`);
  if (nLinhas && nAnot / nLinhas < 0.5) aviso(id, `só ${Math.round((nAnot / nLinhas) * 100)}% das linhas de código têm explicação`);

  const TIPOS_EX = new Set(['quiz', 'saida', 'lacuna', 'erro', 'programa']);
  (m.exercicios || []).forEach((ex, i) => {
    const onde = `${id} exercício ${i + 1} (${ex.tipo})`;
    if (!TIPOS_EX.has(ex.tipo)) { erro(onde, 'tipo inválido'); return; }
    if (ex.tipo === 'quiz') { checarQuiz(onde, ex); return; }
    checarTexto(onde + ' p', ex.p, true); limite(onde + ' p', ex.p, LIM.progP); limite(onde + ' exp', ex.exp, LIM.exp);
    if (ex.exp) checarTexto(onde + ' exp', ex.exp); else aviso(onde, 'sem exp');
    if (ex.tipo === 'saida') {
      checarCodigoTexto(onde, ex.codigo);
      if (typeof ex.resposta !== 'string') erro(onde, 'resposta deve ser string');
      const c = codigoLimpo(ex.codigo);
      if (!programaCompleto(c)) erro(onde, 'código precisa ser programa completo');
      else { nProg++; testarPrograma(onde, c, ex.entrada, ex.resposta, { avisos: ex.avisos }); }
    } else if (ex.tipo === 'lacuna') {
      if (typeof ex.codigo !== 'string') { erro(onde, 'codigo ausente'); return; }
      const nums = [...ex.codigo.matchAll(/\[\[(\d+)\]\]/g)].map((x) => +x[1]);
      if (!nums.length) erro(onde, 'sem lacunas [[1]]');
      const max = Math.max(0, ...nums);
      if (!Array.isArray(ex.respostas) || ex.respostas.length !== max) erro(onde, `respostas tem ${ex.respostas && ex.respostas.length} itens, mas há lacunas até [[${max}]]`);
      else {
        const preenchido = normalizarCodigo(ex.codigo).replace(/\[\[(\d+)\]\]/g, (_, n) => { const r = ex.respostas[+n - 1]; return Array.isArray(r) ? r[0] : r; });
        if (programaCompleto(preenchido)) { nProg++; testarPrograma(onde, preenchido, ex.entrada, ex.saida, { avisos: ex.avisos }); }
      }
    } else if (ex.tipo === 'erro') {
      checarCodigoTexto(onde, ex.codigo);
      const n = parseAnotado(ex.codigo).length;
      const ls = Array.isArray(ex.linha) ? ex.linha : [ex.linha];
      if (!ls.every((l) => Number.isInteger(l) && l >= 1 && l <= n)) erro(onde, `linha ${ex.linha} fora do intervalo 1..${n}`);
    } else if (ex.tipo === 'programa') {
      if (!Array.isArray(ex.testes) || !ex.testes.length) { erro(onde, 'sem testes'); return; }
      ex.testes.forEach((t, k) => { if (typeof t.saida !== 'string') erro(`${onde} teste ${k + 1}`, 'saida deve ser string'); });
      checarCodigoTexto(onde + ' solucao', ex.solucao);
      (ex.dicas || []).forEach((d, k) => { checarTexto(`${onde} dica ${k + 1}`, d); limite(`${onde} dica ${k + 1}`, d, LIM.dicaEx); });
      nProg++;
      testarSolucao(onde, codigoLimpo(ex.solucao), ex.testes);
      if (ex.inicial) testarCompila(onde + ' inicial', normalizarCodigo(ex.inicial));
    }
  });
  (m.flashcards || []).forEach((c, i) => {
    if (!Array.isArray(c) || c.length !== 2) erro(`${id} flashcard ${i + 1}`, 'deve ser [frente, verso]');
    else { checarTexto(`${id} flashcard ${i + 1} frente`, c[0], true); checarTexto(`${id} flashcard ${i + 1} verso`, c[1], true); limite(`${id} flashcard ${i + 1}`, c[0] + ' ' + c[1], LIM.card); }
  });
  (m.termos || []).forEach((c, i) => {
    if (!Array.isArray(c) || c.length !== 2) erro(`${id} termo ${i + 1}`, 'deve ser [termo, definição]');
    else { checarTexto(`${id} termo ${i + 1}`, c[0]); checarTexto(`${id} termo ${i + 1} def`, c[1]); limite(`${id} termo ${i + 1} def`, c[1], LIM.termo); }
  });
  return { nProg, ex: (m.exercicios || []).length, cards: (m.flashcards || []).length, termos: (m.termos || []).length, secoes: (m.secoes || []).length, nLinhas, nAnot };
}

(async () => {
  const arquivos = fs.readdirSync(PASTA).filter((f) => f.endsWith('.js')).sort();
  const resumo = [];
  for (const f of arquivos) {
    const base = path.basename(f, '.js');
    if (filtro.length && !filtro.includes(base)) continue;
    const mods = [];
    const texto = fs.readFileSync(path.join(PASTA, f), 'utf8');
    const TRAVESSAO = new RegExp('[' + String.fromCharCode(0x2014, 0x2013) + ']');
    texto.split('\n').forEach((l, i) => { if (TRAVESSAO.test(l)) erro(`${f} linha ${i + 1}`, 'tem travessão. Proibido: troque por dois-pontos, vírgula ou ponto.'); });
    try {
      vm.runInNewContext(texto, { CURSO: { modulo: (m) => mods.push(m) } }, { filename: f });
    } catch (e) { erro(f, 'ERRO DE SINTAXE JS: ' + e.message + (e.stack ? '\n' + e.stack.split('\n').slice(0, 3).join('\n') : '')); continue; }
    if (mods.length !== 1) { erro(f, `registrou ${mods.length} módulos (esperado 1)`); continue; }
    resumo.push([base, validarModulo(mods[0], f)]);
  }
  process.stdout.write(`Compilando e executando ${tarefas.length} programas com gcc...\n`);
  await executarFila(Math.max(2, Math.min(4, os.cpus().length)));
  console.log('');
  for (const [id, r] of resumo) console.log(`${id}: ${r.secoes} seções, ${r.nProg} programas testados, ${r.ex} exercícios, ${r.cards} flashcards, ${r.termos} termos, linhas explicadas ${r.nAnot}/${r.nLinhas}`);
  if (avisos.length) { console.log(`\n${avisos.length} AVISO(S):`); avisos.forEach((a) => console.log(' - ' + a)); }
  if (erros.length) { console.log(`\n${erros.length} ERRO(S):`); erros.forEach((e) => console.log(' x ' + e)); process.exit(1); }
  console.log('\nTudo certo: nenhum erro.');
})();
