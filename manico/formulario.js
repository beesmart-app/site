(function () {
  var passo1 = document.getElementById('passo1');
  var passo2 = document.getElementById('passo2');
  var pronto = document.getElementById('pronto');
  if (!passo1 || !passo2 || !pronto) { return; }

  var ENDERECO = passo1.action;
  var TEMPO_LIMITE_MS = 15000;
  var CHAVE = passo1.access_key.value;
  var paineis = Array.from(passo2.querySelectorAll('.painel'));
  var pontos = Array.from(passo2.querySelectorAll('.pontos span'));
  var voltar = document.getElementById('voltar');
  var avancar = document.getElementById('avancar');
  var pular = document.getElementById('pular');
  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var contato = null;
  var atual = 0;

  function avisar(form, texto, tipo) {
    var situacao = form.querySelector('.situacao');
    situacao.textContent = texto;
    situacao.className = 'situacao' + (tipo ? ' ' + tipo : '');
  }

  function emEnvio(botao, ativo) {
    if (ativo) {
      botao.dataset.texto = botao.textContent;
      botao.textContent = 'Enviando…';
    } else if (botao.dataset.texto) {
      botao.textContent = botao.dataset.texto;
    }
    botao.classList.toggle('enviando', ativo);
    botao.disabled = ativo;
  }

  function enviar(dados) {
    return fetch(ENDERECO, {
      method: 'POST',
      signal: window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(TEMPO_LIMITE_MS) : undefined,
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(dados)
    })
      .then(function (resposta) { return resposta.json(); })
      .then(function (json) { if (!json.success) { throw new Error(json.message); } });
  }

  function assunto(nome, whatsapp) { return 'Manicô: ' + nome.trim() + ' · ' + whatsapp.trim(); }

  function trazerCartao() {
    var cartao = document.getElementById('testar');
    var margem = parseFloat(getComputedStyle(cartao).scrollMarginTop) || 0;
    cartao.style.marginBottom = '';
    var abaixo = document.documentElement.scrollHeight - (cartao.getBoundingClientRect().top + window.scrollY);
    var falta = window.innerHeight - abaixo + margem;
    if (falta > 0) { cartao.style.marginBottom = (parseFloat(getComputedStyle(cartao).marginBottom) + falta) + 'px'; }
    var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    cartao.scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth', block: 'start' });
  }

  function primeiroNome(nome) { return (nome || '').trim().split(/\s+/)[0]; }

  function mostrarPainel(indice, focar) {
    var anterior = atual;
    atual = indice;
    paineis.forEach(function (painel, i) {
      painel.hidden = i !== indice;
      painel.classList.remove('entra-direita', 'entra-esquerda');
    });
    if (!reduzido && indice !== anterior) {
      paineis[indice].classList.add(indice > anterior ? 'entra-direita' : 'entra-esquerda');
    }
    pontos.forEach(function (ponto, i) {
      if (i === indice) { ponto.setAttribute('aria-current', 'step'); } else { ponto.removeAttribute('aria-current'); }
    });
    voltar.hidden = indice === 0;
    avancar.textContent = indice === paineis.length - 1 ? 'Enviar' : 'Avançar';
    if (focar) { paineis[indice].querySelector('.so-leitor').focus({ preventScroll: true }); }
  }

  function concluir() {
    var nome = primeiroNome(contato.nome);
    document.getElementById('pronto-titulo').textContent = nome ? 'Pronto, ' + nome + ', você está na lista.' : 'Pronto, você está na lista.';
    document.getElementById('pronto-whatsapp').textContent = contato.whatsapp;
    passo2.hidden = true;
    pronto.hidden = false;
    pronto.focus({ preventScroll: true });
    trazerCartao();
  }

  function respostas() {
    var dados = {};
    new FormData(passo2).forEach(function (valor, campo) {
      valor = String(valor).trim();
      if (!valor) { return; }
      dados[campo] = dados[campo] ? dados[campo] + ', ' + valor : valor;
    });
    return dados;
  }

  passo1.addEventListener('submit', function (evento) {
    evento.preventDefault();
    if (passo1.botcheck.checked) { return; }
    var botao = passo1.querySelector('button[type="submit"]');
    var dados = Object.fromEntries(new FormData(passo1));
    delete dados.botcheck;
    dados.subject = assunto(dados.nome, dados.whatsapp);
    dados.etapa = 'contato';
    emEnvio(botao, true);
    avisar(passo1, 'Enviando…', 'so-leitor');
    enviar(dados)
      .then(function () {
        contato = { nome: dados.nome, whatsapp: dados.whatsapp };
        if (window.medir) { window.medir('generate_lead', { formulario: 'manico' }); }
        avisar(passo1, '');
        passo1.hidden = true;
        document.querySelectorAll('#testar > .chamada, #testar > h2').forEach(function (el) { el.hidden = true; });
        passo2.hidden = false;
        mostrarPainel(0);
        document.getElementById('passo2-titulo').focus({ preventScroll: true });
        trazerCartao();
      })
      .catch(function () {
        avisar(passo1, 'Não foi possível enviar agora. Chame a gente no Instagram @beesmart.app.', 'erro');
      })
      .finally(function () { emEnvio(botao, false); });
  });

  voltar.addEventListener('click', function () {
    if (atual > 0) { mostrarPainel(atual - 1, true); }
  });

  function finalizar() {
    var dados = respostas();
    var quantidade = Object.keys(dados).length;
    if (!quantidade) { concluir(); return; }
    dados.access_key = CHAVE;
    dados.subject = assunto(contato.nome, contato.whatsapp);
    dados.etapa = 'respostas';
    dados.from_name = 'Site Manicô';
    dados.nome = contato.nome;
    dados.whatsapp = contato.whatsapp;
    emEnvio(avancar, true);
    pular.disabled = true;
    avisar(passo2, 'Enviando…', 'so-leitor');
    enviar(dados)
      .then(function () {
        if (window.medir) { window.medir('respostas_enviadas', { quantidade: quantidade }); }
        concluir();
      })
      .catch(function () {
        avisar(passo2, 'Não foi possível enviar as respostas agora. Seu contato já chegou; a gente te chama no WhatsApp.', 'erro');
      })
      .finally(function () { emEnvio(avancar, false); pular.disabled = false; });
  }

  avancar.addEventListener('click', function () {
    if (atual < paineis.length - 1) {
      mostrarPainel(atual + 1, true);
      return;
    }
    finalizar();
  });

  pular.addEventListener('click', finalizar);

  document.getElementById('comecar').addEventListener('click', function () {
    document.getElementById('passo2-intro').hidden = true;
    document.getElementById('passo2-etapas').hidden = false;
    mostrarPainel(0, true);
    trazerCartao();
  });
  document.getElementById('agora-nao').addEventListener('click', concluir);

  var AVANCO_AUTOMATICO_MS = 350;
  passo2.addEventListener('click', function (evento) {
    var opcao = evento.target;
    if (!opcao.matches || !opcao.matches('input[type="radio"]') || evento.detail === 0) { return; }
    var indice = paineis.indexOf(opcao.closest('.painel'));
    if (indice !== atual || atual >= paineis.length - 1) { return; }
    setTimeout(function () { if (atual === indice) { mostrarPainel(indice + 1, true); } }, AVANCO_AUTOMATICO_MS);
  });

  var chamadaTopo = document.querySelector('#topo-manico a.botao');
  if (chamadaTopo) {
    chamadaTopo.addEventListener('click', function () { if (window.medir) { window.medir('cta_clique', { local: 'topo' }); } });
  }
  document.querySelectorAll('a[href*="instagram.com"], a[href*="ig.me"]').forEach(function (link) {
    link.addEventListener('click', function () { if (window.medir) { window.medir('instagram_clique', {}); } });
  });
})();
