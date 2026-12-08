function bubbleSort(arrayOriginal) {
  const arr = arrayOriginal.slice();
  const n = arr.length;
  let comparacao = 0;
  let movimentacao = 0;

  const inicio = performance.now();

  for (let i = 0; i < n - 1; i++) {
    let trocado = false;

    for (let j = 0; j < n - 1 - i; j++) {
      comparacao++;

      if (arr[j] > arr[j + 1]) {
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
        movimentacao++;
        trocado = true;
      }
    }

    if (!trocado) break;
  }

  const tempo = performance.now() - inicio;
  return { arr, comparacao, movimentacao, tempo };
}

function insertionSort(arrayOriginal) {
  const arr = arrayOriginal.slice();
  const n = arr.length;
  let comparacao = 0;
  let movimentacao = 0;

  const inicio = performance.now();

  for (let i = 1; i < n; i++) {
    const chave = arr[i];
    let j = i - 1;

    while (j >= 0) {
      comparacao++;

      if (arr[j] > chave) {
        arr[j + 1] = arr[j];
        movimentacao++;
        j--;
      } else {
        break;
      }
    }

    arr[j + 1] = chave;
  }

  const tempo = performance.now() - inicio;
  return { arr, comparacao, movimentacao, tempo };
}

function selectionSort(arrayOriginal) {
  const arr = arrayOriginal.slice();
  const n = arr.length;
  let comparacao = 0;
  let movimentacao = 0;

  const inicio = performance.now();

  for (let i = 0; i < n - 1; i++) {
    let menor = i;

    for (let j = i + 1; j < n; j++) {
      comparacao++;

      if (arr[j] < arr[menor]) {
        menor = j;
      }
    }

    if (menor !== i) {
      const temp = arr[i];
      arr[i] = arr[menor];
      arr[menor] = temp;
      movimentacao++;
    }
  }

  const tempo = performance.now() - inicio;
  return { arr, comparacao, movimentacao, tempo };
}

// Gaps: n/2, n/4, ..., 1
function shellSort(arrayOriginal) {
  const arr = arrayOriginal.slice();
  const n = arr.length;
  let comparacao = 0;
  let movimentacao = 0;

  const inicio = performance.now();

  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
    for (let i = gap; i < n; i++) {
      const chave = arr[i];
      let j = i - gap;

      while (j >= 0) {
        comparacao++;

        if (arr[j] > chave) {
          arr[j + gap] = arr[j];
          movimentacao++;
          j -= gap;
        } else {
          break;
        }
      }

      arr[j + gap] = chave;
    }
  }

  const tempo = performance.now() - inicio;
  return { arr, comparacao, movimentacao, tempo };
}

function heapSort(arrayOriginal) {
  const arr = arrayOriginal.slice();
  const n = arr.length;
  let comparacao = 0;
  let movimentacao = 0;

  const inicio = performance.now();

  function peneirar(i, tamanho) {
    while (true) {
      let maior = i;
      const esquerda = 2 * i + 1;
      const direita = 2 * i + 2;

      if (esquerda < tamanho) {
        comparacao++;
        if (arr[esquerda] > arr[maior]) maior = esquerda;
      }

      if (direita < tamanho) {
        comparacao++;
        if (arr[direita] > arr[maior]) maior = direita;
      }

      if (maior === i) break;

      const temp = arr[i];
      arr[i] = arr[maior];
      arr[maior] = temp;
      movimentacao++;

      i = maior;
    }
  }

  // Monta o max-heap
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    peneirar(i, n);
  }

  // Extrai o maior elemento para o final
  for (let fim = n - 1; fim > 0; fim--) {
    const temp = arr[0];
    arr[0] = arr[fim];
    arr[fim] = temp;
    movimentacao++;

    peneirar(0, fim);
  }

  const tempo = performance.now() - inicio;
  return { arr, comparacao, movimentacao, tempo };
}

// Partição de Lomuto (pivô no final; em vetores ordenados pode gerar RangeError)
function quickSort(arrayOriginal) {
  const arr = arrayOriginal.slice();
  const n = arr.length;
  let comparacao = 0;
  let movimentacao = 0;
  let profundidade = 0;

  const inicio = performance.now();

  function particionar(baixo, alto) {
    const pivo = arr[alto];
    let i = baixo - 1;

    for (let j = baixo; j < alto; j++) {
      comparacao++;

      if (arr[j] < pivo) {
        i++;
        if (i !== j) {
          const temp = arr[i];
          arr[i] = arr[j];
          arr[j] = temp;
          movimentacao++;
        }
      }
    }

    i++;
    if (i !== alto) {
      const temp = arr[i];
      arr[i] = arr[alto];
      arr[alto] = temp;
      movimentacao++;
    }

    return i;
  }

  function ordenar(baixo, alto, nivel) {
    if (nivel > profundidade) profundidade = nivel;
    if (baixo >= alto) return;

    const p = particionar(baixo, alto);
    ordenar(baixo, p - 1, nivel + 1);
    ordenar(p + 1, alto, nivel + 1);
  }

  ordenar(0, n - 1, 1);

  const tempo = performance.now() - inicio;
  return { arr, comparacao, movimentacao, tempo, profundidade };
}

function mergeSort(arrayOriginal) {
  const arr = arrayOriginal.slice();
  const n = arr.length;
  let comparacao = 0;
  let movimentacao = 0;
  let profundidade = 0;

  const inicio = performance.now();

  const aux = arr.slice();

  function intercalar(esq, meio, dir) {
    for (let x = esq; x < meio; x++) {
      aux[x] = arr[x];
    }

    let i = esq;
    let j = meio;
    let k = esq;

    while (i < meio && j < dir) {
      comparacao++;

      if (aux[i] <= arr[j]) {
        arr[k] = aux[i];
        i++;
      } else {
        arr[k] = arr[j];
        j++;
      }
      k++;
      movimentacao++;
    }

    while (i < meio) {
      arr[k] = aux[i];
      i++;
      k++;
      movimentacao++;
    }
  }

  function ordenar(esq, dir, nivel) {
    if (nivel > profundidade) profundidade = nivel;
    if (dir - esq < 2) return;

    const meio = Math.floor((esq + dir) / 2);
    ordenar(esq, meio, nivel + 1);
    ordenar(meio, dir, nivel + 1);
    intercalar(esq, meio, dir);
  }

  ordenar(0, n, 1);

  const tempo = performance.now() - inicio;
  return { arr, comparacao, movimentacao, tempo, profundidade };
}

var ALGORITMOS = {
  bubble: bubbleSort,
  insertion: insertionSort,
  selection: selectionSort,
  shell: shellSort,
  heap: heapSort,
  quick: quickSort,
  merge: mergeSort
};