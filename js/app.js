// SortLab - Etapa 3: interface, tabela de resultados e gráficos.
//
// Esta parte conversa com o motor assim:
//   window.executarBateria(config, onResultado, deveParar)
//
// config = { algoritmos, tipos, tamanhos, arquivo, limiteQuadratico, limiteQuick, limiteTempoMs }
// onResultado recebe { algoritmo, n, tipo, tempoMs, comparacoes, movimentacoes, naoMedido }
// deveParar() devolve true quando o usuário clicou em "Parar"

var ORDEM = ['bubble', 'insertion', 'selection', 'shell', 'heap', 'quick', 'merge'];

var NOMES_ALGO = {
  bubble: 'Bubble Sort',
  insertion: 'Insertion Sort',
  selection: 'Selection Sort',
  shell: 'Shell Sort',
  heap: 'Heap Sort',
  quick: 'Quick Sort',
  merge: 'Merge Sort'
};

var NOMES_TIPO = {
  aleatorio: 'Aleatório',
  crescente: 'Crescente',
  decrescente: 'Decrescente',
  quase: 'Quase ordenado',
  arquivo: 'Arquivo'
};

var CORES = {
  bubble: '#d1495b',
  insertion: '#edae49',
  selection: '#00798c',
  shell: '#30638e',
  heap: '#7b6d8d',
  quick: '#2a9d8f',
  merge: '#8d5b2f'
};

var resultados = [];
var parar = false;
var arquivoDados = null;

function pegar(id) {
  return document.getElementById(id);
}

function mostrarStatus(texto) {
  pegar('status').textContent = texto;
}

// ---------- Leitura da configuração ----------

function listaMarcados(idDiv) {
  var caixas = pegar(idDiv).getElementsByTagName('input');
  var lista = [];
  for (var i = 0; i < caixas.length; i++) {
    if (caixas[i].checked) lista.push(caixas[i].value);
  }
  return lista;
}

function lerTamanhos() {
  var partes = pegar('tamanhos').value.split(',');
  var tamanhos = [];
  for (var i = 0; i < partes.length; i++) {
    var n = parseInt(partes[i], 10);
    if (!isNaN(n) && n > 0 && tamanhos.indexOf(n) === -1) {
      if (arquivoDados === null || n <= arquivoDados.length) tamanhos.push(n);
    }
  }
  tamanhos.sort(function (a, b) { return a - b; });
  return tamanhos;
}

// Devolve o objeto config ou null se algo estiver faltando
function montarConfig() {
  var algoritmos = listaMarcados('lista-algoritmos');
  var tipos = listaMarcados('lista-tipos');
  var tamanhos = lerTamanhos();

  if (arquivoDados !== null) tipos = ['arquivo'];

  if (algoritmos.length === 0) { mostrarStatus('Escolha pelo menos um algoritmo.'); return null; }
  if (tipos.length === 0) { mostrarStatus('Escolha pelo menos um tipo de entrada.'); return null; }
  if (tamanhos.length === 0) { mostrarStatus('Informe pelo menos um tamanho n válido.'); return null; }

  return {
    algoritmos: algoritmos,
    tipos: tipos,
    tamanhos: tamanhos,
    arquivo: arquivoDados,
    limiteQuadratico: parseInt(pegar('limite-quad').value, 10),
    limiteQuick: parseInt(pegar('limite-quick').value, 10),
    limiteTempoMs: parseInt(pegar('limite-tempo').value, 10)
  };
}

function lerArquivo(evento) {
  var arquivo = evento.target.files[0];
  var info = pegar('info-arquivo');

  if (!arquivo) {
    arquivoDados = null;
    info.textContent = 'Nenhum arquivo: os vetores são gerados pelo programa.';
    return;
  }

  var leitor = new FileReader();
  leitor.onload = function () {
    var partes = leitor.result.split(/[\s,;]+/);
    var numeros = [];
    for (var i = 0; i < partes.length; i++) {
      if (partes[i] === '') continue;
      var valor = Number(partes[i]);
      if (isNaN(valor)) {
        arquivoDados = null;
        info.textContent = 'O arquivo deve ter só números separados por espaço, vírgula ou linha.';
        return;
      }
      numeros.push(valor);
    }
    arquivoDados = numeros;
    info.textContent = numeros.length + ' valores carregados. Os testes usam os n primeiros.';
  };
  leitor.readAsText(arquivo);
}

