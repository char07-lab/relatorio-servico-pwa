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
let memoriaFallback = "";

function gravarStorageSeguro(chave, valor) {
  memoriaFallback = valor;
  try {
    if (window.localStorage) {
      window.localStorage.setItem(chave, valor);
    }
  } catch (e) {
    // Fallback em memória / window.name abaixo
  }
  try {
    window.name = JSON.stringify({ [chave]: valor });
  } catch (e) {
    // Ignora se window.name não puder ser alterado
  }
}

function lerStorageSeguro(chave) {
  try {
    if (window.localStorage) {
      const direto = window.localStorage.getItem(chave);
      if (direto) return direto;
    }
  } catch (e) {
    // Tenta fallback
  }

  try {
    if (window.name) {
      const parsedName = JSON.parse(window.name);
      if (parsedName && typeof parsedName[chave] === "string" && parsedName[chave]) {
        return parsedName[chave];
      }
    }
  } catch (e) {
    // Ignora erro de parse
  }

  return memoriaFallback || "";
}

function criarOpcoesDiaMes(diaSelecionado) {
  let html = "";
  for (let d = 1; d <= TOTAL_DIAS; d++) {
    const selected = d === diaSelecionado ? " selected" : "";
    html += `<option value="${d}"${selected}>Dia ${d}</option>`;
  }
  return html;
}

function parseHorasBase60ParaMinutos(valorBruto) {
  if (valorBruto === undefined || valorBruto === null) return NaN;
  const limpo = String(valorBruto).trim().replace(".", ",").replace(":", ",");
  if (limpo === "" || limpo === "," || limpo === ".") return NaN;

  const partes = limpo.split(",");
  const horasStr = partes[0] === "" ? "0" : partes[0];
  const horas = parseInt(horasStr, 10);
  if (Number.isNaN(horas) || horas < 0) return NaN;

  let minutos = 0;
  if (partes.length > 1 && partes[1] !== "") {
    const minStr = partes[1].padEnd(2, "0").slice(0, 2);
    minutos = parseInt(minStr, 10);
    if (Number.isNaN(minutos) || minutos < 0) return NaN;
  }

  return horas * 60 + minutos;
}

function formatarMinutosBase60(totalMinutos) {
  const horas = Math.floor(totalMinutos / 60);
  const minutos = totalMinutos % 60;
  if (minutos === 0) return String(horas);
  const minFormatado = String(minutos).padStart(2, "0").replace(/0$/, "");
  return `${horas},${minFormatado}`;
}

function formatarMinutosRelatorio(totalMinutos) {
  const horas = Math.floor(totalMinutos / 60);
  const minutos = totalMinutos % 60;
  return `${horas},${String(minutos).padStart(2, "0")}`;
}

function renderizarDiasHoras() {
  if (!listaDiasHorasEl) return;
  listaDiasHorasEl.innerHTML = "";

  for (let slot = 1; slot <= TOTAL_DIAS; slot++) {
    const linha = document.createElement("div");
    linha.className = "dia-linha";
    linha.dataset.slot = String(slot);

    linha.innerHTML = `
      <select id="diaMes${slot}" class="dia-select" aria-label="Dia do mês ${slot}">
        ${criarOpcoesDiaMes(slot)}
      </select>
      <div class="dia-hora-grupo">
        <label for="horaDia${slot}" class="dia-hora-label">Horas</label>
        <input type="text" id="horaDia${slot}" class="campo-input input-hora-dia" inputmode="decimal" maxlength="4" placeholder=" ">
      </div>
      <div class="dia-acoes">
        <button type="button" class="btn-limpar-dia" data-slot="${slot}" title="Limpar horas do dia" aria-label="Limpar horas do dia">✕</button>
        <button type="button" class="btn-excluir-dia" data-slot="${slot}" title="Excluir dia" aria-label="Excluir dia">Excluir</button>
      </div>
    `;

    listaDiasHorasEl.appendChild(linha);
  }

  atualizarVisibilidadeDias();
}

function atualizarVisibilidadeDias() {
  for (let slot = 1; slot <= TOTAL_DIAS; slot++) {
    const linha = listaDiasHorasEl?.querySelector(`.dia-linha[data-slot="${slot}"]`);
    if (linha) {
      linha.classList.toggle("oculto", slot > quantidadeDiasVisiveis);
    }
  }

  if (btnAddDia) {
    btnAddDia.disabled = quantidadeDiasVisiveis >= TOTAL_DIAS;
    btnAddDia.style.opacity = quantidadeDiasVisiveis >= TOTAL_DIAS ? "0.5" : "1";
  }
}

