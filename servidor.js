// =====================================================================
//  Servidor local do curso de C
//  - Serve a pasta "app" no navegador (http://127.0.0.1:5050)
//  - Recebe código C do navegador, compila com o gcc e executa
//  Uso:  node servidor.js          (ou dê dois cliques em iniciar.cmd)
// =====================================================================
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PASTA_APP = path.join(__dirname, 'app');
const HOST = '127.0.0.1';
let porta = 5050;

const FLAGS_GCC = ['-std=c17', '-Wall', '-Wextra', '-O0', '-g'];
const LIMITE_SAIDA = 64 * 1024;      // 64 KB de saída por execução
const TEMPO_EXECUCAO_MS = 4000;      // programa travado é encerrado depois disso
const TEMPO_COMPILACAO_MS = 30000;

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
};

// Códigos de saída do Windows quando o programa "quebra"
const FALHAS_WINDOWS = {
  3221225477: 'Falha de segmentação: o programa tentou acessar memória que não é dele (ponteiro inválido, NULL ou índice fora do array).',
  3221225620: 'Divisão inteira por zero.',
  3221225725: 'Estouro de pilha (stack overflow): recursão infinita ou array local grande demais.',
  3221226505: 'O programa foi abortado: um assert falhou, abort() foi chamado, ou o sistema detectou memória corrompida (escrita fora de um array/bloco). Se houve mensagem de assert, ela aparece na saída de erro.',
  3221225501: 'Instrução ilegal.',
  3221226356: 'Heap corrompido: escrita fora de um bloco alocado com malloc ou free inválido.',
  3: 'O programa foi abortado (abort() ou assert falhou).',
};

function rodar(cmd, args, opcoes) {
  return new Promise((resolve) => {
    let saida = Buffer.alloc(0), erros = Buffer.alloc(0), cortado = false, esgotado = false;
    let proc;
    try {
      proc = spawn(cmd, args, { cwd: opcoes.cwd, windowsHide: true });
    } catch (e) {
      return resolve({ codigo: -1, saida: '', erros: String(e.message), esgotado: false, cortado: false });
    }
    const timer = setTimeout(() => { esgotado = true; try { proc.kill('SIGKILL'); } catch (_) {} }, opcoes.tempo);
    const junta = (atual, pedaco) => {
      if (atual.length >= LIMITE_SAIDA) { cortado = true; return atual; }
      const novo = Buffer.concat([atual, pedaco]);
      if (novo.length > LIMITE_SAIDA) { cortado = true; try { proc.kill('SIGKILL'); } catch (_) {} return novo.subarray(0, LIMITE_SAIDA); }
      return novo;
    };
    proc.stdout.on('data', (d) => { saida = junta(saida, d); });
    proc.stderr.on('data', (d) => { erros = junta(erros, d); });
    proc.stdin.on('error', () => {});
    proc.on('error', (e) => { erros = Buffer.concat([erros, Buffer.from(String(e.message))]); });
    proc.on('close', (codigo) => {
      clearTimeout(timer);
      const txt = (b) => b.toString('utf8').replace(/\r\n/g, '\n');
      resolve({ codigo, saida: txt(saida), erros: txt(erros), esgotado, cortado });
    });
    if (opcoes.entrada) proc.stdin.write(opcoes.entrada);
    proc.stdin.end();
  });
}

function limparMensagens(texto, pasta) {
  // Deixa as mensagens do gcc mais limpas: tira o caminho da pasta temporária
  return texto.split(pasta + path.sep).join('').split(pasta.replace(/\\/g, '/') + '/').join('');
}

async function executar(codigo, entradas, args = []) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'curso-c-'));
  try {
    fs.writeFileSync(path.join(pasta, 'programa.c'), codigo, 'utf8');
    // Sem buffer na saída: se o programa quebrar, o que já foi impresso aparece (igual ao terminal do Windows)
    fs.writeFileSync(path.join(pasta, 'zz_sem_buffer.c'), '#include <stdio.h>\n__attribute__((constructor)) static void sem_buffer(void) { setvbuf(stdout, NULL, _IONBF, 0); }\n', 'utf8');
    const exe = path.join(pasta, process.platform === 'win32' ? 'programa.exe' : 'programa');
    const comp = await rodar('gcc', [...FLAGS_GCC, 'programa.c', 'zz_sem_buffer.c', '-o', exe, '-lm'], { cwd: pasta, tempo: TEMPO_COMPILACAO_MS });
    const mensagens = limparMensagens(comp.erros, pasta);
    if (comp.codigo !== 0) return { compilou: false, mensagens };
    const resultados = [];
    for (const entrada of entradas) {
      const r = await rodar(exe, args, { cwd: pasta, tempo: TEMPO_EXECUCAO_MS, entrada });
      let falha = null;
      if (r.esgotado) falha = `Tempo esgotado: o programa rodou por mais de ${TEMPO_EXECUCAO_MS / 1000}s (loop infinito? ou está esperando uma entrada que não foi dada?).`;
      else if (r.codigo !== 0 && FALHAS_WINDOWS[r.codigo]) falha = FALHAS_WINDOWS[r.codigo];
      else if (r.codigo === null) falha = 'O programa foi encerrado à força.';
      resultados.push({ saida: r.saida, erros: r.erros, codigo: r.codigo, falha, cortado: r.cortado });
    }
    return { compilou: true, mensagens, resultados };
  } finally {
    fs.rm(pasta, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }, () => {});
  }
}

