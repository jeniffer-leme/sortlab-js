# SortLab
 
Aplicação web para **comparação experimental de algoritmos de ordenação**, desenvolvida como projeto prático da disciplina ARQORIN (IFSP, Câmpus Araraquara). A aplicação executa os algoritmos sobre vetores de tamanhos e tipos diferentes, mede o desempenho e mostra tabelas e gráficos para conferir se o comportamento observado coincide com as ordens de complexidade estudadas em aula.
 
Tecnologias: HTML, CSS e JavaScript puro. Nenhuma biblioteca externa é usada (os gráficos são desenhados com a API Canvas).
 
## Integrantes
 
- Camilla Correa
- Jeniffer Leme
- Ygor Soares
 
## Como executar
 
O projeto usa **Web Worker**, que não funciona abrindo o `index.html` direto pelo arquivo (`file://`). É preciso um servidor local simples:
 
1. Abra a pasta `sortlab-js` no VS Code.
2. Instale a extensão **Live Server**.
3. Clique com o botão direito em `index.html` e escolha **Open with Live Server**.
 
Se a página for aberta sem servidor, ela mostra uma mensagem de erro pedindo para usar o Live Server.
 
## Estrutura do projeto
 
```
sortlab-js/
├── index.html          Interface (configuração, gráficos e tabela)
├── css/
│   └── styles.css      Estilos
└── js/
    ├── algorithms.js   Os 7 algoritmos de ordenação e a contagem das métricas
    ├── worker.js       Web Worker: mede o tempo, repete execuções curtas e confere a corretude
    ├── motor.js        Comunicação com o worker e critérios de corte
    ├── generator.js    Geração dos vetores de entrada e execução da bateria de testes
    ├── charts.js       Desenho dos gráficos (Canvas)
    └── app.js          Interface, tabela de resultados e eventos
```
 
## Algoritmos implementados
 
Todos foram implementados à mão. Nenhuma função pronta de ordenação é usada nos algoritmos.
 
| Algoritmo | Observações | Melhor caso | Caso médio | Pior caso |
|---|---|---|---|---|
| Bubble Sort | com flag de parada antecipada | O(n) | O(n²) | O(n²) |
| Insertion Sort | | O(n) | O(n²) | O(n²) |
| Selection Sort | | O(n²) | O(n²) | O(n²) |
| Shell Sort | gaps n/2, n/4, ..., 1 | depende dos gaps | depende dos gaps | depende dos gaps |
| Heap Sort | max-heap | O(n log n) | O(n log n) | O(n log n) |
| Quick Sort | partição de Lomuto, pivô no último elemento | O(n log n) | O(n log n) | O(n²) |
| Merge Sort | um único vetor auxiliar, alocado uma vez | O(n log n) | O(n log n) | O(n log n) |
 
O método `sort()` do JavaScript é usado **apenas** em `worker.js`, como verificador de corretude (fora da medição de tempo), conforme permitido no enunciado.
 
## Tipos de entrada
 
| Tipo | Como é gerado |
|---|---|
| Aleatório | valores inteiros aleatórios entre 0 e 99999 (caso médio) |
| Crescente | 0, 1, 2, ..., n-1 (já ordenado) |
| Decrescente | n, n-1, ..., 1 (ordem inversa) |
| Quase ordenado | vetor crescente com cerca de 5% das posições fora do lugar (feito por trocas aleatórias entre duas posições, em número igual a 2,5% de n) |
| Arquivo | números lidos de um arquivo `.txt` |
 
### Entrada por arquivo
 
O arquivo deve conter apenas números, separados por espaço, vírgula, ponto e vírgula ou quebra de linha. Quando um arquivo é carregado, os testes usam os **n primeiros elementos** para cada tamanho da lista informada, e apenas tamanhos menores ou iguais à quantidade de valores do arquivo são aceitos. Com arquivo carregado, o tipo de entrada passa a ser "Arquivo".
 
## Métricas
 
Para cada execução são registrados:
 
- **Tempo (ms)**, medido com `performance.now()`.
- **Comparações**: cada comparação entre dois elementos do vetor conta 1.
- **Movimentações**: cada troca conta 1. Nos algoritmos que não fazem trocas, a contagem segue o movimento equivalente de elementos:
 
