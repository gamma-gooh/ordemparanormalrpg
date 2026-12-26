const CATALOGO = {
  habilidades: [
    ["Ataque Poderoso", "Gasta PE para somar dano extra em um ataque corpo a corpo."],
    ["Ataque Especial", "Gasta PE para melhorar o teste de ataque ou o dano."],
    ["Eclético", "Gasta PE para usar uma perícia como se fosse treinada."],
    ["Perito", "Gasta PE para somar um dado extra em um teste de perícia escolhida."],
    ["Escolhido pelo Outro Lado", "Você aprende rituais de 1º círculo."],
    ["Saque Rápido", "Permite sacar armas e itens como ação livre."],
    ["Recuperação Avançada", "Melhora a recuperação de vida ao descansar."],
    ["Abraçar a Dor", "Usa uma reação e PE para reduzir dano não paranormal."],
    ["Absorver Agonia", "Ganha recurso ao derrubar inimigos com um ritual."]
  ],
  rituais: [
    ["Amaldiçoar Arma", "A arma causa mais dano."],
    ["Compreensão Paranormal", "Você entende qualquer linguagem escrita ou falada."],
    ["Enfeitiçar", "O alvo passa a tratar você de forma prestativa."],
    ["Perturbação", "Força o alvo a obedecer a uma ordem."],
    ["Tecer Ilusão", "Cria uma ilusão visual ou sonora."],
    ["Terceiro Olho", "Você enxerga manifestações paranormais."],
    ["Consumir Manancial", "Drena a vida de seres próximos e dá PV temporários."],
    ["Cinerária", "Uma névoa fortalece rituais dentro da área."],
    ["Ouvir os Sussurros", "Você se comunica com vozes do Outro Lado para obter informações."]
  ],
  inventario: [
    ["Pistola", "Arma de fogo leve de uso comum."],
    ["Faca", "Arma branca leve e fácil de esconder."],
    ["Munição", "Reserva de projéteis para armas de fogo."],
    ["Colete", "Proteção leve contra dano físico."],
    ["Kit médico", "Material para primeiros socorros."],
    ["Lanterna", "Fonte de luz portátil."],
    ["Mochila", "Aumenta o espaço para carregar itens."],
    ["Granada", "Explosivo de arremesso."],
    ["Item amaldiçoado", "Objeto com poder paranormal e efeito próprio."]
  ]
};

document.querySelectorAll(".lista").forEach(lista => {
  const id = lista.dataset.id;
  const chave = "lista-" + id;
  const box = lista.querySelector(".itens");
  const btnAdd = lista.querySelector(".btn-add");
  const opcoes = CATALOGO[id] || [];

  function salvarLista() {
    const dados = [...box.querySelectorAll(".item")].map(it => ({
      nome: it.querySelector(".item-nome").value,
      desc: it.querySelector(".item-desc").value
    }));
    localStorage.setItem(chave, JSON.stringify(dados));
  }

  function criarItem(nome = "", desc = "") {
    const it = document.createElement("div");
    it.className = "item";
    it.innerHTML = `
      <div class="item-topo">
        <input class="item-nome" type="text" placeholder="Nome">
        <button class="item-del" type="button" title="Remover">✕</button>
      </div>
      <textarea class="item-desc" rows="2" placeholder="Descrição"></textarea>`;
    it.querySelector(".item-nome").value = nome;
    it.querySelector(".item-desc").value = desc;
    it.querySelector(".item-del").addEventListener("click", () => {
      it.remove();
      salvarLista();
    });
    it.addEventListener("input", salvarLista);
    box.appendChild(it);
    return it;
  }

  const painel = document.createElement("div");
  painel.className = "catalogo";
  painel.hidden = true;
  painel.innerHTML = `
    <input type="text" class="cat-busca" placeholder="Buscar pré-definidos...">
    <div class="cat-lista"></div>`;
  btnAdd.before(painel);

  const busca = painel.querySelector(".cat-busca");
  const catLista = painel.querySelector(".cat-lista");

  function montarOpcoes(filtro = "") {
    const f = filtro.trim().toLowerCase();
    catLista.innerHTML = "";

    const branco = document.createElement("button");
    branco.type = "button";
    branco.className = "cat-op cat-branco";
    branco.innerHTML = "<b>+ Em branco</b><small>Criar um item personalizado</small>";
    branco.addEventListener("click", () => escolher("", ""));
    catLista.appendChild(branco);

    opcoes
      .filter(([nome, desc]) => (nome + " " + desc).toLowerCase().includes(f))
      .forEach(([nome, desc]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "cat-op";
        const t = document.createElement("b");
        t.textContent = nome;
        const s = document.createElement("small");
        s.textContent = desc;
        b.append(t, s);
        b.addEventListener("click", () => escolher(nome, desc));
        catLista.appendChild(b);
      });
  }

  function escolher(nome, desc) {
    const it = criarItem(nome, desc);
    salvarLista();
    fechar();
    it.querySelector(nome ? ".item-desc" : ".item-nome").focus({ preventScroll: true });
    it.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function abrir() {
    busca.value = "";
    montarOpcoes();
    painel.hidden = false;
    btnAdd.textContent = "Cancelar";
    busca.focus({ preventScroll: true });
  }

  function fechar() {
    painel.hidden = true;
    btnAdd.textContent = "+ Adicionar";
  }

  busca.addEventListener("input", () => montarOpcoes(busca.value));
  btnAdd.addEventListener("click", () => (painel.hidden ? abrir() : fechar()));

  let salvos = [];
  try { salvos = JSON.parse(localStorage.getItem(chave) || "[]"); } catch {}
  salvos.forEach(d => criarItem(d.nome, d.desc));
});