// ---------- Execução ----------

async function iniciar() {
  var config = montarConfig();
  if (config === null) return;

  var motor = window.executarBateria;
  if (typeof motor !== 'function') {
    mostrarStatus('O motor de execução não foi encontrado.');
    return;
  }

  var total = config.algoritmos.length * config.tipos.length * config.tamanhos.length;
  var feitos = 0;
  parar = false;

  pegar('btn-iniciar').disabled = true;
  pegar('btn-limpar').disabled = true;
  pegar('btn-parar').disabled = false;
  pegar('progresso').max = total;
  pegar('progresso').value = 0;
  pegar('progresso').hidden = false;
  mostrarStatus('Executando...');

  try {
    await motor(config, function (r) {
      guardarResultado(r);
      feitos++;
      pegar('progresso').value = feitos;
      mostrarStatus('Executando... ' + feitos + ' de ' + total);
      atualizarTela();
    }, function () {
      return parar;
    });
    if (parar) mostrarStatus('Teste interrompido. Os resultados parciais foram mantidos.');
    else mostrarStatus('Teste concluído: ' + feitos + ' medições.');
  } catch (erro) {
    console.error(erro);
    mostrarStatus('Erro durante o teste: ' + erro.message);
  }

  pegar('btn-iniciar').disabled = false;
  pegar('btn-limpar').disabled = false;
  pegar('btn-parar').disabled = true;
  pegar('progresso').hidden = true;
}

// Se já existe resultado igual (mesmo algoritmo, n e tipo), troca pelo novo
function guardarResultado(r) {
  for (var i = 0; i < resultados.length; i++) {
    var x = resultados[i];
    if (x.algoritmo === r.algoritmo && x.n === r.n && x.tipo === r.tipo) {
      resultados[i] = r;
      return;
    }
  }
  resultados.push(r);
}

function pararTeste() {
  parar = true;
  mostrarStatus('Parando depois da medição atual...');
}

function limpar() {
  resultados = [];
  atualizarTela();
  mostrarStatus('Resultados limpos.');
}

// ---------- Tabela ----------

function nomeDoAlgoritmo(id) {
  return NOMES_ALGO[id] || id;
}

function mostrarTabela() {
  var ordenados = resultados.slice();
  ordenados.sort(function (a, b) {
    if (a.tipo !== b.tipo) return a.tipo < b.tipo ? -1 : 1;
    if (a.n !== b.n) return a.n - b.n;
    return ORDEM.indexOf(a.algoritmo) - ORDEM.indexOf(b.algoritmo);
  });

  var html = '';
  for (var i = 0; i < ordenados.length; i++) {
    var r = ordenados[i];
    html += '<tr>';
    html += '<td>' + nomeDoAlgoritmo(r.algoritmo) + '</td>';
    html += '<td>' + r.n + '</td>';
    html += '<td>' + (NOMES_TIPO[r.tipo] || r.tipo) + '</td>';
    if (r.naoMedido) {
      html += '<td class="nao-medido" colspan="3">não medido</td>';
    } else {
      html += '<td>' + r.tempoMs.toFixed(3) + '</td>';
      html += '<td>' + r.comparacoes + '</td>';
      html += '<td>' + r.movimentacoes + '</td>';
    }
    html += '</tr>';
  }
  pegar('tabela').getElementsByTagName('tbody')[0].innerHTML = html;
}

// ---------- Seletores e legenda ----------

