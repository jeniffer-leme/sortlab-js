/* ARQORIN – Etapa 3: interface, tabela, gráficos e análise.
 *
 * CONTRATO COM O MOTOR (Pessoas 1 e 2):
 *   window.executarBateria(config, onResultado, deveParar) -> Promise
 *   config = {
 *     algoritmos: ['bubble', ...], tipos: ['aleatorio', ...], tamanhos: [1000, ...],
 *     arquivo: number[] | null,
 *     limiteQuadratico, limiteQuick, limiteTempoMs
 *   }
 *   onResultado({ algoritmo, n, tipo, tempoMs, comparacoes, movimentacoes, naoMedido })
 *   deveParar() -> true quando o usuário clicou em "Parar".
 * Sem o motor, a interface usa um motor simulado (números fictícios).
 */

// "classe": n2 | nlogn | shell. Os ids devem ser os mesmos usados pelo motor.
const ALGORITMOS = [
  { id: 'bubble',    nome: 'Bubble Sort',    classe: 'n2' },
  { id: 'insertion', nome: 'Insertion Sort', classe: 'n2' },
  { id: 'selection', nome: 'Selection Sort', classe: 'n2' },
  { id: 'shell',     nome: 'Shell Sort',     classe: 'shell' },
  { id: 'heap',      nome: 'Heap Sort',      classe: 'nlogn' },
  { id: 'quick',     nome: 'Quick Sort',     classe: 'nlogn' },
  { id: 'merge',     nome: 'Merge Sort',     classe: 'nlogn' },
  // Extras (descomente e ajuste conforme o que a Pessoa 1 implementar):
  // { id: 'cocktail', nome: 'Cocktail Sort', classe: 'n2' },
];
const TIPOS = { aleatorio: 'Aleatório', crescente: 'Crescente', decrescente: 'Decrescente', quase: 'Quase ordenado', arquivo: 'Arquivo' };
const ROTULO = { n: 'O(n)', n2: 'O(n²)', nlogn: 'O(n log n)', shell: '≈ O(n^1,3)', var: 'depende do gerador' };
const CORES = ['#d1495b', '#edae49', '#00798c', '#30638e', '#7b6d8d', '#2a9d8f', '#8d5b2f', '#e76f51', '#577590'];
const POR_ID = Object.fromEntries(ALGORITMOS.map(a => [a.id, a]));
const $ = id => document.getElementById(id);

let resultados = [];
let parar = false;
let arquivoDados = null;
let graficos = {};
let agendado = false;

/* ---------- Configuração ---------- */
function montarOpcoes(contId, itens, marcados) {
  const cont = $(contId);
  itens.forEach(([id, nome]) => {
    const rot = document.createElement('label');
    const chk = document.createElement('input');
    chk.type = 'checkbox'; chk.value = id; chk.checked = marcados;
    rot.append(chk, document.createTextNode(nome));
    cont.append(rot);
  });
}
const marcados = contId => [...$(contId).querySelectorAll('input:checked')].map(i => i.value);

function lerConfig() {
  const algoritmos = marcados('lista-algoritmos');
  let tipos = marcados('lista-tipos');
  if (arquivoDados) tipos = ['arquivo'];
  let tamanhos = [...new Set($('tamanhos').value.split(/[,;\s]+/).map(Number).filter(n => Number.isInteger(n) && n > 0))].sort((a, b) => a - b);
  if (arquivoDados) tamanhos = tamanhos.filter(n => n <= arquivoDados.length);
  if (!algoritmos.length) return erro('Escolha pelo menos um algoritmo.');
  if (!tipos.length) return erro('Escolha pelo menos um tipo de entrada.');
  if (!tamanhos.length) return erro(arquivoDados ? 'Nenhum tamanho cabe nos ' + arquivoDados.length + ' valores do arquivo.' : 'Informe pelo menos um tamanho n válido.');
  return {
    algoritmos, tipos, tamanhos, arquivo: arquivoDados,
    limiteQuadratico: Number($('limite-quad').value),
    limiteQuick: Number($('limite-quick').value),
    limiteTempoMs: Number($('limite-tempo').value),
  };
}
function erro(msg) { $('status').textContent = msg; return null; }

