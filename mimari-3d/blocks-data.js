// Bozok Sanayi Sitesi – Veri Odaklı Blok Konfigürasyonu
// İleride B, C, D, E, F blokları eklendiğinde bu diziye yeni blok objesi eklenmesi yeterlidir.

export const SITE_INFO = {
  title: "Bozok Sanayi Sitesi",
  location: "Çarşı Mah., Boğazlıyan / Yozgat",
  adaParsel: "Ada 777, Parsel 1 (Pafta J34D10C4A)",
  owner: "Gökhan Coşar",
  architect: "Mimar Muhsin Kaya (Kaya Mimarlık)",
};

function createABlokShops() {
  const bayWidths = [8.95, 9.20, 9.20, 9.20, 9.20, 9.20, 9.20];
  // Zemin & 1. kat alanları (DXF Mimari Proje A Blok'tan birebir çıkarılmıştır)
  const frontGround = [151.04, 152.30, 152.30, 152.30, 152.30, 152.30, 154.76];
  const backGround  = [151.04, 152.30, 152.30, 152.30, 152.30, 152.30, 154.76];
  const mezzAreas   = [41.10,  42.30,  42.30,  42.30,  42.30,  42.30,  42.30];

  // Merdiven yönü & WC tarafı (B-B Kesiti & Zemin Kat Planı'ndan: akslar 2, 4, 6, 8 etrafında simetrik)
  // stairDir: +1 => soldan sağa yükselir (WC sağda); -1 => sağdan sola yükselir (WC solda)
  const stairDirs = [+1, -1, +1, -1, +1, -1, +1];

  const shops = [];
  // Ön Sıra (A Aksı, Kuzey): 1..7 NOLU B.B.
  for (let i = 0; i < 7; i++) {
    const bbNo = i + 1;
    const isEnd1 = i === 0;
    shops.push({
      id: `A-${bbNo}`,
      blockId: "A",
      bbNo,
      row: "front", // -Z (A aksı)
      rowLabel: "Ön Sıra · A Aksı",
      bayIndex: i,
      bayWidth: bayWidths[i],
      groundArea: frontGround[i],
      mezzArea: mezzAreas[i],
      wcArea: 2.97,
      doorW: isEnd1 ? 8.45 : 8.70,
      doorH: 4.87,
      winCode: isEnd1 ? "P1-845/180" : "P2-870/180",
      stairDir: stairDirs[i],
    });
  }
  // Arka Sıra (C Aksı, Güney): 14..8 NOLU B.B. (soldan sağa bay 0..6)
  for (let i = 0; i < 7; i++) {
    const bbNo = 14 - i;
    const isEnd1 = i === 0;
    shops.push({
      id: `A-${bbNo}`,
      blockId: "A",
      bbNo,
      row: "back", // +Z (C aksı)
      rowLabel: "Arka Sıra · C Aksı",
      bayIndex: i,
      bayWidth: bayWidths[i],
      groundArea: backGround[i],
      mezzArea: mezzAreas[i],
      wcArea: 2.97,
      doorW: isEnd1 ? 8.45 : 8.70,
      doorH: 4.87,
      winCode: isEnd1 ? "P1-845/180" : "P2-870/180",
      stairDir: stairDirs[i],
    });
  }
  return shops;
}

export const BLOCKS = [
  {
    id: "A",
    name: "A Blok",
    position: [0, 0, 0],
    rotationY: 0,
    parcelArea: 5766.72,
    footprintArea: 2257.83,
    totalArea: 2999.78,
    bayWidths: [8.95, 9.20, 9.20, 9.20, 9.20, 9.20, 9.20], // toplam 64.15 m aks-aks
    colSize: 0.50,        // 50x50 cm prefabrik kolon
    frontDepth: 11.75,    // A–A1 ve B1–C (yüksek galeri holü)
    mezzDepth: 5.50,      // A1–B ve B–B1 (asma kat derinliği)
    kots: {
      site: -0.15,
      ground: 0.0,
      wcTop: 2.80,
      mezz: 3.80,
      parapetTop: 4.40,   // +3.80 + 0.60 parapet
      railTop: 4.90,      // +4.40 + 0.50 metal korkuluk (toplam H=110 cm)
      doorTop: 4.87,
      winBot: 5.37,
      winTop: 7.17,
      eave: 7.00,         // makas altı / oluk kirişi alt kotu
      ridge: 8.45,        // çatı mahya kotu
    },
    shops: createABlokShops(),
  },
];
