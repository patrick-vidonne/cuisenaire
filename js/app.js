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

const LONGUEUR_MAX = 20;   // longueur maximale de la ligne, en unités
const SEUIL_GLISSER = 6;   // déplacement en pixels au-delà duquel un appui devient un glisser
const NB_EXERCICES = 10;   // une séance : composer 1, 2, 3… jusqu'à 10, dans l'ordre

const etat = {
  ligne: [],      // valeurs des réglettes posées, de gauche à droite
  choisie: null,  // valeur choisie dans la réserve (mode clic puis clic), ou null
  exercice: 0,    // numéro de l'exercice en cours, de 0 à NB_EXERCICES - 1
  reussi: false,  // l'exercice en cours est réussi : la ligne est figée
  fini: false,    // la séance est terminée
};

/* Nombre à composer dans l'exercice en cours. */
function cible() {
  return etat.exercice + 1;
}

/* Tant que l'exercice est réussi ou la séance finie, on ne touche plus aux réglettes. */
function manipulable() {
  return !etat.reussi && !etat.fini;
}

const el = {
  consigne: document.getElementById("texte-consigne"),
  progression: document.getElementById("progression"),
  suivant: document.getElementById("suivant"),
  modele: document.getElementById("modele"),
  repere: document.getElementById("repere"),
  reserve: document.getElementById("reserve"),
  zoneLigne: document.querySelector(".zone-ligne"),
  emplacementLigne: document.getElementById("ligne"),
  ligne: document.getElementById("ligne-reglettes"),
  casePoser: document.getElementById("case-poser"),
  annonce: document.getElementById("annonce"),
};

function couleurDe(valeur) {
  return REGLETTES[valeur - 1].couleur;
}

function longueurLigne() {
  return etat.ligne.reduce((total, valeur) => total + valeur, 0);
}

/* Message pour les lecteurs d'écran (zone invisible, lue automatiquement). */
function annoncer(texte) {
  el.annonce.textContent = "";
  requestAnimationFrame(() => { el.annonce.textContent = texte; });
}

function creerBouton(valeur, source, libelle) {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "reglette";
  bouton.dataset.valeur = String(valeur);
  bouton.dataset.source = source;
  bouton.style.setProperty("--valeur", String(valeur));
  bouton.setAttribute("aria-label", libelle);
  const item = document.createElement("li");
  item.append(bouton);
  return item;
}

/* ---------- Affichage ---------- */

function afficherReserve() {
  el.reserve.replaceChildren(...REGLETTES.map(({ valeur, couleur }) =>
    creerBouton(valeur, "reserve", `Réglette ${valeur}, ${couleur}`)));
  afficherChoix();
}

function afficherLigne() {
  el.ligne.replaceChildren(...etat.ligne.map((valeur, index) => {
    const item = creerBouton(valeur, "ligne",
      `Réglette ${valeur}, ${couleurDe(valeur)}, sur ta ligne. Retirer.`);
    item.firstChild.dataset.index = String(index);
    return item;
  }));
  el.casePoser.hidden = !manipulable() || longueurLigne() >= LONGUEUR_MAX;
}

function afficherModele() {
  if (etat.fini) {
    el.modele.replaceChildren();
    el.repere.hidden = true;
    return;
  }
  const valeur = cible();
  const reglette = document.createElement("div");
  reglette.className = "reglette modele-reglette";
  reglette.dataset.valeur = String(valeur);
  reglette.style.setProperty("--valeur", String(valeur));
  reglette.setAttribute("role", "img");
  reglette.setAttribute("aria-label", `Modèle : réglette ${valeur}, ${couleurDe(valeur)}`);
  el.modele.replaceChildren(reglette);
  el.repere.hidden = false;
  el.repere.style.setProperty("--cible", String(valeur));
}