$('arquivo').addEventListener('change', e => {
  const f = e.target.files[0];
  if (!f) { arquivoDados = null; $('info-arquivo').textContent = 'Nenhum arquivo carregado: os vetores serão gerados internamente.'; return; }
  const leitor = new FileReader();
  leitor.onload = () => {
    const nums = leitor.result.split(/[\s,;]+/).filter(Boolean).map(Number);
    if (!nums.length || nums.some(Number.isNaN)) {
      arquivoDados = null; e.target.value = '';
      $('info-arquivo').textContent = 'O arquivo precisa conter apenas números separados por espaço, vírgula ou linha.';
      return;
    }
    arquivoDados = nums;
    $('info-arquivo').textContent = nums.length.toLocaleString('pt-BR') + ' valores carregados. Os testes usarão os n primeiros.';
  };
  leitor.readAsText(f);
});

/* ---------- Execução ---------- */
async function iniciar() {
  const cfg = lerConfig();
  if (!cfg) return;
  parar = false;
  alternarBotoes(true);
  const total = cfg.algoritmos.length * cfg.tamanhos.length * cfg.tipos.length;
  let feitos = 0;
  $('progresso').hidden = false; $('progresso').max = total; $('progresso').value = 0;
  $('status').textContent = 'Executando…';
  const motor = typeof window.executarBateria === 'function' ? window.executarBateria : motorSimulado;
  try {
    await motor(cfg, r => {
      adicionar(r); feitos++;
      $('progresso').value = feitos;
      $('status').textContent = 'Executando… ' + feitos + ' de ' + total + ' (' + POR_ID[r.algoritmo]?.nome + ', n = ' + r.n + ')';
    }, () => parar);
    $('status').textContent = parar ? 'Teste interrompido. Os resultados parciais foram mantidos.' : 'Teste concluído: ' + feitos + ' medições.';
  } catch (e) {
    console.error(e);
    $('status').textContent = 'O teste falhou: ' + (e && e.message ? e.message : e);
  }
  alternarBotoes(false);
  $('progresso').hidden = true;
}
function alternarBotoes(rodando) {
  $('btn-iniciar').disabled = rodando;
  $('btn-parar').disabled = !rodando;
  $('btn-limpar').disabled = rodando;
}

function adicionar(r) {
  const i = resultados.findIndex(x => x.algoritmo === r.algoritmo && x.n === r.n && x.tipo === r.tipo);
  if (i >= 0) resultados[i] = r; else resultados.push(r);
  if (!agendado) { agendado = true; requestAnimationFrame(() => { agendado = false; atualizarTudo(); }); }
}

