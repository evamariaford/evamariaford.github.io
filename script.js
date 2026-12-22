// ===== MENSCH UND ARBEIT: BILD-KARUSSELL =====

// 1. Einstellungen
const anzahlBilder = 18;               // wie viele Bilder es gibt
const bilderOrdner = "bilder/"; // wo die Bilder liegen (01.jpg bis 18.jpg)

// 2. Die Elemente aus der index.html holen
const bilderBox = document.querySelector(".karussell-bilder");
const pfeilLinks = document.querySelector(".pfeil-links");
const pfeilRechts = document.querySelector(".pfeil-rechts");

// 3. Alle Bilder erzeugen: 01.jpg, 02.jpg ... 18.jpg
const bilder = [];
for (let i = 1; i <= anzahlBilder; i++) {
  const bild = document.createElement("img");
  const nummer = String(i).padStart(2, "0"); // aus 1 wird "01"
  bild.src = bilderOrdner + nummer + ".jpg";
  bild.alt = "Mensch und Arbeit – Foto " + i;
  bilderBox.appendChild(bild);
  bilder.push(bild);
}

// 4. Welches Bild ist gerade in der Mitte? (0 = das erste)
let aktuell = 0;

// 5. Jedem Bild seinen Platz geben: Mitte, links, rechts oder unsichtbar
function zeigeBilder() {
  bilder.forEach((bild, index) => {
    // Abstand zum mittleren Bild, z. B. -1 = links daneben, 1 = rechts daneben
    let abstand = index - aktuell;
    if (abstand > anzahlBilder / 2) abstand -= anzahlBilder;
    if (abstand < -anzahlBilder / 2) abstand += anzahlBilder;

    bild.className = ""; // alte Klasse entfernen
    if (abstand === 0) bild.classList.add("aktiv");
    else if (abstand === -1) bild.classList.add("links");
    else if (abstand === 1) bild.classList.add("rechts");
    else if (abstand < 0) bild.classList.add("weg-links");
    else bild.classList.add("weg-rechts");
  });
}

// 6. Weiterblättern (nach dem letzten Bild kommt wieder das erste)
function naechstesBild() {
  aktuell = (aktuell + 1) % anzahlBilder;
  zeigeBilder();
}

function vorherigesBild() {
  aktuell = (aktuell - 1 + anzahlBilder) % anzahlBilder;
  zeigeBilder();
}

// 7. Klicks auf die Pfeile
pfeilRechts.addEventListener("click", naechstesBild);
pfeilLinks.addEventListener("click", vorherigesBild);

// 8. Bonus: Klick auf ein unscharfes Seitenbild holt es in die Mitte
bilderBox.addEventListener("click", (event) => {
  if (event.target.classList.contains("rechts")) naechstesBild();
  if (event.target.classList.contains("links")) vorherigesBild();
});

// 9. Beim Laden der Seite einmal anordnen
zeigeBilder();


// ===== FREIE KUNST: LUPE AUF DEN ZEICHNUNGEN =====
const zoomFaktor = 2.5; // wie stark die Lupe vergrößert

document.querySelectorAll(".zeichnung").forEach((zeichnung) => {
  const bild = zeichnung.querySelector("img");

  // Lupe erzeugen und in die Zeichnung legen
  const lupe = document.createElement("div");
  lupe.className = "lupe";
  zeichnung.appendChild(lupe);

  zeichnung.addEventListener("mousemove", (event) => {
    const rahmen = bild.getBoundingClientRect();
    const x = event.clientX - rahmen.left; // Mausposition im Bild
    const y = event.clientY - rahmen.top;

    // Maus außerhalb des Bildes (z. B. über der Bildunterschrift)? Lupe aus.
    if (x < 0 || y < 0 || x > rahmen.width || y > rahmen.height) {
      lupe.style.opacity = 0;
      return;
    }

    const halbeLupe = lupe.offsetWidth / 2;
    lupe.style.opacity = 1;
    lupe.style.left = x + "px";
    lupe.style.top = y + "px";
    lupe.style.backgroundImage = 'url("' + bild.src + '")';
    lupe.style.backgroundSize = rahmen.width * zoomFaktor + "px " + rahmen.height * zoomFaktor + "px";
    lupe.style.backgroundPosition =
      -x * zoomFaktor + halbeLupe + "px " + (-y * zoomFaktor + halbeLupe) + "px";
  });

  zeichnung.addEventListener("mouseleave", () => {
    lupe.style.opacity = 0;
  });
});


// ===== EFFEKT: ELEMENTE BEIM SCROLLEN EINBLENDEN =====
const einblendElemente = document.querySelectorAll(
  ".zeichnungen-titel, .zeichnungen-text, .zeichnung, .konsum-werk, #konsum .werk-text, .animation-bilder"
);

