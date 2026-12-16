(function () {
  var ROTEIRO = [
    { tipo: 'cliente', hora: '09:12', texto: 'Oi! Tem horário pra pé e mão no sábado?' },
    { tipo: 'manico', hora: '09:12', texto: 'Oi, Júlia! Aqui é a Manicô, assistente da Paula 💅 No sábado tenho 10h, 14h e 16h30. Qual fica melhor pra você?' },
    { tipo: 'cliente', hora: '09:13', texto: '14h!' },
    { tipo: 'manico', hora: '09:13', texto: 'Prontinho: pé e mão, sábado às 14h, R$ 70. Te lembro na sexta 😊' },
    { tipo: 'dia', texto: 'sexta-feira' },
    { tipo: 'manico', hora: '18:00', texto: 'Oi, Júlia! Amanhã às 14h tem pé e mão. Confirma?' },
    { tipo: 'cliente', hora: '18:04', texto: 'Confirmo!' },
    { tipo: 'aviso', texto: 'Júlia confirmou sábado às 14h' }
  ];
  var DIGITANDO_MS = 900;
  var INTERVALO_MS = 1200;

  var raiz = document.getElementById('conversa');
  if (!raiz) { return; }
  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  raiz.innerHTML =
    '<div class="celular">' +
    '<div class="celular-topo"><span class="avatar" aria-hidden="true">J</span><div><strong>Júlia</strong><span>online</span></div></div>' +
    '<div class="mensagens"></div>' +
    '</div>' +
    '<button type="button" class="ver-de-novo" id="ver-de-novo" hidden>Ver a conversa de novo</button>';
  var mensagens = raiz.querySelector('.mensagens');
  var verDeNovo = raiz.querySelector('#ver-de-novo');

  var visivel = false;
  var aoFicarVisivel = [];
  var execucao = 0;
  var comecou = false;

  function criar(item) {
    var el = document.createElement('div');
    el.dataset.tipo = item.tipo;
    if (item.tipo === 'dia') {
      el.className = 'dia';
      el.textContent = item.texto;
    } else if (item.tipo === 'aviso') {
      el.className = 'msg aviso';
      var rotulo = document.createElement('span');
      rotulo.className = 'rotulo';
      rotulo.textContent = 'Aviso para você';
      el.append(rotulo, document.createTextNode(item.texto));
    } else {
      el.className = 'msg ' + item.tipo;
      el.append(document.createTextNode(item.texto));
      var hora = document.createElement('span');
      hora.className = 'hora';
      hora.textContent = item.hora;
      if (item.tipo === 'manico') {
        var lido = document.createElement('span');
        lido.className = 'lido';
        lido.setAttribute('aria-hidden', 'true');
        lido.textContent = ' ✓✓';
        hora.append(lido);
      }
      el.append(hora);
    }
    return el;
  }

  function adicionar(item) {
    mensagens.append(criar(item));
    mensagens.scrollTop = mensagens.scrollHeight;
  }

  function esperar(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  function quandoVisivel() {
    if (visivel) { return Promise.resolve(); }
    return new Promise(function (ok) { aoFicarVisivel.push(ok); });
  }

  async function tocar() {
    var minha = ++execucao;
    mensagens.textContent = '';
    verDeNovo.hidden = true;
    for (var i = 0; i < ROTEIRO.length; i++) {
      await quandoVisivel();
      if (minha !== execucao) { return; }
      if (ROTEIRO[i].tipo === 'manico') {
        var digitando = document.createElement('div');
        digitando.className = 'msg manico digitando';
        digitando.setAttribute('aria-hidden', 'true');
        digitando.innerHTML = '<i></i><i></i><i></i>';
        mensagens.append(digitando);
        mensagens.scrollTop = mensagens.scrollHeight;
        await esperar(DIGITANDO_MS);
        digitando.remove();
        if (minha !== execucao) { return; }
      }
      adicionar(ROTEIRO[i]);
      await esperar(INTERVALO_MS);
    }
    if (minha === execucao) { verDeNovo.hidden = false; }
  }

  function mostrarTudo() {
    mensagens.textContent = '';
    mensagens.classList.add('completa');
    ROTEIRO.forEach(function (item) { mensagens.append(criar(item)); });
  }

  verDeNovo.addEventListener('click', function () {
    if (window.medir) { window.medir('ver_conversa_de_novo', {}); }
    tocar();
  });

  if (reduzido) {
    mostrarTudo();
    return;
  }

  function atualizarVisibilidade() {
    var caixa = raiz.getBoundingClientRect();
    var altura = window.innerHeight || document.documentElement.clientHeight;
    var aparente = Math.min(caixa.bottom, altura) - Math.max(caixa.top, 0);
    visivel = caixa.height > 0 && aparente >= caixa.height * 0.4;
    if (visivel) {
      if (!comecou) { comecou = true; tocar(); }
      aoFicarVisivel.splice(0).forEach(function (ok) { ok(); });
    }
  }

  window.addEventListener('scroll', atualizarVisibilidade, { passive: true });
  window.addEventListener('resize', atualizarVisibilidade);
  atualizarVisibilidade();
})();
