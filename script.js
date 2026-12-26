const CLASSES = {
  combatente:   { pv: 20, pe: 2, san: 12, gpv: 4, gpe: 2, gsan: 3 },
  especialista: { pv: 16, pe: 3, san: 16, gpv: 3, gpe: 3, gsan: 4 },
  ocultista:    { pv: 12, pe: 4, san: 20, gpv: 2, gpe: 4, gsan: 5 }
};


const NOMES = { agi: "Agilidade", for: "Força", int: "Intelecto", pre: "Presença", vig: "Vigor" };


const GRAUS = [
  { v: 0,  t: "Destreinado" },
  { v: 5,  t: "Treinado" },
  { v: 10, t: "Veterano" },
  { v: 15, t: "Expert" }
];


// [nome, atributo, somente treinado]
const PERICIAS = [
  ["Acrobacia", "agi", false], ["Adestramento", "pre", true], ["Artes", "pre", true],
  ["Atletismo", "for", false], ["Atualidades", "int", false], ["Ciências", "int", true],
  ["Crime", "agi", true], ["Diplomacia", "pre", false], ["Enganação", "pre", false],
  ["Fortitude", "vig", false], ["Furtividade", "agi", false], ["Iniciativa", "agi", false],
  ["Intimidação", "pre", false], ["Intuição", "pre", false], ["Investigação", "int", false],
  ["Luta", "for", false], ["Medicina", "int", true], ["Ocultismo", "int", true],
  ["Percepção", "pre", false], ["Pilotagem", "agi", true], ["Pontaria", "agi", false],
  ["Profissão", "int", true], ["Reflexos", "agi", false], ["Religião", "pre", true],
  ["Sobrevivência", "int", false], ["Tática", "int", true], ["Tecnologia", "int", true],
  ["Vontade", "pre", false]
];


const NEX_PASSOS = [5,10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,99];
let nex = 5;

const nivel = () => (nex === 99 ? 20 : nex / 5);
const maxAttr = () => (nex >= 20 ? 5 : 3);
const pontosExtra = () => 4 + [20, 50, 80, 95].filter(n => nex >= n).length;

const attr = { agi: 1, for: 1, int: 1, pre: 1, vig: 1 };


function restantes() {
  const gastos = Object.values(attr).reduce((s, v) => s + (v - 1), 0);
  return pontosExtra() - gastos;
}


function renderAttrs() {
  const box = document.getElementById("attrs");
  box.innerHTML = "";
  for (const k in attr) {
    const d = document.createElement("div");
    d.className = "attr";
    d.innerHTML = `
      <b>${NOMES[k]}</b>
      <button data-k="${k}" data-d="-1" ${attr[k] <= 1 ? "disabled" : ""}>−</button>
      <span class="val">${attr[k]}</span>
      <button data-k="${k}" data-d="1" ${attr[k] >= maxAttr() || restantes() <= 0 ? "disabled" : ""}>+</button>`;
    box.appendChild(d);
  }
}


function ajustarAtributos() {
  const chaves = Object.keys(attr);
  while (restantes() < 0 || chaves.some(k => attr[k] > maxAttr())) {
    const k = chaves.reduce((a, b) => (attr[b] > attr[a] ? b : a));
    if (attr[k] <= 1) break;
    attr[k]--;
  }
}


function renderPericias() {
  const box = document.getElementById("pericias");
  PERICIAS.forEach(([nome, a, treino], i) => {
    const row = document.createElement("div");
    row.className = "pericia";
    row.innerHTML = `
      <span>${nome}${treino ? "*" : ""} <small>(${a.toUpperCase()})</small></span>
      <select data-i="${i}" class="grau">
        ${GRAUS.map(g => `<option value="${g.v}">${g.t}</option>`).join("")}
      </select>
      <input type="number" data-i="${i}" class="outros" value="0">
      <span class="teste" id="teste-${i}"></span>`;
    box.appendChild(row);
  });
}


function atualizarPericias() {
  PERICIAS.forEach(([nome, a], i) => {
    const grau = Number(document.querySelector(`.grau[data-i="${i}"]`).value);
    const outros = Number(document.querySelector(`.outros[data-i="${i}"]`).value) || 0;
    const bonus = grau + outros;
    const sinal = bonus >= 0 ? "+" : "";
    document.getElementById(`teste-${i}`).textContent = `${attr[a]}d20${sinal}${bonus}`;
  });
}


function calcular() {
  const c = CLASSES[document.getElementById("classe").value];
  const n = nivel() - 1;
  document.getElementById("pv").textContent  = c.pv + attr.vig + n * (c.gpv + attr.vig);
  document.getElementById("pe").textContent  = c.pe + attr.pre + n * (c.gpe + attr.pre);
  document.getElementById("san").textContent = c.san + n * c.gsan;
  const elDefesa = document.getElementById('defesa');
if (elDefesa) elDefesa.textContent = 10 + agi;
  document.getElementById("pontos").textContent = restantes();
}


function atualizar() {
  renderAttrs();
  calcular();
  atualizarPericias();
}


function mudarNex(dir) {
  const i = NEX_PASSOS.indexOf(nex) + dir;
  if (i < 0 || i >= NEX_PASSOS.length) return;
  nex = NEX_PASSOS[i];
  document.getElementById("nex").value = nex;
  document.getElementById("nex-menos").disabled = i === 0;
  document.getElementById("nex-mais").disabled = i === NEX_PASSOS.length - 1;
  ajustarAtributos();
  atualizar();
}