const beobachter = new IntersectionObserver((eintraege) => {
  eintraege.forEach((eintrag) => {
    if (eintrag.isIntersecting) {
      eintrag.target.classList.add("sichtbar");
      beobachter.unobserve(eintrag.target); // nur einmal einblenden
    }
  });
}, { threshold: 0.15 });

einblendElemente.forEach((element) => {
  element.classList.add("einblenden");
  beobachter.observe(element);
});


// ===== STEMPELDRUCK: STEMPEL-EFFEKT =====
// Wenn die Druck-Wand ins Bild scrollt, werden die Drucke nacheinander "gestempelt".
const druckWand = document.querySelector(".druck-wand");
const drucke = document.querySelectorAll(".druck");

const stempelBeobachter = new IntersectionObserver((eintraege) => {
  if (eintraege[0].isIntersecting) {
    drucke.forEach((druck, index) => {
      setTimeout(() => druck.classList.add("gestempelt"), index * 120); // 0,12 s Abstand
    });
    stempelBeobachter.disconnect(); // nur einmal
  }
}, { threshold: 0.2 });

stempelBeobachter.observe(druckWand);

// ===== STEMPELDRUCK: GROSSANSICHT BEIM KLICK =====
drucke.forEach((druck) => {
  druck.addEventListener("click", () => {
    const ansicht = document.createElement("div");
    ansicht.className = "grossansicht";
    ansicht.innerHTML = '<img src="' + druck.src + '" alt="' + druck.alt + '">';
    ansicht.addEventListener("click", () => ansicht.remove()); // Klick schließt wieder
    document.body.appendChild(ansicht);
  });
});


// ===== PROGRAMMIERUNG: LAUFBAND OHNE LÜCKE =====
// Die Grafiken werden einmal verdoppelt, damit das Band nahtlos weiterläuft.
const spriteSpur = document.querySelector(".sprite-spur");
if (spriteSpur) {
  spriteSpur.innerHTML += spriteSpur.innerHTML;
}


// ===== KONSUM: GROSSANSICHT BEIM KLICK =====
document.querySelectorAll(".konsum-bild").forEach((bild) => {
  bild.addEventListener("click", () => {
    const ansicht = document.createElement("div");
    ansicht.className = "grossansicht";
    ansicht.innerHTML = '<img src="' + bild.src + '" alt="' + bild.alt + '">';
    ansicht.addEventListener("click", () => ansicht.remove());
    document.body.appendChild(ansicht);
  });
});


// ===== STEMPELDRUCK: MAGAZIN ZUM BLÄTTERN =====
const blaetter = document.querySelectorAll(".blatt");
const buch = document.querySelector(".buch");
const magazinZurueck = document.querySelector(".magazin-zurueck");
const magazinWeiter = document.querySelector(".magazin-weiter");
const magazinZaehler = document.querySelector(".magazin-zaehler");
let umgeblaettert = 0; // wie viele Blätter schon nach links gewendet sind

function zeigeMagazin() {
  blaetter.forEach((blatt, index) => {
    const gewendet = index < umgeblaettert;
    blatt.classList.toggle("umgeblaettert", gewendet);
    // Stapel-Reihenfolge: rechts liegt das nächste Blatt oben, links das zuletzt gewendete
    blatt.style.zIndex = gewendet ? index + 1 : blaetter.length - index;
  });
  magazinZaehler.textContent = "Doppelseite " + (umgeblaettert + 1) + " / " + (blaetter.length + 1);
  magazinZurueck.disabled = umgeblaettert === 0;
  magazinWeiter.disabled = umgeblaettert === blaetter.length;
}

function blaettern(richtung) {
  const neu = umgeblaettert + richtung;
  if (neu < 0 || neu > blaetter.length) return;
  // Das Blatt, das sich gerade dreht, kommt während der Drehung ganz nach oben
  const aktivesBlatt = blaetter[richtung > 0 ? umgeblaettert : neu];
  umgeblaettert = neu;
  zeigeMagazin();
  aktivesBlatt.style.zIndex = 40;
  setTimeout(zeigeMagazin, 900); // nach der Drehung normale Reihenfolge
}

magazinWeiter.addEventListener("click", () => blaettern(1));
magazinZurueck.addEventListener("click", () => blaettern(-1));

// Klick ins Buch: rechte Hälfte = weiter, linke Hälfte = zurück
buch.addEventListener("click", (event) => {
  const rahmen = buch.getBoundingClientRect();
  blaettern(event.clientX - rahmen.left > rahmen.width / 2 ? 1 : -1);
});

zeigeMagazin();


