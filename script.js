"use strict";

const unitesParCategorie = {
    longueur: [
        { code: "m", libelle: "Mètre (m)", facteur: 1 },
        { code: "km", libelle: "Kilomètre (km)", facteur: 1000 },
        { code: "cm", libelle: "Centimètre (cm)", facteur: 0.01 }
    ],
    masse: [
        { code: "kg", libelle: "Kilogramme (kg)", facteur: 1 },
        { code: "g", libelle: "Gramme (g)", facteur: 0.001 },
        { code: "mg", libelle: "Milligramme (mg)", facteur: 0.000001 }
    ],
    temperature: [
        { code: "C", libelle: "Celsius (°C)" },
        { code: "F", libelle: "Fahrenheit (°F)" },
        { code: "K", libelle: "Kelvin (K)" }
    ],
    monnaie: [
        // Valeur en TND pour 1 unité de la devise (référence du 24/12/2026)
        { code: "TND", libelle: "Dinar tunisien (TND)", tauxVersTND: 1 },
        { code: "EUR", libelle: "Euro (EUR)", tauxVersTND: 3.3103 },
        { code: "USD", libelle: "Dollar américain (USD)", tauxVersTND: 3.096039 }
    ]
};

const formConvertisseur = document.querySelector("#form-convertisseur");
const selectCategorie = document.querySelector("#categorie");
const champValeur = document.querySelector("#valeur");
const selectDepart = document.querySelector("#unite-depart");
const selectArrivee = document.querySelector("#unite-arrivee");
const btnInverser = document.querySelector("#btn-inverser");
const messageErreur = document.querySelector("#message-erreur");
const zoneResultat = document.querySelector("#resultat");

const infoTaux = document.createElement("p");
infoTaux.className = "info-taux";
infoTaux.style.marginTop = "6px";
infoTaux.style.fontSize = "0.85rem";
infoTaux.style.color = "#64748b";
zoneResultat.parentElement.appendChild(infoTaux);

let sourceTaux = "Taux de référence (24/12/2026)";

async function actualiserTauxMonnaie() {
    try {
        const res = await fetch("https://open.er-api.com/v6/latest/TND");
        if (!res.ok) return;
        const data = await res.json();
        if (data?.result !== "success" || !data?.rates) return;

        for (const devise of unitesParCategorie.monnaie) {
            if (devise.code === "TND") {
                devise.tauxVersTND = 1;
            } else if (typeof data.rates[devise.code] === "number" && data.rates[devise.code] > 0) {
                devise.tauxVersTND = 1 / data.rates[devise.code];
            }
        }
        sourceTaux = "Taux en direct (open.er-api.com)";
        if (selectCategorie.value === "monnaie") {
            convertir();
        }
    } catch {
        // Garde les taux de référence hors ligne / en cas d'erreur réseau
    }
}

function remplirUnites() {
    const cat = selectCategorie.value;
    const liste = unitesParCategorie[cat];
    if (!liste || liste.length === 0) return;

    selectDepart.innerHTML = "";
    selectArrivee.innerHTML = "";

    for (const unite of liste) {
        const opt1 = document.createElement("option");
        opt1.value = unite.code;
        opt1.textContent = unite.libelle;
        selectDepart.appendChild(opt1);

        const opt2 = document.createElement("option");
        opt2.value = unite.code;
        opt2.textContent = unite.libelle;
        selectArrivee.appendChild(opt2);
    }

    if (liste.length > 1) {
        selectArrivee.value = liste[1].code;
    }

    convertir();
}

function convertirTemperature(val, de, vers) {
    let celsius = val;
    if (de === "F") {
        celsius = (val - 32) * (5 / 9);
    } else if (de === "K") {
        celsius = val - 273.15;
    }

    if (vers === "C") return celsius;
    if (vers === "F") return celsius * (9 / 5) + 32;
    return celsius + 273.15;
}

function formaterNombre(val, cat) {
    const decimals = cat === "monnaie" ? 3 : 4;
    if (Math.abs(val) > 0 && Math.abs(val) < 0.01) {
        return Number(val.toPrecision(4)).toString();
    }
    return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: decimals }).format(val);
}

function convertir() {
    const brut = champValeur.value.trim().replace(/\s+/g, "").replace(",", ".");
    if (brut === "") {
        messageErreur.textContent = "Veuillez saisir une valeur numérique.";
        zoneResultat.textContent = "Résultat : —";
        infoTaux.textContent = "";
        return;
    }

    const valeurNum = Number(brut);
    if (!Number.isFinite(valeurNum)) {
        messageErreur.textContent = "Valeur invalide : entrez un nombre.";
        zoneResultat.textContent = "Résultat : —";
        infoTaux.textContent = "";
        return;
    }

    const cat = selectCategorie.value;
    const de = selectDepart.value;
    const vers = selectArrivee.value;

    if (cat === "temperature" && de === "K" && valeurNum < 0) {
        messageErreur.textContent = "La température en Kelvin ne peut pas être négative.";
        zoneResultat.textContent = "Résultat : —";
        infoTaux.textContent = "";
        return;
    }

    if (cat === "monnaie" && valeurNum < 0) {
        messageErreur.textContent = "Le montant ne peut pas être négatif.";
        zoneResultat.textContent = "Résultat : —";
        infoTaux.textContent = "";
        return;
    }

    messageErreur.textContent = "";

    let resultatCalcule = 0;

    if (cat === "temperature") {
        resultatCalcule = convertirTemperature(valeurNum, de, vers);
        infoTaux.textContent = "";
    } else if (cat === "monnaie") {
        const liste = unitesParCategorie.monnaie;
        const objDepart = liste.find((u) => u.code === de);
        const objArrivee = liste.find((u) => u.code === vers);
        if (!objDepart || !objArrivee) return;

        const montantTND = valeurNum * objDepart.tauxVersTND;
        resultatCalcule = montantTND / objArrivee.tauxVersTND;
        infoTaux.textContent = sourceTaux;
    } else {
        const liste = unitesParCategorie[cat];
        const objDepart = liste.find((u) => u.code === de);
        const objArrivee = liste.find((u) => u.code === vers);
        if (!objDepart || !objArrivee) return;

        const valeurBase = valeurNum * objDepart.facteur;
        resultatCalcule = valeurBase / objArrivee.facteur;
        infoTaux.textContent = "";
    }

    zoneResultat.textContent = `Résultat : ${formaterNombre(resultatCalcule, cat)} ${vers}`;
}

formConvertisseur.addEventListener("submit", (e) => {
    e.preventDefault();
    convertir();
});

selectCategorie.addEventListener("change", remplirUnites);
champValeur.addEventListener("input", convertir);
selectDepart.addEventListener("change", convertir);
selectArrivee.addEventListener("change", convertir);

btnInverser.addEventListener("click", () => {
    const temp = selectDepart.value;
    selectDepart.value = selectArrivee.value;
    selectArrivee.value = temp;
    convertir();
});

remplirUnites();
actualiserTauxMonnaie();