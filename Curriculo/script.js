const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ----- Salvar em PDF -----
document.getElementById('botao-pdf').addEventListener('click', () => window.print());

// ----- Revelar os elementos ao rolar -----
const revelador = new IntersectionObserver((itens) => {
  itens.forEach((item) => {
    if (!item.isIntersecting) return;
    item.target.classList.add('visivel');
    revelador.unobserve(item.target);
  });
}, { threshold: 0.1 });
document.querySelectorAll('.revelar').forEach((el) => revelador.observe(el));

// ----- Fundo: rede de pontos conectados que reage ao mouse -----
const tela = document.getElementById('rede');
const ctx = tela.getContext('2d');
const mouse = { x: -999, y: -999 };
const ALCANCE = 130; // distância máxima para ligar dois pontos
let pontos = [];

function montarRede() {
  // No celular a barra do navegador muda a altura; só recria se a largura mudar
  if (tela.width === innerWidth && tela.height >= innerHeight) return;
  tela.width = innerWidth;
  tela.height = innerHeight;
  const quantidade = Math.min(90, Math.round((innerWidth * innerHeight) / 16000));
  pontos = Array.from({ length: quantidade }, () => ({
    x: Math.random() * tela.width,
    y: Math.random() * tela.height,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
  }));
  desenhar();
}

function ligar(a, b) {
  const distancia = Math.hypot(a.x - b.x, a.y - b.y);
  if (distancia > ALCANCE) return;
  ctx.strokeStyle = `rgba(111, 211, 255, ${0.35 * (1 - distancia / ALCANCE)})`;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

function desenhar() {
  ctx.clearRect(0, 0, tela.width, tela.height);
  ctx.fillStyle = 'rgba(160, 225, 255, 0.7)';
  pontos.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
    ctx.fill();
    for (let j = i + 1; j < pontos.length; j++) ligar(p, pontos[j]);
    ligar(p, mouse);
  });
}

function animar() {
  pontos.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0 || p.x > tela.width) p.vx *= -1;
    if (p.y < 0 || p.y > tela.height) p.vy *= -1;
  });
  desenhar();
  requestAnimationFrame(animar);
}

montarRede();
addEventListener('resize', montarRede);
if (!menosMovimento) {
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  requestAnimationFrame(animar);
}