function proximoDiaSugerido() {
  const usados = new Set();
  for (let slot = 1; slot <= quantidadeDiasVisiveis; slot++) {
    const val = Number(document.getElementById(`diaMes${slot}`)?.value);
    if (val) usados.add(val);
  }
  for (let d = 1; d <= TOTAL_DIAS; d++) {
    if (!usados.has(d)) return d;
  }
  return Math.min(quantidadeDiasVisiveis + 1, TOTAL_DIAS);
}

function revelarProximoDia() {
  if (quantidadeDiasVisiveis < TOTAL_DIAS) {
    quantidadeDiasVisiveis += 1;
    const selectNovo = document.getElementById(`diaMes${quantidadeDiasVisiveis}`);
    if (selectNovo) {
      selectNovo.value = String(proximoDiaSugerido());
    }
    atualizarVisibilidadeDias();

    const novoInput = document.getElementById(`horaDia${quantidadeDiasVisiveis}`);
    novoInput?.focus();
    salvarEstadoLocal();
  }
}

function limparLinhaDia(slotAlvo) {
  const idx = Number(slotAlvo);
  if (!idx || idx < 1 || idx > TOTAL_DIAS) return;

  const horaEl = document.getElementById(`horaDia${idx}`);
  if (horaEl) horaEl.value = "";

  sincronizarSomaHorasNoCampoPrincipal();
  salvarEstadoLocal();
}

function excluirLinhaDia(slotAlvo) {
  const idx = Number(slotAlvo);
  if (!idx || idx < 1 || idx > quantidadeDiasVisiveis) return;

  for (let i = idx; i < quantidadeDiasVisiveis; i++) {
    const selAtual = document.getElementById(`diaMes${i}`);
    const selProx = document.getElementById(`diaMes${i + 1}`);
    const horaAtual = document.getElementById(`horaDia${i}`);
    const horaProx = document.getElementById(`horaDia${i + 1}`);

    if (selAtual && selProx) selAtual.value = selProx.value;
    if (horaAtual && horaProx) horaAtual.value = horaProx.value;
  }

  const ultimoSelect = document.getElementById(`diaMes${quantidadeDiasVisiveis}`);
  const ultimoHora = document.getElementById(`horaDia${quantidadeDiasVisiveis}`);
  if (ultimoSelect) ultimoSelect.value = String(Math.min(quantidadeDiasVisiveis, TOTAL_DIAS));
  if (ultimoHora) ultimoHora.value = "";

  if (quantidadeDiasVisiveis > 1) {
    quantidadeDiasVisiveis -= 1;
  } else {
    if (ultimoSelect) ultimoSelect.value = "1";
    if (ultimoHora) ultimoHora.value = "";
  }

  atualizarVisibilidadeDias();
  sincronizarSomaHorasNoCampoPrincipal();
  salvarEstadoLocal();
}

function coletarHorasPorDia() {
  const itens = [];
  for (let slot = 1; slot <= TOTAL_DIAS; slot++) {
    const diaMes = Number(document.getElementById(`diaMes${slot}`)?.value) || slot;
    const raw = (document.getElementById(`horaDia${slot}`)?.value || "").trim();
    const minutos = raw !== "" ? parseHorasBase60ParaMinutos(raw) : NaN;
    const minutosValidos = !Number.isNaN(minutos) && minutos > 0 ? minutos : 0;

    itens.push({
      slot,
      dia: diaMes,
      raw,
      minutos: minutosValidos
    });
  }
  return itens;
}

