

import { ilanlariGetir } from "./veri.js";

// app.js: İlanları yükler, filtreler ve başvurulacaklar listesini yönetir.

const ADRES = "ilanlar.json";
const $ = (secici) => document.querySelector(secici);

const ALAN_ADI = {
  "on-yuz": "Ön yüz",
  "arka-uc": "Arka uç",
  veri: "Veri",
  sistem: "Sistem"
};

let ilanlar = [];

// Başvurulacaklar listesini localStorage'dan alır.
let basvuracaklarim = JSON.parse(
  localStorage.getItem("basvuracaklarim") || "[]"
);

// Durum mesajlarını yönetir.
function durum(tur, mesaj) {
  $("#durum").dataset.durum = tur;
  $("#durum").textContent = mesaj;
}

// Başvurulacaklar sayacını günceller.
function sayaciGuncelle() {
  $("#liste-sayisi").textContent =
    `Başvuracaklarım: ${basvuracaklarim.length}`;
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
  bilgi.textContent =
    `${ALAN_ADI[ilan.alan] ?? ilan.alan} · ` +
    `${ilan.tur === "staj" ? "Staj" : "İş"} · son başvuru ${ilan.sonBasvuru}`;

  const aciklama = document.createElement("p");
  aciklama.textContent = ilan.aciklama;

  // Başvurulacaklar listesi düğmesi.
  const buton = document.createElement("button");
  buton.className = "basvur";

  buton.textContent = basvuracaklarim.includes(Number(ilan.id))
    ? "Listemden çıkar"
    : "Listeme ekle";

  li.append(baslik, firma, bilgi, aciklama, buton);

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

// Alan ve arama filtrelerini birlikte uygular.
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

// İlanları veri.js üzerinden yükler.
async function baslat() {
  durum("yukleniyor", "İlanlar yükleniyor…");

  try {
    ilanlar = await ilanlariGetir(ADRES);

    sayaciGuncelle();
    suz();

  } catch (hata) {
    durum("hata", "İlanlar yüklenemedi: " + hata.message);
  }
}

// Alan seçimi değiştiğinde filtreleme yapar.
$("#alan").addEventListener("change", suz);

// Arama kutusuna yazıldığında filtreleme yapar.
$("#arama").addEventListener("input", suz);

// İlan listesindeki düğmelere tek bir dinleyici ekler.
$("#ilanlar").addEventListener("click", (olay) => {
  const buton = olay.target.closest(".basvur");

  if (!buton) return;

  const kart = buton.closest("li");
  const id = Number(kart.dataset.id);

  if (basvuracaklarim.includes(id)) {
    basvuracaklarim = basvuracaklarim.filter(
      (ilanId) => ilanId !== id
    );
  } else {
    basvuracaklarim.push(id);
  }

  // Güncel listeyi tarayıcı hafızasına kaydeder.
  localStorage.setItem(
    "basvuracaklarim",
    JSON.stringify(basvuracaklarim)
  );

  sayaciGuncelle();
  suz();
});

// Sayacı başlangıçta günceller.
sayaciGuncelle();

// Uygulamayı başlat.
baslat();