function lerCorpo(req) {
  return new Promise((resolve, reject) => {
    let tam = 0; const partes = [];
    req.on('data', (d) => { tam += d.length; if (tam > 512 * 1024) { reject(new Error('grande demais')); req.destroy(); } else partes.push(d); });
    req.on('end', () => resolve(Buffer.concat(partes).toString('utf8')));
    req.on('error', reject);
  });
}

function responderJSON(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

let versaoGcc = '';
rodar('gcc', ['--version'], { tempo: 10000 }).then((r) => { versaoGcc = (r.saida.split('\n')[0] || '').trim(); });

// Executa um programa por vez (evita sobrecarregar o PC)
let fila = Promise.resolve();

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${HOST}`);

  if (url.pathname === '/api/status') {
    return responderJSON(res, 200, { ok: true, gcc: versaoGcc, flags: FLAGS_GCC.join(' ') });
  }

  // Progresso do aluno: salvo em progresso.json, na pasta do curso
  if (url.pathname === '/api/progresso') {
    const arq = path.join(__dirname, 'progresso.json');
    if (req.method === 'GET') {
      fs.readFile(arq, 'utf8', (err, txt) => responderJSON(res, 200, err ? {} : (() => { try { return JSON.parse(txt); } catch (_) { return {}; } })()));
      return;
    }
    if (req.method === 'POST') {
      try {
        const txt = await lerCorpo(req);
        JSON.parse(txt);
        fs.writeFile(arq, txt, 'utf8', () => {});
        return responderJSON(res, 200, { ok: true });
      } catch (e) { return responderJSON(res, 400, { erro: 'progresso inválido' }); }
    }
  }

  if (url.pathname === '/api/executar' && req.method === 'POST') {
    // Só aceita pedidos vindos da própria página
    const origem = req.headers.origin;
    if (origem && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origem)) return responderJSON(res, 403, { erro: 'origem não permitida' });
    let dados;
    try { dados = JSON.parse(await lerCorpo(req)); } catch (e) { return responderJSON(res, 400, { erro: 'pedido inválido' }); }
    const codigo = String(dados.codigo || '');
    const entradas = Array.isArray(dados.entradas) && dados.entradas.length ? dados.entradas.slice(0, 20).map(String) : [''];
    const args = Array.isArray(dados.args) ? dados.args.slice(0, 20).map((a) => String(a).slice(0, 300)) : [];
    const tarefa = fila.then(() => executar(codigo, entradas, args));
    fila = tarefa.catch(() => {});
    try { return responderJSON(res, 200, await tarefa); }
    catch (e) { return responderJSON(res, 500, { erro: String(e.message) }); }
  }

  // Arquivos estáticos
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/index.html';
  const arquivo = path.normalize(path.join(PASTA_APP, rel));
  if (!arquivo.startsWith(PASTA_APP)) { res.writeHead(403); return res.end(); }
  fs.readFile(arquivo, (err, conteudo) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Não encontrado'); }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arquivo)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(conteudo);
  });
});

servidor.on('error', (e) => {
  if (e.code === 'EADDRINUSE' && porta < 5070) { porta++; servidor.listen(porta, HOST); }
  else { console.error('Erro no servidor:', e.message); process.exit(1); }
});

servidor.listen(porta, HOST, () => {});
servidor.on('listening', () => {
  const endereco = `http://${HOST}:${porta}`;
  console.log('');
  console.log('  Curso de C rodando em: ' + endereco);
  console.log('  Deixe esta janela aberta enquanto estuda. Para encerrar, feche-a (ou Ctrl+C).');
  console.log('');
  if (process.argv.includes('--abrir')) {
    if (process.platform === 'win32') spawn('cmd', ['/c', 'start', '', endereco], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
    else spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [endereco], { detached: true, stdio: 'ignore' }).unref();
  }
});
