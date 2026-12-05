
// app.js: ilanlar.json dosyasını okur ve ilanları kart olarak sayfaya basar.

const ADRES = "ilanlar.json";
const $ = (secici) => document.querySelector(secici);

const ALAN_ADI = {
  "on-yuz": "Ön yüz",
  "arka-uc": "Arka uç",
  veri: "Veri",
  sistem: "Sistem"
};

let ilanlar = [];

// Durum mesajlarını yönetir.
function durum(tur, mesaj) {
  $("#durum").dataset.durum = tur;
  $("#durum").textContent = mesaj;
}

// İlan kartı oluşturur.
function kart(ilan) {
  const li = document.createElement("li");
  li.className = "kart";
  li.dataset.id = ilan.id;

  const baslik = document.createElement("h3");
  baslik.textContent = ilan.pozisyon;

  const firma = document.createElement("p");
  firma.textContent = `${ilan.firma} · ${ilan.sehir}`;

  const bilgi = document.createElement("p");
  bilgi.textContent = `${ALAN_ADI[ilan.alan] ?? ilan.alan} · ` +
    `${ilan.tur === "staj" ? "Staj" : "İş"} · son başvuru ${ilan.sonBasvuru}`;

  const aciklama = document.createElement("p");
  aciklama.textContent = ilan.aciklama;

  li.append(baslik, firma, bilgi, aciklama);

  return li;
}

// İlanları ekrana çizer.
function ciz(liste) {
  $("#ilanlar").replaceChildren(...liste.map(kart));

  if (liste.length === 0) {
    durum("bos", "Gösterilecek ilan yok.");
  } else {
    durum("veri", `${liste.length} ilan`);
  }
}

// Alan ve arama filtresini birlikte uygular.
function suz() {
  const alan = $("#alan").value;
  const arama = $("#arama").value.toLocaleLowerCase("tr");

  const sonuc = ilanlar.filter((ilan) => {
    const alanUygun = alan === "" || ilan.alan === alan;

    const metinUygun =
      ilan.pozisyon.toLocaleLowerCase("tr").includes(arama) ||
      ilan.firma.toLocaleLowerCase("tr").includes(arama);

    return alanUygun && metinUygun;
  });

  ciz(sonuc);
}

// İlanları JSON dosyasından yükler.
async function baslat() {
  durum("yukleniyor", "İlanlar yükleniyor…");

  try {
    const yanit = await fetch(ADRES);

    if (!yanit.ok) {
      throw new Error("HTTP " + yanit.status);
    }

    ilanlar = await yanit.json();

    suz();

  } catch (hata) {
    durum("hata", "İlanlar yüklenemedi: " + hata.message);
  }
}

// Filtre ve arama olayları.
$("#alan").addEventListener("change", suz);
$("#arama").addEventListener("input", suz);

// Uygulamayı başlat.
baslat();
