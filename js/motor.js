// Ponte entre a página e o Web Worker (parte do motor de ordenação).
//
// Uso (em generator.js):
//   var sessao = criarSessaoDeMedicao(config);
//   var r = await sessao.medir(algoritmo, tipo, n, vetor, deveParar);   // r é null se o usuário parou
//   sessao.encerrar();
//
// r tem o formato que o app.js espera:
//   { algoritmo, n, tipo, tempoMs, comparacoes, movimentacoes, naoMedido }

var ALGORITMOS_QUADRATICOS = ['bubble', 'insertion', 'selection'];
var TIPOS_PIOR_CASO_QUICK = ['crescente', 'decrescente']; // pivô fixo no último elemento: recursão de profundidade ~n

function criarSessaoDeMedicao(config) {
  var worker = null;
  var proximoId = 1;
  var ultimoTempo = {}; // tempo da última medição de cada par algoritmo + tipo, para o critério de tempo

  try {
    worker = new Worker('js/worker.js');
  } catch (erro) {
    throw new Error('Não foi possível criar o Web Worker. Abra a página por um servidor local (Live Server), não direto pelo arquivo.');
  }

  // Critérios de corte. Devolve o motivo de não medir, ou null se pode medir.
  function motivoDePular(algoritmo, tipo, n) {
    if (ALGORITMOS_QUADRATICOS.indexOf(algoritmo) !== -1 && n > config.limiteQuadratico) {
      return 'n maior que o limite dos algoritmos O(n²)';
    }
    if (algoritmo === 'quick' && TIPOS_PIOR_CASO_QUICK.indexOf(tipo) !== -1 && n > config.limiteQuick) {
      return 'n maior que o limite do Quick Sort em vetor ordenado';
    }
    var anterior = ultimoTempo[algoritmo + '|' + tipo];
    if (anterior !== undefined && anterior > config.limiteTempoMs) {
      return 'a execução anterior passou do limite de tempo';
    }
    return null;
  }

  function encerrar() {
    if (worker !== null) {
      worker.terminate();
      worker = null;
    }
  }

  // Manda o vetor para o worker e espera a resposta.
  // Resolve com a resposta do worker, ou com null se o usuário clicou em "Parar" (o worker é encerrado).
  function pedirAoWorker(algoritmo, vetor, deveParar) {
    return new Promise(function (resolve, reject) {
      var id = proximoId++;

      // verifica "Parar" enquanto o worker trabalha, para não esperar uma execução longa terminar
      var vigia = setInterval(function () {
        if (deveParar()) {
          soltar();
          encerrar();
          resolve(null);
        }
      }, 100);

      function soltar() {
        clearInterval(vigia);
        if (worker !== null) {
          worker.onmessage = null;
          worker.onerror = null;
        }
      }

      worker.onmessage = function (evento) {
        if (evento.data.id !== id) return;
        soltar();
        resolve(evento.data);
      };

      worker.onerror = function (evento) {
        soltar();
        reject(new Error('Falha no worker: ' + (evento.message || 'erro desconhecido')));
      };

      worker.postMessage({ id: id, algoritmo: algoritmo, vetor: vetor });
    });
  }

  async function medir(algoritmo, tipo, n, vetor, deveParar) {
    var resultado = { algoritmo: algoritmo, n: n, tipo: tipo, tempoMs: 0, comparacoes: 0, movimentacoes: 0, naoMedido: false };

    if (motivoDePular(algoritmo, tipo, n) !== null) {
      resultado.naoMedido = true;
      return resultado;
    }

    var resposta = await pedirAoWorker(algoritmo, vetor, deveParar);
    if (resposta === null) return null; // usuário parou

    if (!resposta.ok) {
      if (resposta.estouroPilha) { // RangeError: Maximum call stack size exceeded
        resultado.naoMedido = true;
        return resultado;
      }
      throw new Error(resposta.erro);
    }

    if (!resposta.correto) {
      throw new Error(algoritmo + ' devolveu um vetor que não está ordenado (n = ' + n + ', tipo ' + tipo + ').');
    }

    ultimoTempo[algoritmo + '|' + tipo] = resposta.tempoMs;

    resultado.tempoMs = resposta.tempoMs;
    resultado.comparacoes = resposta.comparacoes;
    resultado.movimentacoes = resposta.movimentacoes;
    return resultado;
  }

  return { medir: medir, encerrar: encerrar };
}