function afficherExercice() {
  document.body.classList.toggle("reussi", etat.reussi || etat.fini);
  if (etat.fini) {
    el.consigne.textContent = "Tu as fini la séance.";
    el.progression.textContent = `${NB_EXERCICES} exercices sur ${NB_EXERCICES}`;
    el.suivant.textContent = "Recommencer";
  } else if (etat.reussi) {
    el.consigne.textContent = "C'est juste : ta ligne est aussi longue que le modèle.";
    el.suivant.textContent = etat.exercice + 1 < NB_EXERCICES
      ? "Exercice suivant" : "Terminer la séance";
  } else {
    el.consigne.textContent = `Compose le nombre ${cible()}.`;
    el.progression.textContent = `Exercice ${etat.exercice + 1} sur ${NB_EXERCICES}`;
  }
  el.suivant.hidden = !(etat.reussi || etat.fini);
  afficherModele();
  afficherLigne();
  afficherChoix();
}

function afficherChoix() {
  for (const bouton of el.reserve.querySelectorAll(".reglette")) {
    bouton.setAttribute("aria-pressed", String(Number(bouton.dataset.valeur) === etat.choisie));
  }
  const actif = etat.choisie !== null;
  el.casePoser.setAttribute("aria-disabled", String(!actif));
  el.casePoser.setAttribute("aria-label", actif
    ? `Poser ici la réglette ${etat.choisie}`
    : "Choisis d'abord une réglette dans la réserve");
}

/* ---------- Actions ---------- */

/* Réussi quand la ligne a exactement la longueur du modèle.
   Plus longue : rien ne se passe, le repère montre le dépassement. */
function verifierReussite() {
  if (longueurLigne() !== cible()) return;
  etat.reussi = true;
  etat.choisie = null;
  afficherExercice();
  el.suivant.focus();
}

function ajouter(valeur) {
  if (!manipulable()) return false;
  if (longueurLigne() + valeur > LONGUEUR_MAX) {
    annoncer("Ta ligne est pleine.");
    return false;
  }
  etat.ligne.push(valeur);
  afficherLigne();
  annoncer(`Réglette ${valeur} posée. Ta ligne mesure ${longueurLigne()}.`);
  verifierReussite();
  return true;
}

function retirer(index) {
  if (!manipulable()) return;
  const [valeur] = etat.ligne.splice(index, 1);
  afficherLigne();
  annoncer(`Réglette ${valeur} retirée. Ta ligne mesure ${longueurLigne()}.`);
  verifierReussite();
}

function choisir(valeur) {
  if (!manipulable()) return;
  etat.choisie = etat.choisie === valeur ? null : valeur;
  afficherChoix();
}

function passerALaSuite() {
  if (etat.fini) {
    etat.fini = false;
    etat.exercice = 0;
  } else if (etat.exercice + 1 < NB_EXERCICES) {
    etat.exercice += 1;
  } else {
    etat.fini = true;
  }
  etat.reussi = false;
  etat.ligne = [];
  afficherExercice();
  if (etat.fini) {
    el.suivant.focus();
  } else {
    el.reserve.querySelector(".reglette").focus();
  }
}

function poserLaChoisie() {
  if (!manipulable()) return;
  if (etat.choisie === null) {
    annoncer("Choisis d'abord une réglette dans la réserve.");
    return;
  }
  ajouter(etat.choisie);
  etat.choisie = null;
  afficherChoix();
  if (el.casePoser.hidden && manipulable()) {
    el.ligne.lastElementChild?.firstChild.focus();
  }
}

/* Retrait au clic ou au clavier : le focus reste au même endroit de la ligne. */
function retirerEtGarderLeFocus(index) {
  if (!manipulable()) return;
  retirer(index);
  if (!manipulable()) return;  // le retrait a pu rendre l'exercice réussi : focus sur « suivant »
  const boutons = el.ligne.querySelectorAll(".reglette");
  const suivant = boutons[index] ?? boutons[index - 1];
  (suivant ?? el.casePoser).focus();
}

/* ---------- Clic puis clic (souris, clavier : Entrée ou Espace) ---------- */

let ignorerClic = false;  // le clic qui suit un glisser ne doit rien déclencher