/* ---------- Motor simulado (só para testar a interface) ---------- */
async function motorSimulado(cfg, onRes, deveParar) {
  for (const tipo of cfg.tipos) for (const n of cfg.tamanhos) for (const a of cfg.algoritmos) {
    if (deveParar()) return;
    await new Promise(r => setTimeout(r, 30));
    onRes(simular(a, n, tipo, cfg));
  }
}
function simular(a, n, tipo, cfg) {
  const r = { algoritmo: a, n, tipo, tempoMs: null, comparacoes: null, movimentacoes: null, naoMedido: false };
  const classe = POR_ID[a].classe;
  const ordenado = tipo === 'crescente', inverso = tipo === 'decrescente';
  if ((classe === 'n2' && n > cfg.limiteQuadratico) || (a === 'quick' && (ordenado || inverso) && n > cfg.limiteQuick)) { r.naoMedido = true; return r; }
  const lg = Math.log2(n), n2 = n * n;
  let c = n * lg, m = n * lg;
  if (a === 'bubble') { c = ordenado ? n - 1 : n2 / 2; m = ordenado ? 0 : inverso ? n2 / 2 : n2 / 4; }
  else if (a === 'insertion') { c = ordenado ? n - 1 : inverso ? n2 / 2 : tipo === 'quase' ? n2 / 80 + n : n2 / 4; m = ordenado ? 0 : c; }
  else if (a === 'selection') { c = n2 / 2; m = n; }
  else if (a === 'shell') { c = 3 * Math.pow(n, 1.3); m = 2 * Math.pow(n, 1.3); }
  else if (a === 'heap') { c = 2 * n * lg; m = n * lg; }
  else if (a === 'merge') { c = n * lg - n; m = n * lg; }
  else if (a === 'quick') { if (ordenado || inverso) { c = n2 / 2; m = n; } else { c = 1.39 * n * lg; m = 0.35 * n * lg; } }
  r.comparacoes = Math.round(c); r.movimentacoes = Math.round(m);
  r.tempoMs = (c + m) * 2.5e-6 * (0.9 + Math.random() * 0.2);
  return r;
}

/* ---------- Atualização geral ---------- */
function atualizarTudo() {
  atualizarSeletores();
  renderTabela();
  renderGraficos();
  renderAnalise();
}
const fmt = (v, d = 0) => v == null ? '—' : v.toLocaleString('pt-BR', { maximumFractionDigits: d });

function atualizarSeletores() {
  const tipos = [...new Set(resultados.map(r => r.tipo))];
  const ns = [...new Set(resultados.map(r => r.n))].sort((a, b) => a - b);
  preencher($('sel-tipo'), tipos.map(t => [t, TIPOS[t] || t]));
  preencher($('sel-n'), ns.map(n => [n, n.toLocaleString('pt-BR')]), ns[ns.length - 1]);
}
function preencher(sel, itens, padrao) {
  const atual = sel.value;
  const mesmos = [...sel.options].map(o => o.value).join() === itens.map(i => String(i[0])).join();
  if (mesmos) return;
  sel.replaceChildren(...itens.map(([v, t]) => new Option(t, v)));
  const manter = itens.some(i => String(i[0]) === atual);
  sel.value = manter ? atual : String(padrao ?? (itens[0] && itens[0][0]) ?? '');
}

/* ---------- Tabela de resultados ---------- */
function renderTabela() {
  const corpo = document.querySelector('#tab-resultados tbody');
  const ordem = ALGORITMOS.map(a => a.id);
  const linhas = [...resultados].sort((x, y) => x.tipo.localeCompare(y.tipo) || x.n - y.n || ordem.indexOf(x.algoritmo) - ordem.indexOf(y.algoritmo));
  corpo.replaceChildren(...linhas.map(r => {
    const tr = document.createElement('tr');
    const cel = (txt, cls) => { const td = document.createElement('td'); td.textContent = txt; if (cls) td.className = cls; return td; };
    tr.append(cel(POR_ID[r.algoritmo]?.nome || r.algoritmo), cel(r.n.toLocaleString('pt-BR')), cel(TIPOS[r.tipo] || r.tipo));
    if (r.naoMedido) {
      const td = cel('não medido', 'nao-medido'); td.colSpan = 3; tr.append(td);
    } else {
      tr.append(cel(fmt(r.tempoMs, 3), 'num'), cel(fmt(r.comparacoes), 'num'), cel(fmt(r.movimentacoes), 'num'));
    }
    return tr;
  }));
}

