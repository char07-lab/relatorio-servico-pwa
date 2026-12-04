const STORAGE_KEY = "relatorio_servico_pwa_dados_v7";
const MAX_ESTUDANTES = 7;

const els = {
  mesReferencia: document.getElementById("mesReferencia"),
  mesFormatadoDisplay: document.getElementById("mesFormatadoDisplay"),
  dataRegistro: document.getElementById("dataRegistro"),
  horas: document.getElementById("horas"),
  estudosQtd: document.getElementById("estudosQtd"),
  revisitaDia: document.getElementById("revisitaDia"),
  revisitaObs: document.getElementById("revisitaObs"),
  listaEstudantes: document.getElementById("listaEstudantes"),
  contadorEstudantes: document.getElementById("contadorEstudantes"),
  btnAdicionarEstudante: document.getElementById("btnAdicionarEstudante"),
  btnGerarRelatorio: document.getElementById("btnGerarRelatorio"),
  btnLimparRelatorio: document.getElementById("btnLimparRelatorio"),
  btnBaixarNuvem: document.getElementById("btnBaixarNuvem"),
  btnBaixarDispositivo: document.getElementById("btnBaixarDispositivo"),
  btnWhatsApp: document.getElementById("btnWhatsApp"),
  btnEmail: document.getElementById("btnEmail"),
  saidaRelatorio: document.getElementById("saidaRelatorio"),
  statusMsg: document.getElementById("statusMsg")
};

let estado = {
  mesReferencia: "",
  dataRegistro: "",
  horas: "",
  relatou: "Sim",
  pioneiroAux: "Não",
  pioneiroReg: "Não",
  estudosQtd: 0,
  revisitaDia: "",
  revisitaObs: "",
  estudantes: []
};

function obterMesAtualISO() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  return `${ano}-${mes}`;
}

function obterHojeISO() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function capitalizarPrimeira(palavra) {
  const limpa = String(palavra || "").trim().toLowerCase();
  if (!limpa) return "";
  return limpa.charAt(0).toUpperCase() + limpa.slice(1);
}

function formatarMesInicialMaiuscula(valorMes) {
  if (!valorMes) return "Mês não informado";
  const partes = String(valorMes).split("-");
  if (partes.length !== 2) {
    return capitalizarPrimeira(valorMes);
  }
  const ano = Number(partes[0]);
  const mesIndex = Number(partes[1]) - 1;
  if (Number.isNaN(ano) || Number.isNaN(mesIndex) || mesIndex < 0 || mesIndex > 11) {
    return capitalizarPrimeira(valorMes);
  }
  const data = new Date(ano, mesIndex, 1);
  const nomeMes = data.toLocaleDateString("pt-BR", { month: "long" });
  return `${capitalizarPrimeira(nomeMes)}/${ano}`;
}

function atualizarDisplayMes() {
  if (els.mesFormatadoDisplay) {
    els.mesFormatadoDisplay.textContent = `Mês selecionado: ${formatarMesInicialMaiuscula(els.mesReferencia.value)}`;
  }
}

function lerRadio(nome) {
  const selecionado = document.querySelector(`input[name="${nome}"]:checked`);
  return selecionado ? selecionado.value : "Não";
}

function definirRadio(nome, valor) {
  const radio = document.querySelector(`input[name="${nome}"][value="${valor}"]`);
  if (radio) radio.checked = true;
}

function garantirEscolhaUnica(grupoAlterado) {
  const relatouVal = lerRadio("relatou");
  const auxVal = lerRadio("pioneiroAux");
  const regVal = lerRadio("pioneiroReg");

  if (grupoAlterado === "pioneiroAux" && auxVal === "Sim") {
    definirRadio("pioneiroReg", "Não");
    definirRadio("relatou", "Não");
  } else if (grupoAlterado === "pioneiroReg" && regVal === "Sim") {
    definirRadio("pioneiroAux", "Não");
    definirRadio("relatou", "Não");
  } else if (grupoAlterado === "relatou" && relatouVal === "Sim") {
    definirRadio("pioneiroAux", "Não");
    definirRadio("pioneiroReg", "Não");
  } else {
    // Se nenhuma das três estiver como "Sim", garante que pelo menos uma fique coerente
    const finalAux = lerRadio("pioneiroAux");
    const finalReg = lerRadio("pioneiroReg");
    const finalRel = lerRadio("relatou");
    if (finalAux !== "Sim" && finalReg !== "Sim" && finalRel !== "Sim") {
      definirRadio("relatou", "Sim");
    }
  }
}

function salvarEstado() {
  estado.mesReferencia = els.mesReferencia.value || obterMesAtualISO();
  estado.dataRegistro = els.dataRegistro.value || obterHojeISO();
  estado.horas = els.horas.value;
  estado.relatou = lerRadio("relatou");
  estado.pioneiroAux = lerRadio("pioneiroAux");
  estado.pioneiroReg = lerRadio("pioneiroReg");

  let qtd = Number(els.estudosQtd.value || 0);
  if (qtd < 0) qtd = 0;
  if (qtd > 99) qtd = 99;
  els.estudosQtd.value = qtd;
  estado.estudosQtd = qtd;

  estado.revisitaDia = els.revisitaDia.value;
  estado.revisitaObs = els.revisitaObs.value;

  atualizarDisplayMes();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
}

