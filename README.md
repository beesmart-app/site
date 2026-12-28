# site

Site institucional da BeeSmart, publicado pelo GitHub Pages em https://beesmart.app.

- `/`: página da BeeSmart.
- `/manico/`: só redirecionamentos (desde 28/12/2026) para https://manico.com.br/ (`index.html`, `privacidade.html` e `termos.html`, com meta refresh, link canônico e JS que mantém a consulta e a âncora). A página, a política e os termos da Manicô vivem na pasta `site/` do repositório da Manicô e são publicados com ela; `manico/img/` fica para as prévias de links antigos.
- `/lancheiros/`: Lancheiros (página de apresentação para captar lancheiros; o formulário envia para `https://lancheiros.com.br/api/interesse`, e os interessados aparecem no operador do Lancheiros).
- `img/beesmart-banner.jpg`: banner do Facebook, usado como imagem de compartilhamento.
- `img/lucas-v-rocha.jpg`: foto do fundador com fundo neutro.
- `privacidade.html`: política de privacidade da BeeSmart (site, contatos e projetos de clientes).
- `404.html`: página de erro (caminhos absolutos, servida em qualquer endereço inexistente).
- `img/abelha.png`: abelha do logo com fundo transparente (topo e rodapé); `favicon.png`, `img/apple-touch-icon.png` e `img/icone-512.png`: logo com fundo roxo.

Identidade (do Facebook da BeeSmart): roxo `#683AB7`, amarelo `#FFD920`, branco; Roboto, "bee" em negrito amarelo e "smart" fino itálico branco.

HTML e CSS puros, sem build. O arquivo `CNAME` define o domínio; `.nojekyll` desliga o processamento do Jekyll.