| Algoritmo | O que conta como movimentação |
|---|---|
| Bubble, Selection, Heap, Quick | cada troca entre duas posições (no Selection e no Quick, só quando as posições são diferentes) |
| Insertion, Shell | cada deslocamento de um elemento para abrir espaço |
| Merge | cada elemento gravado de volta no vetor durante a intercalação |
 
Por essa diferença, a comparação de movimentações entre famílias de algoritmos deve ser interpretada com cuidado: ela mostra o crescimento de cada um, mas as contagens não representam exatamente o mesmo tipo de operação.
 
## Metodologia de medição
 
- **Cópias idênticas**: para cada combinação de tipo e tamanho é gerado um único vetor base, e cada algoritmo recebe uma cópia dele.
- **A cópia não entra no tempo**: cada algoritmo copia o vetor antes de iniciar o cronômetro.
- **Web Worker**: toda a ordenação roda em segundo plano, sem travar a página, e o botão **Parar** encerra o worker.
- **Aquecimento**: antes da primeira medição de cada algoritmo, ele é executado uma vez em um vetor aleatório de 300 elementos, para o motor do JavaScript otimizar o código.
- **Entradas de tempo curto**: se a primeira execução leva menos de 20 ms, a ordenação é repetida (cada repetição sobre uma cópia nova do mesmo vetor) até somar pelo menos 20 ms, com no mínimo 3 e no máximo 1000 repetições. O tempo registrado é a média. A primeira execução fica de fora dessa média, porque ainda pode estar sem otimização.
- **Corretude**: o resultado de cada algoritmo é comparado com o vetor ordenado por `sort()`. Se algum algoritmo devolver um vetor errado, o teste é interrompido com uma mensagem de erro.
- **Tamanhos**: os tamanhos padrão dobram a cada passo (1000, 2000, 4000, 8000), o que facilita a análise do crescimento. A lista pode ser alterada na tela.
 
## Critérios de corte ("não medido")
 
Alguns algoritmos ficam inviáveis para entradas grandes. Nesses casos a medição é pulada e a tabela mostra **"não medido"**. Os critérios são os seguintes, e os limites podem ser ajustados na seção **Critérios de corte** da interface:
 
| Critério | Valor padrão | Justificativa |
|---|---|---|
| n máximo para os algoritmos O(n²) (Bubble, Insertion e Selection) | 16000 | acima disso o tempo cresce a ponto de travar os testes |
| n máximo do Quick Sort em vetor crescente ou decrescente | 2000 | com pivô fixo no último elemento a recursão chega a profundidade próxima de n, o que pode causar `RangeError: Maximum call stack size exceeded` |
| Tempo da execução anterior (mesmo algoritmo e mesmo tipo) | 10000 ms | se o tamanho anterior já passou desse tempo, os tamanhos maiores seguintes são pulados |
 
Além desses critérios, qualquer `RangeError` (estouro de pilha) durante a ordenação é capturado e a medição também é registrada como "não medido". Isso cobre, por exemplo, o Quick Sort em um arquivo já ordenado ou com muitos valores repetidos.
 
## Gráficos e tabela
 
- **Tempo × n**, **Comparações × n** e **Movimentações × n**: uma curva por algoritmo, para o tipo de entrada escolhido.
- **Comparação entre algoritmos**: gráfico de barras para um n e um tipo de entrada fixos, com a métrica à escolha (tempo, comparações ou movimentações). Algoritmos pulados aparecem como "não medido".
- **Tabela de resultados**: algoritmo, n, tipo de entrada, tempo, comparações e movimentações. Medições puladas aparecem como "não medido".
 
Os resultados ficam na tela até o botão **Limpar resultados** ser usado. Rodar de novo a mesma combinação de algoritmo, n e tipo substitui o resultado anterior.
 
## Cuidados adotados nos algoritmos
 
- Nenhum algoritmo usa `shift`, `splice`, `slice` ou `concat` dentro dos laços (o único `slice` é a cópia inicial do vetor, antes do cronômetro).
- O Merge Sort usa um único vetor auxiliar, criado uma vez por execução.
- O Quick Sort em vetor ordenado tem recursão profunda, e por isso há o limite de tamanho descrito acima.
 
## Licença
 
Distribuído sob a licença MIT. Veja o arquivo `LICENSE`.
 