// ===== ILLUSTRATION: GROSSANSICHT DER MOCKUPS =====
document.querySelectorAll(".gross-klick").forEach((bild) => {
  bild.addEventListener("click", () => {
    const ansicht = document.createElement("div");
    ansicht.className = "grossansicht";
    ansicht.innerHTML = '<img src="' + bild.src + '" alt="' + bild.alt + '">';
    ansicht.addEventListener("click", () => ansicht.remove());
    document.body.appendChild(ansicht);
  });
});


// ===== ÜBER MICH: BEGRÜSSUNG AUFSTEMPELN =====
const begruessung = document.querySelector(".begruessung");
if (begruessung) {
  const begruessungsBeobachter = new IntersectionObserver((eintraege) => {
    if (eintraege[0].isIntersecting) {
      begruessung.classList.add("gestempelt");
      begruessungsBeobachter.disconnect();
    }
  }, { threshold: 0.5 });
  begruessungsBeobachter.observe(begruessung);
}


// ===== TITELSEITE: BLENDE BEIM SCROLLEN =====
// Je weiter man scrollt, desto kleiner, unschärfer und durchsichtiger wird [PORTFOLIO].
const titelseite = document.querySelector(".titelseite");
const titel = document.querySelector(".stempel-titel");
const scrollHinweis = document.querySelector(".scroll-hinweis");

function blende() {
  const fortschritt = Math.min(window.scrollY / titelseite.offsetHeight, 1); // 0 bis 1
  titel.style.opacity = 1 - fortschritt;
  titel.style.transform = "rotate(-2deg) scale(" + (1 - fortschritt * 0.35) + ") translateY(" + fortschritt * -60 + "px)";
  titel.style.filter = "url(#stempel-filter) blur(" + fortschritt * 8 + "px)";
  scrollHinweis.style.opacity = 1 - fortschritt * 3;
}

window.addEventListener("scroll", () => requestAnimationFrame(blende));
blende();


// ===== SKILLS: ERSATZ, WENN NOCH KEIN ICON-BILD DA IST =====
// Liegt z. B. bilder/icons/figma.png noch nicht im Ordner, erscheint ein Kürzel ("Fg").
function iconErsetzen(icon) {
  const ersatz = document.createElement("span");
  ersatz.className = "skill-ersatz";
  ersatz.textContent = icon.dataset.kurz;
  icon.replaceWith(ersatz);
}

document.querySelectorAll(".skill-icon").forEach((icon) => {
  if (icon.complete && icon.naturalWidth === 0) {
    iconErsetzen(icon); // Bild fehlt schon beim Laden
  } else {
    icon.addEventListener("error", () => iconErsetzen(icon));
  }
});


// ===== STEMPEL-CURSOR: KLICK HINTERLÄSST EINEN ABDRUCK =====
// Überall auf der Seite – außer auf Links, Buttons, Videos und Bildern mit eigener Funktion.
const stempelFarben = ["#f5010a", "#7aced7", "#011451"];

document.addEventListener("click", (event) => {
  // Kein Stempel auf: Links, Buttons, Videos, Magazin, Drucken, Inner-Time-Fotos, Polaroids,
  // Zeichnungen (Lupe), Spielgrafiken und allen Bildern, die sich groß öffnen
  if (event.target.closest("a, button, video, iframe, input, .buch, .druck, .konsum-bild, .gross-klick, .karussell, .grossansicht, .zeichnung, .foto, .polaroid, .sprite-band, .portrait, .skill, .stempel-werkzeug, .magazin-muster, .leiste, .fab, .menue, .rechtliches, .fusszeile")) return;

  const abdruck = document.createElement("div");
  abdruck.className = "klick-stempel";
  abdruck.style.left = event.pageX + "px";
  abdruck.style.top = event.pageY + "px";
  abdruck.style.setProperty("--dreh", Math.round(Math.random() * 40 - 20) + "deg");
  abdruck.style.maskPosition = abdruck.style.webkitMaskPosition =
    Math.round(Math.random() * -190) + "px " + Math.round(Math.random() * -190) + "px"; // jedes Mal ein anderer Ausschnitt

  // Farbe passend zum Hintergrund: auf Rot/Dunkelblau gut sichtbar
  const imHellen = event.target.closest(".hell");
  abdruck.style.backgroundColor = imHellen
    ? (Math.random() < 0.5 ? stempelFarben[0] : stempelFarben[2])
    : (Math.random() < 0.5 ? stempelFarben[0] : stempelFarben[1]);

  document.body.appendChild(abdruck);
  setTimeout(() => abdruck.remove(), 1600); // nach dem Verblassen entfernen
});


// ===== INNER TIME: KLICK AUF EIN FOTO ÖFFNET ES GROSS, NÄCHSTER KLICK SCHLIESST =====
document.querySelectorAll(".foto").forEach((bild) => {
  bild.addEventListener("click", () => {
    const ansicht = document.createElement("div");
    ansicht.className = "grossansicht";
    ansicht.innerHTML = '<img src="' + bild.src + '" alt="' + bild.alt + '">';
    ansicht.addEventListener("click", () => ansicht.remove());
    document.body.appendChild(ansicht);
  });
});

