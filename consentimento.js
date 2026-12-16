(function () {
  var ID_ANALYTICS = 'G-GDW1485N3M';
  var CHAVE = 'beesmart-cookies';
  var VALIDADE_MS = 365 * 24 * 60 * 60 * 1000;

  var script = document.currentScript;
  var politica = (script && script.dataset.politica) || '/privacidade.html';
  var carregado = false;

  window.dataLayer = window.dataLayer || [];

  function lerEscolha() {
    try {
      var guardado = JSON.parse(localStorage.getItem(CHAVE) || 'null');
      if (!guardado || Date.now() - guardado.data > VALIDADE_MS) { return null; }
      return guardado.escolha;
    } catch (erro) {
      return null;
    }
  }

  function guardar(escolha) {
    try { localStorage.setItem(CHAVE, JSON.stringify({ escolha: escolha, data: Date.now() })); } catch (erro) { }
  }

  function carregarAnalytics() {
    if (carregado) { return; }
    carregado = true;
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID_ANALYTICS);
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID_ANALYTICS;
    document.head.appendChild(tag);
  }

  function apagarCookiesDoAnalytics() {
    document.cookie.split(';').forEach(function (par) {
      var nome = par.split('=')[0].trim();
      if (nome === '_ga' || nome.indexOf('_ga_') === 0) {
        document.cookie = nome + '=; Max-Age=0; path=/; domain=' + location.hostname.replace(/^www\./, '.');
        document.cookie = nome + '=; Max-Age=0; path=/';
      }
    });
  }

  window.medir = function (evento, parametros) {
    if (carregado && window.gtag) { window.gtag('event', evento, parametros || {}); }
  };

  var aviso = document.createElement('div');
  aviso.id = 'aviso-cookies';
  aviso.className = 'aviso-cookies';
  aviso.setAttribute('role', 'region');
  aviso.setAttribute('aria-label', 'Aviso de cookies');
  aviso.hidden = true;
  var texto = document.createElement('p');
  texto.append('Usamos cookies do Google Analytics para entender como o site é usado. Só ativamos se você aceitar. ');
  var link = document.createElement('a');
  link.href = politica;
  link.textContent = 'Saiba mais';
  texto.append(link, '.');
  var acoes = document.createElement('div');
  acoes.className = 'aviso-cookies-acoes';
  [['recusado', 'Recusar'], ['aceito', 'Aceitar']].forEach(function (par) {
    var botao = document.createElement('button');
    botao.type = 'button';
    botao.dataset.escolha = par[0];
    botao.textContent = par[1];
    botao.addEventListener('click', function () { escolher(par[0]); });
    acoes.append(botao);
  });
  aviso.append(texto, acoes);

  function mostrarAviso(mostrar) {
    aviso.hidden = !mostrar;
    document.body.classList.toggle('com-aviso-cookies', mostrar);
  }

  function escolher(escolha) {
    var anterior = lerEscolha();
    guardar(escolha);
    mostrarAviso(false);
    if (escolha === 'aceito') {
      carregarAnalytics();
    } else if (anterior === 'aceito') {
      apagarCookiesDoAnalytics();
      location.reload();
    }
  }

  function montar() {
    document.body.append(aviso);
    var escolha = lerEscolha();
    if (escolha === 'aceito') {
      carregarAnalytics();
    } else if (!escolha) {
      mostrarAviso(true);
    }
    document.querySelectorAll('[data-preferencias-cookies]').forEach(function (botao) {
      botao.addEventListener('click', function () {
        mostrarAviso(true);
        aviso.querySelector('button').focus();
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', montar);
  } else {
    montar();
  }
})();
