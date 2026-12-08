// Gráficos desenhados com a API Canvas (sem bibliotecas).

var MARGEM_ESQ = 62;
var MARGEM_DIR = 16;
var MARGEM_TOPO = 16;
var MARGEM_BASE = 36;
var ALTURA_GRAFICO = 280;

// Ajusta o tamanho do canvas e devolve o contexto para desenhar
function prepararCanvas(canvas) {
  var largura = canvas.parentNode.clientWidth - 16;
  var dpr = window.devicePixelRatio || 1;
  canvas.width = largura * dpr;
  canvas.height = ALTURA_GRAFICO * dpr;
  canvas.style.width = largura + 'px';
  canvas.style.height = ALTURA_GRAFICO + 'px';
  var ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, largura, ALTURA_GRAFICO);
  ctx.font = '12px Arial';
  return ctx;
}

// Arredonda o máximo para um valor "redondo" (1, 2, 5 ou 10 vezes uma potência de 10)
function maximoRedondo(valor) {
  if (valor <= 0) return 1;
  var potencia = Math.pow(10, Math.floor(Math.log10(valor)));
  var f = valor / potencia;
  if (f <= 1) return potencia;
  if (f <= 2) return 2 * potencia;
  if (f <= 5) return 5 * potencia;
  return 10 * potencia;
}

function formatarNumero(v) {
  if (v >= 1000000) return Math.round(v / 10000) / 100 + 'M';
  if (v >= 1000) return Math.round(v / 10) / 100 + 'k';
  return String(Math.round(v * 100) / 100);
}

// Desenha as linhas e os números do eixo Y e o fundo do gráfico
function desenharEixoY(ctx, largura, maximo) {
  var areaAltura = ALTURA_GRAFICO - MARGEM_TOPO - MARGEM_BASE;
  ctx.strokeStyle = '#ddd';
  ctx.fillStyle = '#444';
  ctx.textAlign = 'right';
  for (var i = 0; i <= 5; i++) {
    var valor = maximo * i / 5;
    var y = MARGEM_TOPO + areaAltura - (areaAltura * i / 5);
    ctx.beginPath();
    ctx.moveTo(MARGEM_ESQ, y);
    ctx.lineTo(largura - MARGEM_DIR, y);
    ctx.stroke();
    ctx.fillText(formatarNumero(valor), MARGEM_ESQ - 6, y + 4);
  }
}

function escreverVazio(ctx, largura) {
  ctx.fillStyle = '#888';
  ctx.textAlign = 'center';
  ctx.fillText('Sem dados ainda', largura / 2, ALTURA_GRAFICO / 2);
}

// series = [{ cor: '#f00', pontos: [{x: 1000, y: 3.2}, ...] }, ...]
function desenharLinhas(canvas, series) {
  var ctx = prepararCanvas(canvas);
  var largura = parseInt(canvas.style.width, 10);
  var areaLargura = largura - MARGEM_ESQ - MARGEM_DIR;
  var areaAltura = ALTURA_GRAFICO - MARGEM_TOPO - MARGEM_BASE;

  if (series.length === 0) {
    escreverVazio(ctx, largura);
    return;
  }

  // acha o maior y e os valores de x usados
  var maxY = 0;
  var xs = [];
  for (var i = 0; i < series.length; i++) {
    for (var j = 0; j < series[i].pontos.length; j++) {
      var p = series[i].pontos[j];
      if (p.y > maxY) maxY = p.y;
      if (xs.indexOf(p.x) === -1) xs.push(p.x);
    }
  }
  xs.sort(function (a, b) { return a - b; });
  var minX = xs[0];
  var maxX = xs[xs.length - 1];
  maxY = maximoRedondo(maxY);

  desenharEixoY(ctx, largura, maxY);

  // eixo X: um rótulo para cada n usado
  ctx.fillStyle = '#444';
  ctx.textAlign = 'center';
  for (var k = 0; k < xs.length; k++) {
    ctx.fillText(xs[k], posicaoX(xs[k]), ALTURA_GRAFICO - 12);
  }

  function posicaoX(x) {
    if (maxX === minX) return MARGEM_ESQ + areaLargura / 2;
    return MARGEM_ESQ + (x - minX) / (maxX - minX) * areaLargura;
  }
  function posicaoY(y) {
    return MARGEM_TOPO + areaAltura - (y / maxY) * areaAltura;
  }

  // desenha cada curva
  for (var s = 0; s < series.length; s++) {
    var pontos = series[s].pontos;
    ctx.strokeStyle = series[s].cor;
    ctx.fillStyle = series[s].cor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (var m = 0; m < pontos.length; m++) {
      var px = posicaoX(pontos[m].x);
      var py = posicaoY(pontos[m].y);
      if (m === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    for (var q = 0; q < pontos.length; q++) {
      ctx.beginPath();
      ctx.arc(posicaoX(pontos[q].x), posicaoY(pontos[q].y), 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.lineWidth = 1;
}

// itens = [{ rotulo: 'Bubble', valor: 12.5 (ou null se não medido), cor: '#f00' }, ...]
function desenharBarras(canvas, itens) {
  var ctx = prepararCanvas(canvas);
  var largura = parseInt(canvas.style.width, 10);
  var areaLargura = largura - MARGEM_ESQ - MARGEM_DIR;
  var areaAltura = ALTURA_GRAFICO - MARGEM_TOPO - MARGEM_BASE;

  if (itens.length === 0) {
    escreverVazio(ctx, largura);
    return;
  }

  var maxY = 0;
  for (var i = 0; i < itens.length; i++) {
    if (itens[i].valor !== null && itens[i].valor > maxY) maxY = itens[i].valor;
  }
  maxY = maximoRedondo(maxY);
  desenharEixoY(ctx, largura, maxY);

  var espaco = areaLargura / itens.length;
  var larguraBarra = espaco * 0.6;
  ctx.textAlign = 'center';

  for (var j = 0; j < itens.length; j++) {
    var centro = MARGEM_ESQ + espaco * j + espaco / 2;
    var base = MARGEM_TOPO + areaAltura;

    ctx.fillStyle = '#444';
    ctx.fillText(itens[j].rotulo, centro, ALTURA_GRAFICO - 12);

    if (itens[j].valor === null) {
      ctx.fillStyle = '#a66a00';
      ctx.font = '10px Arial';
      ctx.fillText('não medido', centro, base - 4);
      ctx.font = '12px Arial';
    } else {
      var altura = (itens[j].valor / maxY) * areaAltura;
      ctx.fillStyle = itens[j].cor;
      ctx.fillRect(centro - larguraBarra / 2, base - altura, larguraBarra, altura);
      ctx.fillStyle = '#222';
      ctx.fillText(formatarNumero(itens[j].valor), centro, base - altura - 4);
    }
  }
}
