// Motor de ordenação do SortLab.
//
// Todas as funções seguem o mesmo modelo: recebem o vetor original, ordenam uma CÓPIA
// (o original nunca é alterado) e devolvem { arr, comparacao, movimentacao, tempo }.
// Quick Sort e Merge Sort também devolvem "profundidade" (profundidade máxima de recursão).
//
// Como as métricas são contadas:
//   comparacao   = cada comparação entre dois elementos do vetor (ex.: arr[j] > arr[j + 1]).
//   movimentacao = cada troca conta 1; nos algoritmos que deslocam elementos
//                  (Insertion, Shell) cada deslocamento conta 1; no Merge Sort cada
//                  elemento gravado de volta no vetor durante a intercalação conta 1.
//   tempo        = milissegundos de performance.now(), sem contar o tempo de criar a cópia.
//
// Este arquivo é carregado pelo worker.js (importScripts), por isso não usa window nem document.

// bubble sort: compara dois elementos vizinhos e coloca o maior na frente.
function bubbleSort(arrayOriginal) {
  // preparação
  const arr = arrayOriginal.slice(); // novo vetor cópia para não alterar o original
  const n = arr.length; // guarda o tamanho do vetor arr
  let comparacao = 0;
  let movimentacao = 0;

  // início da medição
  const inicio = performance.now();

  // loop externo: uma volta completa pelo vetor
  for (let i = 0; i < n - 1; i++) {
    // ainda não teve troca
    let trocado = false;

    // loop interno: anda pelo vetor comparando de 2 em 2 e ignora o final
    for (let j = 0; j < n - 1 - i; j++) {
      comparacao++; // conta uma comparação

      if (arr[j] > arr[j + 1]) { // se o elemento da esquerda é maior que o da direita, estão fora de ordem
        const temp = arr[j]; // guarda o valor da esquerda numa variável temporária para não perder ele
        arr[j] = arr[j + 1]; // coloca o valor da direita na posição da esquerda
        arr[j + 1] = temp; // coloca o valor guardado (antigo da esquerda) na posição da direita
        movimentacao++; // conta uma troca (cada troca conta como 1)
        trocado = true; // avisando que teve uma troca nessa "volta" ao vetor
      }
    }

    if (!trocado) { // se a volta toda não teve uma troca, é porque já está ordenado.
      break;
    }
  }

  const tempo = performance.now() - inicio; // quanto tempo passou desde o início

  return { arr, comparacao, movimentacao, tempo };
}

// insertion sort: divide o vetor entre ordenado à esquerda e não ordenado à direita, insere um elemento da direita na posição correta à esquerda.
function insertionSort(arrayOriginal) {
  // preparação
  const arr = arrayOriginal.slice(); // novo vetor cópia para não alterar o original
  const n = arr.length; // guarda o tamanho do vetor arr
  let comparacao = 0;
  let movimentacao = 0;

  // início da medição
  const inicio = performance.now();

  // começa em 1 porque a posição 0 vai ficar na parte ordenada
  for (let i = 1; i < n; i++) {
    const chave = arr[i]; // primeiro elemento à direita da parte ordenada
    let j = i - 1; // primeiro elemento à esquerda da chave

    while (j >= 0) { // anda para a esquerda enquanto ainda houver elementos para comparar
      // conta uma comparação
      comparacao++;

      if (arr[j] > chave) { // se o elemento da esquerda é maior que a chave, ele abre espaço
        arr[j + 1] = arr[j]; // empurra o elemento maior uma posição para a direita
        movimentacao++; // conta um deslocamento
        j--; // vai olhar o próximo elemento à esquerda
      } else {
        break; // achou um elemento menor ou igual: o lugar da chave é logo depois dele
      }
    }

    arr[j + 1] = chave; // coloca a chave na posição j + 1, que é a posição correta
  }

  const tempo = performance.now() - inicio; // quanto tempo passou desde o início

  // métricas
  return { arr, comparacao, movimentacao, tempo };
}

