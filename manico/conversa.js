(function () {
  var ROTEIRO = [
    { tipo: 'cliente', hora: '09:12', texto: 'Oi! Tem horário pra pé e mão no sábado?' },
    { tipo: 'manico', hora: '09:12', texto: 'Oi, Júlia! Aqui é a Manicô, assistente virtual da Paula 💅 No sábado tenho 10h, 14h e 16h30. Qual fica melhor pra você?' },
    { tipo: 'cliente', hora: '09:13', texto: '14h!' },
    { tipo: 'manico', hora: '09:13', texto: 'Prontinho: pé e mão, sábado às 14h, R$ 70. Te lembro na sexta 😊' },
    { tipo: 'dia', texto: 'sexta-feira' },
    { tipo: 'manico', hora: '10:00', texto: 'Oi, Júlia! Passando para lembrar do seu horário de pé e mão amanhã, sábado, às 14:00, no Studio da Paula. Você confirma?' },
    { tipo: 'cliente', hora: '10:04', texto: 'Confirmo' },
    { tipo: 'manico', hora: '10:04', texto: 'Confirmado, Júlia! Te espero amanhã às 14h 💅' }
  ];
  var DIGITANDO_MS = 900;
  var INTERVALO_MS = 1200;
  var REINICIO_MS = 6000;

  var raiz = document.getElementById('conversa');
  if (!raiz) { return; }
  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  raiz.innerHTML =
    '<div class="celular"><div class="tela">' +
    '<div class="status" aria-hidden="true"><span>9:41</span><span class="ilha"></span><span class="icones"><i></i><i></i><i></i><b></b></span></div>' +
    '<div class="celular-topo"><span class="avatar" aria-hidden="true">J</span><div><strong>Júlia</strong><span>online</span></div>' +
    (reduzido ? '' : '<button type="button" class="pausar" aria-pressed="false">Pausar</button>') + '</div>' +
    '<div class="mensagens"></div>' +
    '<div class="digitar" aria-hidden="true"><span>Mensagem</span><i></i></div>' +
    '<span class="indicador" aria-hidden="true"></span>' +
    '</div></div>';
  var mensagens = raiz.querySelector('.mensagens');

  var visivel = false;
  var pausado = false;
  var botaoPausar = raiz.querySelector('button.pausar');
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
    if (visivel && !pausado) { return Promise.resolve(); }
    return new Promise(function (ok) { aoFicarVisivel.push(ok); });
  }

  async function tocar() {
    var minha = ++execucao;
    mensagens.textContent = '';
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
    await esperar(REINICIO_MS);
    await quandoVisivel();
    if (minha === execucao) { tocar(); }
  }

  function mostrarTudo() {
    mensagens.textContent = '';
    mensagens.classList.add('completa');
    ROTEIRO.forEach(function (item) { mensagens.append(criar(item)); });
  }

  if (reduzido) {
    mostrarTudo();
    return;
  }

  function atualizarVisibilidade() {
    var caixa = raiz.getBoundingClientRect();
    var altura = window.innerHeight || document.documentElement.clientHeight;
    var aparente = Math.min(caixa.bottom, altura) - Math.max(caixa.top, 0);
    visivel = caixa.height > 0 && aparente >= caixa.height * 0.4;
    if (visivel && !pausado) {
      if (!comecou) { comecou = true; tocar(); }
      aoFicarVisivel.splice(0).forEach(function (ok) { ok(); });
    }
  }

  botaoPausar.addEventListener('click', function () {
    pausado = !pausado;
    botaoPausar.textContent = pausado ? 'Continuar' : 'Pausar';
    botaoPausar.setAttribute('aria-pressed', String(pausado));
    atualizarVisibilidade();
  });

  window.addEventListener('scroll', atualizarVisibilidade, { passive: true });
  window.addEventListener('resize', atualizarVisibilidade);
  atualizarVisibilidade();
})();
