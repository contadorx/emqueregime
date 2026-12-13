/* Em que regime: rolagem suave do índice "Neste guia". */
(function () {
  document.querySelectorAll(".toc a[href^='#']").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var alvo = document.getElementById(a.getAttribute("href").slice(1));
      if (alvo) { e.preventDefault(); alvo.scrollIntoView({ behavior: "smooth" }); history.replaceState(null, "", a.getAttribute("href")); }
    });
  });
})();
