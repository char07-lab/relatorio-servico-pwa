const STORAGE_KEY = "amplyware_relatorio_servico_v4";
const TOTAL_ESTUDANTES = 7;
const TOTAL_DIAS = 31;

const listaDiasHorasEl = document.getElementById("listaDiasHoras");
const btnAddDia = document.getElementById("btnAddDia");
const listaEstudantesEl = document.getElementById("listaEstudantes");
const btnAddEstudante = document.getElementById("btnAddEstudante");
const inputData = document.getElementById("dataRelatorio");
const radiosStatus = document.querySelectorAll('input[name="statusServico"]');
const inputHoras = document.getElementById("horasServico");
const inputEstudos = document.getElementById("estudosServico");
const inputObs = document.getElementById("observacoes");

const btnGerar = document.getElementById("btnGerar");
const resultadoRelatorio = document.getElementById("resultadoRelatorio");
const btnLimpar = document.getElementById("btnLimpar");
const btnNuvem = document.getElementById("btnNuvem");
const btnDispositivo = document.getElementById("btnDispositivo");
const btnWhatsapp = document.getElementById("btnWhatsapp");
const btnEmail = document.getElementById("btnEmail");

let quantidadeDiasVisiveis = 1;
let quantidadeEstudantesVisiveis = 1;

function renderizarDiasHoras() {
  if (!listaDiasHorasEl) return;
  listaDiasHorasEl.innerHTML = "";

  for (let dia = 1; dia <= TOTAL_DIAS; dia++) {
    const linha = document.createElement("div");
    linha.className = "dia-linha";
    linha.dataset.dia = String(dia);

    linha.innerHTML = `
      <span class="dia-rotulo">Dia ${dia}</span>
      <div class="dia-hora-grupo">
        <label for="horaDia${dia}" class="dia-hora-label">Horas:</label>
        <input type="number" id="horaDia${dia}" class="campo-input input-hora-dia" min="0" max="99.99" step="0.01">
      </div>
    `;

    listaDiasHorasEl.appendChild(linha);
  }

  atualizarVisibilidadeDias();
}

function atualizarVisibilidadeDias() {
  for (let dia = 1; dia <= TOTAL_DIAS; dia++) {
    const linha = listaDiasHorasEl?.querySelector(`.dia-linha[data-dia="${dia}"]`);
    if (linha) {
      linha.classList.toggle("oculto", dia > quantidadeDiasVisiveis);
    }
  }

  if (btnAddDia) {
    btnAddDia.disabled = quantidadeDiasVisiveis >= TOTAL_DIAS;
    btnAddDia.style.opacity = quantidadeDiasVisiveis >= TOTAL_DIAS ? "0.5" : "1";
  }
}

function revelarProximoDia() {
  if (quantidadeDiasVisiveis < TOTAL_DIAS) {
    quantidadeDiasVisiveis += 1;
    atualizarVisibilidadeDias();

    const novoInput = document.getElementById(`horaDia${quantidadeDiasVisiveis}`);
    novoInput?.focus();
    salvarEstadoLocal();
  }
}

function coletarHorasPorDia() {
  const itens = [];
  for (let dia = 1; dia <= TOTAL_DIAS; dia++) {
    const raw = (document.getElementById(`horaDia${dia}`)?.value || "").trim();
    const valor = raw !== "" ? parseDecimalAteDuasCasas(raw) : NaN;
    itens.push({
      dia,
      raw,
      valor: !Number.isNaN(valor) && valor > 0 ? valor : 0
    });
  }
  return itens;
}

function somarHorasDosDias() {
  const itens = coletarHorasPorDia();
  const soma = itens.reduce((acc, item) => acc + item.valor, 0);
  return Math.round(soma * 100) / 100;
}