// selection sort: a cada volta, procura o menor elemento da parte não ordenada e coloca na posição i.
function selectionSort(arrayOriginal) {
  // preparação
  const arr = arrayOriginal.slice(); // novo vetor cópia para não alterar o original
  const n = arr.length; // guarda o tamanho do vetor arr
  let comparacao = 0;
  let movimentacao = 0;

  // início da medição
  const inicio = performance.now();

  // posições 0 até i - 1 já estão ordenadas; o último elemento fica no lugar sozinho
  for (let i = 0; i < n - 1; i++) {
    let menor = i; // posição do menor elemento encontrado até agora

    // procura o menor elemento entre i + 1 e o final
    for (let j = i + 1; j < n; j++) {
      comparacao++; // conta uma comparação

      if (arr[j] < arr[menor]) { // achou um elemento menor que o menor atual
        menor = j;
      }
    }

    if (menor !== i) { // só troca se o menor não estiver já na posição i
      const temp = arr[i];
      arr[i] = arr[menor];
      arr[menor] = temp;
      movimentacao++; // conta uma troca
    }
  }

  const tempo = performance.now() - inicio; // quanto tempo passou desde o início

  return { arr, comparacao, movimentacao, tempo };
}

// shell sort: insertion sort aplicado a elementos separados por um intervalo (gap) que diminui até 1.
// sequência de gaps usada: n/2, n/4, ..., 1.
function shellSort(arrayOriginal) {
  // preparação
  const arr = arrayOriginal.slice(); // novo vetor cópia para não alterar o original
  const n = arr.length; // guarda o tamanho do vetor arr
  let comparacao = 0;
  let movimentacao = 0;

  // início da medição
  const inicio = performance.now();

  // cada gap faz uma passada de insertion sort sobre elementos distantes gap posições
  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {

    for (let i = gap; i < n; i++) {
      const chave = arr[i]; // elemento a ser inserido na sequência de passo gap
      let j = i - gap; // elemento anterior na mesma sequência

      while (j >= 0) {
        comparacao++; // conta uma comparação

        if (arr[j] > chave) {
          arr[j + gap] = arr[j]; // desloca o elemento maior gap posições para a direita
          movimentacao++; // conta um deslocamento
          j -= gap;
        } else {
          break;
        }
      }

      arr[j + gap] = chave; // coloca a chave na posição correta da sequência
    }
  }

  const tempo = performance.now() - inicio; // quanto tempo passou desde o início

  return { arr, comparacao, movimentacao, tempo };
}

// heap sort: transforma o vetor em um max-heap e remove o maior elemento repetidamente, colocando-o no final.
function heapSort(arrayOriginal) {
  // preparação
  const arr = arrayOriginal.slice(); // novo vetor cópia para não alterar o original
  const n = arr.length; // guarda o tamanho do vetor arr
  let comparacao = 0;
  let movimentacao = 0;

  // início da medição
  const inicio = performance.now();

  // desce o elemento da posição i até o lugar correto, considerando só as primeiras "tamanho" posições
  function peneirar(i, tamanho) {
    while (true) {
      let maior = i; // posição do maior entre o pai e seus dois filhos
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

      if (maior === i) break; // o pai já é maior que os filhos: o heap está correto

      const temp = arr[i];
      arr[i] = arr[maior];
      arr[maior] = temp;
      movimentacao++; // conta uma troca

      i = maior; // continua descendo a partir da posição do filho
    }
  }

  // fase 1: constrói o max-heap, começando pelo último pai
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    peneirar(i, n);
  }

  // fase 2: leva o maior (posição 0) para o final e refaz o heap com um elemento a menos
  for (let fim = n - 1; fim > 0; fim--) {
    const temp = arr[0];
    arr[0] = arr[fim];
    arr[fim] = temp;
    movimentacao++; // conta uma troca

    peneirar(0, fim);
  }

  const tempo = performance.now() - inicio; // quanto tempo passou desde o início

  return { arr, comparacao, movimentacao, tempo };
}

