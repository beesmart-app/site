// Envia o interesse para o servidor do Lancheiros. Sem dependências.
(function () {
  var form = document.getElementById('form-interesse');
  if (!form) return;
  var retorno = form.querySelector('.retorno');
  var botao = form.querySelector('button[type=submit]');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var telefone = String(d.get('telefone') || '').replace(/\D/g, '');
    if (!String(d.get('nome') || '').trim()) { retorno.textContent = 'Diga o seu nome.'; form.nome.focus(); return; }
    if (telefone.length < 10) { retorno.textContent = 'Informe o WhatsApp com DDD.'; form.telefone.focus(); return; }
    botao.disabled = true;
    retorno.textContent = 'Enviando…';
    var corpo = { nome: d.get('nome'), telefone: d.get('telefone'), negocio: d.get('negocio'), tipo: d.get('tipo'), cidade: d.get('cidade'), site: d.get('site'), origem: 'beesmart.app/lancheiros' };
    fetch('https://lancheiros.com.br/api/interesse', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (r) {
        if (!r.ok) throw new Error(r.j && r.j.erro ? r.j.erro : 'Não foi possível enviar.');
        form.reset();
        retorno.textContent = 'Recebido! A gente chama você no WhatsApp em breve.';
        if (window.gtag) window.gtag('event', 'generate_lead', { produto: 'lancheiros' });
      })
      .catch(function (err) { retorno.textContent = err.message + ' Se preferir, escreva para contato@beesmart.app.'; })
      .finally(function () { botao.disabled = false; });
  });
})();
