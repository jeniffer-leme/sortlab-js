// Web Worker do SortLab: roda os algoritmos fora da thread da página para não travar a interface.
//
// Recebe:  { id, algoritmo, vetor }
// Responde: { id, ok: true, tempoMs, comparacoes, movimentacoes, repeticoes, correto, profundidade }
//       ou  { id, ok: false, erro, estouroPilha }
//
// Este arquivo só mede. Quem decide pular um algoritmo (critérios de corte) é o motor.js.

importScripts('algorithms.js'); // caminho relativo a este arquivo (js/algorithms.js)

// Se uma execução leva menos que isso, ela é repetida até somar pelo menos este tempo
// e o resultado é o tempo total dividido pelo número de repetições.
var TEMPO_MINIMO_MS = 20;
var MAX_REPETICOES = 1000;

var jaAquecidos = {};

// Executa o algoritmo uma vez em um vetor pequeno para o motor do JavaScript otimizar o código antes da medição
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

// Confere o resultado usando sort(), permitido pelo enunciado só como verificador (fora da medição)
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

  // primeira execução: fornece as contagens e o vetor ordenado para conferir
  var primeira = funcao(vetor);
  var correto = estaCorreto(vetor, primeira.arr);

  var tempoMs = primeira.tempo;
  var repeticoes = 1;

  // execução curta: repete (cada repetição ordena uma cópia nova do mesmo vetor)
  // e usa a média. A primeira execução fica de fora porque ainda pode estar sem otimização.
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
      estouroPilha: erro instanceof RangeError // Quick Sort em vetor ordenado
    });
  }
};
