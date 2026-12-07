/* Márton Áron Általános Iskola, Vágás – a honlap szkriptje.
   Minden funkció JavaScript nélkül is használható tartalmat ad; ez csak kényelmet és mozgást tesz hozzá. */
(function () {
  "use strict";
  var lang = document.documentElement.lang === "ro" ? "ro" : "hu";
  var csokkentett = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Telefonos menü ---------- */
  var gomb = document.querySelector(".menu-gomb");
  var menu = document.getElementById("fomenu");
  if (gomb && menu) {
    gomb.addEventListener("click", function () {
      var nyitva = gomb.getAttribute("aria-expanded") === "true";
      gomb.setAttribute("aria-expanded", String(!nyitva));
      menu.classList.toggle("nyitva", !nyitva);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("nyitva")) {
        gomb.setAttribute("aria-expanded", "false");
        menu.classList.remove("nyitva");
        gomb.focus();
      }
    });
  }

  /* ---------- Lobogó zászló ---------- */
  var zaszlo = document.querySelector(".zaszlo");
  if (zaszlo) {
    var terulet = zaszlo.querySelector(".zaszlo-terulet");
    var lap = zaszlo.querySelector(".zaszlo-lap");
    var minta = lap.querySelector(".zaszlo-tartalom");
    var zGomb = zaszlo.querySelector(".zaszlo-gomb");
    var illeszt = function () {
      var w = terulet.clientWidth, h = terulet.clientHeight;
      var k = Math.min(w / 1440, h / 668);
      lap.style.transform = "translateX(-50%) scale(" + k + ")";
      lap.style.transformOrigin = "50% 0";
      lap.style.left = "50%";
    };
    if (!csokkentett) {
      var SZ = 48, W = 1440 / SZ;
      var frag = document.createDocumentFragment();
      for (var i = 0; i < SZ; i++) {
        var s = document.createElement("div");
        s.className = "szelet";
        s.style.left = i * W + "px";
        s.style.width = W + 0.6 + "px";
        s.style.animationDelay = (-i * 0.07).toFixed(2) + "s";
        var b = minta.cloneNode(true);
        b.setAttribute("aria-hidden", "true");
        b.style.left = -i * W + "px";
        s.appendChild(b);
        var a = document.createElement("div");
        a.className = "arnyek";
        a.style.animationDelay = s.style.animationDelay;
        s.appendChild(a);
        frag.appendChild(s);
      }
      minta.style.visibility = "hidden";
      lap.appendChild(frag);
      if (zGomb) {
        zGomb.hidden = false;
        var allj = function (all) {
          zaszlo.classList.toggle("all", all);
          zGomb.textContent = all ? zGomb.dataset.lobog : zGomb.dataset.all;
          zGomb.setAttribute("aria-pressed", String(all));
          try { localStorage.setItem("zaszlo-all", all ? "1" : "0"); } catch (e) {}
        };
        var mentett = null;
        try { mentett = localStorage.getItem("zaszlo-all"); } catch (e) {}
        allj(mentett === "1");
        zGomb.addEventListener("click", function () { allj(!zaszlo.classList.contains("all")); });
      }
      // ne fusson az animáció, ha nem látszik (akkumulátor)
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (es) {
          es.forEach(function (e) { zaszlo.classList.toggle("lathatatlan", !e.isIntersecting); });
        }).observe(zaszlo);
      }
    }
    illeszt();
    window.addEventListener("resize", illeszt);
  }

  /* ---------- Élő csengetési rend ---------- */
  var csengo = document.querySelector("[data-csengo]");
  if (csengo) {
    var T = JSON.parse(document.getElementById("tanev-adat").textContent);
    var SZ_ = {
      hu: {
        ora: function (n) { return n + ". óra"; },
        szunet: "Szünet", ebed: "Ebédszünet", elotte: "Még nem kezdődött a tanítás",
        utana: "Vége a mai tanításnak", hetvege: "Hétvége", szabad: "Tanítási szünnap",
        vakacio: function (v) { return v.charAt(0).toUpperCase() + v.slice(1); },
        hatra: function (p) { return "még " + p + " perc a csengetésig"; },
        kezdodik: function (o, ido) { return (o === 1 || o === 5 ? "Az " : "A ") + o + ". óra " + ido + "-kor kezdődik."; },
        holnap: function (d) { return "A tanítás " + d + " folytatódik, 8:00-kor."; },
        nap: ["vasárnap", "hétfőn", "kedden", "szerdán", "csütörtökön", "pénteken", "szombaton"],
        datum: function (d) { var h = ["január", "február", "március", "április", "május", "június", "július", "augusztus", "szeptember", "október", "november", "december"]; var n = d.getUTCDate(); var rag = { 1: "jén", 2: "án", 3: "án", 6: "án", 8: "án", 13: "án", 16: "án", 18: "án", 20: "án", 22: "án", 23: "án", 26: "án", 28: "án", 30: "án" }[n] || "én"; return h[d.getUTCMonth()] + " " + n + "-" + rag; },
        vege: "A tanév véget ért. Jó nyarat!",
        most: "Most Dobón és Bétán", idoLab: "Romániai idő szerint",
      },
      ro: {
        ora: function (n) { return "Ora " + n; },
        szunet: "Pauză", ebed: "Pauza de prânz", elotte: "Orele nu au început încă",
        utana: "Orele de azi s-au încheiat", hetvege: "Weekend", szabad: "Zi liberă",
        vakacio: function (v) { return v.charAt(0).toUpperCase() + v.slice(1); },
        hatra: function (p) { return (p === 1 ? "mai este 1 minut" : "mai sunt " + p + " " + (p % 100 >= 1 && p % 100 <= 19 ? "minute" : "de minute")) + " până sună clopoțelul"; },
        kezdodik: function (o, ido) { return "Ora " + o + " începe la " + ido + "."; },
        holnap: function (d) { return "Cursurile se reiau " + d + ", la ora 8:00."; },
        nap: ["duminică", "luni", "marți", "miercuri", "joi", "vineri", "sâmbătă"],
        datum: function (d) { var h = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"]; return "pe " + d.getUTCDate() + " " + h[d.getUTCMonth()]; },
        vege: "Anul școlar s-a încheiat. Vacanță plăcută!",
        most: "Acum, la Dobeni și la Beta", idoLab: "Ora României",
      },
    }[lang];
    // ora "08:50" -> perc
    var perc = function (s) { var p = s.split(":"); return +p[0] * 60 + +p[1]; };
    var iso = function (d) { return d.toISOString().slice(0, 10); };
    // a romániai helyi idő, a látogató időzónájától függetlenül
    var helyi = function () {
      var f = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
      var r = {};
      f.formatToParts(new Date()).forEach(function (p) { r[p.type] = p.value; });
      var nap = new Date(Date.UTC(+r.year, +r.month - 1, +r.day));
      return { nap: nap, perc: +r.hour * 60 + +r.minute + +r.second / 60 };
    };
    var tanitasiNap = function (d) {
      var s = iso(d), hn = d.getUTCDay();
      if (hn === 0 || hn === 6) return false;
      if (T.szabadnapok.indexOf(s) >= 0) return false;
      return T.modulok.some(function (m) { return s >= m.kezd && s <= m.veg; });
    };
    var kovTanitasiNap = function (d) {
      var x = new Date(d.getTime());
      for (var i = 0; i < 120; i++) { x = new Date(x.getTime() + 864e5); if (tanitasiNap(x)) return x; }
      return null;
    };
    var el = {
      most: csengo.querySelector(".csengo-most"),
      reszlet: csengo.querySelector(".csengo-reszlet"),
      sav: csengo.querySelector(".csengo-sav"),
      savBel: csengo.querySelector(".csengo-sav span"),
      lista: csengo.querySelectorAll(".oralista li"),
    };
    var folytatas = function (nap) {
      var k = kovTanitasiNap(nap);
      if (!k) return SZ_.vege;
      var kul = Math.round((k - nap) / 864e5);
      return SZ_.holnap(kul <= 6 ? SZ_.nap[k.getUTCDay()] : SZ_.datum(k));
    };
    var frissit = function () {
      var h = helyi(), s = iso(h.nap), most = "", reszlet = "", arany = null, aktiv = -1;
      var vak = T.vakaciok.filter(function (v) { return s >= v.kezd && s <= v.veg; })[0];
      if (s > T.modulok[T.modulok.length - 1].veg && !vak) { most = SZ_.vege; }
      else if (vak) { most = SZ_.vakacio(vak[lang]); reszlet = folytatas(h.nap); }
      else if (h.nap.getUTCDay() === 0 || h.nap.getUTCDay() === 6) { most = SZ_.hetvege; reszlet = folytatas(h.nap); }
      else if (!tanitasiNap(h.nap)) { most = SZ_.szabad; reszlet = folytatas(h.nap); }
      else {
        var cs = T.csengetes, elso = perc(cs[0].kezd), utolso = perc(cs[cs.length - 1].veg);
        if (h.perc < elso) { most = SZ_.elotte; reszlet = SZ_.kezdodik(1, cs[0].kezd.replace(/^0/, "")); }
        else if (h.perc >= utolso) { most = SZ_.utana; reszlet = folytatas(h.nap); }
        else {
          for (var i = 0; i < cs.length; i++) {
            var k = perc(cs[i].kezd), v = perc(cs[i].veg);
            if (h.perc >= k && h.perc < v) {
              aktiv = i;
              most = cs[i].ebed ? SZ_.ebed : SZ_.ora(cs[i].ora);
              reszlet = cs[i].kezd.replace(/^0/, "") + "–" + cs[i].veg.replace(/^0/, "") + " · " + SZ_.hatra(Math.ceil(v - h.perc));
              arany = (h.perc - k) / (v - k);
              break;
            }
            var kov = cs[i + 1];
            if (kov && h.perc >= v && h.perc < perc(kov.kezd)) {
              most = SZ_.szunet;
              reszlet = SZ_.hatra(Math.ceil(perc(kov.kezd) - h.perc)) + (kov.ebed ? "" : ". " + SZ_.kezdodik(kov.ora, kov.kezd.replace(/^0/, "")));
              arany = (h.perc - v) / (perc(kov.kezd) - v);
              break;
            }
          }
        }
        el.lista.forEach(function (li, j) {
          li.classList.toggle("most", j === aktiv);
          li.classList.toggle("mult", h.perc >= perc(cs[j].veg));
        });
      }
      el.most.textContent = most;
      el.reszlet.textContent = reszlet;
      if (arany === null) { el.sav.hidden = true; }
      else { el.sav.hidden = false; el.savBel.style.width = Math.round(arany * 100) + "%"; }
    };
    frissit();
    setInterval(frissit, 15000);
  }

  /* ---------- Idővonal: előtűnés és kitöltődő vonal ---------- */
  var idovonal = document.querySelector(".idovonal");
  if (idovonal) {
    var esemenyek = idovonal.querySelectorAll(".esemeny");
    if (!("IntersectionObserver" in window) || csokkentett) {
      esemenyek.forEach(function (e) { e.classList.add("lathato"); });
    } else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("lathato"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -12% 0px" });
      esemenyek.forEach(function (e) { io.observe(e); });
    }
    var toltes = idovonal.querySelector(".idovonal-toltes");
    if (toltes) {
      var huz = function () {
        var r = idovonal.getBoundingClientRect();
        var h = Math.max(0, Math.min(r.height - 16, window.innerHeight * 0.6 - r.top));
        toltes.style.height = h + "px";
      };
      huz();
      window.addEventListener("scroll", huz, { passive: true });
      window.addEventListener("resize", huz);
    }
  }
})();