document.getElementById("nex-menos").addEventListener("click", () => mudarNex(-1));
document.getElementById("nex-mais").addEventListener("click", () => mudarNex(1));
document.getElementById("nex-menos").disabled = true;


document.getElementById("attrs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const k = b.dataset.k;
  const d = Number(b.dataset.d);
  if (d > 0 && (attr[k] >= maxAttr() || restantes() <= 0)) return;
  if (d < 0 && attr[k] <= 1) return;
  attr[k] += d;
  atualizar();
});


document.getElementById("pericias").addEventListener("input", atualizarPericias);
document.getElementById("classe").addEventListener("change", calcular);


renderPericias();
atualizar();


const slides = document.getElementById("slides");
const carrossel = document.getElementById("carrossel");
const abas = [...document.querySelectorAll(".aba")];
const slideEls = [...document.querySelectorAll(".slide")];
let atual = 0;


function irPara(i) {
  atual = (i + abas.length) % abas.length;
  slides.style.transform = `translateX(-${atual * 100}%)`;
  abas.forEach((a, n) => a.classList.toggle("ativa", n === atual));
  ajustarAltura();
}


function ajustarAltura() {
  carrossel.style.height = slideEls[atual].offsetHeight + "px";
}


abas.forEach(a => a.addEventListener("click", () => irPara(Number(a.dataset.i))));
document.getElementById("prev").addEventListener("click", () => irPara(atual - 1));
document.getElementById("next").addEventListener("click", () => irPara(atual + 1));


document.addEventListener("keydown", (e) => {
  if (["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName)) return;
  if (e.key === "ArrowLeft") irPara(atual - 1);
  if (e.key === "ArrowRight") irPara(atual + 1);
});


new ResizeObserver(ajustarAltura).observe(slides);
slideEls.forEach(s => new ResizeObserver(ajustarAltura).observe(s));
window.addEventListener("resize", ajustarAltura);


irPara(0);

const COR_PADRAO = "#c0392b";
const botoesCor = [...document.querySelectorAll(".cor")];

function aplicarCor(cor) {
  document.documentElement.style.setProperty("--red", cor);
  botoesCor.forEach(b => b.classList.toggle("ativa", b.dataset.cor === cor));
  localStorage.setItem("corDestaque", cor);
}

botoesCor.forEach(b => b.addEventListener("click", () => aplicarCor(b.dataset.cor)));

aplicarCor(localStorage.getItem("corDestaque") || COR_PADRAO);

document.querySelectorAll('.barra').forEach(barra => {
  const id = barra.dataset.id;
  const atual = barra.querySelector('.atual');
  const maxEl = barra.querySelector('.max');
  const fill = barra.querySelector('.barra-fill');
  let maxAnterior = 0;

  barra.style.setProperty('--cor', barra.dataset.cor);

  const salvo = localStorage.getItem('barra-' + id);
  if (salvo !== null) atual.value = salvo;

  const getMax = () => Math.max(0, parseInt(maxEl.textContent) || 0);

  function atualizar() {
    const max = getMax();
    let a = parseInt(atual.value) || 0;

    if (maxAnterior === 0 && salvo === null) a = max;
    else if (a === maxAnterior && max !== maxAnterior) a = max;

    a = Math.max(0, Math.min(a, max));
    atual.value = a;
    atual.max = max;
    fill.style.height = (max ? a / max * 100 : 0) + '%';
    localStorage.setItem('barra-' + id, a);
    maxAnterior = max;
  }

  barra.querySelector('.menos').addEventListener('click', () => {
    atual.value = (parseInt(atual.value) || 0) - 1;
    atualizar();
  });

  barra.querySelector('.mais').addEventListener('click', () => {
    atual.value = (parseInt(atual.value) || 0) + 1;
    atualizar();
  });

  atual.addEventListener('input', atualizar);

  new MutationObserver(atualizar).observe(maxEl, {
    childList: true,
    characterData: true,
    subtree: true
  });

  atualizar();
});

document.querySelectorAll('.barra').forEach(barra => {
  const id = barra.dataset.id;
  const atual = barra.querySelector('.atual');
  const maxEl = barra.querySelector('.max');
  const fill = barra.querySelector('.barra-fill');
  let maxAnterior = 0;
  let temSalvo = localStorage.getItem('barra-' + id) !== null;

  barra.style.setProperty('--cor', barra.dataset.cor);
  fill.style.background = barra.dataset.cor;

  if (temSalvo) atual.value = localStorage.getItem('barra-' + id);

  const getMax = () => Math.max(0, parseInt(maxEl.textContent) || 0);

  function atualizar() {
    const max = getMax();
    if (max === 0) return;

    let a = parseInt(atual.value) || 0;

    if (!temSalvo) a = max;
    else if (a === maxAnterior && max !== maxAnterior) a = max;

    temSalvo = true;
    a = Math.max(0, Math.min(a, max));
    atual.value = a;
    atual.max = max;
    fill.style.height = (a / max * 100) + '%';
    localStorage.setItem('barra-' + id, a);
    maxAnterior = max;
  }

  barra.querySelector('.menos').addEventListener('click', () => {
    atual.value = (parseInt(atual.value) || 0) - 1;
    atualizar();
  });

  barra.querySelector('.mais').addEventListener('click', () => {
    atual.value = (parseInt(atual.value) || 0) + 1;
    atualizar();
  });

  atual.addEventListener('input', atualizar);

  new MutationObserver(atualizar).observe(maxEl, {
    childList: true,
    characterData: true,
    subtree: true
  });

  atualizar();
});