function sincronizarSomaHorasNoCampoPrincipal() {
  if (!inputHoras) return;
  const status = obterStatusSelecionado();
  const precisaHoras = exigeHorasPorStatus(status);

  inputHoras.disabled = !precisaHoras;
  if (!precisaHoras) {
    inputHoras.value = "";
    return;
  }

  const totalDias = somarHorasDosDias();
  if (totalDias > 0) {
    inputHoras.value = formatarQuantidadeEstudos(totalDias);
  } else {
    inputHoras.value = "";
  }
}

function renderizarEstudantes() {
  if (!listaEstudantesEl) return;
  listaEstudantesEl.innerHTML = "";

  for (let i = 1; i <= TOTAL_ESTUDANTES; i++) {
    const item = document.createElement("div");
    item.className = "estudante-item";
    item.dataset.index = String(i);

    item.innerHTML = `
      <div class="estudante-topo-linha">
        <label class="estudante-topo" for="estCheck${i}">
          <input type="checkbox" id="estCheck${i}" class="est-check">
          <span>Estudante ${i}</span>
        </label>
        <button type="button" class="btn-limpar-estudante" data-estudante="${i}">Limpar</button>
      </div>
      <div class="estudante-campos">
        <label for="estNome${i}" class="campo-label">Nome:</label>
        <input type="text" id="estNome${i}" class="campo-input est-nome">

        <label for="estOndeParou${i}" class="campo-label">Onde parou:</label>
        <input type="text" id="estOndeParou${i}" class="campo-input est-onde-parou">

        <label for="estObs${i}" class="campo-label">Obs:</label>
        <textarea id="estObs${i}" class="campo-textarea est-obs" rows="2"></textarea>
      </div>
    `;

    listaEstudantesEl.appendChild(item);
  }

  atualizarVisibilidadeEstudantes();
}

function limparEstudanteIndividual(indice) {
  const i = Number(indice);
  if (!i || i < 1 || i > TOTAL_ESTUDANTES) return;

  const checkEl = document.getElementById(`estCheck${i}`);
  const nomeEl = document.getElementById(`estNome${i}`);
  const ondeEl = document.getElementById(`estOndeParou${i}`);
  const obsEl = document.getElementById(`estObs${i}`);

  if (checkEl) checkEl.checked = false;
  if (nomeEl) nomeEl.value = "";
  if (ondeEl) ondeEl.value = "";
  if (obsEl) obsEl.value = "";

  atualizarDestaqueEstudantes();
  salvarEstadoLocal();
}

function atualizarVisibilidadeEstudantes() {
  for (let i = 1; i <= TOTAL_ESTUDANTES; i++) {
    const item = listaEstudantesEl?.querySelector(`.estudante-item[data-index="${i}"]`);
    if (item) {
      item.classList.toggle("oculto", i > quantidadeEstudantesVisiveis);
    }
  }

  if (btnAddEstudante) {
    btnAddEstudante.disabled = quantidadeEstudantesVisiveis >= TOTAL_ESTUDANTES;
    btnAddEstudante.style.opacity = quantidadeEstudantesVisiveis >= TOTAL_ESTUDANTES ? "0.5" : "1";
  }
}

function revelarProximoEstudante() {
  if (quantidadeEstudantesVisiveis < TOTAL_ESTUDANTES) {
    quantidadeEstudantesVisiveis += 1;
    atualizarVisibilidadeEstudantes();

    const novoNome = document.getElementById(`estNome${quantidadeEstudantesVisiveis}`);
    novoNome?.focus();
    salvarEstadoLocal();
  }
}

function obterStatusSelecionado() {
  const marcado = document.querySelector('input[name="statusServico"]:checked');
  return marcado ? marcado.value : "";
}

function exigeHorasPorStatus(status) {
  return status === "Pioneiro Auxiliar" || status === "Regular";
}

function atualizarCampoHorasPorStatus() {
  sincronizarSomaHorasNoCampoPrincipal();
}