function somarMinutosDosDias() {
  const itens = coletarHorasPorDia();
  return itens.reduce((acc, item) => acc + item.minutos, 0);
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

  const totalMinutosDias = somarMinutosDosDias();
  if (totalMinutosDias > 0) {
    inputHoras.value = formatarMinutosBase60(totalMinutosDias);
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
        <input type="text" id="estNome${i}" class="campo-input est-nome" placeholder=" ">

        <label for="estOndeParou${i}" class="campo-label">Onde parou:</label>
        <input type="text" id="estOndeParou${i}" class="campo-input est-onde-parou" placeholder=" ">

        <label for="estObs${i}" class="campo-label">Obs:</label>
        <textarea id="estObs${i}" class="campo-textarea est-obs" rows="2" placeholder=" "></textarea>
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
  return status === "Pioneiro Auxiliar" || status === "Pioneiro Regular";
}

function atualizarCampoHorasPorStatus() {
  sincronizarSomaHorasNoCampoPrincipal();
}

function limparPrimeiroBox() {
  if (inputData) inputData.value = "";

  for (let slot = 1; slot <= TOTAL_DIAS; slot++) {
    const elDia = document.getElementById(`horaDia${slot}`);
    const elSel = document.getElementById(`diaMes${slot}`);
    if (elDia) elDia.value = "";
    if (elSel) elSel.value = String(slot);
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

  gravarStorageSeguro(STORAGE_KEY, JSON.stringify(estado));
}

function carregarEstadoLocal() {
  try {
    const salvo = lerStorageSeguro(STORAGE_KEY);
    if (!salvo) return;
    const estado = JSON.parse(salvo);

    if (inputData && estado.data) inputData.value = estado.data;

    let maiorSlotPreenchido = 1;
    if (Array.isArray(estado.horasPorDia)) {
      estado.horasPorDia.forEach((item, idx) => {
        const slot = item.slot || idx + 1;
        if (slot < 1 || slot > TOTAL_DIAS) return;
        const elSel = document.getElementById(`diaMes${slot}`);
        const elHora = document.getElementById(`horaDia${slot}`);

        if (elSel && item.dia) {
          elSel.value = String(item.dia);
        }
        if (elHora && item.raw) {
          elHora.value = item.raw;
          maiorSlotPreenchido = Math.max(maiorSlotPreenchido, slot);
        }
      });
    }

    quantidadeDiasVisiveis = Math.min(
      TOTAL_DIAS,
      Math.max(1, Number(estado.quantidadeDiasVisiveis) || 1, maiorSlotPreenchido)
    );
    atualizarVisibilidadeDias();

    if (estado.status) {
      const statusNormalizado = estado.status === "Regular" ? "Pioneiro Regular" : estado.status;
      const radioAlvo = Array.from(radiosStatus).find((r) => r.value === statusNormalizado);
      if (radioAlvo) radioAlvo.checked = true;
    }

    atualizarCampoHorasPorStatus();

    if (inputHoras && !inputHoras.disabled && somarMinutosDosDias() === 0 && estado.horas) {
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
    alert("Selecione uma opção (Relatou, Pioneiro Auxiliar ou Pioneiro Regular).");
    return;
  }

  let totalMinutos = 0;
  if (precisaHoras) {
    const somaDiasMin = somarMinutosDosDias();
    if (somaDiasMin > 0) {
      totalMinutos = somaDiasMin;
    } else {
      totalMinutos = parseHorasBase60ParaMinutos(horasRaw);
    }

    if (horasRaw === "" || Number.isNaN(totalMinutos) || totalMinutos <= 0) {
      alert("Informe as horas (ex.: 1,30 para 1h30) para Pioneiro Auxiliar ou Pioneiro Regular.");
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
    linhas.push(`Horas: ${formatarMinutosRelatorio(totalMinutos)}`);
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

listaDiasHorasEl?.addEventListener("click", (event) => {
  const btnLimparDia = event.target.closest(".btn-limpar-dia");
  if (btnLimparDia) {
    limparLinhaDia(btnLimparDia.dataset.slot);
    return;
  }

  const btnExcluirDia = event.target.closest(".btn-excluir-dia");
  if (btnExcluirDia) {
    excluirLinhaDia(btnExcluirDia.dataset.slot);
  }
});

listaDiasHorasEl?.addEventListener("input", () => {
  sincronizarSomaHorasNoCampoPrincipal();
  salvarEstadoLocal();
});

listaDiasHorasEl?.addEventListener("change", salvarEstadoLocal);

radiosStatus.forEach((radio) => {
  radio.addEventListener("change", () => {
    atualizarCampoHorasPorStatus();
    salvarEstadoLocal();
  });
});

[inputData, inputHoras, inputEstudos, inputObs, resultadoRelatorio].forEach((el) => {
  el?.addEventListener("input", salvarEstadoLocal);
  el?.addEventListener("change", salvarEstadoLocal);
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

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    salvarEstadoLocal();
  }
});

window.addEventListener("pagehide", salvarEstadoLocal);

btnGerar?.addEventListener("click", gerarRelatorio);
btnLimpar?.addEventListener("click", limparTudo);
btnDispositivo?.addEventListener("click", baixarNoDispositivo);
btnNuvem?.addEventListener("click", compartilharNuvem);
btnWhatsapp?.addEventListener("click", enviarWhatsapp);
btnEmail?.addEventListener("click", enviarEmail);

carregarEstadoLocal();
atualizarCampoHorasPorStatus();
atualizarDestaqueEstudantes();