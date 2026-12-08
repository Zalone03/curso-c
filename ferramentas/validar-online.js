// =====================================================================
//  Confere no compilador on-line (Compiler Explorer, godbolt.org) as
//  soluções de todos os exercícios "Escreva o programa".
//  É o mesmo compilador que o site usa no GitHub Pages (gcc no Linux).
//  Vai devagar, um pedido por vez, para respeitar o limite do serviço.
//  Uso:  node ferramentas/validar-online.js          (todas as lições)
//        node ferramentas/validar-online.js m03 m04  (só algumas)
// =====================================================================
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const PASTA = path.join(__dirname, '..', 'app', 'conteudo');
const URL = 'https://godbolt.org/api/compiler/cg162/compile';
const FLAGS = '-std=c17 -Wall -Wextra -O0 -g -fdiagnostics-color=never -lm';
const SEM_BUFFER = '\n#include <stdio.h>\n__attribute__((constructor)) static void zz_sem_buffer(void) { setvbuf(stdout, NULL, _IONBF, 0); }\n';
const PAUSA = 1500;
const filtro = process.argv.slice(2);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const codigoLimpo = (fonte) => {
  const out = [];
  for (const l of String(fonte).replace(/\r\n/g, '\n').split('\n')) {
    const k = l.indexOf('//>');
    if (k < 0) { out.push(l); continue; }
    const c = l.slice(0, k).replace(/\s+$/, '');
    if (c.trim() !== '') out.push(c);
    else if (!l.slice(k + 3).trim()) out.push('');
  }
  return out.join('\n').trim();
};
const normSaida = (s) => String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');

async function rodar(codigo, entrada) {
  for (let t = 0; t < 8; t++) {
    const r = await fetch(URL, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ source: codigo + SEM_BUFFER, lang: 'c', allowStoreCodeDebug: false, options: { userArguments: FLAGS, executeParameters: { args: [], stdin: entrada || '' }, compilerOptions: { executorRequest: true }, filters: { execute: true }, tools: [], libraries: [] } }),
    });
    if (r.status === 429 || r.status >= 500) {
      const seg = Number(r.headers.get('retry-after')) || 10 * (t + 1);
      process.stdout.write(`  (limite do serviço, esperando ${seg}s)\n`);
      await espera(seg * 1000);
      continue;
    }
    await espera(PAUSA);
    return r.json();
  }
  throw new Error('o serviço continuou recusando os pedidos');
}

(async () => {
  let total = 0, erros = 0;
  for (const f of fs.readdirSync(PASTA).filter((x) => /^m\d+\.js$/.test(x)).sort()) {
    const base = path.basename(f, '.js');
    if (filtro.length && !filtro.includes(base)) continue;
    const mods = [];
    vm.runInNewContext(fs.readFileSync(path.join(PASTA, f), 'utf8'), { CURSO: { modulo: (m) => mods.push(m) } });
    const m = mods[0];
    for (const [i, ex] of (m.exercicios || []).entries()) {
      if (ex.tipo !== 'programa') continue;
      const cod = codigoLimpo(ex.solucao);
      for (const [k, teste] of (ex.testes || []).entries()) {
        total++;
        const j = await rodar(cod, teste.entrada);
        const b = j.buildResult || {};
        const onde = `${base} exercício ${i + 1} teste ${k + 1}`;
        if (b.code !== 0) { erros++; console.log(' x', onde, 'NÃO COMPILOU\n', (b.stderr || []).map((x) => x.text).join('\n')); break; }
        const saida = (j.stdout || []).map((x) => x.text).join('\n');
        if (normSaida(saida) !== normSaida(teste.saida)) {
          erros++;
          console.log(' x', onde, '\n  esperado:\n    ' + normSaida(teste.saida).split('\n').join('\n    ') + '\n  obtido:\n    ' + normSaida(saida).split('\n').join('\n    '));
        }
      }
    }
    console.log(base, 'ok');
  }
  console.log(`\n${total} testes on-line, ${erros} com problema.`);
  process.exit(erros ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
