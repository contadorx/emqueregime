/* Em que regime: rolagem suave do índice "Neste guia". */
(function () {
  document.querySelectorAll(".toc a[href^='#']").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var alvo = document.getElementById(a.getAttribute("href").slice(1));
      if (alvo) { e.preventDefault(); alvo.scrollIntoView({ behavior: "smooth" }); history.replaceState(null, "", a.getAttribute("href")); }
    });
  });
})();

/* Máscaras para formulários do site: data-mascara="moeda" (40.000,00) e data-mascara="data" (dd/mm/aaaa). */
(function () {
  function moeda(el) { var d = el.value.replace(/\D/g, ""); el.value = d ? (+d / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : ""; }
  function data(el) { var d = el.value.replace(/\D/g, "").slice(0, 8); el.value = d.length > 4 ? d.slice(0, 2) + "/" + d.slice(2, 4) + "/" + d.slice(4) : d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d; }
  document.addEventListener("input", function (e) {
    var el = e.target;
    if (!el || !el.dataset || el.closest(".eqr")) return;
    if (el.dataset.mascara === "moeda") moeda(el);
    else if (el.dataset.mascara === "data") data(el);
  });
  document.querySelectorAll('input[data-mascara="data"]').forEach(function (el) { el.setAttribute("inputmode", "numeric"); el.setAttribute("maxlength", "10"); if (!el.placeholder) el.placeholder = "dd/mm/aaaa"; });
  document.querySelectorAll('input[data-mascara="moeda"]').forEach(function (el) { el.setAttribute("inputmode", "numeric"); });
})();

/* Busca do menu no celular: o primeiro toque abre o campo, o segundo busca. */
(function () {
  var f = document.querySelector(".busca-topo");
  if (!f) return;
  var i = f.querySelector("input");
  f.addEventListener("submit", function (e) {
    if (!i.value.trim()) { e.preventDefault(); f.classList.add("aberta"); i.focus(); }
  });
  i.addEventListener("blur", function () { if (!i.value) f.classList.remove("aberta"); });
})();
