const CHAVE_STORAGE = "registros_pregacao_v1";

const formRegistro = document.getElementById("form-registro");
const dataRegistroInput = document.getElementById("data-registro");
const horasInput = document.getElementById("horas");
const estudosInput = document.getElementById("estudos");
const revisitaDiaInput = document.getElementById("revisita-dia");
const revisitaHorarioInput = document.getElementById("revisita-horario");
const revisitaAssuntoInput = document.getElementById("revisita-assunto");
const revisitaObsInput = document.getElementById("revisita-obs");

const mesRelatorioInput = document.getElementById("mes-relatorio");
const btnGerarRelatorio = document.getElementById("btn-gerar-relatorio");
const resultadoRelatorio = document.getElementById("resultado-relatorio");
const listaRegistros = document.getElementById("lista-registros");

function inicializarDatas() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  if (!dataRegistroInput.value) {
    dataRegistroInput.value = `${ano}-${mes}-${dia}`;
  }
  if (!mesRelatorioInput.value) {
    mesRelatorioInput.value = `${ano}-${mes}`;
  }
}

function obterRegistros() {
  try {
    const dados = localStorage.getItem(CHAVE_STORAGE);
    return dados ? JSON.parse(dados) : [];
  } catch (erro) {
    console.error("Erro ao ler registros:", erro);
    return [];
  }
}

function salvarRegistros(registros) {
  localStorage.setItem(CHAVE_STORAGE, JSON.stringify(registros));
}

function obterRelatouSelecionado() {
  const selecionado = document.querySelector('input[name="relatou"]:checked');
  return selecionado ? selecionado.value : "Não";
}

function formatarDataBR(dataISO) {
  if (!dataISO || !dataISO.includes("-")) return dataISO || "-";
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

function formatarMesAno(mesISO) {
  if (!mesISO || !mesISO.includes("-")) return mesISO || "-";
  const [ano, mes] = mesISO.split("-");
  return `${mes}-${ano}`;
}

function renderizarRegistros() {
  const registros = obterRegistros();
  listaRegistros.innerHTML = "";

  if (registros.length === 0) {
    listaRegistros.innerHTML = '<li class="item-registro">Nenhum registro salvo ainda.</li>';
    return;
  }

  const ordenados = [...registros].sort((a, b) => b.data.localeCompare(a.data));

  ordenados.forEach((item) => {
    const li = document.createElement("li");
    li.className = "item-registro";

    const temRevisita =
      item.revisita.dia ||
      item.revisita.horario ||
      item.revisita.assunto ||
      item.revisita.obs;

    let detalhesRevisita = "";
    if (temRevisita) {
      detalhesRevisita = `
        <br><strong>Revisita:</strong>
        Dia: ${item.revisita.dia || "-"} |
        Horário: ${item.revisita.horario || "-"} |
        Assunto: ${item.revisita.assunto || "-"}
        ${item.revisita.obs ? `<br><strong>Obs:</strong> ${item.revisita.obs}` : ""}
      `;
    }

    li.innerHTML = `
      <strong>Data:</strong> ${formatarDataBR(item.data)}<br>
      <strong>Horas:</strong> ${item.horas} |
      <strong>Relatou?</strong> ${item.relatou} |
      <strong>Estudos:</strong> ${item.estudos}
      ${detalhesRevisita}
      <br>
      <button type="button" class="btn-excluir" data-id="${item.id}">Excluir</button>
    `;

    listaRegistros.appendChild(li);
  });
}

function gerarRelatorioMensal() {
  const mesSelecionado = mesRelatorioInput.value;
  if (!mesSelecionado) {
    resultadoRelatorio.textContent = "Escolha um Mês-Ano para gerar o relatório.";
    return;
  }

  const mesFormatado = formatarMesAno(mesSelecionado);
  const registros = obterRegistros().filter((item) =>
    item.data && item.data.startsWith(mesSelecionado)
  );

  if (registros.length === 0) {
    resultadoRelatorio.textContent = `Nenhum registro encontrado para ${mesFormatado}.`;
    return;
  }

  let totalHoras = 0;
  let totalEstudos = 0;
  let relatouSim = 0;
  let relatouNao = 0;
  const revisitas = [];

  registros.forEach((item) => {
    totalHoras += Number(item.horas) || 0;
    totalEstudos += Number(item.estudos) || 0;

    if (item.relatou === "Sim") {
      relatouSim += 1;
    } else {
      relatouNao += 1;
    }

    const temRevisita =
      item.revisita.dia ||
      item.revisita.horario ||
      item.revisita.assunto ||
      item.revisita.obs;

    if (temRevisita) {
      revisitas.push(
        `- Dia: ${item.revisita.dia || "-"} | Horário: ${item.revisita.horario || "-"} | Assunto: ${item.revisita.assunto || "-"} | Obs: ${item.revisita.obs || "-"}`
      );
    }
  });

  const horasFormatadas = Number.isInteger(totalHoras)
    ? String(totalHoras)
    : totalHoras.toFixed(2).replace(".", ",");

  const textoRevisitas =
    revisitas.length > 0 ? revisitas.join("\n") : "Nenhuma revisita anotada.";

  resultadoRelatorio.textContent = [
    `Relatório Mensal (${mesFormatado})`,
    `Total de registros: ${registros.length}`,
    `Total de horas: ${horasFormatadas}`,
    `Relatou: Sim (${relatouSim}) | Não (${relatouNao})`,
    `Total de estudos: ${totalEstudos}`,
    `\nRevisitas no período:\n${textoRevisitas}`
  ].join("\n");
}

formRegistro.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const novoRegistro = {
    id: Date.now(),
    data: dataRegistroInput.value,
    horas: parseFloat(horasInput.value) || 0,
    relatou: obterRelatouSelecionado(),
    estudos: parseInt(estudosInput.value, 10) || 0,
    revisita: {
      dia: revisitaDiaInput.value.trim(),
      horario: revisitaHorarioInput.value.trim(),
      assunto: revisitaAssuntoInput.value.trim(),
      obs: revisitaObsInput.value.trim()
    }
  };

  const registros = obterRegistros();
  registros.push(novoRegistro);
  salvarRegistros(registros);

  horasInput.value = "";
  estudosInput.value = "0";
  revisitaDiaInput.value = "";
  revisitaHorarioInput.value = "";
  revisitaAssuntoInput.value = "";
  revisitaObsInput.value = "";
  document.querySelector('input[name="relatou"][value="Sim"]').checked = true;

  renderizarRegistros();
  gerarRelatorioMensal();
});

listaRegistros.addEventListener("click", (evento) => {
  if (evento.target.classList.contains("btn-excluir")) {
    const idParaExcluir = Number(evento.target.dataset.id);
    const atualizados = obterRegistros().filter((item) => item.id !== idParaExcluir);
    salvarRegistros(atualizados);
    renderizarRegistros();
    gerarRelatorioMensal();
  }
});

btnGerarRelatorio.addEventListener("click", gerarRelatorioMensal);

inicializarDatas();
renderizarRegistros();
gerarRelatorioMensal();