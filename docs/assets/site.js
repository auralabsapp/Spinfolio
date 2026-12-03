// Comportements communs à toutes les pages du site : le menu des petits écrans et le bouton « retour en haut ».
// Sans JavaScript, le menu reste fermé sur petit écran, mais le pied de page garde tous les liens.
(function () {
  var nav = document.querySelector("nav.top");
  var toggle = document.querySelector(".menu-toggle");
  if (nav && toggle) {
    var setOpen = function (open) {
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    };
    toggle.addEventListener("click", function () { setOpen(!nav.classList.contains("open")); });
    // Un lien du menu mène souvent à une section de la même page : on referme pour la laisser voir.
    document.getElementById("menu").addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("open")) { setOpen(false); toggle.focus(); }
    });
    document.addEventListener("click", function (event) {
      if (nav.classList.contains("open") && !nav.contains(event.target)) setOpen(false);
    });
  }

  // Apparaît après deux écrans de défilement ; invisible (et hors de la tabulation) avant.
  var toTop = document.querySelector(".to-top");
  if (toTop) {
    var update = function () { toTop.classList.toggle("visible", window.scrollY > window.innerHeight * 2); };
    window.addEventListener("scroll", update, { passive: true });
    update();
    toTop.addEventListener("click", function () {
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }
})();
