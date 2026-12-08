/* =====================================================================
   C do zero: motor da plataforma.
   Os módulos ficam em conteudo/*.js e chamam CURSO.modulo({...}).
   ===================================================================== */
'use strict';
(function () {

const CURSO = window.CURSO = {
  modulos: [],
  modulo(m) { this.modulos.push(m); },
};

const PARTES = [
  { t: 'Fundamentos', de: 0, ate: 7 },
  { t: 'Organizando o código', de: 8, ate: 10 },
  { t: 'Memória e ponteiros', de: 11, ate: 14 },
  { t: 'O mundo real', de: 15, ate: 18 },
  { t: 'Domínio', de: 19, ate: 99 },
];

const DIA = 86400000;
const INTERVALOS = [0, 1, 2, 4, 8, 16, 32]; // dias até a próxima revisão, por caixa

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */
const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => Array.from(e.querySelectorAll(s));
const pad = (n) => String(n).padStart(2, '0');

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function el(tag, props, ...filhos) {
  const e = document.createElement(tag);
  if (props) for (const k in props) {
    const v = props[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) {
    if (f == null || f === false) continue;
    e.append(f instanceof Node ? f : document.createTextNode(String(f)));
  }
  return e;
}

function semAcento(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

function inline(s) {
  const guarda = [];
  let t = esc(s);
  t = t.replace(/`([^`]+)`|«([^»]+)»/g, (_, a, b) => { guarda.push('<code>' + (a != null ? a : b) + '</code>'); return '\u0000' + (guarda.length - 1) + '\u0000'; });
  t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^\w*])\*(?![\s*])([^*\n]+?)\*(?![\w*])/g, '$1<em>$2</em>');
  t = t.replace(/\[\[([a-z][a-z0-9]*)(?:\|([^\]]+))?\]\]/g, (_, id, txt) => {
    const m = porId(id);
    return `<a href="#/${id}">${txt || (m ? rotulo(m) : id)}</a>`;
  });
  t = t.replace(/\n/g, '<br>');
  t = t.replace(/\u0000(\d+)\u0000/g, (_, i) => guarda[+i]);
  return t;
}

function textoPuro(s) { return String(s == null ? '' : s).replace(/[`«»*]/g, '').replace(/\[\[[a-z0-9]+\|?([^\]]*)\]\]/g, '$1'); }

function embaralhar(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function hojeInicio() { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }

let toastTimer;
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = el('div', { id: 'toast', role: 'status' }); document.body.append(t); }
  t.innerHTML = inline(msg);
  t.classList.add('vis');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('vis'), 3600);
}

/* ------------------------------------------------------------------ */
/* Código: normalização, anotações e destaque de sintaxe               */
/* ------------------------------------------------------------------ */
function normalizarCodigo(s) {
  let linhas = String(s == null ? '' : s).replace(/\r\n/g, '\n').replace(/\t/g, '    ').split('\n');
  while (linhas.length && linhas[0].trim() === '') linhas.shift();
  while (linhas.length && linhas[linhas.length - 1].trim() === '') linhas.pop();
  const recuos = linhas.filter((l) => l.trim() && !/^\s*\/\/>/.test(l)).map((l) => l.match(/^ */)[0].length);
  const min = recuos.length ? Math.min(...recuos) : 0;
  if (min > 0) linhas = linhas.map((l) => l.slice(Math.min(min, l.match(/^ */)[0].length)));
  return linhas.map((l) => l.replace(/\s+$/, '')).join('\n');
}

