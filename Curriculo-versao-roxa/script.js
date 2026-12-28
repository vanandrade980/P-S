const raiz = document.documentElement;
const topo = document.getElementById('topo');
const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ----- Foto: se img/foto.jpg não existir, mostra o desenho provisório -----
const foto = document.getElementById('foto');
const esconderFoto = () => { foto.hidden = true; foto.style.display = 'none'; };
if (foto.complete && foto.naturalWidth === 0) esconderFoto();
foto.addEventListener('error', esconderFoto);

// ----- Tema claro / escuro -----
document.getElementById('botao-tema').addEventListener('click', () => {
  const escuro = raiz.dataset.tema !== 'escuro';
  if (escuro) raiz.dataset.tema = 'escuro';
  else delete raiz.dataset.tema;
  try { localStorage.setItem('tema', escuro ? 'escuro' : 'claro'); } catch (e) {}
});

// ----- Menu no celular -----
const botaoMenu = document.getElementById('botao-menu');
function abrirMenu(aberto) {
  topo.classList.toggle('aberto', aberto);
  botaoMenu.setAttribute('aria-expanded', aberto);
  botaoMenu.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
}
botaoMenu.addEventListener('click', () => abrirMenu(!topo.classList.contains('aberto')));
document.getElementById('menu').addEventListener('click', () => abrirMenu(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrirMenu(false); });

// ----- Salvar em PDF -----
document.getElementById('botao-pdf').addEventListener('click', () => window.print());

// ----- Revelar os elementos ao rolar -----
const revelador = new IntersectionObserver((itens) => {
  itens.forEach((item) => {
    if (!item.isIntersecting) return;
    item.target.classList.add('visivel');
    revelador.unobserve(item.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll('.revelar').forEach((el) => revelador.observe(el));

// ----- Rolagem: fundo do menu, link ativo e linha do tempo -----
const linhaTempo = document.getElementById('linha-tempo');
const links = [...document.querySelectorAll('.menu a')];
const secoes = links.map((link) => document.querySelector(link.getAttribute('href')));

function aoRolar() {
  topo.classList.toggle('rolou', scrollY > 40);

  const area = linhaTempo.getBoundingClientRect();
  const progresso = (innerHeight * 0.65 - area.top) / area.height;
  linhaTempo.style.setProperty('--progresso', Math.min(1, Math.max(0, progresso)));

  let atual = -1;
  secoes.forEach((secao, i) => { if (secao.getBoundingClientRect().top < innerHeight * 0.4) atual = i; });
  links.forEach((link, i) => link.classList.toggle('ativo', i === atual));
}
addEventListener('scroll', aoRolar, { passive: true });
addEventListener('resize', aoRolar);
aoRolar();

// ----- Efeitos com o mouse -----
if (!menosMovimento && matchMedia('(hover: hover)').matches) {
  const retrato = document.getElementById('retrato');
  document.getElementById('inicio').addEventListener('pointermove', (e) => {
    retrato.style.setProperty('--mx', (e.clientX / innerWidth) * 2 - 1);
    retrato.style.setProperty('--my', (e.clientY / innerHeight) * 2 - 1);
  });

  document.querySelectorAll('.projeto').forEach((cartao) => {
    cartao.addEventListener('pointermove', (e) => {
      const area = cartao.getBoundingClientRect();
      cartao.style.setProperty('--px', `${e.clientX - area.left}px`);
      cartao.style.setProperty('--py', `${e.clientY - area.top}px`);
    });
  });
}
