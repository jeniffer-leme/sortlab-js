function gerarAleatorio(n, maxValor = 100000) {
  const vetor = new Array(n);
  for (let i = 0; i < n; i++) {
    vetor[i] = Math.floor(Math.random() * maxValor);
  }
  return vetor;
}

function gerarCrescente(n) {
  const vetor = new Array(n);
  for (let i = 0; i < n; i++) {
    vetor[i] = i;
  }
  return vetor;
}

function gerarDecrescente(n) {
  const vetor = new Array(n);
  for (let i = 0; i < n; i++) {
    vetor[i] = n - i;
  }
  return vetor;
}

function gerarQuaseOrdenado(n, percentualDesordem = 0.05) {
  const vetor = gerarCrescente(n);
  if (n < 2) return vetor;

  const qtdAlteracoes = Math.max(1, Math.round(n * percentualDesordem));
  for (let k = 0; k < qtdAlteracoes; k++) {
    const i = Math.floor(Math.random() * n);
    let j = Math.floor(Math.random() * n);
    if (i === j) j = (i + 1) % n;
    const temp = vetor[i];
    vetor[i] = vetor[j];
    vetor[j] = temp;
  }
  return vetor;
}

function gerarVetorBase(tipo, n, arquivo = null) {
  if (tipo === 'arquivo') {
    if (!Array.isArray(arquivo) || arquivo.length < n) {
      throw new Error('Arquivo inválido ou menor que o tamanho n solicitado.');
    }
    return arquivo.slice(0, n);
  }

  switch (tipo) {
    case 'aleatorio':
      return gerarAleatorio(n);
    case 'crescente':
      return gerarCrescente(n);
    case 'decrescente':
      return gerarDecrescente(n);
    case 'quase':
      return gerarQuaseOrdenado(n);
    default:
      throw new Error(`Tipo de entrada desconhecido: ${tipo}`);
  }
}

function clonarVetor(vetor) {
  return vetor.slice();
}

function montarVetoresBase(config) {
  const bases = [];
  for (const tipo of config.tipos) {
    for (const n of config.tamanhos) {
      bases.push({
        tipo,
        n,
        vetorBase: gerarVetorBase(tipo, n, config.arquivo),
      });
    }
  }
  return bases;
}

window.executarBateria = async function (config, onResultado, deveParar) {
  const bases = montarVetoresBase(config);

  for (const base of bases) {
    if (deveParar()) return;

    for (const algoritmo of config.algoritmos) {
      if (deveParar()) return;

      const vetorParaTestar = clonarVetor(base.vetorBase);

      // Troque este bloco pela chamada da função do algoritmo da Pessoa 1:
      // const { comparacoes, movimentacoes, tempoMs } = rodarAlgoritmo(algoritmo, vetorParaTestar);
      const inicio = performance.now();
      const comparacoes = 0;
      const movimentacoes = 0;
      const tempoMs = performance.now() - inicio;

      onResultado({
        algoritmo,
        n: base.n,
        tipo: base.tipo,
        tempoMs,
        comparacoes,
        movimentacoes,
        naoMedido: false,
      });
    }
  }
};