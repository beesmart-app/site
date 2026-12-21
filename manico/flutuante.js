(function () {
  Array.prototype.forEach.call(document.querySelectorAll('a[data-conversar]'), function (link) {
    link.addEventListener('click', function () {
      if (window.medir) { window.medir('cta_clique', { local: 'whatsapp-' + link.getAttribute('data-conversar') }); }
    });
  });

  var barra = document.getElementById('barra-acao');
  var botao = document.getElementById('flutuante');
  var chamadaTopo = document.querySelector('#topo-manico a.botao');
  var formulario = document.getElementById('testar');
  if (!barra || !botao || !chamadaTopo || !formulario) { return; }

  function naTela(el, fracao) {
    var caixa = el.getBoundingClientRect();
    var altura = window.innerHeight || document.documentElement.clientHeight;
    var aparente = Math.min(caixa.bottom, altura) - Math.max(caixa.top, 0);
    return aparente > 0 && aparente >= caixa.height * (fracao || 0);
  }

  function atualizar() {
    var visivel = !naTela(chamadaTopo, 0.5) && !naTela(formulario);
    barra.classList.toggle('visivel', visivel);
    document.body.classList.toggle('com-barra-acao', visivel);
  }

  botao.addEventListener('click', function (evento) {
    evento.preventDefault();
    if (window.medir) { window.medir('cta_clique', { local: 'flutuante' }); }
    var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    formulario.scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth', block: 'start' });
    var nome = document.getElementById('f-nome');
    var passo1 = document.getElementById('passo1');
    if (nome && passo1 && !passo1.hidden) { nome.focus({ preventScroll: true }); }
    history.replaceState(null, '', '#testar');
  });

  window.addEventListener('scroll', atualizar, { passive: true });
  window.addEventListener('resize', atualizar);
  window.addEventListener('load', atualizar);
  atualizar();
})();
