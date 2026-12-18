"use strict";

/* Les 10 réglettes Cuisenaire : valeur et nom de couleur (lu par les lecteurs d'écran). */
const REGLETTES = [
  { valeur: 1, couleur: "blanc" },
  { valeur: 2, couleur: "rouge" },
  { valeur: 3, couleur: "vert clair" },
  { valeur: 4, couleur: "rose" },
  { valeur: 5, couleur: "jaune" },
  { valeur: 6, couleur: "vert foncé" },
  { valeur: 7, couleur: "noir" },
  { valeur: 8, couleur: "marron" },
  { valeur: 9, couleur: "bleu" },
  { valeur: 10, couleur: "orange" },
];

function creerReglette({ valeur, couleur }) {
  const element = document.createElement("li");
  element.className = "reglette";
  element.dataset.valeur = String(valeur);
  element.style.setProperty("--valeur", String(valeur));
  element.setAttribute("role", "img");
  element.setAttribute("aria-label", `Réglette ${valeur}, ${couleur}`);
  return element;
}

function afficherReserve() {
  const reserve = document.getElementById("reserve");
  reserve.replaceChildren(...REGLETTES.map(creerReglette));
}

afficherReserve();
