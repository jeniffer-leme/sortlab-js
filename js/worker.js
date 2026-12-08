importScripts('algorithms.js');

var TEMPO_MINIMO_MS = 20;
var MAX_REPETICOES = 1000;

var jaAquecidos = {};

// Roda o algoritmo uma vez num vetor pequeno para aquecer o JIT antes da medição
function aquecer(algoritmo) {
  if (jaAquecidos[algoritmo]) return;
  jaAquecidos[algoritmo] = true;

  var pequeno = new Array(300);
  var semente = 12345;
  for (var i = 0; i < pequeno.length; i++) {
    semente = (semente * 1103515245 + 12345) % 2147483648;
    pequeno[i] = semente % 1000;
  }
  ALGORITMOS[algoritmo](pequeno);
}

function estaCorreto(original, ordenado) {
  var esperado = original.slice().sort(function (a, b) { return a - b; });
  if (esperado.length !== ordenado.length) return false;
  for (var i = 0; i < esperado.length; i++) {
    if (esperado[i] !== ordenado[i]) return false;
  }
  return true;
}

function medir(algoritmo, vetor) {
  var funcao = ALGORITMOS[algoritmo];
  if (!funcao) throw new Error('Algoritmo desconhecido: ' + algoritmo);

  aquecer(algoritmo);

  var primeira = funcao(vetor);
  var correto = estaCorreto(vetor, primeira.arr);

  var tempoMs = primeira.tempo;
  var repeticoes = 1;

  // Execuções muito rápidas são repetidas para tirar a média do tempo
  if (primeira.tempo < TEMPO_MINIMO_MS) {
    var soma = 0;
    repeticoes = 0;
    while ((soma < TEMPO_MINIMO_MS || repeticoes < 3) && repeticoes < MAX_REPETICOES) {
      soma += funcao(vetor).tempo;
      repeticoes++;
    }
    tempoMs = soma / repeticoes;
  }

  return {
    tempoMs: tempoMs,
    comparacoes: primeira.comparacao,
    movimentacoes: primeira.movimentacao,
    repeticoes: repeticoes,
    correto: correto,
    profundidade: primeira.profundidade === undefined ? null : primeira.profundidade
  };
}

self.onmessage = function (evento) {
  var id = evento.data.id;

  try {
    var resultado = medir(evento.data.algoritmo, evento.data.vetor);
    resultado.id = id;
    resultado.ok = true;
    self.postMessage(resultado);
  } catch (erro) {
    self.postMessage({
      id: id,
      ok: false,
      erro: erro.name + ': ' + erro.message,
      estouroPilha: erro instanceof RangeError
    });
  }
};