document.addEventListener("click", (evenement) => {
  if (ignorerClic) return;
  const bouton = evenement.target.closest("button");
  if (!bouton) return;
  if (bouton.dataset.source === "reserve") {
    choisir(Number(bouton.dataset.valeur));
  } else if (bouton.dataset.source === "ligne") {
    retirerEtGarderLeFocus(Number(bouton.dataset.index));
  } else if (bouton === el.casePoser) {
    poserLaChoisie();
  } else if (bouton === el.suivant) {
    passerALaSuite();
  }
});

document.addEventListener("keydown", (evenement) => {
  if (evenement.key === "Escape" && etat.choisie !== null) {
    etat.choisie = null;
    afficherChoix();
  }
});

/* ---------- Glisser-déposer (souris, stylet, doigt) ---------- */

let glisser = null;

function estSurLaLigne(evenement) {
  const zone = el.zoneLigne.getBoundingClientRect();
  return evenement.clientX >= zone.left && evenement.clientX <= zone.right
    && evenement.clientY >= zone.top && evenement.clientY <= zone.bottom;
}

function commencerGlisser(evenement) {
  const rect = glisser.bouton.getBoundingClientRect();
  const fantome = document.createElement("div");
  fantome.className = "reglette fantome";
  fantome.dataset.valeur = String(glisser.valeur);
  fantome.style.setProperty("--valeur", String(glisser.valeur));
  fantome.style.width = `${rect.width}px`;
  fantome.style.height = `${rect.height}px`;
  document.body.append(fantome);
  document.body.classList.add("en-glisser");
  if (glisser.source === "ligne") glisser.bouton.style.visibility = "hidden";
  glisser.fantome = fantome;
  glisser.decalage = { x: evenement.clientX - rect.left, y: evenement.clientY - rect.top };
}

function deplacerFantome(evenement) {
  glisser.fantome.style.left = `${evenement.clientX - glisser.decalage.x}px`;
  glisser.fantome.style.top = `${evenement.clientY - glisser.decalage.y}px`;
  el.emplacementLigne.classList.toggle("survol", estSurLaLigne(evenement));
}

function terminerGlisser() {
  glisser.fantome?.remove();
  glisser.bouton.style.visibility = "";
  document.body.classList.remove("en-glisser");
  el.emplacementLigne.classList.remove("survol");
  glisser = null;
}

document.addEventListener("pointerdown", (evenement) => {
  if (evenement.button !== 0 || !manipulable()) return;
  const bouton = evenement.target.closest(".reglette[data-source]");
  if (!bouton) return;
  glisser = {
    bouton,
    source: bouton.dataset.source,
    valeur: Number(bouton.dataset.valeur),
    index: Number(bouton.dataset.index),
    depart: { x: evenement.clientX, y: evenement.clientY },
    pointeur: evenement.pointerId,
    actif: false,
  };
});

document.addEventListener("pointermove", (evenement) => {
  if (!glisser || evenement.pointerId !== glisser.pointeur) return;
  if (!glisser.actif) {
    const distance = Math.hypot(evenement.clientX - glisser.depart.x,
      evenement.clientY - glisser.depart.y);
    if (distance < SEUIL_GLISSER) return;
    glisser.actif = true;
    commencerGlisser(evenement);
  }
  deplacerFantome(evenement);
});

document.addEventListener("pointerup", (evenement) => {
  if (!glisser || evenement.pointerId !== glisser.pointeur) return;
  if (!glisser.actif) {
    glisser = null;  // simple appui : le clic qui suit fait le travail
    return;
  }
  const surLaLigne = estSurLaLigne(evenement);
  const { source, valeur, index } = glisser;
  terminerGlisser();
  if (source === "reserve" && surLaLigne) ajouter(valeur);
  if (source === "ligne" && !surLaLigne) retirer(index);
  ignorerClic = true;
  setTimeout(() => { ignorerClic = false; }, 0);
});

document.addEventListener("pointercancel", () => {
  if (glisser) terminerGlisser();
});

afficherReserve();
afficherExercice();
