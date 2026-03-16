/* =========================
CARREGAR DADOS
========================= */

let corridas = JSON.parse(localStorage.getItem("corridas")) || [];

let despesas = JSON.parse(localStorage.getItem("despesas")) || {
  combustivel: 0,
  operador: 0,
  lavagens: 0,
  manutencao: 0,
};

let graficoGanhos;
let graficoPlataforma;

/* =========================
SALVAR DADOS
========================= */

function salvarDados() {
  localStorage.setItem("corridas", JSON.stringify(corridas));
  localStorage.setItem("despesas", JSON.stringify(despesas));
}

/* =========================
FORMATAR MOEDA
========================= */

function euro(valor) {
  return valor.toLocaleString("pt-PT", {
    style: "currency",
    currency: "EUR",
  });
}

/* =========================
ATUALIZAR DASHBOARD
========================= */

function atualizarDashboard() {
  let total = 0;

  corridas.forEach((c) => {
    total += c.valor;
  });

  document.getElementById("totalCorridas").textContent = corridas.length;

  document.getElementById("ganhosSemana").textContent = euro(total);

  let media = corridas.length ? total / corridas.length : 0;

  document.getElementById("mediaCorrida").textContent = euro(media);

  let horasEstimadas = corridas.length * 0.4;

  let ganhoHora = horasEstimadas ? total / horasEstimadas : 0;

  document.getElementById("ganhoHora").textContent = euro(ganhoHora);

  let totalDespesas =
    despesas.combustivel +
    despesas.operador +
    despesas.lavagens +
    despesas.manutencao;

  document.getElementById("despesasSemana").textContent = euro(totalDespesas);

  document.getElementById("lucroSemana").textContent = euro(
    total - totalDespesas,
  );
}

/* =========================
LISTAR CORRIDAS
========================= */

function renderCorridas() {
  const lista = document.getElementById("listaCorridas");

  lista.innerHTML = "";

  corridas.forEach((corrida, index) => {
    const li = document.createElement("li");

    li.innerHTML = `
${euro(corrida.valor)} | ${corrida.plataforma} | ${corrida.data}
<button onclick="removerCorrida(${index})">Excluir</button>
`;

    lista.appendChild(li);
  });
}

/* =========================
REMOVER CORRIDA
========================= */

function removerCorrida(index) {
  corridas.splice(index, 1);

  salvarDados();

  atualizarTudo();
}

/* =========================
ADICIONAR CORRIDA
========================= */

function adicionarCorrida(e) {
  e.preventDefault();

  const valor = parseFloat(document.getElementById("valorCorrida").value);

  const data = document.getElementById("dataCorrida").value;

  const plataforma = document.getElementById("plataformaCorrida").value;

  corridas.push({
    valor,
    data,
    plataforma,
  });

  salvarDados();

  document.getElementById("formCorrida").reset();

  atualizarTudo();
}

/* =========================
ADICIONAR DESPESA
========================= */

function adicionarDespesa(e) {
  e.preventDefault();

  const tipo = document.getElementById("tipoDespesa").value;

  const valor = parseFloat(document.getElementById("valorDespesa").value);

  despesas[tipo] += valor;

  salvarDados();

  document.getElementById("formDespesa").reset();

  atualizarTudo();
}

/* =========================
RESETAR SEMANA
========================= */

function resetarSemana() {
  corridas = [];

  despesas = {
    combustivel: 0,
    operador: 0,
    lavagens: 0,
    manutencao: 0,
  };

  salvarDados();

  atualizarTudo();
}

/* =========================
GRÁFICO GANHOS
========================= */

function criarGraficoGanhos() {
  const ctx = document.getElementById("graficoGanhos");

  let dias = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sab", "Dom"];

  let valores = [0, 0, 0, 0, 0, 0, 0];

  corridas.forEach((c) => {
    let d = new Date(c.data).getDay();

    let index = d === 0 ? 6 : d - 1;

    valores[index] += c.valor;
  });

  if (graficoGanhos) {
    graficoGanhos.destroy();
  }

  graficoGanhos = new Chart(ctx, {
    type: "bar",

    data: {
      labels: dias,
      datasets: [
        {
          label: "Ganhos €",
          data: valores,
          backgroundColor: "#3498db",
        },
      ],
    },

    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
      },
    },
  });
}

/* =========================
GRÁFICO PLATAFORMA
========================= */

function criarGraficoPlataforma() {
  const ctx = document.getElementById("graficoPlataforma");

  let uber = 0;
  let bolt = 0;

  corridas.forEach((c) => {
    if (c.plataforma === "Uber") uber++;
    if (c.plataforma === "Bolt") bolt++;
  });

  if (graficoPlataforma) {
    graficoPlataforma.destroy();
  }

  graficoPlataforma = new Chart(ctx, {
    type: "pie",

    data: {
      labels: ["Uber", "Bolt"],
      datasets: [
        {
          data: [uber, bolt],
          backgroundColor: ["#000", "#2ecc71"],
        },
      ],
    },

    options: {
      responsive: true,
    },
  });
}

/* =========================
ATUALIZAR TUDO
========================= */

function atualizarTudo() {
  atualizarDashboard();

  renderCorridas();

  criarGraficoGanhos();

  criarGraficoPlataforma();
}

/* =========================
INICIAR APP
========================= */

document.addEventListener("DOMContentLoaded", () => {
  document
    .getElementById("formCorrida")
    .addEventListener("submit", adicionarCorrida);

  document
    .getElementById("formDespesa")
    .addEventListener("submit", adicionarDespesa);

  document
    .getElementById("resetSemana")
    .addEventListener("click", resetarSemana);

  atualizarTudo();
});