function renderizarEstudantes() {
  els.listaEstudantes.innerHTML = "";
  const total = estado.estudantes.length;
  els.contadorEstudantes.textContent = `${total} de ${MAX_ESTUDANTES} estudantes adicionados`;
  els.btnAdicionarEstudante.disabled = total >= MAX_ESTUDANTES;

  estado.estudantes.forEach((est, idx) => {
    const caixa = document.createElement("div");
    caixa.className = "estudante-item";

    caixa.innerHTML = `
      <div class="estudante-topo">
        <strong>Estudante ${idx + 1}</strong>
        <button type="button" class="btn btn-remover" data-index="${idx}">Remover</button>
      </div>
      <label for="est-nome-${idx}">Nome:</label>
      <input type="text" id="est-nome-${idx}" value="${escaparHTML(est.nome)}" placeholder="Nome do estudante" />

      <label for="est-parou-${idx}">Onde Parou:</label>
      <input type="text" id="est-parou-${idx}" value="${escaparHTML(est.ondeParou)}" placeholder="Ex.: Capítulo 4, parágrafo 6" />

      <label for="est-obs-${idx}">Obs:</label>
      <textarea id="est-obs-${idx}" placeholder="Observações...">${escaparHTML(est.obs)}</textarea>
    `;

    const inputNome = caixa.querySelector(`#est-nome-${idx}`);
    const inputParou = caixa.querySelector(`#est-parou-${idx}`);
    const inputObs = caixa.querySelector(`#est-obs-${idx}`);
    const btnRemover = caixa.querySelector(".btn-remover");

    inputNome.addEventListener("input", (e) => {
      estado.estudantes[idx].nome = e.target.value;
      salvarEstado();
    });

    inputParou.addEventListener("input", (e) => {
      estado.estudantes[idx].ondeParou = e.target.value;
      salvarEstado();
    });

    inputObs.addEventListener("input", (e) => {
      estado.estudantes[idx].obs = e.target.value;
      salvarEstado();
    });

    btnRemover.addEventListener("click", () => {
      estado.estudantes.splice(idx, 1);
      renderizarEstudantes();
      salvarEstado();
    });

    els.listaEstudantes.appendChild(caixa);
  });
}

