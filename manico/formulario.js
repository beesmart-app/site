(function () {
  var passo1 = document.getElementById('passo1');
  var passo2 = document.getElementById('passo2');
  var pronto = document.getElementById('pronto');
  if (!passo1 || !passo2 || !pronto) { return; }

  var ENDERECO = passo1.action;
  var FILA = passo1.dataset.fila || '';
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
  var CHAVE_ESTADO = 'manico-cadastro';
  var VALIDADE_ESTADO_MS = 30 * 24 * 60 * 60 * 1000;

  function lerEstado() {
    try {
      var estado = JSON.parse(localStorage.getItem(CHAVE_ESTADO) || 'null');
      if (!estado || !estado.contato || Date.now() - estado.data > VALIDADE_ESTADO_MS) { return null; }
      return estado;
    } catch (erro) {
      return null;
    }
  }

  function salvarEstado(parcial) {
    try {
      var estado = Object.assign(lerEstado() || {}, parcial, { data: Date.now() });
      localStorage.setItem(CHAVE_ESTADO, JSON.stringify(estado));
    } catch (erro) { }
  }

  function apagarEstado() {
    try { localStorage.removeItem(CHAVE_ESTADO); } catch (erro) { }
  }

  function marcadas() {
    var guardadas = {};
    passo2.querySelectorAll('input:checked').forEach(function (campo) {
      (guardadas[campo.name] = guardadas[campo.name] || []).push(campo.value);
    });
    var observacao = passo2.querySelector('[name="observacao"]');
    if (observacao && observacao.value.trim()) { guardadas.observacao = [observacao.value]; }
    return guardadas;
  }

  function restaurarMarcadas(guardadas) {
    Object.keys(guardadas || {}).forEach(function (campo) {
      passo2.querySelectorAll('[name="' + campo + '"]').forEach(function (el) {
        if (el.type === 'radio' || el.type === 'checkbox') { el.checked = guardadas[campo].indexOf(el.value) >= 0; } else { el.value = guardadas[campo][0]; }
      });
    });
  }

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

  function enviarPara(endereco, dados) {
    return fetch(endereco, {
      method: 'POST',
      signal: window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(TEMPO_LIMITE_MS) : undefined,
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(dados)
    })
      .then(function (resposta) { return resposta.json(); })
      .then(function (json) { if (!json.success) { throw new Error(json.message); } });
  }

  function paraAFila(dados) {
    var copia = Object.assign({}, dados);
    delete copia.access_key;
    delete copia.subject;
    delete copia.from_name;
    return copia;
  }

  function enviar(dados) {
    var envios = [enviarPara(ENDERECO, dados)];
    if (FILA) { envios.push(enviarPara(FILA, paraAFila(dados))); }
    return Promise.all(envios.map(function (envio) {
      return envio.then(function () { return true; }, function () { return false; });
    })).then(function (chegou) {
      if (chegou.indexOf(true) < 0) { throw new Error('envio'); }
    });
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

  var AVISO_WHATSAPP = 'Informe o WhatsApp com DDD, por exemplo (11) 91234-5678.';

  function digitosWhatsapp(valor) {
    var digitos = String(valor).replace(/\D/g, '');
    if (digitos.length > 11 && digitos.indexOf('55') === 0) { digitos = digitos.slice(2); }
    return digitos;
  }

  function formatarWhatsapp(digitos) {
    if (!digitos) { return ''; }
    if (digitos.length <= 2) { return '(' + digitos; }
    var resto = digitos.slice(2);
    if (resto.length <= 4) { return '(' + digitos.slice(0, 2) + ') ' + resto; }
    var corte = resto.length > 8 ? 5 : 4;
    return '(' + digitos.slice(0, 2) + ') ' + resto.slice(0, corte) + '-' + resto.slice(corte);
  }

  function whatsappValido(digitos) {
    return (digitos.length === 10 || digitos.length === 11) && digitos[0] !== '0';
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
    if (contato) { salvarEstado({ painel: indice }); }
    avancar.textContent = indice === paineis.length - 1 ? 'Enviar' : 'Avançar';
    if (focar) { paineis[indice].querySelector('.so-leitor').focus({ preventScroll: true }); }
  }

  function mostrarPasso2(etapa) {
    passo1.hidden = true;
    document.querySelectorAll('#testar > .chamada, #testar > h2').forEach(function (el) { el.hidden = true; });
    passo2.hidden = false;
    document.getElementById('passo2-intro').hidden = etapa !== 'anuncio';
    document.getElementById('passo2-etapas').hidden = etapa === 'anuncio';
  }

  function mostrarPronto(retorno) {
    var nome = primeiroNome(contato.nome);
    var titulo = retorno ? 'Você já está na lista' : 'Pronto, você está na lista';
    if (nome) { titulo = retorno ? 'Você já está na lista, ' + nome + '.' : 'Pronto, ' + nome + ', você está na lista.'; } else { titulo += '.'; }
    document.getElementById('pronto-titulo').textContent = titulo;
    document.getElementById('pronto-whatsapp').textContent = contato.whatsapp;
    passo1.hidden = true;
    document.querySelectorAll('#testar > .chamada, #testar > h2').forEach(function (el) { el.hidden = true; });
    passo2.hidden = true;
    pronto.hidden = false;
  }

  function recomecar() {
    apagarEstado();
    contato = null;
    passo1.reset();
    passo2.reset();
    pronto.hidden = true;
    passo2.hidden = true;
    document.getElementById('passo2-intro').hidden = false;
    document.getElementById('passo2-etapas').hidden = true;
    mostrarPainel(0);
    document.querySelectorAll('#testar > .chamada, #testar > h2').forEach(function (el) { el.hidden = false; });
    passo1.hidden = false;
    document.getElementById('f-nome').focus({ preventScroll: true });
    trazerCartao();
  }

  function concluir() {
    salvarEstado({ etapa: 'concluido' });
    mostrarPronto(false);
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

  passo1.whatsapp.addEventListener('input', function () {
    var digitos = digitosWhatsapp(passo1.whatsapp.value).slice(0, 13);
    passo1.whatsapp.value = formatarWhatsapp(digitos.length > 11 ? digitos.slice(0, 11) : digitos);
    passo1.whatsapp.setCustomValidity(!digitos || whatsappValido(digitos) ? '' : AVISO_WHATSAPP);
  });

  passo1.addEventListener('submit', function (evento) {
    evento.preventDefault();
    if (passo1.botcheck.checked) { return; }
    var digitos = digitosWhatsapp(passo1.whatsapp.value);
    if (!whatsappValido(digitos)) {
      passo1.whatsapp.setCustomValidity(AVISO_WHATSAPP);
      passo1.whatsapp.reportValidity();
      return;
    }
    passo1.whatsapp.setCustomValidity('');
    passo1.whatsapp.value = formatarWhatsapp(digitos);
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
        salvarEstado({ contato: contato, etapa: 'anuncio', painel: 0, respostas: {} });
        if (window.medir) { window.medir('generate_lead', { formulario: 'manico' }); }
        avisar(passo1, '');
        mostrarPasso2('anuncio');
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
    salvarEstado({ etapa: 'perguntas' });
    mostrarPasso2('perguntas');
    mostrarPainel(0, true);
    trazerCartao();
  });

  passo2.addEventListener('change', function () { if (contato) { salvarEstado({ respostas: marcadas() }); } });
  passo2.addEventListener('input', function () { if (contato) { salvarEstado({ respostas: marcadas() }); } });
  document.getElementById('refazer').addEventListener('click', recomecar);
  document.getElementById('comecar-de-novo').addEventListener('click', recomecar);

  var guardado = lerEstado();
  if (guardado) {
    contato = guardado.contato;
    if (guardado.etapa === 'concluido') {
      mostrarPronto(true);
    } else {
      restaurarMarcadas(guardado.respostas);
      mostrarPasso2(guardado.etapa === 'perguntas' ? 'perguntas' : 'anuncio');
      mostrarPainel(guardado.etapa === 'perguntas' ? Math.min(guardado.painel || 0, paineis.length - 1) : 0);
    }
  }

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
