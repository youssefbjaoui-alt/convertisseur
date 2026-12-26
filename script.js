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

    if (vers === "C") {
        return celsius;
    }
    if (vers === "F") {
        return celsius * (9 / 5) + 32;
    }
    return celsius + 273.15;
}

function convertir() {
    const brut = champValeur.value.trim().replace(",", ".");
    if (brut === "") {
        messageErreur.textContent = "Veuillez saisir une valeur numérique.";
        zoneResultat.textContent = "Résultat : —";
        return;
    }

    const valeurNum = Number(brut);
    if (Number.isNaN(valeurNum)) {
        messageErreur.textContent = "Valeur invalide : entrez un nombre.";
        zoneResultat.textContent = "Résultat : —";
        return;
    }

    messageErreur.textContent = "";
    const cat = selectCategorie.value;
    const de = selectDepart.value;
    const vers = selectArrivee.value;

    let resultatCalcule = 0;

    if (cat === "temperature") {
        resultatCalcule = convertirTemperature(valeurNum, de, vers);
    } else {
        const liste = unitesParCategorie[cat];
        const objDepart = liste.find(function (u) { return u.code === de; });
        const objArrivee = liste.find(function (u) { return u.code === vers; });
        const valeurBase = valeurNum * objDepart.facteur;
        resultatCalcule = valeurBase / objArrivee.facteur;
    }

    const arrondi = Math.round(resultatCalcule * 100) / 100;
    zoneResultat.textContent = `Résultat : ${arrondi} ${vers}`;
}

selectCategorie.addEventListener("change", remplirUnites);
champValeur.addEventListener("input", convertir);
selectDepart.addEventListener("change", convertir);
selectArrivee.addEventListener("change", convertir);

btnInverser.addEventListener("click", function () {
    const temp = selectDepart.value;
    selectDepart.value = selectArrivee.value;
    selectArrivee.value = temp;
    convertir();
});

remplirUnites();