function escaparHTML(texto) {
  return String(texto || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function adicionarEstudante() {
  if (estado.estudantes.length >= MAX_ESTUDANTES) {
    els.statusMsg.textContent = `Limite máximo de ${MAX_ESTUDANTES} estudantes atingido.`;
    return;
  }
  estado.estudantes.push({ nome: "", ondeParou: "", obs: "" });
  renderizarEstudantes();
  salvarEstado();
}

function montarTextoRelatorio() {
  salvarEstado();

  const mesTexto = formatarMesInicialMaiuscula(estado.mesReferencia);
  const horasTexto = estado.horas ? String(estado.horas) : "";
  const estudosTexto = estado.estudosQtd > 0 ? String(estado.estudosQtd) : "";

  const ehPioneiroAux = estado.pioneiroAux === "Sim";
  const ehPioneiroReg = estado.pioneiroReg === "Sim";
  const ehAlgumPioneiro = ehPioneiroAux || ehPioneiroReg;

  const relatouMarcado = estado.relatou === "Sim" ? "(X) Sim  ( ) Não" : "( ) Sim  (X) Não";

  const linhas = [];
  linhas.push(`Relatório de Serviço — Mês: ${mesTexto}`);
  linhas.push("----------------------------------------");

  if (ehAlgumPioneiro) {
    linhas.push(`Horas: ${horasTexto}`);
    if (ehPioneiroAux) {
      linhas.push("Pioneiro Aux: (X) Sim");
    }
    if (ehPioneiroReg) {
      linhas.push("Pioneiro Regular: (X) Sim");
    }
    linhas.push(`Estudo(s): ${estudosTexto}`);
  } else {
    linhas.push(`Relatou ${relatouMarcado}`);
    linhas.push(`Estudo(s): ${estudosTexto}`);
  }

  if (estado.estudantes.length > 0) {
    linhas.push("");
    linhas.push("Estudantes:");
    estado.estudantes.forEach((est, i) => {
      linhas.push(`${i + 1}. Nome: ${est.nome}`);
      linhas.push(`   Onde Parou: ${est.ondeParou}`);
      linhas.push(`   Obs: ${est.obs}`);
    });
  }

  if (estado.revisitaDia || estado.revisitaObs) {
    linhas.push("");
    if (estado.revisitaDia) linhas.push(`Revisita — Dia: ${estado.revisitaDia}`);
    if (estado.revisitaObs) linhas.push(`Revisita — Obs: ${estado.revisitaObs}`);
  }

  return linhas.join("\n");
}

function gerarRelatorio() {
  const texto = montarTextoRelatorio();
  els.saidaRelatorio.value = texto;
  els.statusMsg.textContent = "Relatório gerado com sucesso.";
  return texto;
}

function limparRelatorio() {
  els.saidaRelatorio.value = "";
  els.statusMsg.textContent = "Relatório gerado limpo.";
}

function salvarArquivoLocal(texto, nomeArquivo) {
  const blob = new Blob([texto], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nomeArquivo;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function baixarParaNuvem() {
  const texto = montarTextoRelatorio();
  els.saidaRelatorio.value = texto;

  const sufixoMes = (estado.mesReferencia || obterMesAtualISO()).replace("-", "_");
  const nomeArquivo = `relatorio_servico_${sufixoMes}.txt`;
  const blob = new Blob([texto], { type: "text/plain;charset=utf-8" });
  const arquivo = new File([blob], nomeArquivo, { type: "text/plain" });

  if (navigator.canShare && navigator.canShare({ files: [arquivo] })) {
    try {
      await navigator.share({
        title: `Relatório de Serviço - ${formatarMesInicialMaiuscula(estado.mesReferencia)}`,
        files: [arquivo]
      });
      els.statusMsg.textContent = `Selecione seu aplicativo de nuvem para salvar ${nomeArquivo}.`;
      return;
    } catch (err) {
      if (err && err.name === "AbortError") {
        els.statusMsg.textContent = "Envio para nuvem cancelado.";
        return;
      }
    }
  }

  salvarArquivoLocal(texto, nomeArquivo);
  els.statusMsg.textContent = `Arquivo ${nomeArquivo} baixado; envie-o para sua nuvem.`;
}

function baixarParaDispositivo() {
  const texto = montarTextoRelatorio();
  els.saidaRelatorio.value = texto;

  const sufixoMes = (estado.mesReferencia || obterMesAtualISO()).replace("-", "_");
  const nomeArquivo = `relatorio_servico_${sufixoMes}.txt`;

  salvarArquivoLocal(texto, nomeArquivo);
  els.statusMsg.textContent = `Arquivo ${nomeArquivo} salvo no dispositivo.`;
}

function enviarWhatsApp() {
  const texto = montarTextoRelatorio();
  els.saidaRelatorio.value = texto;
  const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
  window.open(url, "_blank", "noopener,noreferrer");
  els.statusMsg.textContent = "Abrindo WhatsApp com o relatório pronto.";
}

function enviarEmail() {
  const texto = montarTextoRelatorio();
  els.saidaRelatorio.value = texto;
  const mesLabel = formatarMesInicialMaiuscula(estado.mesReferencia);
  const assunto = `Relatório de Serviço - ${mesLabel}`;
  const mailtoUrl = `mailto:?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(texto)}`;
  window.location.href = mailtoUrl;
  els.statusMsg.textContent = "Abrindo aplicativo de e-mail com o relatório pronto.";
}

function carregarEstado() {
  const salvo = localStorage.getItem(STORAGE_KEY);
  if (salvo) {
    try {
      const parsed = JSON.parse(salvo);
      estado = { ...estado, ...parsed };
      if (!Array.isArray(estado.estudantes)) {
        estado.estudantes = [];
      }
      estado.estudantes = estado.estudantes.slice(0, MAX_ESTUDANTES);
    } catch (e) {
      console.error("Erro ao ler dados salvos:", e);
    }
  }

  els.mesReferencia.value = estado.mesReferencia || obterMesAtualISO();
  els.dataRegistro.value = estado.dataRegistro || obterHojeISO();
  els.horas.value = estado.horas || "";
  definirRadio("relatou", estado.relatou || "Sim");
  definirRadio("pioneiroAux", estado.pioneiroAux || "Não");
  definirRadio("pioneiroReg", estado.pioneiroReg || "Não");
  garantirEscolhaUnica("relatou");
  els.estudosQtd.value = estado.estudosQtd || 0;
  els.revisitaDia.value = estado.revisitaDia || "";
  els.revisitaObs.value = estado.revisitaObs || "";

  atualizarDisplayMes();
  renderizarEstudantes();
}

function vincularEventos() {
  [
    els.mesReferencia,
    els.dataRegistro,
    els.horas,
    els.estudosQtd,
    els.revisitaDia,
    els.revisitaObs
  ].forEach((campo) => {
    campo.addEventListener("input", salvarEstado);
    campo.addEventListener("change", salvarEstado);
  });

  document.querySelectorAll('input[type="radio"]').forEach((radio) => {
    radio.addEventListener("change", (e) => {
      garantirEscolhaUnica(e.target.name);
      salvarEstado();
    });
  });

  els.btnAdicionarEstudante.addEventListener("click", adicionarEstudante);
  els.btnGerarRelatorio.addEventListener("click", gerarRelatorio);
  els.btnLimparRelatorio.addEventListener("click", limparRelatorio);
  els.btnBaixarNuvem.addEventListener("click", baixarParaNuvem);
  els.btnBaixarDispositivo.addEventListener("click", baixarParaDispositivo);
  els.btnWhatsApp.addEventListener("click", enviarWhatsApp);
  els.btnEmail.addEventListener("click", enviarEmail);
}

carregarEstado();
vincularEventos();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((err) => {
      console.error("Erro ao registrar Service Worker:", err);
    });
  });
}