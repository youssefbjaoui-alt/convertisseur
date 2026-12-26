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

function formaterNombre(val) {
    if (Math.abs(val) > 0 && Math.abs(val) < 0.01) {
        return Number(val.toPrecision(4)).toString();
    }
    return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 4 }).format(val);
}

function convertir() {
    const brut = champValeur.value.trim().replace(/\s+/g, "").replace(",", ".");
    if (brut === "") {
        messageErreur.textContent = "Veuillez saisir une valeur numérique.";
        zoneResultat.textContent = "Résultat : —";
        return;
    }

    const valeurNum = Number(brut);
    if (!Number.isFinite(valeurNum)) {
        messageErreur.textContent = "Valeur invalide : entrez un nombre.";
        zoneResultat.textContent = "Résultat : —";
        return;
    }

    const cat = selectCategorie.value;
    const de = selectDepart.value;
    const vers = selectArrivee.value;

    if (cat === "temperature" && de === "K" && valeurNum < 0) {
        messageErreur.textContent = "La température en Kelvin ne peut pas être négative.";
        zoneResultat.textContent = "Résultat : —";
        return;
    }

    messageErreur.textContent = "";

    let resultatCalcule = 0;

    if (cat === "temperature") {
        resultatCalcule = convertirTemperature(valeurNum, de, vers);
    } else {
        const liste = unitesParCategorie[cat];
        const objDepart = liste.find((u) => u.code === de);
        const objArrivee = liste.find((u) => u.code === vers);
        if (!objDepart || !objArrivee) return;

        const valeurBase = valeurNum * objDepart.facteur;
        resultatCalcule = valeurBase / objArrivee.facteur;
    }

    zoneResultat.textContent = `Résultat : ${formaterNombre(resultatCalcule)} ${vers}`;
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