function limparPrimeiroBox() {
  if (inputData) inputData.value = "";

  for (let dia = 1; dia <= TOTAL_DIAS; dia++) {
    const elDia = document.getElementById(`horaDia${dia}`);
    if (elDia) elDia.value = "";
  }
  quantidadeDiasVisiveis = 1;
  atualizarVisibilidadeDias();

  radiosStatus.forEach((radio) => {
    radio.checked = false;
  });

  if (inputHoras) {
    inputHoras.value = "";
    inputHoras.disabled = false;
  }

  if (inputEstudos) inputEstudos.value = "";
  if (inputObs) inputObs.value = "";

  atualizarCampoHorasPorStatus();
}

function atualizarDestaqueEstudantes() {
  document.querySelectorAll(".estudante-item").forEach((item) => {
    const check = item.querySelector(".est-check");
    item.classList.toggle("ativo", Boolean(check && check.checked));
  });
}

function formatarDataBR(valorIso) {
  if (!valorIso) return "";
  const partes = valorIso.split("-");
  if (partes.length !== 3) return valorIso;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function obterMesEmQuestao(valorIso) {
  let dataRef;
  if (valorIso && /^\d{4}-\d{2}-\d{2}$/.test(valorIso)) {
    const [ano, mes, dia] = valorIso.split("-").map(Number);
    dataRef = new Date(ano, mes - 1, dia);
  } else {
    dataRef = new Date();
  }

  const nomeMes = dataRef.toLocaleDateString("pt-BR", { month: "long" });
  const anoRef = dataRef.getFullYear();
  const mesCapitalizado = nomeMes.charAt(0).toUpperCase() + nomeMes.slice(1);
  return `${mesCapitalizado} de ${anoRef}`;
}

function parseDecimalAteDuasCasas(valorBruto) {
  if (valorBruto === undefined || valorBruto === null) return NaN;
  const limpo = String(valorBruto).trim().replace(",", ".");
  if (limpo === "") return NaN;
  const num = Number(limpo);
  if (Number.isNaN(num)) return NaN;
  return Math.round(num * 100) / 100;
}

function formatarQuantidadeEstudos(valor) {
  if (Number.isInteger(valor)) {
    return String(valor);
  }
  return String(Number(valor.toFixed(2)));
}

function coletarEstudantes() {
  const lista = [];
  for (let i = 1; i <= TOTAL_ESTUDANTES; i++) {
    const marcado = Boolean(document.getElementById(`estCheck${i}`)?.checked);
    const nome = (document.getElementById(`estNome${i}`)?.value || "").trim();
    const ondeParou = (document.getElementById(`estOndeParou${i}`)?.value || "").trim();
    const obs = (document.getElementById(`estObs${i}`)?.value || "").trim();

    lista.push({
      indice: i,
      marcado,
      nome,
      ondeParou,
      obs
    });
  }
  return lista;
}

function salvarEstadoLocal() {
  const estado = {
    data: inputData?.value || "",
    quantidadeDiasVisiveis,
    horasPorDia: coletarHorasPorDia(),
    status: obterStatusSelecionado(),
    horas: inputHoras?.value || "",
    estudos: inputEstudos?.value || "",
    obs: inputObs?.value || "",
    quantidadeEstudantesVisiveis,
    estudantes: coletarEstudantes(),
    resultado: resultadoRelatorio?.value || ""
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
  } catch (e) {
    // Ignora falhas de armazenamento
  }
}

function carregarEstadoLocal() {
  try {
    const salvo = localStorage.getItem(STORAGE_KEY);
    if (!salvo) return;
    const estado = JSON.parse(salvo);

    if (inputData && estado.data) inputData.value = estado.data;

    let maiorDiaPreenchido = 1;
    if (Array.isArray(estado.horasPorDia)) {
      estado.horasPorDia.forEach((item, idx) => {
        const dia = item.dia || idx + 1;
        if (dia < 1 || dia > TOTAL_DIAS) return;
        const el = document.getElementById(`horaDia${dia}`);
        if (el && item.raw) {
          el.value = item.raw;
          maiorDiaPreenchido = Math.max(maiorDiaPreenchido, dia);
        }
      });
    }

    quantidadeDiasVisiveis = Math.min(
      TOTAL_DIAS,
      Math.max(1, Number(estado.quantidadeDiasVisiveis) || 1, maiorDiaPreenchido)
    );
    atualizarVisibilidadeDias();

    if (estado.status) {
      const radioAlvo = Array.from(radiosStatus).find((r) => r.value === estado.status);
      if (radioAlvo) radioAlvo.checked = true;
    }

    atualizarCampoHorasPorStatus();

    if (inputHoras && !inputHoras.disabled && somarHorasDosDias() === 0 && estado.horas) {
      inputHoras.value = estado.horas;
    }
    if (inputEstudos && estado.estudos) inputEstudos.value = estado.estudos;
    if (inputObs && estado.obs) inputObs.value = estado.obs;

    let maiorEstudantePreenchido = 1;
    if (Array.isArray(estado.estudantes)) {
      estado.estudantes.forEach((est, idx) => {
        const i = est.indice || idx + 1;
        if (i < 1 || i > TOTAL_ESTUDANTES) return;
        const checkEl = document.getElementById(`estCheck${i}`);
        const nomeEl = document.getElementById(`estNome${i}`);
        const ondeEl = document.getElementById(`estOndeParou${i}`);
        const obsEl = document.getElementById(`estObs${i}`);

        if (checkEl) checkEl.checked = Boolean(est.marcado);
        if (nomeEl) nomeEl.value = est.nome || "";
        if (ondeEl) ondeEl.value = est.ondeParou || "";
        if (obsEl) obsEl.value = est.obs || "";

        if (est.marcado || est.nome || est.ondeParou || est.obs) {
          maiorEstudantePreenchido = Math.max(maiorEstudantePreenchido, i);
        }
      });
    }

    quantidadeEstudantesVisiveis = Math.min(
      TOTAL_ESTUDANTES,
      Math.max(1, Number(estado.quantidadeEstudantesVisiveis) || 1, maiorEstudantePreenchido)
    );
    atualizarVisibilidadeEstudantes();
    atualizarDestaqueEstudantes();

    if (resultadoRelatorio && estado.resultado) {
      resultadoRelatorio.value = estado.resultado;
    }
  } catch (e) {
    // Ignora JSON inválido
  }
}

function gerarRelatorio() {
  const dataIso = inputData?.value || "";
  const dataFormatada = formatarDataBR(dataIso);
  const mesEmQuestao = obterMesEmQuestao(dataIso);
  const status = obterStatusSelecionado();
  const precisaHoras = exigeHorasPorStatus(status);

  sincronizarSomaHorasNoCampoPrincipal();

  const horasRaw = (inputHoras?.value || "").trim();
  const estudosRaw = (inputEstudos?.value || "").trim();
  const obs = (inputObs?.value || "").trim();

  if (!status) {
    alert("Selecione uma opção (Relatou, Pioneiro Auxiliar ou Regular).");
    return;
  }

  let horasNum = 0;
  if (precisaHoras) {
    horasNum = parseDecimalAteDuasCasas(horasRaw);
    if (horasRaw === "" || Number.isNaN(horasNum) || horasNum <= 0) {
      alert("Informe as horas (até 2 casas decimais) para Pioneiro Auxiliar ou Regular.");
      inputHoras?.focus();
      return;
    }
  }

  let estudosNum = 0;
  if (estudosRaw !== "") {
    estudosNum = parseDecimalAteDuasCasas(estudosRaw);
    if (Number.isNaN(estudosNum) || estudosNum < 0) {
      alert("Informe um valor válido de estudos (até 2 casas decimais).");
      inputEstudos?.focus();
      return;
    }
  }

  const linhas = [];
  linhas.push(`Mês: ${mesEmQuestao}`);
  if (dataFormatada) linhas.push(`Data: ${dataFormatada}`);
  linhas.push(status);

  if (precisaHoras) {
    linhas.push(`Horas: ${horasNum.toFixed(2)}`);
  }

  if (estudosRaw !== "") {
    linhas.push(`Estudos: ${formatarQuantidadeEstudos(estudosNum)}`);
  }

  if (obs) {
    linhas.push(`Observações: ${obs}`);
  }

  const textoFinal = linhas.join("\n");
  if (resultadoRelatorio) {
    resultadoRelatorio.value = textoFinal;
  }

  limparPrimeiroBox();
  salvarEstadoLocal();
}

function limparTudo() {
  if (resultadoRelatorio) {
    resultadoRelatorio.value = "";
  }
  salvarEstadoLocal();
}

function obterTextoRelatorioOuGerar() {
  let texto = (resultadoRelatorio?.value || "").trim();
  if (!texto) {
    gerarRelatorio();
    texto = (resultadoRelatorio?.value || "").trim();
  }
  return texto;
}

function baixarNoDispositivo() {
  const texto = obterTextoRelatorioOuGerar();
  if (!texto) return;

  const dataArquivo = (inputData?.value || new Date().toISOString().slice(0, 10)).replaceAll("-", "");
  const blob = new Blob([texto], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `relatorio-servico-${dataArquivo}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

async function compartilharNuvem() {
  const texto = obterTextoRelatorioOuGerar();
  if (!texto) return;

  if (navigator.share) {
    try {
      await navigator.share({
        title: "Relatório de Serviço",
        text: texto
      });
      return;
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(texto);
      alert("Relatório copiado para a área de transferência. Cole no seu drive ou nuvem.");
      return;
    } catch (e) {
      // Fallback abaixo
    }
  }

  resultadoRelatorio?.focus();
  resultadoRelatorio?.select();
  alert("Selecione e copie o relatório para salvar na nuvem.");
}

function enviarWhatsapp() {
  const texto = obterTextoRelatorioOuGerar();
  if (!texto) return;
  const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function enviarEmail() {
  const texto = obterTextoRelatorioOuGerar();
  if (!texto) return;
  const mesReferencia = obterMesEmQuestao(inputData?.value || "");
  const assunto = encodeURIComponent(`Relatório de Serviço — ${mesReferencia}`);
  const corpo = encodeURIComponent(texto);
  window.location.href = `mailto:?subject=${assunto}&body=${corpo}`;
}

renderizarDiasHoras();
renderizarEstudantes();

btnAddDia?.addEventListener("click", revelarProximoDia);
btnAddEstudante?.addEventListener("click", revelarProximoEstudante);

listaDiasHorasEl?.addEventListener("input", () => {
  sincronizarSomaHorasNoCampoPrincipal();
  salvarEstadoLocal();
});

radiosStatus.forEach((radio) => {
  radio.addEventListener("change", () => {
    atualizarCampoHorasPorStatus();
    salvarEstadoLocal();
  });
});

[inputData, inputHoras, inputEstudos, inputObs, resultadoRelatorio].forEach((el) => {
  el?.addEventListener("input", salvarEstadoLocal);
});

listaEstudantesEl?.addEventListener("click", (event) => {
  const btn = event.target.closest(".btn-limpar-estudante");
  if (!btn) return;
  limparEstudanteIndividual(btn.dataset.estudante);
});

listaEstudantesEl?.addEventListener("change", () => {
  atualizarDestaqueEstudantes();
  salvarEstadoLocal();
});

listaEstudantesEl?.addEventListener("input", salvarEstadoLocal);

btnGerar?.addEventListener("click", gerarRelatorio);
btnLimpar?.addEventListener("click", limparTudo);
btnDispositivo?.addEventListener("click", baixarNoDispositivo);
btnNuvem?.addEventListener("click", compartilharNuvem);
btnWhatsapp?.addEventListener("click", enviarWhatsapp);
btnEmail?.addEventListener("click", enviarEmail);

carregarEstadoLocal();
atualizarCampoHorasPorStatus();
atualizarDestaqueEstudantes();