// Separa "código   //> explicação" em pares. Linhas só com //> continuam a explicação anterior.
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
const codigoLimpo = (fonte) => parseAnotado(fonte).map((l) => l.c).join('\n');
const programaCompleto = (cod) => /\bmain\s*\(/.test(cod);

const KW = new Set('if else for while do switch case default break continue return goto sizeof typedef struct union enum static extern const volatile register auto inline restrict _Static_assert static_assert alignof _Alignof _Generic _Noreturn'.split(' '));
const TY = new Set('int char float double void long short signed unsigned bool _Bool size_t ssize_t FILE int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t intptr_t uintptr_t ptrdiff_t time_t clock_t va_list wchar_t fpos_t div_t'.split(' '));
const CT = new Set('NULL true false EOF stdin stdout stderr EXIT_SUCCESS EXIT_FAILURE RAND_MAX INT_MAX INT_MIN UINT_MAX CHAR_BIT CHAR_MAX CHAR_MIN LONG_MAX LONG_MIN LLONG_MAX SEEK_SET SEEK_CUR SEEK_END BUFSIZ FLT_MAX DBL_MAX FLT_EPSILON DBL_EPSILON SIZE_MAX errno __FILE__ __LINE__ __func__ __DATE__ __TIME__'.split(' '));

const sp = (c, t) => `<span class="${c}">${esc(t)}</span>`;

function strHtml(s) {
  const re = /\\(?:x[0-9a-fA-F]+|[0-7]{1,3}|.)|%%|%[-+ #0]*(?:\d+|\*)?(?:\.(?:\d+|\*))?(?:hh|h|ll|l|L|z|j|t)?[diouxXfFeEgGcspn]/g;
  let out = '', ult = 0, m;
  while ((m = re.exec(s))) { out += esc(s.slice(ult, m.index)) + sp('fm', m[0]); ult = re.lastIndex; }
  return '<span class="sx">' + out + esc(s.slice(ult)) + '</span>';
}

function realcarLinha(linha, emComentario) {
  let i = 0, out = '';
  const n = linha.length;
  if (emComentario) {
    const fim = linha.indexOf('*/');
    if (fim < 0) return { html: sp('cm', linha), emComentario: true };
    out += sp('cm', linha.slice(0, fim + 2)); i = fim + 2;
  }
  if (i === 0) {
    const pp = /^(\s*#\s*[a-z_]+)/.exec(linha);
    if (pp) {
      out += sp('pp', pp[1]); i = pp[1].length;
      if (/include/.test(pp[1])) { const m = /^(\s*)(<[^>]*>)/.exec(linha.slice(i)); if (m) { out += esc(m[1]) + sp('sx', m[2]); i += m[0].length; } }
    }
  }
  while (i < n) {
    const c = linha[i], resto = linha.slice(i);
    if (resto.startsWith('//')) { out += sp('cm', resto); break; }
    if (resto.startsWith('/*')) {
      const fim = linha.indexOf('*/', i + 2);
      if (fim < 0) { out += sp('cm', resto); return { html: out, emComentario: true }; }
      out += sp('cm', linha.slice(i, fim + 2)); i = fim + 2; continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && linha[j] !== c) { if (linha[j] === '\\') j++; j++; }
      j = Math.min(j + 1, n);
      out += strHtml(linha.slice(i, j)); i = j; continue;
    }
    let m;
    if (/[0-9.]/.test(c) && !/[A-Za-z_0-9]/.test(linha[i - 1] || '') && (m = /^(0[xX][0-9a-fA-F]+|0[bB][01]+|\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)[uUlLfF]*/.exec(resto))) {
      out += sp('nu', m[0]); i += m[0].length; continue;
    }
    if ((m = /^[A-Za-z_]\w*/.exec(resto))) {
      const w = m[0];
      const cls = KW.has(w) ? 'kw' : TY.has(w) ? 'ty' : CT.has(w) ? 'ct' : /^\s*\(/.test(linha.slice(i + w.length)) ? 'fn' : null;
      out += cls ? sp(cls, w) : esc(w); i += w.length; continue;
    }
    out += esc(c); i++;
  }
  return { html: out, emComentario: false };
}

function realcar(linhas) {
  let est = false;
  return linhas.map((l) => { const r = realcarLinha(l, est); est = r.emComentario; return r.html; });
}

/* ------------------------------------------------------------------ */
/* Estado (progresso): salvo no navegador e, se possível, em arquivo   */
/* ------------------------------------------------------------------ */
const CHAVE = 'cursoC.v1';
const Estado = {
  d: null,
  vazio() { return { modulos: {}, ex: {}, cards: {}, codigos: {}, lab: '', ultimo: '', atualizado: 0 }; },
  async carregar() {
    let local = null;
    try { local = JSON.parse(localStorage.getItem(CHAVE) || 'null'); } catch (_) {}
    let remoto = null;
    if (API.modo === 'local') { try { const r = await fetch('/api/progresso'); if (r.ok) remoto = await r.json(); } catch (_) {} }
    const escolhido = [local, remoto].filter((x) => x && x.modulos).sort((a, b) => (b.atualizado || 0) - (a.atualizado || 0))[0];
    this.d = Object.assign(this.vazio(), escolhido || {});
  },
  _t: null,
  salvar() {
    this.d.atualizado = Date.now();
    try { localStorage.setItem(CHAVE, JSON.stringify(this.d)); } catch (_) {}
    clearTimeout(this._t);
    if (API.modo === 'local') this._t = setTimeout(() => {
      fetch('/api/progresso', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(this.d) }).catch(() => {});
    }, 600);
  },
};

/* ------------------------------------------------------------------ */
/* Comunicação com o compilador                                        */
/*  local:  servidor.js + gcc do PC (aberto pelo iniciar.cmd)           */
/*  online: Compiler Explorer (godbolt.org), usado no GitHub Pages      */
/* ------------------------------------------------------------------ */
const FLAGS_C = '-std=c17 -Wall -Wextra -O0 -g';
const GODBOLT = 'https://godbolt.org/api/compiler/cg162/compile';
// stdout sem buffer: o que foi impresso antes de uma quebra aparece
const SEM_BUFFER = '\n#include <stdio.h>\n__attribute__((constructor)) static void zz_sem_buffer(void) { setvbuf(stdout, NULL, _IONBF, 0); }\n';
const SINAIS = {
  SIGSEGV: 'Falha de segmentação: o programa tentou acessar memória que não é dele (ponteiro inválido, NULL ou índice fora do array).',
  SIGFPE: 'Divisão inteira por zero.',
  SIGABRT: 'O programa foi abortado: um assert falhou, abort() foi chamado ou a memória foi corrompida (escrita fora de um array ou free inválido).',
  SIGILL: 'Instrução ilegal.',
  SIGBUS: 'Acesso inválido à memória.',
};

const API = {
  ok: false, info: null, modo: '',
  async verificar() {
    const local = location.protocol !== 'file:' && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    if (local) {
      try {
        const r = await fetch('/api/status', { cache: 'no-store' });
        this.info = await r.json();
        if (this.info.ok) { this.ok = true; this.modo = 'local'; return true; }
      } catch (_) {}
    }
    this.ok = true; this.modo = 'online';
    this.info = { gcc: 'gcc 16.2 no Compiler Explorer (godbolt.org), Linux', flags: FLAGS_C };
    return true;
  },
  async executar(codigo, entradas, args) {
    entradas = entradas && entradas.length ? entradas : [''];
    if (this.modo === 'online') return this.executarOnline(codigo, entradas, args || []);
    let r;
    try { r = await fetch('/api/executar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ codigo, entradas, args: args || [] }) }); }
    catch (_) { throw new Error('sem resposta do servidor local. A janela do iniciar.cmd ainda está aberta?'); }
    if (!r.ok) throw new Error('o servidor respondeu ' + r.status);
    return r.json();
  },
  async executarOnline(codigo, entradas, args) {
    const resultados = [];
    let mensagens = '';
    for (const entrada of entradas) {
      let r;
      try {
        r = await fetch(GODBOLT, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ source: codigo + SEM_BUFFER, lang: 'c', allowStoreCodeDebug: false, options: { userArguments: FLAGS_C + ' -fdiagnostics-color=never -lm', executeParameters: { args, stdin: entrada }, compilerOptions: { executorRequest: true }, filters: { execute: true }, tools: [], libraries: [] } }),
        });
      } catch (_) { throw new Error('sem conexão com o compilador on-line (godbolt.org). Confira a internet'); }
      if (r.status === 429) throw new Error('o compilador on-line pediu uma pausa. Espere alguns segundos e tente de novo');
      if (!r.ok) throw new Error('o compilador on-line respondeu ' + r.status);
      const j = await r.json();
      const texto = (a) => (a || []).map((x) => x.text).join('\n');
      const b = j.buildResult || {};
      mensagens = texto(b.stderr).replace(/<source>/g, 'programa.c').replace(/^\S*\/bin\/ld: /gm, 'ld: ').replace(/^\S*\/(tmp|app)\/\S+?: /gm, '');
      if (b.code !== 0) return { compilou: false, mensagens, resultados: [] };
      const err = (j.stderr || []).map((x) => x.text);
      const sinal = err.map((t) => /signal:? (SIG[A-Z]+)/.exec(t)).find(Boolean);
      let falha = '';
      if (j.timedOut) falha = 'Tempo esgotado: o programa rodou por mais de 20 segundos (laço infinito ou esperando entrada?).';
      else if (sinal) falha = SINAIS[sinal[1]] || 'O programa foi encerrado pelo sinal ' + sinal[1] + '.';
      const erros = err.filter((t) => t && !/^Program terminated with signal|^Killed - execution timed out/.test(t)).map((t) => t.replace(/^output\.s: \/app\/example\.c/, 'programa.c')).join('\n');
      resultados.push({ saida: texto(j.stdout), erros, codigo: falha ? null : j.code, falha, cortado: false });
    }
    return { compilou: true, mensagens, resultados };
  },
};

const falhaRede = (e) => 'Não deu para rodar: ' + e.message + '.';
const MSG_SEM_SERVIDOR = 'Não foi possível ligar o compilador. Abra o curso pelo **iniciar.cmd** ou pelo site.';

/* Tradução das mensagens mais comuns do gcc */
const DICAS_GCC = [
  [/expected ['‘"]?;['’"]?|expected ['‘"]?,['’"]? or ['‘"]?;/,'Faltou um `;`. Olhe o fim da linha apontada e também o da linha de cima.'],
  [/undeclared|was not declared/, 'Nome desconhecido: variável não declarada, erro de digitação (maiúscula conta) ou faltou um `#include`.'],
  [/implicit declaration of function/, 'Função desconhecida: faltou o `#include` certo (ex.: `<string.h>` para `strlen`), o nome está errado ou falta o protótipo.'],
  [/format ['‘"]?%[^ ]*['’"]? expects/, 'O `%` não combina com o tipo: `%d` para int, `%f` para double, `%s` para string, `%c` para char.'],
  [/unused variable/, 'Aviso: variável declarada e nunca usada.'],
  [/control reaches end of non-void function/, 'Faltou um `return` com valor no fim da função.'],
  [/is used uninitialized|may be used uninitialized/, 'Você leu uma variável **antes de dar valor** a ela. Ela contém lixo. Inicialize na declaração.'],
  [/assignment to expression with array type/, 'Array não recebe `=`. Para strings, use `strcpy(destino, origem)`.'],
  [/makes (integer from pointer|pointer from integer)|incompatible (pointer|integer) (type|to pointer)/, 'Você misturou **ponteiro** com **valor**. Talvez falte um `&` ou um `*`.'],
  [/suggest parentheses around assignment used as truth value/, '`=` dentro de uma condição atribui. Para comparar, use `==`.'],
  [/expected declaration or statement at end of input/, 'Faltou fechar uma `}`. Conte as chaves.'],
  [/too few arguments/, 'Faltam argumentos na chamada da função.'],
  [/too many arguments/, 'Sobram argumentos na chamada da função.'],
  [/conflicting types for/, 'O protótipo e a definição da função não batem.'],
  [/undefined reference to/, 'Erro do **ligador**: a função foi declarada, mas o código dela não apareceu. Nome errado, arquivo .c faltando ou faltou `-lm`.'],
  [/stray ['‘"]?\\[0-9]+['’"]?|stray ['‘"]/, 'Caractere estranho no código, em geral aspas curvas copiadas de site ou do Word. Redigite as aspas.'],
  [/missing terminating/, 'Faltou fechar as aspas.'],
  [/comparison of integer expressions of different signedness/, 'Aviso: comparação entre `int` e `size_t` ou `unsigned`. Com números negativos, dá errado.'],
  [/array subscript .* (above|below) array bounds|is outside array bounds/, 'Índice fora do array. Um array de N elementos vai de 0 até N-1.'],
  [/else['’"]? without a previous ['‘"]?if/, '`else` sem `if`. Em geral é um `;` sobrando logo depois do `if (...)`.'],
  [/expected expression before/, 'Falta ou sobra algo ali: parêntese, operador ou vírgula.'],
  [/lvalue required as left operand of assignment/, 'À esquerda do `=` precisa haver uma variável. Talvez você quisesse `==`.'],
  [/division by zero/, 'Divisão por zero.'],
  [/return['’"]? with (no value|a value)/, 'O `return` não combina com a função: `void` não devolve valor; `int` precisa devolver.'],
  [/expected ['‘"]?\)['’"]?|expected ['‘"]?\(['’"]?/, 'Parênteses desbalanceados: falta abrir ou fechar um.'],
  [/expected ['‘"]?\}['’"]?|expected ['‘"]?\{['’"]?/, 'Chaves desbalanceadas: falta abrir ou fechar uma.'],
  [/redefinition of|redeclaration of/, 'O mesmo nome foi declarado duas vezes no mesmo bloco.'],
  [/passing argument \d+ of .* from incompatible pointer type|passing argument \d+ of .* makes/, 'O argumento não é do tipo que a função espera. Confira `&`, `*` e o tipo.'],
  [/return makes|returning .* from a function with incompatible return type/, 'O `return` devolve um tipo diferente do que a função promete.'],
  [/function returns address of local variable/, 'Você devolve o endereço de uma variável local, que some quando a função termina. Use `malloc` ou receba o espaço por parâmetro.'],
  [/statement with no effect/, 'Aviso: linha que não faz nada (ex.: `x == 5;` no lugar de `x = 5;`).'],
  [/missing braces around initializer|excess elements in/, 'Inicializador com elementos a mais ou chaves faltando.'],
];

function painelMensagens(texto, aoClicarLinha) {
  const caixa = el('div', { class: 'gcc' });
  const linhas = String(texto).split(/\r?\n/).filter((l) => l.trim() !== '');
  for (const l of linhas) {
    const m = /^(?:.*?programa\.c):(\d+):(\d+): (fatal error|error|warning|note): (.*)$/.exec(l);
    if (m) {
      const tipo = m[3].includes('error') ? 'erro' : m[3] === 'warning' ? 'aviso' : 'nota';
      caixa.append(el('div', { class: 'gcc-l ' + tipo },
        el('button', { class: 'gcc-pos', type: 'button', title: 'Ir para a linha', onclick: () => aoClicarLinha && aoClicarLinha(+m[1]) }, `linha ${m[1]}`),
        el('span', { class: 'gcc-tipo' }, tipo), ' ', m[4]));
    } else if (/In function|^programa\.c: /.test(l)) {
      continue;
    } else {
      caixa.append(el('div', { class: 'gcc-l ctx' }, l));
    }
  }
  const dicas = [];
  for (const [re, d] of DICAS_GCC) if (re.test(texto) && !dicas.includes(d)) dicas.push(d);
  if (dicas.length) caixa.append(el('div', { class: 'gcc-dicas' }, el('b', {}, 'Em português'), el('ul', {}, dicas.map((d) => el('li', { html: inline(d) })))));
  return caixa;
}

function painelExecucao(res, opcoes = {}) {
  const box = el('div', { class: 'exec' });
  if (res.erro) { box.append(el('div', { class: 'falha' }, 'Erro: ' + res.erro)); return box; }
  if (!res.compilou) {
    box.append(el('div', { class: 'exec-r erro' }, 'Não compilou'), painelMensagens(res.mensagens, opcoes.irLinha));
    return box;
  }
  if (res.mensagens && res.mensagens.trim()) box.append(el('div', { class: 'exec-r aviso' }, 'Compilou, com avisos'), painelMensagens(res.mensagens, opcoes.irLinha));
  const r = res.resultados[0];
  box.append(el('div', { class: 'exec-r' }, 'Saída'), el('pre', { class: 'out' }, r.saida === '' ? el('span', { class: 'vazio' }, '(nada impresso)') : r.saida));
  if (r.erros && r.erros.trim()) box.append(el('div', { class: 'exec-r' }, 'Saída de erro (stderr)'), el('pre', { class: 'out err' }, r.erros));
  if (r.falha) box.append(el('div', { class: 'falha' }, el('strong', {}, 'O programa quebrou. '), r.falha, r.falha.startsWith('Tempo') ? '' : ' O que aparece acima saiu antes da quebra.'));
  else box.append(el('div', { class: 'exec-fim' }, `Terminou com código ${r.codigo}` + (r.codigo === 0 ? ' (sucesso)' : '')));
  if (r.cortado) box.append(el('div', { class: 'falha' }, 'Saída grande demais: cortada em 64 KB.'));
  return box;
}

/* ------------------------------------------------------------------ */
/* Editor de código                                                    */
/* ------------------------------------------------------------------ */
function criarEditor(inicial, aoMudar) {
  const gut = el('div', { class: 'gut', 'aria-hidden': 'true' });
  const pre = el('pre', { class: 'hl', 'aria-hidden': 'true' });
  const ta = el('textarea', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', wrap: 'off', 'aria-label': 'Editor de código C' });
  ta.value = inicial || '';
  const area = el('div', { class: 'area' }, pre, ta);
  const box = el('div', { class: 'editor' }, gut, area);
  function atualizar(avisar) {
    const v = ta.value;
    pre.innerHTML = realcar(v.split('\n')).join('\n') + '\n ';
    const n = v.split('\n').length;
    let g = ''; for (let i = 1; i <= n; i++) g += i + '\n';
    gut.textContent = g;
    if (avisar !== false && aoMudar) aoMudar(v);
  }
  function inserir(txt) {
    ta.focus();
    if (!document.execCommand || !document.execCommand('insertText', false, txt)) ta.setRangeText(txt, ta.selectionStart, ta.selectionEnd, 'end');
    atualizar();
  }
  ta.addEventListener('input', () => atualizar());
  ta.addEventListener('scroll', () => { pre.scrollLeft = ta.scrollLeft; });
  ta.addEventListener('keydown', (e) => {
    const v = ta.value, ini = ta.selectionStart;
    const iniLinha = v.lastIndexOf('\n', ini - 1) + 1;
    const linhaAtual = v.slice(iniLinha, ini);
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); box.dispatchEvent(new CustomEvent('rodar')); return; }
    if (e.key === 'Tab' && !e.ctrlKey) {
      e.preventDefault();
      if (e.shiftKey) {
        const tira = Math.min(4, linhaAtual.match(/^ */)[0].length);
        if (tira) { ta.setSelectionRange(iniLinha, iniLinha + tira); inserir(''); }
      } else inserir('    ');
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      let recuo = linhaAtual.match(/^ */)[0];
      if (/\{\s*$/.test(linhaAtual)) recuo += '    ';
      inserir('\n' + recuo);
      return;
    }
    if (e.key === '}' && /^ +$/.test(linhaAtual)) {
      e.preventDefault();
      ta.setSelectionRange(Math.max(iniLinha, ini - 4), ini);
      inserir('}');
    }
  });
  atualizar(false);
  return {
    el: box,
    get valor() { return ta.value; },
    set valor(v) { ta.value = v; atualizar(); },
    irParaLinha(n) {
      const ls = ta.value.split('\n'); let p = 0;
      for (let i = 0; i < n - 1 && i < ls.length; i++) p += ls[i].length + 1;
      ta.focus(); ta.setSelectionRange(p, p + (ls[n - 1] || '').length);
      box.scrollIntoView({ block: 'center', behavior: 'smooth' });
    },
  };
}

/* ------------------------------------------------------------------ */
/* Visual de código: linhas numeradas, explicação abre ao clicar       */
/* ------------------------------------------------------------------ */
function codigoVisual(linhas, opcoes = {}) {
  const hl = realcar(linhas.map((l) => l.c));
  const ol = el('ol', { class: 'cv' + (opcoes.aoClicarLinha ? ' escolher' : '') });
  const itens = linhas.map((l, i) => {
    const temE = !!l.e && !opcoes.aoClicarLinha;
    const li = el('li', { class: 'cl' + (temE ? ' tem' : ''), 'data-l': i + 1 },
      el('span', { class: 'ln', 'aria-hidden': 'true' }, i + 1),
      el('span', { class: 'cc', html: hl[i] || ' ' }));
    if (temE) {
      li.append(el('span', { class: 'ce', html: inline(l.e) }));
      li.tabIndex = 0;
      const alternar = () => { li.classList.toggle('aberta'); if (opcoes.aoMudar) opcoes.aoMudar(); };
      li.addEventListener('click', (ev) => { if (!ev.target.closest('a')) alternar(); });
      li.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); alternar(); } });
    }
    if (opcoes.aoClicarLinha) li.addEventListener('click', () => opcoes.aoClicarLinha(i + 1, li));
    ol.append(li);
    return li;
  });
  return { el: ol, itens };
}

function caixaCodigo(fonte, opcoes = {}) {
  const cv = codigoVisual(parseAnotado(fonte), opcoes);
  const box = el('div', { class: 'cod' }, el('div', { class: 'cod-corpo' }, cv.el));
  box.cv = cv;
  return box;
}

function botaoRodar(obterCodigo, obterEntrada, destino, rotuloBt = 'Rodar') {
  const bt = el('button', { class: 'bt', type: 'button' }, rotuloBt);
  bt.addEventListener('click', async () => {
    destino.innerHTML = '';
    if (!API.ok) { destino.append(el('div', { class: 'alerta', html: inline(MSG_SEM_SERVIDOR) })); return; }
    bt.disabled = true; bt.textContent = 'Compilando…';
    try { destino.append(painelExecucao(await API.executar(obterCodigo(), [obterEntrada()]))); }
    catch (e) { destino.append(el('div', { class: 'falha' }, falhaRede(e))); }
    bt.disabled = false; bt.textContent = rotuloBt;
  });
  return bt;
}

function blocoCodigo(cfg) {
  if (typeof cfg === 'string') cfg = { fonte: cfg };
  const linhas = parseAnotado(cfg.fonte);
  const limpo = linhas.map((l) => l.c).join('\n');
  const anot = [];
  linhas.forEach((l, i) => { if (l.e) anot.push(i); });

  let passo = -1, btPasso = null;
  const abertas = () => cv.itens.filter((li) => li.classList.contains('aberta')).length;
  const rotPasso = () => {
    if (!btPasso) return;
    if (abertas() === anot.length) btPasso.textContent = 'Fechar explicações';
    else if (passo < 0) btPasso.textContent = 'Explicar linha a linha';
    else if (passo >= anot.length - 1) btPasso.textContent = 'Abrir todas';
    else btPasso.textContent = `Próxima linha (${passo + 2} de ${anot.length})`;
  };
  const cv = codigoVisual(linhas, { aoMudar: () => { passo = -1; rotPasso(); } });
  if (anot.length) {
    btPasso = el('button', { class: 'cod-bt forte', type: 'button' });
    btPasso.addEventListener('click', () => {
      if (abertas() === anot.length) { cv.itens.forEach((li) => li.classList.remove('aberta')); passo = -1; }
      else if (passo >= anot.length - 1) anot.forEach((i) => cv.itens[i].classList.add('aberta'));
      else { passo++; cv.itens.forEach((li, k) => li.classList.toggle('aberta', k === anot[passo])); }
      rotPasso();
    });
    rotPasso();
  }
  const btCopiar = el('button', { class: 'cod-bt', type: 'button', onclick: (e) => { if (navigator.clipboard) navigator.clipboard.writeText(limpo); e.target.textContent = 'Copiado'; setTimeout(() => { e.target.textContent = 'Copiar'; }, 1200); } }, 'Copiar');

  const fig = el('figure', { class: 'cod' },
    el('figcaption', { class: 'cod-cab' }, el('span', { class: 'arq' }, cfg.arquivo || 'código'), el('span', { class: 'cod-acoes' }, btPasso, btCopiar)),
    el('div', { class: 'cod-corpo' }, cv.el));

  const pe = el('div', { class: 'cod-pe' });
  if (cfg.entrada) pe.append(el('div', { class: 'io' }, el('span', { class: 'io-r' }, 'Entrada digitada'), el('pre', { class: 'out in' }, cfg.entrada)));
  if (cfg.saida != null) {
    const pre = el('pre', { class: 'out' }, cfg.saida);
    const linha = el('div', { class: 'io' }, el('span', { class: 'io-r' }, cfg.variavel ? 'Saída (muda a cada execução)' : 'Saída'));
    if (cfg.variavel) linha.append(pre);
    else {
      pre.hidden = true;
      const capa = el('button', { class: 'prever', type: 'button' }, 'O que aparece na tela? Pense primeiro, depois clique.');
      capa.addEventListener('click', () => { capa.remove(); pre.hidden = false; });
      linha.append(capa, pre);
    }
    pe.append(linha);
  }
  if (cfg.erroCompilacao) pe.append(el('div', { class: 'io' }, el('span', { class: 'io-r erro' }, 'Não compila, de propósito. Rode para ver o erro do gcc.')));
  const res = el('div', { class: 'cod-res' });
  if (programaCompleto(limpo) && !cfg.semRodar) {
    pe.append(el('div', { class: 'cod-run' }, botaoRodar(() => limpo, () => cfg.entrada || '', res),
      el('button', { class: 'lk', type: 'button', onclick: () => { Estado.d.lab = limpo; Estado.d.labEntrada = cfg.entrada || ''; Estado.salvar(); location.hash = '#/lab'; } }, 'Abrir no laboratório')));
  }
  if (pe.childElementCount) fig.append(pe);
  fig.append(res);
  return fig;
}

function aparte(tipo, rot, texto) {
  return el('aside', { class: 'ap ' + tipo }, el('b', { class: 'ap-r' }, rot), ' ', el('span', { html: inline(texto) }));
}

function blocoMemoria(cfg) {
  const box = el('figure', { class: 'mem-box' });
  if (cfg.titulo) box.append(el('figcaption', { html: inline(cfg.titulo) }));
  const linha = el('div', { class: 'mem' });
  for (const c of cfg.celulas || []) {
    linha.append(el('div', { class: 'cel' + (c.dest ? ' dest' : '') + (c.lixo ? ' lixo' : '') },
      el('div', { class: 'nome', html: inline(c.nome || '') }),
      el('div', { class: 'valor', html: inline(c.valor == null ? '' : String(c.valor)) }),
      c.tipo || c.end ? el('div', { class: 'end' }, [c.tipo, c.end].filter(Boolean).join(' · ')) : null,
      c.aponta ? el('div', { class: 'seta', html: '→ ' + inline(c.aponta) }) : null));
  }
  box.append(linha);
  if (cfg.nota) box.append(el('div', { class: 'mem-nota', html: inline(cfg.nota) }));
  return box;
}

function blocoTabela(cfg) {
  const t = el('table', { class: 'tab' });
  if (cfg.cab) t.append(el('thead', {}, el('tr', {}, cfg.cab.map((c) => el('th', { html: inline(c) })))));
  t.append(el('tbody', {}, (cfg.linhas || []).map((l) => el('tr', {}, l.map((c) => el('td', { html: inline(c) }))))));
  return el('div', { class: 'rolagem' }, t);
}

function blocoFluxo(passos) {
  const f = el('ol', { class: 'fluxo' });
  passos.forEach((p) => {
    const [t, d] = Array.isArray(p) ? p : [p, ''];
    f.append(el('li', {}, el('div', { class: 'pt', html: inline(t) }), d ? el('div', { class: 'pd', html: inline(d) }) : null));
  });
  return f;
}

function blocoTerminal(txt) {
  const box = el('pre', { class: 'term' });
  for (const l of String(txt).replace(/^\n/, '').split('\n')) {
    if (l.startsWith('> ')) box.append(el('span', { class: 'pr' }, 'PS> '), el('span', { class: 'cmd' }, l.slice(2)), '\n');
    else box.append(l + '\n');
  }
  return box;
}

function blocoChecagem(q) {
  return el('div', { class: 'chk' },
    el('div', { class: 'chk-r' }, 'Pare e responda'),
    el('div', { class: 'chk-p', html: inline(q.p) }),
    q.codigo ? caixaCodigo(q.codigo) : null,
    opcoesQuiz(q, () => {}));
}

function renderBloco(b) {
  const [tipo, v] = b;
  switch (tipo) {
    case 'p': return el('p', { html: inline(v) });
    case 'sub': return el('h3', { html: inline(v) });
    case 'lista': return el('ul', {}, v.map((x) => el('li', { html: inline(x) })));
    case 'passos': return el('ol', { class: 'passos' }, v.map((x) => el('li', {}, el('span', { html: inline(x) }))));
    case 'analogia': return aparte('analogia', 'Imagine:', v);
    case 'atencao': return aparte('atencao', 'Cuidado:', v);
    case 'dica': return aparte('dica', 'Dica:', v);
    case 'regra': return aparte('regra', 'Regra:', v);
    case 'nota': return el('details', { class: 'alem' }, el('summary', {}, 'Para ir além'), el('div', { html: inline(v) }));
    case 'codigo': return blocoCodigo(v);
    case 'terminal': return blocoTerminal(v);
    case 'memoria': return blocoMemoria(v);
    case 'tabela': return blocoTabela(v);
    case 'fluxo': return blocoFluxo(v);
    case 'checagem': return blocoChecagem(v);
    default: return el('div', { class: 'falha' }, 'Bloco desconhecido: ' + tipo);
  }
}

/* ------------------------------------------------------------------ */
/* Exercícios                                                          */
/* ------------------------------------------------------------------ */
const NOMES_TIPO = { quiz: 'Escolha a certa', saida: 'Qual é a saída?', lacuna: 'Complete o código', erro: 'Ache o erro', programa: 'Escreva o programa' };
const normSaida = (s) => String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');
const normToken = (s) => String(s).replace(/\s+/g, '');
const LETRAS = 'ABCDEFG';

function opcoesQuiz(q, aoResponder) {
  const box = el('div', { class: 'ops' });
  const exp = el('div', { class: 'fb' });
  let respondido = false;
  q.op.forEach((o, i) => {
    const b = el('button', { class: 'op', type: 'button' }, el('span', { class: 'letra' }, LETRAS[i]), el('span', { class: 'op-t', html: inline(o) }));
    b.addEventListener('click', () => {
      if (respondido) return;
      respondido = true;
      const ok = i === q.c;
      b.classList.add(ok ? 'certa' : 'errada');
      $$('.op', box)[q.c].classList.add('certa');
      box.classList.add('respondido');
      exp.innerHTML = `<strong>${ok ? 'Isso.' : 'Não. A certa é a ' + LETRAS[q.c] + '.'}</strong> ` + inline(q.exp || '');
      exp.className = 'fb vis ' + (ok ? 'ok' : 'er');
      aoResponder(ok);
    });
    box.append(b);
  });
  const refazer = el('button', { class: 'lk', type: 'button', onclick: () => { respondido = false; box.classList.remove('respondido'); $$('.op', box).forEach((x) => x.classList.remove('certa', 'errada')); exp.className = 'fb'; exp.innerHTML = ''; } }, 'Refazer');
  return el('div', {}, box, exp, el('div', { class: 'rodape' }, refazer));
}

function renderExercicio(ex, id, ctx = {}) {
  const reg = ctx.limpo ? null : Estado.d.ex[id];
  const card = el('div', { class: 'ex' + (reg ? (reg.ok ? ' ok' : ' er') : '') });
  const selo = el('span', { class: 'selo' }, reg ? (reg.ok ? 'acertou' : 'errou, tente de novo') : '');
  card.append(el('div', { class: 'ex-cab' },
    el('span', { class: 'ex-tipo' }, (ctx.numero ? ctx.numero + '  ' : '') + (NOMES_TIPO[ex.tipo] || ex.tipo)),
    ctx.origem ? el('a', { href: '#/' + ctx.origem.id, class: 'ex-origem' }, rotulo(ctx.origem)) : null, selo));
  card.append(el('div', { class: 'ex-p', html: inline(ex.p) }));
  const registrar = (ok) => {
    Estado.d.ex[id] = { ok, t: Date.now() };
    Estado.salvar();
    card.classList.toggle('ok', ok); card.classList.toggle('er', !ok);
    selo.textContent = ok ? 'acertou' : 'errou, tente de novo';
    if (ctx.aoResponder) ctx.aoResponder(id, ok);
  };
  const corpo = { quiz: exQuiz, saida: exSaida, lacuna: exLacuna, erro: exErro, programa: exPrograma }[ex.tipo];
  card.append(corpo ? corpo(ex, id, registrar) : el('div', { class: 'falha' }, 'Tipo de exercício desconhecido'));
  return card;
}

function io(rot, txt, cls) {
  return el('div', { class: 'io' }, el('span', { class: 'io-r' }, rot), el('pre', { class: 'out' + (cls ? ' ' + cls : '') }, txt));
}

function exQuiz(ex, id, registrar) {
  return el('div', {}, ex.codigo ? caixaCodigo(ex.codigo) : null, opcoesQuiz(ex, registrar));
}

function exSaida(ex, id, registrar) {
  const box = el('div');
  const cod = codigoLimpo(ex.codigo);
  box.append(caixaCodigo(ex.codigo));
  if (ex.entrada) box.append(io('Entrada digitada', ex.entrada, 'in'));
  const nLinhas = Math.max(2, normSaida(ex.resposta).split('\n').length + 1);
  const ta = el('textarea', { class: 'resp', rows: nLinhas, spellcheck: 'false', placeholder: 'Escreva exatamente o que aparece na tela' });
  const fb = el('div', { class: 'fb' });
  const res = el('div');
  const conferir = el('button', { class: 'bt pri', type: 'button' }, 'Conferir');
  conferir.addEventListener('click', () => {
    const ok = normSaida(ta.value) === normSaida(ex.resposta);
    fb.innerHTML = '';
    fb.className = 'fb vis ' + (ok ? 'ok' : 'er');
    fb.append(el('div', { html: ok ? '<strong>Exato.</strong> ' + inline(ex.exp || '') : '<strong>Ainda não.</strong> Espaços e quebras de linha contam.' }));
    if (!ok) {
      fb.append(el('div', { class: 'compara' },
        el('div', {}, el('span', { class: 'io-r' }, 'Saída certa'), el('pre', { class: 'out' }, ex.resposta)),
        el('div', {}, el('span', { class: 'io-r' }, 'Você escreveu'), el('pre', { class: 'out' }, ta.value || ' '))));
      if (ex.exp) fb.append(el('div', { html: inline(ex.exp) }));
    }
    registrar(ok);
  });
  box.append(ta, el('div', { class: 'acoes' }, conferir, programaCompleto(cod) ? botaoRodar(() => cod, () => ex.entrada || '', res, 'Rodar de verdade') : null), fb, res);
  return box;
}

function exLacuna(ex, id, registrar) {
  const box = el('div');
  const linhas = normalizarCodigo(ex.codigo).split('\n');
  const ol = el('ol', { class: 'cv' });
  let est = false;
  const respostas = (ex.respostas || []).map((r) => (Array.isArray(r) ? r : [r]));
  linhas.forEach((l, i) => {
    const partes = l.split(/\[\[(\d+)\]\]/);
    let html = '';
    for (let k = 0; k < partes.length; k++) {
      if (k % 2 === 0) { const r = realcarLinha(partes[k], est); est = r.emComentario; html += r.html; }
      else {
        const n = +partes[k];
        const tam = Math.max(3, ...(respostas[n - 1] || ['']).map((x) => x.length)) + 1;
        html += `<input class="lac" data-n="${n}" size="${tam}" spellcheck="false" autocomplete="off" aria-label="lacuna ${n}">`;
      }
    }
    ol.append(el('li', { class: 'cl' }, el('span', { class: 'ln' }, i + 1), el('span', { class: 'cc', html: html || ' ' })));
  });
  box.append(el('div', { class: 'cod' }, el('div', { class: 'cod-corpo' }, ol)));
  if (ex.entrada) box.append(io('Entrada digitada', ex.entrada, 'in'));
  if (ex.saida != null) box.append(io('Saída esperada', ex.saida));
  const fb = el('div', { class: 'fb' });
  const conferir = el('button', { class: 'bt pri', type: 'button' }, 'Conferir');
  const checar = () => {
    let ok = true;
    $$('input.lac', box).forEach((inp) => {
      const aceitas = respostas[+inp.dataset.n - 1] || [];
      const certo = aceitas.some((a) => normToken(a) === normToken(inp.value));
      inp.classList.toggle('certo', certo); inp.classList.toggle('errado', !certo);
      if (!certo) ok = false;
    });
    fb.className = 'fb vis ' + (ok ? 'ok' : 'er');
    fb.innerHTML = (ok ? '<strong>Tudo certo.</strong> ' : '<strong>Tem lacuna errada</strong> (em vermelho). Respostas: ' + respostas.map((r, i) => `[${i + 1}] <code>${esc(r[0])}</code>`).join(' · ') + '. ') + inline(ex.exp || '');
    registrar(ok);
  };
  conferir.addEventListener('click', checar);
  box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input.lac')) checar(); });
  box.append(el('div', { class: 'acoes' }, conferir), fb);
  return box;
}

function exErro(ex, id, registrar) {
  const box = el('div');
  const certas = Array.isArray(ex.linha) ? ex.linha : [ex.linha];
  const fb = el('div', { class: 'fb' });
  let feito = false;
  const cx = caixaCodigo(ex.codigo, {
    aoClicarLinha: (n, li) => {
      if (feito) return;
      feito = true;
      const ok = certas.includes(n);
      li.classList.add(ok ? 'certa' : 'errada');
      certas.forEach((c) => { const t = $(`li[data-l="${c}"]`, cx); if (t) t.classList.add('certa'); });
      fb.className = 'fb vis ' + (ok ? 'ok' : 'er');
      fb.innerHTML = (ok ? '<strong>Achou.</strong> ' : `<strong>Não é essa.</strong> O erro está na linha ${certas.join(' e ')}. `) + inline(ex.exp || '');
      registrar(ok);
    },
  });
  box.append(el('p', { class: 'instr' }, 'Clique na linha com o problema.'), cx, fb,
    el('div', { class: 'rodape' }, el('button', { class: 'lk', type: 'button', onclick: () => { feito = false; $$('li', cx).forEach((t) => t.classList.remove('certa', 'errada')); fb.className = 'fb'; } }, 'Refazer')));
  return box;
}

function exPrograma(ex, id, registrar) {
  const box = el('div');
  const testes = ex.testes && ex.testes.length ? ex.testes : [{ entrada: '', saida: '' }];
  for (const t of testes.slice(0, ex.exemplos || 1)) {
    box.append(el('div', { class: 'compara' },
      t.entrada ? el('div', {}, el('span', { class: 'io-r' }, 'Se digitarem'), el('pre', { class: 'out in' }, t.entrada)) : null,
      el('div', {}, el('span', { class: 'io-r' }, t.entrada ? 'A tela mostra' : 'Saída esperada'), el('pre', { class: 'out' }, t.saida))));
  }
  const inicial = codigoLimpo(ex.inicial || '#include <stdio.h>\n\nint main(void) {\n    \n    return 0;\n}');
  const ed = criarEditor(Estado.d.codigos[id] != null ? Estado.d.codigos[id] : inicial, (v) => { Estado.d.codigos[id] = v; Estado.salvar(); });
  const entrada = el('textarea', { class: 'resp', rows: 2, spellcheck: 'false', placeholder: 'Entrada para o botão Rodar (opcional)' });
  entrada.value = testes[0].entrada || '';
  const res = el('div');
  const rodar = el('button', { class: 'bt', type: 'button' }, 'Rodar');
  const corrigir = el('button', { class: 'bt pri', type: 'button' }, 'Corrigir');
  const irLinha = (n) => ed.irParaLinha(n);

  rodar.addEventListener('click', async () => {
    res.innerHTML = '';
    if (!API.ok) { res.append(el('div', { class: 'alerta', html: inline(MSG_SEM_SERVIDOR) })); return; }
    rodar.disabled = true;
    try { res.append(painelExecucao(await API.executar(ed.valor, [entrada.value]), { irLinha })); }
    catch (e) { res.append(el('div', { class: 'falha' }, falhaRede(e))); }
    rodar.disabled = false;
  });
  ed.el.addEventListener('rodar', () => rodar.click());

  corrigir.addEventListener('click', async () => {
    res.innerHTML = '';
    if (!API.ok) {
      res.append(el('div', { class: 'alerta', html: inline(MSG_SEM_SERVIDOR + ' Sem o compilador, compare com a solução e marque:') }),
        el('div', { class: 'acoes' }, el('button', { class: 'bt', type: 'button', onclick: () => registrar(true) }, 'Fiz certo'), el('button', { class: 'bt', type: 'button', onclick: () => registrar(false) }, 'Errei')));
      return;
    }
    corrigir.disabled = true; corrigir.textContent = 'Corrigindo…';
    try {
      const r = await API.executar(ed.valor, testes.map((t) => t.entrada || ''));
      if (!r.compilou) { res.append(painelExecucao(r, { irLinha })); registrar(false); }
      else {
        let acertos = 0;
        const tb = el('tbody');
        r.resultados.forEach((rr, i) => {
          const ok = !rr.falha && normSaida(rr.saida) === normSaida(testes[i].saida);
          if (ok) acertos++;
          tb.append(el('tr', { class: ok ? 'ok' : 'er' },
            el('td', {}, ok ? '✓' : '✗'),
            el('td', {}, el('pre', {}, testes[i].entrada || '(nada)')),
            el('td', {}, el('pre', {}, testes[i].saida)),
            el('td', {}, el('pre', {}, rr.falha ? rr.saida + '\n[' + rr.falha + ']' : rr.saida || '(nada)'))));
        });
        const tudo = acertos === testes.length;
        res.append(
          el('div', { class: 'fb vis ' + (tudo ? 'ok' : 'er'), html: tudo ? `<strong>${testes.length === 1 ? 'Passou no teste.' : 'Passou nos ' + testes.length + ' testes.'}</strong> Compare com a solução: às vezes há um jeito mais curto.` : `<strong>Passou em ${acertos} de ${testes.length}.</strong> Compare "Esperado" com "Seu programa". Espaços, quebras de linha e textos extras contam.` }),
          r.mensagens && r.mensagens.trim() ? painelMensagens(r.mensagens, irLinha) : '',
          el('div', { class: 'rolagem' }, el('table', { class: 'testes' }, el('thead', {}, el('tr', {}, el('th', {}, ''), el('th', {}, 'Entrada'), el('th', {}, 'Esperado'), el('th', {}, 'Seu programa'))), tb)));
        registrar(tudo);
      }
    } catch (e) { res.append(el('div', { class: 'falha' }, falhaRede(e))); }
    corrigir.disabled = false; corrigir.textContent = 'Corrigir';
  });

  const dicas = ex.dicas || [];
  const caixaDicas = el('div');
  let nd = 0;
  const btDica = dicas.length ? el('button', { class: 'bt', type: 'button' }, 'Dica') : null;
  if (btDica) btDica.addEventListener('click', () => {
    if (nd >= dicas.length) return;
    caixaDicas.append(aparte('dica', `Dica ${nd + 1}:`, dicas[nd]));
    nd++;
    btDica.textContent = nd >= dicas.length ? 'Sem mais dicas' : 'Outra dica';
    if (nd >= dicas.length) btDica.disabled = true;
  });

  const solBox = el('div', { class: 'solucao' });
  let cliques = 0;
  const btSol = el('button', { class: 'lk', type: 'button' }, 'Ver solução');
  btSol.addEventListener('click', () => {
    if (!solBox.childElementCount) {
      if (!Estado.d.ex[id] && cliques === 0) { cliques++; btSol.textContent = 'Tente antes. Clique de novo para ver.'; return; }
      solBox.append(el('div', { class: 'io-r' }, 'Solução comentada (clique nas linhas)'), caixaCodigo(ex.solucao), ex.exp ? el('div', { class: 'fb vis', html: inline(ex.exp) }) : '');
      btSol.textContent = 'Esconder solução';
    } else { solBox.innerHTML = ''; btSol.textContent = 'Ver solução'; }
  });
  const restaurar = el('button', { class: 'lk', type: 'button', onclick: () => { ed.valor = inicial; } }, 'Recomeçar');

  box.append(ed.el,
    el('details', { class: 'entrada-det' }, el('summary', {}, 'Entrada para o Rodar'), entrada),
    el('div', { class: 'acoes' }, corrigir, rodar, btDica, el('span', { class: 'acoes-dir' }, btSol, restaurar)),
    el('div', { class: 'atalho' }, 'Ctrl+Enter roda.'), caixaDicas, res, solBox);
  return box;
}

/* ------------------------------------------------------------------ */
/* Dados derivados                                                     */
/* ------------------------------------------------------------------ */
let MODS = [];        // lições numeradas, em ordem
let EXTRAS = [];      // páginas de consulta (referência)
function porId(id) { return CURSO.modulos.find((m) => m.id === id); }
function rotulo(m) { return m.num != null ? `Lição ${pad(m.num)}: ${m.titulo}` : m.titulo; }
function statusMod(m) { return (Estado.d.modulos[m.id] || {}).status || ''; }
function placar(m) {
  const exs = m.exercicios || [];
  let ok = 0, feitos = 0;
  exs.forEach((_, i) => { const r = Estado.d.ex[m.id + ':' + i]; if (r) { feitos++; if (r.ok) ok++; } });
  return { total: exs.length, ok, feitos };
}
function cardsAtivos() {
  const out = [];
  for (const m of CURSO.modulos) {
    if (statusMod(m) !== 'concluido') continue;
    (m.flashcards || []).forEach((c, i) => out.push({ id: m.id + ':' + i, f: c[0], v: c[1], m }));
  }
  return out;
}
function cardsVencidos() {
  const agora = Date.now();
  return cardsAtivos().filter((c) => { const s = Estado.d.cards[c.id]; return !s || s.prox <= agora; });
}

/* ------------------------------------------------------------------ */
/* Barra do topo                                                       */
/* ------------------------------------------------------------------ */
function montarTopo() {
  const topo = $('#topo');
  const valorBusca = ($('#busca') || {}).value || '';
  const focada = document.activeElement && document.activeElement.id === 'busca';
  topo.innerHTML = '';
  const busca = el('input', { type: 'search', id: 'busca', placeholder: 'Buscar   /', 'aria-label': 'Buscar no curso', autocomplete: 'off' });
  busca.value = valorBusca;
  busca.addEventListener('input', () => {
    const q = busca.value.trim();
    if (q.length >= 2) history.replaceState(null, '', '#/busca/' + encodeURIComponent(q));
    else if (!q) history.replaceState(null, '', '#/');
    rota();
  });
  const venc = cardsVencidos().length;
  const ref = EXTRAS[0];
  topo.append(
    el('a', { href: '#/', class: 'marca', 'aria-label': 'C do zero, início' }, el('span', { class: 'marca-c' }, 'C'), el('span', { class: 'marca-t' }, 'do zero')),
    el('nav', { class: 'topo-nav', 'aria-label': 'Seções' },
      el('a', { href: '#/', 'data-r': 'licoes' }, 'Lições'),
      el('a', { href: '#/revisao', 'data-r': 'revisao' }, 'Revisar', venc ? el('span', { class: 'badge' }, venc) : null),
      el('a', { href: '#/simulado', 'data-r': 'simulado' }, 'Simulado'),
      el('a', { href: '#/lab', 'data-r': 'lab' }, 'Laboratório'),
      ref ? el('a', { href: '#/' + ref.id, 'data-r': ref.id }, 'Consulta') : null,
      el('a', { href: '#/glossario', 'data-r': 'glossario' }, 'Glossário')),
    el('div', { class: 'topo-dir' }, busca,
      el('span', { class: 'srv ' + (API.ok ? 'on' : 'off'), title: API.info ? API.info.gcc : '' }, API.modo === 'online' ? 'gcc on-line' : API.ok ? 'gcc' : 'sem gcc')));
  if (focada) { busca.focus(); busca.setSelectionRange(busca.value.length, busca.value.length); }
  marcarAtivo();
}

function marcarAtivo() {
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/')[0];
  const r = !h || /^m\d+$/.test(h) ? 'licoes' : h;
  $$('#topo nav a').forEach((a) => a.classList.toggle('ativo', a.dataset.r === r));
}

/* ------------------------------------------------------------------ */
/* Telas                                                               */
/* ------------------------------------------------------------------ */
function tela(cls, ...filhos) {
  const p = $('#principal');
  p.innerHTML = '';
  p.className = cls || '';
  p.append(...filhos.flat().filter(Boolean));
  return p;
}

function cabecalho(titulo, texto) {
  return el('header', { class: 'pag-cab' }, el('h1', {}, titulo), texto ? el('p', { class: 'lead', html: inline(texto) }) : null);
}

function viewInicio() {
  const concl = MODS.filter((m) => statusMod(m) === 'concluido').length;
  const ult = porId(Estado.d.ultimo);
  const prox = ult && ult.num != null && statusMod(ult) !== 'concluido' ? ult : MODS.find((m) => statusMod(m) !== 'concluido');
  const venc = cardsVencidos().length;
  const hrefProx = prox ? `#/${prox.id}/${(Estado.d.modulos[prox.id] || {}).tela || '1'}` : '#/simulado';
  const verbo = !prox ? '' : statusMod(prox) === 'lendo' ? 'Continuar' : concl ? 'Próxima' : 'Começar';

  const capa = el('section', { class: 'capa' }, el('div', { class: 'capa-in' },
    el('div', { class: 'capa-c', 'aria-hidden': 'true' }, 'C'),
    el('div', { class: 'capa-t' },
      el('h1', {}, 'C do zero.'),
      el('p', {}, `${MODS.length} lições curtas. Cada linha de código explicada. Exercícios corrigidos pelo gcc de verdade.`),
      el('a', { class: 'capa-bt', href: hrefProx }, prox ? [el('span', {}, verbo), el('strong', {}, `${pad(prox.num)}  ${prox.titulo}`)] : [el('span', {}, 'Tudo concluído'), el('strong', {}, 'Fazer um simulado')]),
      el('p', { class: 'capa-st' }, `${concl} de ${MODS.length} concluídas`, venc ? [' · ', el('a', { href: '#/revisao' }, `${venc} ${venc === 1 ? 'card' : 'cards'} para revisar hoje`)] : null))));

  const trilha = el('section', { class: 'trilha' });
  PARTES.forEach((p, pi) => {
    const ms = MODS.filter((m) => m.num >= p.de && m.num <= p.ate);
    if (!ms.length) return;
    trilha.append(el('h2', {}, el('span', { class: 'parte-n' }, String(pi + 1)), p.t));
    trilha.append(el('ol', { class: 'lics' }, ms.map((m) => {
      const st = statusMod(m), pl = placar(m);
      const lado = st === 'concluido' ? `✓  ${pl.ok}/${pl.total}` : st === 'lendo' ? 'em andamento' : `${m.tempo || '?'} min`;
      return el('li', {}, el('a', { href: '#/' + m.id, class: 'lic ' + st },
        el('span', { class: 'lic-n' }, pad(m.num)),
        el('span', { class: 'lic-t' }, el('strong', {}, m.titulo), m.resumo ? el('span', { html: inline(m.resumo) }) : null),
        el('span', { class: 'lic-s' }, lado)));
    })));
  });

  const zerar = el('button', { class: 'lk sutil', type: 'button', onclick: (e) => {
    if (e.target.dataset.c !== '1') { e.target.dataset.c = '1'; e.target.textContent = 'Clique de novo para apagar todo o progresso'; return; }
    Estado.d = Estado.vazio(); Estado.salvar(); montarTopo(); viewInicio(); toast('Progresso apagado.');
  } }, 'Zerar progresso');

  tela('inicio', capa,
    !API.ok ? el('div', { class: 'largura' }, el('div', { class: 'alerta', html: inline(MSG_SEM_SERVIDOR) })) : null,
    el('div', { class: 'largura' }, trilha, el('footer', { class: 'rodape-pag' }, zerar)));
}

/* Lição: uma tela por seção, depois prática e fechamento */
function viewModulo(m, alvo) {
  const secs = m.secoes || [];
  const exs = m.exercicios || [];
  const telas = secs.map((s, i) => ({ chave: String(i + 1), titulo: s.titulo }));
  if (exs.length) telas.push({ chave: 'pratica', titulo: 'Prática' });
  telas.push({ chave: 'fim', titulo: 'Para lembrar' });
  if (alvo === 'exercicios') alvo = 'pratica';
  let k = telas.findIndex((t) => t.chave === alvo);
  if (k < 0) k = 0;

  const reg = Estado.d.modulos[m.id] || (Estado.d.modulos[m.id] = {});
  if (!reg.status) { reg.status = 'lendo'; reg.inicio = Date.now(); }
  reg.tela = telas[k].chave;
  reg.max = Math.max(reg.max || 0, k);
  Estado.d.ultimo = m.id;
  Estado.salvar();

  const idx = MODS.indexOf(m);
  const antMod = idx > 0 ? MODS[idx - 1] : null;
  const proxMod = idx >= 0 && idx < MODS.length - 1 ? MODS[idx + 1] : null;
  const href = (i) => `#/${m.id}/${telas[i].chave}`;

  const topo = el('div', { class: 'licao-topo' },
    el('div', { class: 'licao-id' },
      el('span', { class: 'licao-n' }, pad(m.num)),
      el('span', { class: 'licao-nome' }, m.titulo),
      el('span', { class: 'licao-c' }, `${k + 1} de ${telas.length}`)),
    el('div', { class: 'trilho' }, telas.map((t, i) => el('a', { href: href(i), class: 'seg' + (i === k ? ' atual' : i <= reg.max ? ' visto' : ''), title: t.titulo, 'aria-label': t.titulo }))));

  let navEsq = k > 0 ? { rot: telas[k - 1].titulo, href: href(k - 1) } : antMod ? { rot: 'Lição anterior', href: '#/' + antMod.id } : null;
  let navDir = k < telas.length - 1 ? { rot: telas[k + 1].titulo, href: href(k + 1) } : proxMod ? { rot: `Lição ${pad(proxMod.num)}: ${proxMod.titulo}`, href: '#/' + proxMod.id } : null;

  const nav = el('nav', { class: 'passa' });
  const item = (x, cls, pre) => {
    if (!x) return el('span');
    const filhos = [el('span', { class: 'passa-r' }, pre), el('strong', {}, x.rot)];
    return x.href ? el('a', { class: cls, href: x.href }, filhos) : el('button', { class: cls, type: 'button', onclick: x.acao }, filhos);
  };
  const desenharNav = () => { nav.innerHTML = ''; nav.append(item(navEsq, 'passa-ant', '←  Voltar'), item(navDir, 'passa-prox', 'Continuar  →')); };

  const t = telas[k];
  let corpo;
  if (/^\d+$/.test(t.chave)) {
    const s = secs[k];
    corpo = el('article', { class: 'texto' },
      k === 0 && m.resumo ? el('p', { class: 'abre', html: inline(m.resumo) }) : null,
      el('h1', {}, s.titulo), (s.blocos || []).map(renderBloco));
  } else if (t.chave === 'pratica') {
    const ids = exs.map((_, i) => m.id + ':' + i);
    let atual = ids.findIndex((id) => !Estado.d.ex[id]);
    if (atual < 0) atual = 0;
    const pontos = el('div', { class: 'pontos' });
    const area = el('div');
    const marcar = () => {
      $$('.pto', pontos).forEach((b, i) => {
        const r = Estado.d.ex[ids[i]];
        b.className = 'pto' + (i === atual ? ' atual' : '') + (r ? (r.ok ? ' ok' : ' er') : '');
      });
    };
    const ir = (i) => {
      atual = i;
      area.innerHTML = '';
      area.append(renderExercicio(exs[i], ids[i], { numero: `${i + 1} de ${exs.length}`, aoResponder: marcar }));
      marcar();
      navEsq = i > 0 ? { rot: 'Exercício anterior', acao: () => ir(i - 1) } : k > 0 ? { rot: telas[k - 1].titulo, href: href(k - 1) } : null;
      navDir = i < exs.length - 1 ? { rot: 'Próximo exercício', acao: () => ir(i + 1) } : { rot: telas[k + 1].titulo, href: href(k + 1) };
      desenharNav();
      if (i !== atualInicial) window.scrollTo(0, 0);
    };
    const atualInicial = atual;
    ids.forEach((_, i) => pontos.append(el('button', { class: 'pto', type: 'button', title: `Exercício ${i + 1}`, onclick: () => ir(i) }, i + 1)));
    corpo = el('article', { class: 'texto' },
      el('h1', {}, 'Prática'),
      el('p', { class: 'abre' }, 'Sem voltar no texto. Errar aqui é o que fixa.'),
      pontos, area);
    ir(atual);
  } else {
    const nCards = (m.flashcards || []).length;
    const pl = placar(m);
    const bt = el('button', { class: 'bt pri grande', type: 'button' }, reg.status === 'concluido' ? 'Lição concluída ✓' : 'Concluir lição');
    bt.addEventListener('click', () => {
      reg.status = 'concluido'; reg.fim = Date.now(); Estado.salvar();
      bt.textContent = 'Lição concluída ✓';
      montarTopo();
      toast(nCards ? `Feito. **${nCards} cards** entraram na sua revisão.` : 'Lição concluída.');
    });
    corpo = el('article', { class: 'texto' },
      el('h1', {}, 'Para lembrar'),
      m.resumoFinal && m.resumoFinal.length ? el('ol', { class: 'lembrar' }, m.resumoFinal.map((r) => el('li', {}, el('span', { html: inline(r) })))) : null,
      el('div', { class: 'concluir' },
        pl.total ? el('p', {}, `Prática: ${pl.ok} de ${pl.total} certos.`, pl.ok < pl.total ? [' ', el('a', { href: href(telas.findIndex((x) => x.chave === 'pratica')) }, 'Refazer os que faltam')] : null) : null,
        el('p', { class: 'sutil' }, nCards ? `Ao concluir, ${nCards} cards entram na revisão e voltam em 1, 2, 4, 8 e 16 dias.` : 'Marque para acompanhar seu progresso.'),
        el('div', { class: 'acoes' }, bt, nCards ? el('a', { class: 'bt', href: '#/revisao/' + m.id }, 'Treinar os cards agora') : null)));
  }

  desenharNav();
  tela('licao', topo, corpo, nav);
  teclasTela = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') { const b = $('.passa-prox', nav); if (b) { e.preventDefault(); b.click(); } }
    else if (e.key === 'ArrowLeft') { const b = $('.passa-ant', nav); if (b) { e.preventDefault(); b.click(); } }
  };
}

/* Consulta: página única com índice */
function viewConsulta(m, alvo) {
  const secs = m.secoes || [];
  tela('consulta',
    el('div', { class: 'largura' },
      cabecalho(m.titulo, m.resumo),
      el('nav', { class: 'indice' }, el('ol', {}, secs.map((s, i) => el('li', {}, el('a', { href: `#/${m.id}/${i + 1}` }, s.titulo))))),
      secs.map((s, i) => el('section', { id: 's' + (i + 1), class: 'texto secao' }, el('h2', {}, s.titulo), (s.blocos || []).map(renderBloco)))));
  if (alvo) { const a = $('#s' + alvo); if (a) setTimeout(() => a.scrollIntoView({ block: 'start' }), 0); return true; }
  return false;
}

function viewRevisao(modId) {
  const m = modId ? porId(modId) : null;
  let fila = m ? (m.flashcards || []).map((c, i) => ({ id: m.id + ':' + i, f: c[0], v: c[1], m })) : cardsVencidos();
  fila = embaralhar(fila);
  const ativos = cardsAtivos();
  const dominados = ativos.filter((c) => (Estado.d.cards[c.id] || {}).caixa >= 5).length;
  const area = el('div', { class: 'fc-area' });
  tela('revisao', el('div', { class: 'largura' },
    cabecalho(m ? `Cards: ${m.titulo}` : 'Revisão', m ? 'Responda em voz alta antes de virar.' : 'Responda antes de virar. Acertou, o card volta mais tarde. Errou, volta amanhã.'),
    !m && ativos.length ? el('p', { class: 'sutil' }, `${ativos.length} cards no baralho, ${dominados} dominados.`) : null,
    area));
  if (!fila.length) {
    area.append(el('div', { class: 'vazio-box', html: inline(ativos.length ? 'Nada para hoje. Revisar no dia certo vale mais que revisar muito.' : 'Os cards de uma lição entram aqui quando você clica em **Concluir lição**, na última tela dela.') }));
    return;
  }
  let pos = 0, acertos = 0, erros = 0;
  const vistos = new Set();
  const mostrar = () => {
    area.innerHTML = '';
    if (pos >= fila.length) {
      area.append(el('div', { class: 'fc-fim' }, el('h2', {}, 'Sessão feita.'), el('p', {}, `${acertos} de primeira, ${erros} para reforçar.`),
        el('div', { class: 'acoes' }, el('a', { class: 'bt pri', href: '#/' }, 'Voltar às lições'), el('a', { class: 'bt', href: '#/simulado' }, 'Fazer um simulado'))));
      montarTopo();
      return;
    }
    const c = fila[pos];
    const card = el('div', { class: 'fc' },
      el('div', { class: 'fc-frente' }, el('div', { class: 'fc-mod' }, rotulo(c.m)), el('div', { class: 'fc-q', html: inline(c.f) })),
      el('div', { class: 'fc-verso', html: inline(c.v) }));
    const btMostrar = el('button', { class: 'bt pri grande', type: 'button' }, 'Virar  (espaço)');
    const btErrei = el('button', { class: 'bt grande er', type: 'button' }, 'Não lembrei  (1)');
    const btAcertei = el('button', { class: 'bt grande ok', type: 'button' }, 'Lembrei  (2)');
    const botoes = el('div', { class: 'fc-bts' }, btMostrar);
    const responder = (ok) => {
      const s = Estado.d.cards[c.id] || { caixa: 0, prox: 0 };
      const primeira = !vistos.has(c.id);
      vistos.add(c.id);
      if (ok) { s.caixa = Math.min(6, s.caixa + 1); s.prox = hojeInicio() + INTERVALOS[s.caixa] * DIA; if (primeira) acertos++; }
      else { s.caixa = 1; s.prox = Date.now(); if (primeira) erros++; fila.push(c); }
      Estado.d.cards[c.id] = s; Estado.salvar();
      pos++; mostrar();
    };
    btMostrar.addEventListener('click', () => { card.classList.add('virado'); botoes.innerHTML = ''; botoes.append(btErrei, btAcertei); btAcertei.focus(); });
    btErrei.addEventListener('click', () => responder(false));
    btAcertei.addEventListener('click', () => responder(true));
    area.append(el('div', { class: 'fc-prog' }, `${Math.min(pos + 1, fila.length)} de ${fila.length}`), card, botoes);
    area._teclas = (e) => {
      if (e.target.matches('input, textarea')) return;
      if (e.key === ' ' && !card.classList.contains('virado')) { e.preventDefault(); btMostrar.click(); }
      else if (card.classList.contains('virado') && e.key === '1') btErrei.click();
      else if (card.classList.contains('virado') && e.key === '2') btAcertei.click();
    };
  };
  mostrar();
  teclasTela = (e) => area._teclas && area._teclas(e);
}

function viewSimulado() {
  const concluidos = MODS.filter((m) => statusMod(m) === 'concluido');
  const montar = (qtd, escopo) => {
    const fonte = escopo === 'todos' ? MODS : concluidos;
    const pool = [];
    for (const m of fonte) (m.exercicios || []).forEach((ex, i) => { if (ex.tipo !== 'programa') pool.push({ ex, id: m.id + ':' + i, m }); });
    const sel = embaralhar(pool).slice(0, qtd);
    let resp = 0, ok = 0;
    const erradosPorMod = {};
    const status = el('div', { class: 'sim-status' });
    const fim = el('div');
    const upd = () => { status.textContent = `${resp} de ${sel.length} respondidas · ${ok} certas`; };
    const respondidos = new Set();
    const lista = el('div');
    sel.forEach((q, n) => lista.append(renderExercicio(q.ex, q.id, {
      numero: String(n + 1), origem: q.m, limpo: true,
      aoResponder: (id, acertou) => {
        if (respondidos.has(id)) return;
        respondidos.add(id); resp++; if (acertou) ok++; else erradosPorMod[q.m.id] = (erradosPorMod[q.m.id] || 0) + 1;
        upd();
        if (resp === sel.length) {
          const nota = Math.round((ok / sel.length) * 100);
          const fracos = Object.entries(erradosPorMod).sort((a, b) => b[1] - a[1]);
          fim.innerHTML = '';
          fim.append(el('div', { class: 'resultado' }, el('div', { class: 'res-n' }, nota + '%'),
            el('div', {}, el('p', { html: inline(`**${ok} de ${sel.length}** certas. ` + (nota >= 80 ? 'Domínio bom.' : 'Revise as lições abaixo.')) }),
              fracos.length ? el('ul', {}, fracos.map(([id, n]) => el('li', { html: inline(`[[${id}]]: ${n} ${n === 1 ? 'erro' : 'erros'}`) }))) : null)));
          fim.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      },
    })));
    upd();
    return el('div', {}, status, lista, fim);
  };
  const area = el('div');
  const escopo = concluidos.length ? 'concluidos' : 'todos';
  const escolher = el('div', { class: 'sim-escolha' },
    el('p', { html: inline(concluidos.length ? `Perguntas das ${concluidos.length} lições que você concluiu.` : 'Você ainda não concluiu nenhuma lição, então as perguntas vêm de todas.') }),
    el('div', { class: 'acoes' },
      ...[10, 20, 30].map((n) => el('button', { class: 'bt' + (n === 10 ? ' pri' : ''), type: 'button', onclick: () => { area.innerHTML = ''; area.append(montar(n, escopo)); } }, `${n} perguntas`)),
      concluidos.length ? el('button', { class: 'lk', type: 'button', onclick: () => { area.innerHTML = ''; area.append(montar(20, 'todos')); } }, '20 de todas as lições') : null));
  tela('simulado', el('div', { class: 'largura' }, cabecalho('Simulado', 'Perguntas sorteadas e misturadas, sem consulta. No fim, você vê o que revisar.'), escolher, area));
}

function viewLab() {
  const padrao = '#include <stdio.h>\n\nint main(void) {\n    printf("Olá, C!\\n");\n    return 0;\n}';
  const ed = criarEditor(Estado.d.lab || padrao, (v) => { Estado.d.lab = v; Estado.salvar(); });
  const entrada = el('textarea', { class: 'resp', rows: 3, spellcheck: 'false', placeholder: 'Se o programa lê do teclado (scanf, fgets), escreva aqui. Cada linha é um Enter.' });
  entrada.value = Estado.d.labEntrada || '';
  entrada.addEventListener('input', () => { Estado.d.labEntrada = entrada.value; Estado.salvar(); });
  const argsCampo = el('input', { type: 'text', class: 'campo mono', spellcheck: 'false', placeholder: 'dados.txt 10 "duas palavras"   (sem acentos: o Windows troca a codificação)', 'aria-label': 'Argumentos da linha de comando' });
  argsCampo.value = Estado.d.labArgs || '';
  argsCampo.addEventListener('input', () => { Estado.d.labArgs = argsCampo.value; Estado.salvar(); });
  const separarArgs = (s) => (s.match(/"[^"]*"|\S+/g) || []).map((a) => a.replace(/^"(.*)"$/, '$1'));
  const res = el('div');
  const rodar = el('button', { class: 'bt pri', type: 'button' }, 'Compilar e rodar');
  rodar.addEventListener('click', async () => {
    res.innerHTML = '';
    if (!API.ok) { res.append(el('div', { class: 'alerta', html: inline(MSG_SEM_SERVIDOR) })); return; }
    rodar.disabled = true; rodar.textContent = 'Compilando…';
    try { res.append(painelExecucao(await API.executar(ed.valor, [entrada.value], separarArgs(argsCampo.value)), { irLinha: (n) => ed.irParaLinha(n) })); }
    catch (e) { res.append(el('div', { class: 'falha' }, falhaRede(e))); }
    rodar.disabled = false; rodar.textContent = 'Compilar e rodar';
  });
  ed.el.addEventListener('rodar', () => rodar.click());
  tela('lab', el('div', { class: 'largura' },
    cabecalho('Laboratório', 'Escreva qualquer programa e rode. Quebrar o código de propósito e ler o erro ensina muito.'),
    API.ok && API.info ? el('p', { class: 'sutil mono' }, `gcc ${API.info.flags} programa.c -lm` + (API.modo === 'online' ? '   (no godbolt.org)' : '')) : el('div', { class: 'alerta', html: inline(MSG_SEM_SERVIDOR) }),
    ed.el,
    el('label', { class: 'io-r topo' }, 'Teclado (stdin)'), entrada,
    el('details', { class: 'entrada-det' }, el('summary', {}, 'Argumentos (argc e argv, lição 18)'), argsCampo),
    el('div', { class: 'acoes' }, rodar, el('button', { class: 'lk', type: 'button', onclick: () => { ed.valor = padrao; } }, 'Recomeçar'), el('span', { class: 'atalho' }, 'Ctrl+Enter também roda.')),
    res));
}

function viewGlossario() {
  const termos = [];
  for (const m of CURSO.modulos) for (const [t, d] of m.termos || []) termos.push({ t, d, m });
  termos.sort((a, b) => a.t.localeCompare(b.t, 'pt-BR', { sensitivity: 'base' }));
  const filtro = el('input', { type: 'search', class: 'campo', placeholder: 'Filtrar termos', 'aria-label': 'Filtrar termos' });
  const lista = el('dl', { class: 'glossario' });
  const render = () => {
    const q = semAcento(filtro.value.trim());
    lista.innerHTML = '';
    for (const x of termos) {
      if (q && !semAcento(x.t + ' ' + x.d).includes(q)) continue;
      lista.append(el('dt', { html: inline(x.t) }), el('dd', {}, el('span', { html: inline(x.d) }), ' ', el('a', { href: '#/' + x.m.id, class: 'sutil' }, x.m.num != null ? 'lição ' + pad(x.m.num) : x.m.titulo)));
    }
  };
  filtro.addEventListener('input', render);
  render();
  tela('glossario', el('div', { class: 'largura' }, cabecalho('Glossário', `${termos.length} termos em português simples.`), filtro, lista));
}

let INDICE = null;
function montarIndice() {
  INDICE = [];
  const txt = (b) => {
    const [t, v] = b;
    if (typeof v === 'string') return v;
    if (t === 'lista' || t === 'passos') return v.join(' ');
    if (t === 'codigo') return parseAnotado(typeof v === 'string' ? v : v.fonte).map((l) => l.c + ' ' + l.e).join(' ');
    if (t === 'tabela') return [(v.cab || []).join(' '), ...(v.linhas || []).map((l) => l.join(' '))].join(' ');
    if (t === 'checagem') return v.p + ' ' + v.op.join(' ');
    if (t === 'memoria') return (v.titulo || '') + ' ' + (v.nota || '');
    if (t === 'fluxo') return v.map((x) => (Array.isArray(x) ? x.join(' ') : x)).join(' ');
    return '';
  };
  for (const m of CURSO.modulos) {
    (m.secoes || []).forEach((s, i) => {
      const corpo = textoPuro((s.blocos || []).map(txt).join(' '));
      INDICE.push({ m, i, titulo: s.titulo, corpo, norm: semAcento(s.titulo + ' ' + corpo), normT: semAcento(s.titulo) });
    });
    for (const [t, d] of m.termos || []) INDICE.push({ m, i: -1, titulo: 'Glossário: ' + t, corpo: textoPuro(d), norm: semAcento(t + ' ' + d), normT: semAcento(t) });
  }
}

function viewBusca(q) {
  if (!INDICE) montarIndice();
  const termos = semAcento(q).split(/\s+/).filter(Boolean);
  const res = INDICE.map((x) => {
    if (!termos.every((t) => x.norm.includes(t))) return null;
    let pontos = 0;
    for (const t of termos) { if (x.normT.includes(t)) pontos += 10; pontos += Math.min(5, x.norm.split(t).length - 1); }
    return { x, pontos };
  }).filter(Boolean).sort((a, b) => b.pontos - a.pontos).slice(0, 40);
  const lista = el('div', { class: 'busca-res' });
  for (const { x } of res) {
    const n = semAcento(x.corpo), k = n.indexOf(termos[0]);
    const ini = Math.max(0, k - 70);
    const trecho = (ini ? '…' : '') + x.corpo.slice(ini, ini + 200) + '…';
    lista.append(el('a', { href: x.i >= 0 ? `#/${x.m.id}/${x.i + 1}` : '#/glossario', class: 'br' },
      el('div', { class: 'br-m' }, rotulo(x.m)), el('div', { class: 'br-t' }, x.titulo), el('div', { class: 'br-c' }, trecho)));
  }
  tela('busca', el('div', { class: 'largura' }, cabecalho(`"${q}"`, res.length ? `${res.length} ${res.length === 1 ? 'resultado' : 'resultados'}` : 'Nada encontrado. Tente outra palavra: ponteiro, scanf, malloc.'), lista));
}

/* ------------------------------------------------------------------ */
/* Rotas                                                               */
/* ------------------------------------------------------------------ */
let teclasTela = null;
function rota() {
  teclasTela = null;
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  const [a, b] = h.split('/');
  const busca = $('#busca');
  if (busca && document.activeElement !== busca) busca.value = a === 'busca' ? h.slice(6) : '';
  let rolou = false;
  if (!a) viewInicio();
  else if (a === 'revisao') viewRevisao(b);
  else if (a === 'simulado') viewSimulado();
  else if (a === 'lab') viewLab();
  else if (a === 'glossario') viewGlossario();
  else if (a === 'busca') viewBusca(h.slice(6));
  else {
    const m = porId(a);
    if (!m) viewInicio();
    else if (m.num == null) rolou = viewConsulta(m, b);
    else viewModulo(m, b);
  }
  if (!rolou) window.scrollTo(0, 0);
  marcarAtivo();
  const m = a && porId(a);
  document.title = m ? m.titulo + ' · C do zero' : 'C do zero';
}

CURSO.iniciar = async function () {
  MODS = CURSO.modulos.filter((m) => m.num != null).sort((x, y) => x.num - y.num);
  EXTRAS = CURSO.modulos.filter((m) => m.num == null);
  await API.verificar();
  await Estado.carregar();
  montarTopo();
  window.addEventListener('hashchange', () => { rota(); montarTopo(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !e.target.matches('input, textarea')) { e.preventDefault(); $('#busca').focus(); return; }
    if (e.target.matches && e.target.matches('input, textarea, select')) return;
    if (teclasTela) teclasTela(e);
  });
  rota();
};

})();