// ===== PIXEL INVADERS: GRAFIK HÜPFT BEIM ANTIPPEN (AUCH AM HANDY), BAND LÄUFT WEITER =====
document.querySelector(".sprite-spur")?.addEventListener("click", (event) => {
  const grafik = event.target.closest(".sprite");
  if (!grafik) return;
  grafik.classList.remove("huepft");
  void grafik.offsetWidth; // Animation neu starten, auch bei mehrmaligem Tippen
  grafik.classList.add("huepft");
  grafik.addEventListener("animationend", () => grafik.classList.remove("huepft"), { once: true });
});


// ===== NAVIGATION: LEISTE PASST SICH BEIM SCROLLEN AN =====
const leiste = document.querySelector(".leiste");
const leistenLinks = document.querySelectorAll(".leiste-links a");

function leisteAktualisieren() {
  const titelHoehe = document.querySelector(".titelseite").offsetHeight;
  leiste.classList.toggle("gescrollt", window.scrollY > titelHoehe * 0.6);
  leiste.classList.toggle("oben", window.scrollY <= titelHoehe * 0.6);

  // Welcher Abschnitt ist gerade zu sehen? Dessen Link bekommt den roten Strich.
  let aktuell = "";
  document.querySelectorAll("section[id]").forEach((abschnitt) => {
    if (abschnitt.getBoundingClientRect().top < window.innerHeight * 0.4) aktuell = abschnitt.id;
  });
  leistenLinks.forEach((link) => link.classList.toggle("aktiv", link.getAttribute("href") === "#" + aktuell));
}
window.addEventListener("scroll", leisteAktualisieren, { passive: true });
leisteAktualisieren();

// ===== MENÜ-BUTTON (FAB) ÖFFNET DAS VOLLBILD-MENÜ =====
const fab = document.querySelector(".fab");
const menue = document.querySelector(".menue");

function menueUmschalten(offen) {
  menue.hidden = !offen;
  fab.classList.toggle("offen", offen);
  fab.setAttribute("aria-expanded", offen);
  fab.setAttribute("aria-label", offen ? "Menü schließen" : "Menü öffnen");
  document.body.style.overflow = offen ? "hidden" : "";
}
fab.addEventListener("click", () => menueUmschalten(menue.hidden));
menue.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => menueUmschalten(false)));

// ===== IMPRESSUM & DATENSCHUTZ =====
document.querySelectorAll("[data-oeffne]").forEach((knopf) => {
  knopf.addEventListener("click", () => {
    document.getElementById(knopf.dataset.oeffne).hidden = false;
    document.body.style.overflow = "hidden";
  });
});
document.querySelectorAll(".rechtliches").forEach((fenster) => {
  fenster.addEventListener("click", (event) => {
    // Schließen über das X oder einen Klick neben das Fenster
    if (event.target === fenster || event.target.closest(".rechtliches-zu")) {
      fenster.hidden = true;
      document.body.style.overflow = "";
    }
  });
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  document.querySelectorAll(".rechtliches").forEach((f) => (f.hidden = true));
  menueUmschalten(false);
});

// ===== VIDEOS SPIELEN AUTOMATISCH, SOBALD SIE IM BILD SIND =====
// Browser erlauben automatisches Abspielen nur stumm – Ton per Klick auf das Lautsprecher-Symbol.
const videoBeobachter = new IntersectionObserver((eintraege) => {
  eintraege.forEach((eintrag) => {
    const video = eintrag.target;
    if (eintrag.isIntersecting) video.play().catch(() => {});
    else video.pause();
  });
}, { threshold: 0.4 });
document.querySelectorAll("video[data-auto]").forEach((video) => videoBeobachter.observe(video));

// ===== PIXEL INVADERS: BAND LÄUFT BEIM SCROLLEN SCHNELLER =====
let letzteScrollPos = window.scrollY;
let tempo = 1;
function bandTempo() {
  const band = document.querySelector(".sprite-spur");
  const animation = band && band.getAnimations()[0];
  if (animation) {
    tempo += (1 - tempo) * 0.08; // gleitet langsam zurück auf normales Tempo
    animation.playbackRate = tempo;
  }
  requestAnimationFrame(bandTempo);
}
window.addEventListener("scroll", () => {
  const strecke = Math.abs(window.scrollY - letzteScrollPos);
  letzteScrollPos = window.scrollY;
  tempo = Math.min(8, tempo + strecke * 0.05); // je schneller gescrollt, desto schneller das Band
}, { passive: true });
bandTempo();