/* ---------- Gráficos ---------- */
function opcoesBase(ytitulo) {
  return {
    responsive: true, maintainAspectRatio: false, animation: false,
    plugins: { legend: { position: 'bottom' } },
    scales: { x: { type: 'linear', title: { display: true, text: 'n' } }, y: { type: 'linear', beginAtZero: true, title: { display: true, text: ytitulo } } },
  };
}
function criarGraficos() {
  const linha = (id, y) => new Chart($(id), { type: 'line', data: { datasets: [] }, options: opcoesBase(y) });
  graficos.tempo = linha('g-tempo', 'Tempo (ms)');
  graficos.comp = linha('g-comp', 'Comparações');
  graficos.mov = linha('g-mov', 'Movimentações');
  graficos.barras = new Chart($('g-barras'), {
    type: 'bar', data: { labels: [], datasets: [{ data: [], backgroundColor: [] }] },
    options: { responsive: true, maintainAspectRatio: false, animation: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } },
  });
}
function renderGraficos() {
  const tipo = $('sel-tipo').value;
  const log = $('chk-log').checked;
  const doTipo = resultados.filter(r => r.tipo === tipo);
  const usados = ALGORITMOS.filter(a => doTipo.some(r => r.algoritmo === a.id));
  [['tempo', 'tempoMs'], ['comp', 'comparacoes'], ['mov', 'movimentacoes']].forEach(([chave, campo]) => {
    const g = graficos[chave];
    g.data.datasets = usados.map((a, i) => ({
      label: a.nome, borderColor: cor(a), backgroundColor: cor(a), borderWidth: 2, pointRadius: 3, tension: 0,
      data: doTipo.filter(r => r.algoritmo === a.id && !r.naoMedido && r[campo] != null).sort((x, y) => x.n - y.n).map(r => ({ x: r.n, y: r[campo] })),
    }));
    g.options.scales.x.type = log ? 'logarithmic' : 'linear';
    g.options.scales.y.type = log ? 'logarithmic' : 'linear';
    g.options.scales.y.beginAtZero = !log;
    g.update();
  });
  const n = Number($('sel-n').value), campo = $('sel-metrica').value;
  const b = graficos.barras;
  const linhas = ALGORITMOS.map(a => doTipo.find(r => r.algoritmo === a.id && r.n === n)).filter(Boolean);
  b.data.labels = linhas.map(r => POR_ID[r.algoritmo].nome + (r.naoMedido ? ' (não medido)' : ''));
  b.data.datasets[0].data = linhas.map(r => r.naoMedido ? 0 : r[campo]);
  b.data.datasets[0].backgroundColor = linhas.map(r => cor(POR_ID[r.algoritmo]));
  b.options.scales.y.type = log ? 'logarithmic' : 'linear';
  b.options.scales.y.beginAtZero = !log;
  b.update();
}
const cor = a => CORES[ALGORITMOS.indexOf(a) % CORES.length];

