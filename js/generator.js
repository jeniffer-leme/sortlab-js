// Gera um vetor de tamanho `n` com números inteiros aleatórios
export function gerarAleatorio(n, maxValor = 100000) {
  const vetor = new Array(n);
  for (let i = 0; i < n; i++) {
    vetor[i] = Math.floor(Math.random() * maxValor);
  }
  return vetor;
}

// Gera um vetor já ordenado em ordem crescente
export function gerarCrescente(n) {
  const vetor = new Array(n);
  for (let i = 0; i < n; i++) {
    vetor[i] = i;
  }
  return vetor;
}

// Gera um vetor em ordem decrescente
export function gerarDecrescente(n) {
  const vetor = new Array(n);
  for (let i = 0; i < n; i++) {
    vetor[i] = n - i;
  }
  return vetor;
}

// Gera um vetor quase ordenado: começa crescente e altera cerca de 5% das posições
export function gerarQuaseOrdenado(n, percentualDesordem = 0.05) {
  const vetor = gerarCrescente(n);
  if (n < 2) {
    return vetor;
  }

  // Calcula quantas posições serão perturbadas (~5% de n, pelo menos 1 se n >= 2)
  const qtdAlteracoes = Math.max(1, Math.round(n * percentualDesordem));

  for (let k = 0; k < qtdAlteracoes; k++) {
    const i = Math.floor(Math.random() * n);
    let j = Math.floor(Math.random() * n);
    if (i === j) {
      j = (i + 1) % n;
    }
    const temp = vetor[i];
    vetor[i] = vetor[j];
    vetor[j] = temp;
  }

  return vetor;
}

// Lê o conteúdo de um arquivo .txt via FileReader e retorna um vetor de números
export function lerArquivoTxt(arquivo) {
  return new Promise((resolve, reject) => {
    if (!arquivo) {
      reject(new Error("Nenhum arquivo selecionado."));
      return;
    }

    const leitor = new FileReader();

    leitor.onload = (evento) => {
      const texto = evento.target.result || "";
      // Divide por espaços, vírgulas ou quebras de linha e converte para número
      const numeros = texto
        .split(/[\s,;]+/)
        .map((item) => item.trim())
        .filter((item) => item !== "")
        .map(Number)
        .filter((valor) => !Number.isNaN(valor));

      if (numeros.length === 0) {
        reject(new Error("O arquivo não contém números válidos."));
        return;
      }

      resolve(numeros);
    };

    leitor.onerror = () => {
      reject(new Error("Erro ao ler o arquivo de texto."));
    };

    leitor.readAsText(arquivo);
  });
}

// Extrai os `n` primeiros elementos de um vetor base (útil para arquivos com N valores)
export function recortarPrimeiros(vetorBase, n) {
  if (n > vetorBase.length) {
    throw new Error(
      `O tamanho solicitado (${n}) é maior que o vetor disponível (${vetorBase.length}).`
    );
  }
  return vetorBase.slice(0, n);
}

// Cria uma cópia isolada do vetor (chame fora da medição de tempo do algoritmo)
export function clonarVetor(vetor) {
  return vetor.slice();
}

// Monta a lista de casos de teste combinando tipos de entrada e tamanhos `n`
export function montarCasosDeTeste({
  origem = "gerado", // "gerado" ou "arquivo"
  vetorArquivo = null,
  tipos = ["Aleatório", "Crescente", "Decrescente", "Quase ordenado"],
  tamanhos = [1000, 2000, 4000, 8000]
}) {
  const casos = [];

  for (const n of tamanhos) {
    if (origem === "arquivo") {
      if (!vetorArquivo) {
        throw new Error("Carregue um arquivo .txt antes de montar os casos de teste.");
      }
      const baseRecortada = recortarPrimeiros(vetorArquivo, n);
      casos.push({
        n,
        tipo: "Arquivo (.txt)",
        vetorBase: baseRecortada
      });
    } else {
      for (const tipo of tipos) {
        let vetorBase;
        if (tipo === "Aleatório") {
          vetorBase = gerarAleatorio(n);
        } else if (tipo === "Crescente") {
          vetorBase = gerarCrescente(n);
        } else if (tipo === "Decrescente") {
          vetorBase = gerarDecrescente(n);
        } else if (tipo === "Quase ordenado") {
          vetorBase = gerarQuaseOrdenado(n);
        } else {
          throw new Error(`Tipo de entrada desconhecido: ${tipo}`);
        }

        casos.push({
          n,
          tipo,
          vetorBase
        });
      }
    }
  }

  return casos;
}
