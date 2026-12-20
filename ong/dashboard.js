document.addEventListener("DOMContentLoaded", () => {
  const state = {
    activeView: "resumen",
    socios: [
      { id: "SOC-01", nombre: "Lucía Fernández", codigo: "RPC-88412", usado: 15, cupo: 40, vence: "2027-04-18", estado: "vigente" },
      { id: "SOC-02", nombre: "Martín Acosta", codigo: "RPC-73905", usado: 25, cupo: 40, vence: "2027-01-12", estado: "por-vencer" },
      { id: "SOC-03", nombre: "Camila Suárez", codigo: "RPC-91204", usado: 10, cupo: 30, vence: "2027-08-22", estado: "vigente" },
      { id: "SOC-04", nombre: "Diego Pereyra", codigo: "RPC-65419", usado: 30, cupo: 40, vence: "2027-01-09", estado: "por-vencer" },
      { id: "SOC-05", nombre: "Valentina Ríos", codigo: "RPC-94011", usado: 0, cupo: 40, vence: "2027-06-30", estado: "vigente" }
    ],
    lotes: [
      { id: "Lote #042", genetica: "CBD Critical #04", stock: 640, etapa: "Curado", sala: "Bóveda A · 58% HR", estado: "Disponible" },
      { id: "Lote #039", genetica: "Gorilla Kush #12", stock: 1210, etapa: "Curado", sala: "Bóveda A · 60% HR", estado: "Disponible" },
      { id: "Lote #045", genetica: "Lemon Haze #01", stock: 450, etapa: "Floración", sala: "Sala 01 · Día 34", estado: "En cultivo" },
      { id: "Lote #044", genetica: "Northern Lights #07", stock: 310, etapa: "Secado", sala: "Sala 02 · 19°C", estado: "En proceso" }
    ],
    entregas: [
      { recibo: "#2026-084", socio: "Lucía Fernández", lote: "Lote #042", gramos: 15, fecha: "20/12/2026" },
      { recibo: "#2026-083", socio: "Martín Acosta", lote: "Lote #039", gramos: 15, fecha: "18/12/2026" },
      { recibo: "#2026-082", socio: "Diego Pereyra", lote: "Lote #042", gramos: 20, fecha: "15/12/2026" }
    ],
    entregasMesBase: 84
  };

  const viewMeta = {
    resumen: {
      title: "Resumen general",
      subtitle: "Estado operativo, vencimientos REPROCANN y stock por genética."
    },
    socios: {
      title: "Socios & REPROCANN",
      subtitle: "Consultá cupos mensuales disponibles y fechas de renovación."
    },
    lotes: {
      title: "Lotes & Bóveda",
      subtitle: "Trazabilidad de gramaje disponible y etapas de cultivo."
    },
    entregas: {
      title: "Dispensario & Entregas",
      subtitle: "Registro trazable con descuento automático de stock."
    }
  };

  const sideLinks = document.querySelectorAll(".side-link");
  const views = document.querySelectorAll(".panel-view");
  const viewTitle = document.getElementById("viewTitle");
  const viewSubtitle = document.getElementById("viewSubtitle");

  function switchView(viewName) {
    if (!viewMeta[viewName]) return;
    state.activeView = viewName;

    sideLinks.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.view === viewName);
    });

    views.forEach((sec) => {
      sec.classList.toggle("is-visible", sec.id === `view-${viewName}`);
    });

    viewTitle.textContent = viewMeta[viewName].title;
    viewSubtitle.textContent = viewMeta[viewName].subtitle;

    if (typeof gsap !== "undefined") {
      gsap.fromTo(
        `#view-${viewName}`,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }
      );
    }
  }

  sideLinks.forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.jump));
  });

  function renderKPIs() {
    const totalStock = state.lotes.reduce((acc, l) => acc + l.stock, 0);
    const totalEntregas = state.entregasMesBase + (state.entregas.length - 3);
    document.getElementById("kpiSocios").textContent = String(state.socios.length + 143);
    document.getElementById("kpiStock").textContent = `${totalStock.toLocaleString("es-AR")}g`;
    document.getElementById("kpiEntregas").textContent = String(totalEntregas);
  }

  function renderResumen() {
    const tbody = document.getElementById("resumenLotesBody");
    tbody.innerHTML = state.lotes
      .slice(0, 3)
      .map((l) => {
        const badgeClass = l.estado === "Disponible" ? "status-ok" : "status-warn";
        return `
          <tr>
            <td><strong>${l.genetica}</strong> <span class="mono" style="color:var(--muted);">(${l.id})</span></td>
            <td class="mono">${l.stock.toLocaleString("es-AR")}g</td>
            <td>${l.etapa}</td>
            <td><span class="${badgeClass}">${l.estado}</span></td>
          </tr>
        `;
      })
      .join("");

    const alertsEl = document.getElementById("resumenAlertasList");
    const porVencer = state.socios.filter((s) => s.estado === "por-vencer");
    alertsEl.innerHTML = porVencer
      .map(
        (s) => `
          <div class="alert-item">
            <strong>${s.nombre} · <span class="mono">${s.codigo}</span></strong>
            <span>Vence el ${s.vence} · Cupo usado: ${s.usado}g / ${s.cupo}g</span>
          </div>
        `
      )
      .join("");
  }

  const socioSearch = document.getElementById("socioSearch");
  const socioFilter = document.getElementById("socioFilter");

  function renderSocios() {
    const query = (socioSearch.value || "").trim().toLowerCase();
    const filter = socioFilter.value;
    const tbody = document.getElementById("sociosTableBody");

    const filtered = state.socios.filter((s) => {
      const matchesText =
        s.nombre.toLowerCase().includes(query) || s.codigo.toLowerCase().includes(query);
      const matchesFilter = filter === "todos" || s.estado === filter;
      return matchesText && matchesFilter;
    });

    tbody.innerHTML = filtered
      .map((s) => {
        const badgeClass = s.estado === "vigente" ? "status-ok" : "status-warn";
        const label = s.estado === "vigente" ? "Vigente" : "Renovar pronto";
        return `
          <tr>
            <td><strong>${s.nombre}</strong></td>
            <td class="mono">${s.codigo}</td>
            <td class="mono">${s.usado}g / ${s.cupo}g</td>
            <td class="mono">${s.vence}</td>
            <td><span class="${badgeClass}">${label}</span></td>
          </tr>
        `;
      })
      .join("");
  }

  socioSearch.addEventListener("input", renderSocios);
  socioFilter.addEventListener("change", renderSocios);

  const loteEtapaFilter = document.getElementById("loteEtapaFilter");

  function renderLotes() {
    const etapa = loteEtapaFilter.value;
    const tbody = document.getElementById("lotesTableBody");
    const filtered = state.lotes.filter((l) => etapa === "todas" || l.etapa === etapa);

    tbody.innerHTML = filtered
      .map((l) => {
        const badgeClass = l.estado === "Disponible" ? "status-ok" : "status-warn";
        return `
          <tr>
            <td class="mono">${l.id}</td>
            <td><strong>${l.genetica}</strong></td>
            <td class="mono">${l.stock.toLocaleString("es-AR")}g</td>
            <td>${l.etapa}</td>
            <td class="mono">${l.sala}</td>
            <td><span class="${badgeClass}">${l.estado}</span></td>
          </tr>
        `;
      })
      .join("");
  }

  loteEtapaFilter.addEventListener("change", renderLotes);

  function renderEntregas() {
    const tbody = document.getElementById("entregasTableBody");
    tbody.innerHTML = state.entregas
      .map(
        (e) => `
          <tr>
            <td class="mono">${e.recibo}</td>
            <td><strong>${e.socio}</strong></td>
            <td class="mono">${e.lote}</td>
            <td class="mono">${e.gramos}g</td>
            <td class="mono">${e.fecha}</td>
          </tr>
        `
      )
      .join("");
  }

  // Modal de entrega rápida
  const modal = document.getElementById("deliveryModal");
  const deliverySocio = document.getElementById("deliverySocio");
  const deliveryLote = document.getElementById("deliveryLote");
  const deliveryGrams = document.getElementById("deliveryGrams");
  const deliveryFeedback = document.getElementById("deliveryFeedback");
  const deliveryForm = document.getElementById("deliveryForm");

  function populateModalSelects() {
    deliverySocio.innerHTML = state.socios
      .map((s) => `<option value="${s.id}">${s.nombre} (disp: ${s.cupo - s.usado}g)</option>`)
      .join("");

    deliveryLote.innerHTML = state.lotes
      .filter((l) => l.stock > 0)
      .map((l) => `<option value="${l.id}">${l.id} · ${l.genetica} (${l.stock}g)</option>`)
      .join("");
  }

  function openModal() {
    populateModalSelects();
    deliveryFeedback.textContent = "";
    deliveryFeedback.className = "form-feedback";
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  document.getElementById("openDeliveryModalBtn").addEventListener("click", openModal);
  document.getElementById("openDeliveryModalBtn2").addEventListener("click", openModal);
  document.getElementById("closeModalBtn").addEventListener("click", closeModal);
  document.getElementById("cancelModalBtn").addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  deliveryForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const socio = state.socios.find((s) => s.id === deliverySocio.value);
    const lote = state.lotes.find((l) => l.id === deliveryLote.value);
    const grams = parseInt(deliveryGrams.value, 10);

    if (!socio || !lote || Number.isNaN(grams) || grams <= 0) {
      deliveryFeedback.textContent = "Ingresá un gramaje válido.";
      deliveryFeedback.className = "form-feedback error";
      return;
    }

    const restanteCupo = socio.cupo - socio.usado;
    if (grams > restanteCupo) {
      deliveryFeedback.textContent = `Supera el cupo disponible del socio (${restanteCupo}g).`;
      deliveryFeedback.className = "form-feedback error";
      return;
    }

    if (grams > lote.stock) {
      deliveryFeedback.textContent = `Stock insuficiente en ${lote.id} (${lote.stock}g).`;
      deliveryFeedback.className = "form-feedback error";
      return;
    }

    socio.usado += grams;
    lote.stock -= grams;

    const numRecibo = 85 + (state.entregas.length - 3);
    state.entregas.unshift({
      recibo: `#2026-${String(numRecibo).padStart(3, "0")}`,
      socio: socio.nombre,
      lote: lote.id,
      gramos: grams,
      fecha: "20/12/2026"
    });

    renderAll();
    deliveryFeedback.textContent = "Entrega registrada y stock actualizado.";
    deliveryFeedback.className = "form-feedback ok";

    setTimeout(() => {
      closeModal();
    }, 550);
  });

  function renderAll() {
    renderKPIs();
    renderResumen();
    renderSocios();
    renderLotes();
    renderEntregas();
  }

  renderAll();
});
