"use strict";

let reseauSelectionne = "";

function afficherEtapeTransfert(codeUSSD, nomReseau, montant) {
  const paymentContent = document.getElementById("payment-content");
  const transferStep = document.getElementById("transfer-step");

  paymentContent.hidden = true;
  transferStep.hidden = false;
  transferStep.focus();
  document.getElementById("ussd-code").textContent =
    `${nomReseau} · ${montant} FCFA · ${codeUSSD}`;
  document.getElementById("retry-ussd").href =
    `tel:${encodeURIComponent(codeUSSD)}`;
  document.getElementById("whatsapp-link").href =
    "https://wa.me/22873292025?text=" +
    encodeURIComponent(
      `Bonjour Jaurès Pro, je viens de confirmer un transfert de ${montant} FCFA via ${nomReseau}.`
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
    alert("Veuillez sélectionner un réseau.");
    return;
  }

  if (!/^[0-9]+$/.test(saisieMontant)) {
    alert("Veuillez saisir un montant entier valide en FCFA.");
    montantInput.focus();
    return;
  }

  const montant = Number(saisieMontant);
  if (!Number.isSafeInteger(montant) || montant <= 0) {
    alert("Veuillez saisir un montant entier valide en FCFA.");
    montantInput.focus();
    return;
  }

  const montantFormate = String(montant);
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
    alert("Veuillez sélectionner un réseau valide.");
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
    document.createTextNode("Montant : " + montantFormate + " FCFA"),
    document.createElement("br"),
    document.createTextNode("Destinataire : " + destinataire)
  );

  const confirmation = confirm(
    "VÉRIFIEZ LE PAIEMENT\n\n" +
    "Réseau : " + nomReseau + "\n" +
    "Montant : " + montantFormate + " FCFA\n" +
    "Destinataire : " + destinataire +
    "\n\nVérifiez aussi ces informations dans le menu USSD avant de valider.\n" +
    "Voulez-vous ouvrir le composeur téléphonique ?"
  );

  if (confirmation) {
    afficherEtapeTransfert(codeUSSD, nomReseau, montantFormate);
    window.location.href = `tel:${encodeURIComponent(codeUSSD)}`;
  }
}

document.querySelectorAll(".network").forEach(button => {
  button.addEventListener("click", () => {
    choisirReseau(button.dataset.network, button);
  });
});

document.getElementById("continue-payment").addEventListener("click", continuer);
document.getElementById("confirm-transfer").addEventListener("click", afficherInterfaceWhatsApp);
document.getElementById("edit-payment").addEventListener("click", revenirAuPaiement);
document.getElementById("return-to-payment").addEventListener("click", revenirAuPaiement);
