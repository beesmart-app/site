(function () {
  var botao = document.getElementById('flutuante');
  var topo = document.getElementById('topo-manico');
  var formulario = document.getElementById('testar');
  if (!botao || !topo || !formulario) { return; }

  function naTela(el) {
    var caixa = el.getBoundingClientRect();
    var altura = window.innerHeight || document.documentElement.clientHeight;
    return caixa.bottom > 0 && caixa.top < altura;
  }

  function atualizar() {
    botao.classList.toggle('visivel', !naTela(topo) && !naTela(formulario));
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
  atualizar();
})();
