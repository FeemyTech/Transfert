"use strict";

let reseauSelectionne = "";
let transfertEnAttente = null;

function afficherErreur(message) {
  const error = document.getElementById("form-error");
  error.textContent = message;
  error.hidden = false;
}

function effacerErreur() {
  const error = document.getElementById("form-error");
  error.textContent = "";
  error.hidden = true;
}

function afficherEtapeTransfert(codeUSSD, nomReseau, montant) {
  const paymentContent = document.getElementById("payment-content");
  const transferStep = document.getElementById("transfer-step");

  paymentContent.hidden = true;
  transferStep.hidden = false;
  transferStep.focus();
  const montantAffiche = new Intl.NumberFormat("fr-FR").format(Number(montant));
  document.getElementById("ussd-code").textContent =
    `${nomReseau} · ${montantAffiche} FCFA · ${codeUSSD}`;
  document.getElementById("retry-ussd").href =
    `tel:${encodeURIComponent(codeUSSD)}`;
  document.getElementById("whatsapp-link").href =
    "https://wa.me/22873292025?text=" +
    encodeURIComponent(
      `Bonjour Jaurès Pro, je viens de confirmer un transfert de ${montantAffiche} FCFA via ${nomReseau}.`
    );
}

function afficherInterfaceWhatsApp() {
  document.getElementById("payment-card").hidden = true;
  const confirmationScreen = document.getElementById("confirmation-screen");
  confirmationScreen.hidden = false;
  confirmationScreen.focus();
}

function revenirAuPaiement() {
  document.getElementById("confirmation-screen").hidden = true;
  document.getElementById("payment-card").hidden = false;
  document.getElementById("transfer-step").hidden = true;
  const paymentContent = document.getElementById("payment-content");
  paymentContent.hidden = false;
  document.getElementById("montant").focus();
}

function choisirReseau(reseau, bouton) {
  reseauSelectionne = reseau;
  effacerErreur();

  document.querySelectorAll(".network").forEach(element => {
    element.classList.remove("selected");
    element.setAttribute("aria-pressed", "false");
  });

  bouton.classList.add("selected");
  bouton.setAttribute("aria-pressed", "true");
  document.getElementById("summary").style.display = "none";
}

function continuer() {
  const montantInput = document.getElementById("montant");
  const saisieMontant = montantInput.value.trim();

  if (!reseauSelectionne) {
    afficherErreur("Choisissez Mixx by Yas ou Moov Money pour continuer.");
    document.querySelector(".network").focus();
    return;
  }

  if (!/^[0-9]+$/.test(saisieMontant)) {
    afficherErreur("Saisissez un montant entier valide en francs CFA.");
    montantInput.focus();
    return;
  }

  const montant = Number(saisieMontant);
  if (!Number.isSafeInteger(montant) || montant <= 0) {
    afficherErreur("Saisissez un montant entier valide en francs CFA.");
    montantInput.focus();
    return;
  }
  effacerErreur();

  const montantFormate = String(montant);
  const montantAffiche = new Intl.NumberFormat("fr-FR").format(montant);
  let codeUSSD;
  let nomReseau;
  let destinataire;

  if (reseauSelectionne === "mixx") {
    nomReseau = "Mixx by Yas";
    destinataire = "1442054";
    codeUSSD = `*145*5*${montantFormate}*1442054#`;
  } else if (reseauSelectionne === "moov") {
    nomReseau = "Moov Money";
    destinataire = "140211";
    codeUSSD = `*155*2*2*140211*${montantFormate}#`;
  } else {
    afficherErreur("Le réseau choisi n’est pas reconnu. Veuillez en sélectionner un autre.");
    return;
  }

  const resume = document.getElementById("summary");
  resume.style.display = "block";
  resume.replaceChildren();

  const heading = document.createElement("strong");
  heading.textContent = "Vérifiez les informations avant de continuer";
  resume.append(heading, document.createElement("br"));
  resume.append(
    document.createTextNode("Réseau : " + nomReseau),
    document.createElement("br"),
    document.createTextNode("Montant : " + montantAffiche + " FCFA"),
    document.createElement("br"),
    document.createTextNode("Destinataire : " + destinataire)
  );
  document.getElementById("review-network").textContent = nomReseau;
  document.getElementById("review-amount").textContent = `${montantAffiche} FCFA`;
  document.getElementById("review-recipient").textContent = destinataire;
  transfertEnAttente = {codeUSSD, nomReseau, montant: montantFormate};
  document.getElementById("review-dialog").showModal();
}

function ouvrirComposeur() {
  if (!transfertEnAttente) return;
  const {codeUSSD, nomReseau, montant} = transfertEnAttente;
  document.getElementById("review-dialog").close();
  afficherEtapeTransfert(codeUSSD, nomReseau, montant);
  window.location.href = `tel:${encodeURIComponent(codeUSSD)}`;
}

document.querySelectorAll(".network").forEach(button => {
  button.addEventListener("click", () => {
    choisirReseau(button.dataset.network, button);
  });
});

document.getElementById("continue-payment").addEventListener("click", continuer);
document.getElementById("confirm-review").addEventListener("click", ouvrirComposeur);
document.getElementById("cancel-review").addEventListener("click", () => {
  document.getElementById("review-dialog").close();
  transfertEnAttente = null;
  document.getElementById("continue-payment").focus();
});
document.getElementById("montant").addEventListener("input", effacerErreur);
document.getElementById("confirm-transfer").addEventListener("click", afficherInterfaceWhatsApp);
document.getElementById("edit-payment").addEventListener("click", revenirAuPaiement);
document.getElementById("return-to-payment").addEventListener("click", revenirAuPaiement);