/* ---------- Medido × esperado ---------- */
function classeEsperada(a, tipo) {
  if (a.id === 'insertion' && tipo === 'crescente') return 'n';
  if (a.id === 'insertion' && tipo === 'quase') return 'var';
  if (a.id === 'bubble' && tipo === 'crescente') return 'n';       // Bubble com flag
  if (a.id === 'quick' && (tipo === 'crescente' || tipo === 'decrescente')) return 'n2'; // pivô fixo
  return a.classe;
}
function razaoEsperada(c, n) {
  return { n: 2, n2: 4, nlogn: 2 * (1 + 1 / Math.log2(n)), shell: Math.pow(2, 1.3) }[c] ?? null;
}
function razoes(pts, campo, classe) {
  const medidas = [], esperadas = [];
  for (let i = 0; i < pts.length - 1; i++) {
    if (pts[i + 1].n === 2 * pts[i].n && pts[i][campo] > 0) {
      medidas.push(pts[i + 1][campo] / pts[i][campo]);
      const e = razaoEsperada(classe, pts[i].n); if (e != null) esperadas.push(e);
    }
  }
  const media = v => v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
  return { medida: media(medidas), esperada: media(esperadas) };
}
function renderAnalise() {
  const tipo = $('sel-tipo').value;
  const tab = $('tab-analise');
  const cabecalho = ['Algoritmo', 'Classe esperada', 'Razão esperada', 'Razão medida (comparações)', 'Razão medida (tempo)', 'Coerente?'];
  const linhas = ALGORITMOS.map(a => {
    const pts = resultados.filter(r => r.tipo === tipo && r.algoritmo === a.id && !r.naoMedido).sort((x, y) => x.n - y.n);
    if (!pts.length) return null;
    const classe = classeEsperada(a, tipo);
    const c = razoes(pts, 'comparacoes', classe), t = razoes(pts, 'tempoMs', classe);
    let ok = '—', cls = '';
    if (c.medida != null && c.esperada != null) { const q = c.medida / c.esperada; ok = q > 0.8 && q < 1.25 ? 'Sim' : 'Não'; cls = ok === 'Sim' ? 'sim' : 'nao'; }
    return [[a.nome], [ROTULO[classe]], [c.esperada != null ? '≈ ' + fmt(c.esperada, 2) : '—', 'num'], [fmt(c.medida, 2), 'num'], [fmt(t.medida, 2), 'num'], [ok, cls]];
  }).filter(Boolean);
  const thead = document.createElement('thead'), trh = document.createElement('tr');
  cabecalho.forEach((h, i) => { const th = document.createElement('th'); th.textContent = h; if (i >= 2 && i <= 4) th.className = 'num'; trh.append(th); });
  thead.append(trh);
  const tbody = document.createElement('tbody');
  if (!linhas.length) {
    const tr = document.createElement('tr'), td = document.createElement('td');
    td.colSpan = cabecalho.length; td.textContent = 'Execute um teste com tamanhos que dobram (por exemplo 1000, 2000, 4000, 8000) para ver a análise.';
    tr.append(td); tbody.append(tr);
  }
  linhas.forEach(l => {
    const tr = document.createElement('tr');
    l.forEach(([txt, cls]) => { const td = document.createElement('td'); td.textContent = txt; if (cls) td.className = cls; tr.append(td); });
    tbody.append(tr);
  });
  tab.replaceChildren(thead, tbody);
}

/* ---------- CSV e botões ---------- */
function exportarCSV() {
  if (!resultados.length) { $('status').textContent = 'Não há resultados para exportar.'; return; }
  const linhas = ['algoritmo,n,tipo_de_entrada,tempo_ms,comparacoes,movimentacoes'];
  resultados.forEach(r => linhas.push([POR_ID[r.algoritmo]?.nome || r.algoritmo, r.n, TIPOS[r.tipo] || r.tipo,
    r.naoMedido ? 'não medido' : r.tempoMs, r.naoMedido ? 'não medido' : r.comparacoes, r.naoMedido ? 'não medido' : r.movimentacoes].join(',')));
  const url = URL.createObjectURL(new Blob(['\ufeff' + linhas.join('\n')], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = 'resultados-ordenacao.csv'; a.click();
  URL.revokeObjectURL(url);
}

montarOpcoes('lista-algoritmos', ALGORITMOS.map(a => [a.id, a.nome]), true);
montarOpcoes('lista-tipos', Object.entries(TIPOS).filter(([id]) => id !== 'arquivo'), true);
criarGraficos();
renderAnalise();
if (typeof window.executarBateria !== 'function') $('aviso-simulado').hidden = false;
$('btn-iniciar').addEventListener('click', iniciar);
$('btn-parar').addEventListener('click', () => { parar = true; $('status').textContent = 'Parando após a medição atual…'; });
$('btn-limpar').addEventListener('click', () => { resultados = []; atualizarSeletores(); atualizarTudo(); $('status').textContent = 'Resultados limpos.'; });
$('btn-csv').addEventListener('click', exportarCSV);
['sel-tipo', 'sel-n', 'sel-metrica', 'chk-log'].forEach(id => $(id).addEventListener('change', () => { renderGraficos(); renderAnalise(); }));