// quick sort: partição de Lomuto, pivô no último elemento.
// só conta como troca quando as duas posições são diferentes.
// em vetor crescente ou decrescente a profundidade da recursão chega perto de n e pode estourar a pilha (RangeError).
function quickSort(arrayOriginal) {
  // preparação
  const arr = arrayOriginal.slice(); // novo vetor cópia para não alterar o original
  const n = arr.length; // guarda o tamanho do vetor arr
  let comparacao = 0;
  let movimentacao = 0;
  let profundidade = 0; // maior nível de recursão atingido

  // início da medição
  const inicio = performance.now();

  // partição de Lomuto: deixa os menores que o pivô à esquerda e devolve a posição final do pivô
  function particionar(baixo, alto) {
    const pivo = arr[alto]; // pivô é o último elemento
    let i = baixo - 1; // última posição da região dos menores que o pivô

    for (let j = baixo; j < alto; j++) {
      comparacao++; // conta uma comparação

      if (arr[j] < pivo) {
        i++;
        if (i !== j) {
          const temp = arr[i];
          arr[i] = arr[j];
          arr[j] = temp;
          movimentacao++; // conta uma troca
        }
      }
    }

    // coloca o pivô logo depois da região dos menores
    i++;
    if (i !== alto) {
      const temp = arr[i];
      arr[i] = arr[alto];
      arr[alto] = temp;
      movimentacao++; // conta uma troca
    }

    return i;
  }

  function ordenar(baixo, alto, nivel) {
    if (nivel > profundidade) profundidade = nivel;
    if (baixo >= alto) return; // 0 ou 1 elemento: já está ordenado

    const p = particionar(baixo, alto);
    ordenar(baixo, p - 1, nivel + 1);
    ordenar(p + 1, alto, nivel + 1);
  }

  ordenar(0, n - 1, 1);

  const tempo = performance.now() - inicio; // quanto tempo passou desde o início

  return { arr, comparacao, movimentacao, tempo, profundidade };
}

// merge sort: divide o vetor ao meio, ordena cada metade e intercala as duas.
// usa um único vetor auxiliar, criado uma vez (sem slice/concat dentro da recursão).
// movimentação = cada elemento gravado de volta em arr durante a intercalação.
function mergeSort(arrayOriginal) {
  // preparação
  const arr = arrayOriginal.slice(); // novo vetor cópia para não alterar o original
  const n = arr.length; // guarda o tamanho do vetor arr
  let comparacao = 0;
  let movimentacao = 0;
  let profundidade = 0; // maior nível de recursão atingido

  // início da medição
  const inicio = performance.now();

  const aux = arr.slice(); // único vetor auxiliar, usado em todas as intercalações

  // intercala arr[esq..meio-1] com arr[meio..dir-1], que já estão ordenados
  function intercalar(esq, meio, dir) {
    // guarda só a metade esquerda no auxiliar; a direita continua em arr
    for (let x = esq; x < meio; x++) {
      aux[x] = arr[x];
    }

    let i = esq; // próximo elemento da metade esquerda (no auxiliar)
    let j = meio; // próximo elemento da metade direita (em arr)
    let k = esq; // posição onde o próximo elemento será gravado

    while (i < meio && j < dir) {
      comparacao++; // conta uma comparação

      if (aux[i] <= arr[j]) { // <= mantém a ordem de elementos iguais
        arr[k] = aux[i];
        i++;
      } else {
        arr[k] = arr[j];
        j++;
      }
      k++;
      movimentacao++; // conta um elemento gravado
    }

    // sobrou parte da esquerda: copia para o final
    while (i < meio) {
      arr[k] = aux[i];
      i++;
      k++;
      movimentacao++;
    }
    // se sobrou parte da direita, ela já está na posição correta
  }

  function ordenar(esq, dir, nivel) { // ordena arr[esq..dir-1]
    if (nivel > profundidade) profundidade = nivel;
    if (dir - esq < 2) return; // 0 ou 1 elemento: já está ordenado

    const meio = Math.floor((esq + dir) / 2);
    ordenar(esq, meio, nivel + 1);
    ordenar(meio, dir, nivel + 1);
    intercalar(esq, meio, dir);
  }

  ordenar(0, n, 1);

  const tempo = performance.now() - inicio; // quanto tempo passou desde o início

  return { arr, comparacao, movimentacao, tempo, profundidade };
}

// liga o id usado na interface (value dos checkboxes) à função do algoritmo
var ALGORITMOS = {
  bubble: bubbleSort,
  insertion: insertionSort,
  selection: selectionSort,
  shell: shellSort,
  heap: heapSort,
  quick: quickSort,
  merge: mergeSort
};