function preencherSelect(select, valores, nomes, escolherUltimo) {
  var atual = select.value;
  var achou = false;
  select.innerHTML = '';
  for (var i = 0; i < valores.length; i++) {
    var opcao = document.createElement('option');
    opcao.value = valores[i];
    opcao.textContent = nomes ? nomes[valores[i]] : valores[i];
    select.appendChild(opcao);
    if (String(valores[i]) === atual) achou = true;
  }
  if (achou) select.value = atual;
  else if (escolherUltimo && valores.length > 0) select.selectedIndex = valores.length - 1;
}

function atualizarSeletores() {
  var tipos = [];
  var tamanhos = [];
  for (var i = 0; i < resultados.length; i++) {
    if (tipos.indexOf(resultados[i].tipo) === -1) tipos.push(resultados[i].tipo);
    if (tamanhos.indexOf(resultados[i].n) === -1) tamanhos.push(resultados[i].n);
  }
  tamanhos.sort(function (a, b) { return a - b; });
  preencherSelect(pegar('sel-tipo'), tipos, NOMES_TIPO, false);
  preencherSelect(pegar('sel-n'), tamanhos, null, true);
}

function montarLegenda() {
  var html = '';
  for (var i = 0; i < ORDEM.length; i++) {
    html += '<span class="item-legenda"><span class="cor-legenda" style="background:' +
      CORES[ORDEM[i]] + '"></span>' + NOMES_ALGO[ORDEM[i]] + '</span>';
  }
  pegar('legenda').innerHTML = html;
}

// ---------- Gráficos ----------

// Monta as curvas (uma por algoritmo) para o tipo de entrada e a métrica escolhidos
function montarSeries(tipo, campo) {
  var series = [];
  for (var i = 0; i < ORDEM.length; i++) {
    var pontos = [];
    for (var j = 0; j < resultados.length; j++) {
      var r = resultados[j];
      if (r.algoritmo === ORDEM[i] && r.tipo === tipo && !r.naoMedido) {
        pontos.push({ x: r.n, y: r[campo] });
      }
    }
    pontos.sort(function (a, b) { return a.x - b.x; });
    if (pontos.length > 0) series.push({ cor: CORES[ORDEM[i]], pontos: pontos });
  }
  return series;
}

function montarBarras(tipo, n, campo) {
  var itens = [];
  for (var i = 0; i < ORDEM.length; i++) {
    for (var j = 0; j < resultados.length; j++) {
      var r = resultados[j];
      if (r.algoritmo === ORDEM[i] && r.tipo === tipo && r.n === n) {
        itens.push({
          rotulo: NOMES_ALGO[ORDEM[i]].split(' ')[0],
          valor: r.naoMedido ? null : r[campo],
          cor: CORES[ORDEM[i]]
        });
      }
    }
  }
  return itens;
}

function mostrarGraficos() {
  var tipo = pegar('sel-tipo').value;
  var n = parseInt(pegar('sel-n').value, 10);
  var metrica = pegar('sel-metrica').value;

  desenharLinhas(pegar('g-tempo'), montarSeries(tipo, 'tempoMs'));
  desenharLinhas(pegar('g-comp'), montarSeries(tipo, 'comparacoes'));
  desenharLinhas(pegar('g-mov'), montarSeries(tipo, 'movimentacoes'));
  desenharBarras(pegar('g-barras'), montarBarras(tipo, n, metrica));
}

function atualizarTela() {
  atualizarSeletores();
  mostrarTabela();
  mostrarGraficos();
}

// ---------- Eventos ----------

pegar('btn-iniciar').addEventListener('click', iniciar);
pegar('btn-parar').addEventListener('click', pararTeste);
pegar('btn-limpar').addEventListener('click', limpar);
pegar('arquivo').addEventListener('change', lerArquivo);
pegar('sel-tipo').addEventListener('change', mostrarGraficos);
pegar('sel-n').addEventListener('change', mostrarGraficos);
pegar('sel-metrica').addEventListener('change', mostrarGraficos);
window.addEventListener('resize', mostrarGraficos);

montarLegenda();
atualizarTela();