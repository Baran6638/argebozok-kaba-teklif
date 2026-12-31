// Bozok Sanayi Sitesi – Tüm Site Veri Odaklı Blok Konfigürasyonu
// 3 Fiziksel Blok = 6 Mimari Proje (Ada 777 A+B, Ada 778 A+B, Ada 792 A+B) · Toplam 63 B.B.

export const SITE_INFO = {
  title: "Bozok Sanayi Sitesi",
  location: "Çarşı Mah., Boğazlıyan / Yozgat",
  owner: "Gökhan Coşar",
  architect: "Mimar Muhsin Kaya (Kaya Mimarlık)",
  totalBlocks: 6,
  physicalBlocks: 3,
  totalShops: 63,
  totalFootprint: 10650.76,
  totalConstruction: 14126.37,
};

const STD_KOTS = {
  site: -0.15,
  ground: 0.0,
  wcTop: 2.80,
  mezz: 3.80,
  parapetTop: 4.40,   // +3.80 + 0.60 parapet
  railTop: 4.90,      // +4.40 + 0.50 metal korkuluk (H=110 cm)
  doorTop: 4.87,
  winBot: 5.37,
  winTop: 7.17,
  eave: 7.00,         // makas altı / oluk kirişi alt kotu
  ridge: 8.45,        // çatı mahya kotu
};

function makeStandardShops(blockId, blockName, bayWidths, frontGround, backGround, mezzAreas, doorWidths, winCodes, rowLabels) {
  const n = bayWidths.length;
  const stairDirs = [];
  for (let i = 0; i < n; i++) stairDirs.push(i % 2 === 0 ? 1 : -1);

  const shops = [];
  // Front row (-Z in local coords): 1..n
  for (let i = 0; i < n; i++) {
    const bbNo = i + 1;
    shops.push({
      uid: `${blockId}-${bbNo}`,
      blockId,
      blockName,
      bbNo,
      row: "front",
      rowLabel: `${blockName} · ${rowLabels[0]}`,
      bayIndex: i,
      bayWidth: bayWidths[i],
      groundArea: frontGround[i],
      mezzArea: mezzAreas[i],
      wcArea: 2.97,
      doorW: doorWidths[i],
      doorH: 4.87,
      winCode: winCodes[i],
      stairDir: stairDirs[i],
    });
  }
  // Back row (+Z in local coords): 2n..n+1
  for (let i = 0; i < n; i++) {
    const bbNo = 2 * n - i;
    shops.push({
      uid: `${blockId}-${bbNo}`,
      blockId,
      blockName,
      bbNo,
      row: "back",
      rowLabel: `${blockName} · ${rowLabels[1]}`,
      bayIndex: i,
      bayWidth: bayWidths[i],
      groundArea: backGround[i],
      mezzArea: mezzAreas[i],
      wcArea: 2.97,
      doorW: doorWidths[i],
      doorH: 4.87,
      winCode: winCodes[i],
      stairDir: stairDirs[i],
    });
  }
  return shops;
}

function make778BShops() {
  // Ada 778 B Blok (özel plan): 3 B.B.
  // Bay 0 (9.20 m): 1. NOLU B.B. (kuzey) & 3. NOLU B.B. (güney) — standart sırt sırta dükkan
  // Bay 1..3 (3 x 9.033 m = 27.10 m): 2. NOLU B.B. — tek parça 921,95 m² büyük sanayi holü!
  return [
    {
      uid: "778-B-1",
      blockId: "778-B",
      blockName: "778 – B Blok",
      bbNo: 1,
      row: "front",
      rowLabel: "778 – B Blok · Ön (Kuzey)",
      bayIndex: 0,
      bayWidth: 9.20,
      groundArea: 152.93,
      mezzArea: 50.00,
      wcArea: 2.97,
      doorW: 8.70,
      doorH: 4.87,
      winCode: "P2-870/180",
      stairDir: 1,
    },
    {
      uid: "778-B-3",
      blockId: "778-B",
      blockName: "778 – B Blok",
      bbNo: 3,
      row: "back",
      rowLabel: "778 – B Blok · Arka (Güney)",
      bayIndex: 0,
      bayWidth: 9.20,
      groundArea: 152.93,
      mezzArea: 50.00,
      wcArea: 2.97,
      doorW: 8.70,
      doorH: 4.87,
      winCode: "P2-870/180",
      stairDir: 1,
    },
    {
      uid: "778-B-2",
      blockId: "778-B",
      blockName: "778 – B Blok",
      bbNo: 2,
      row: "hall", // Full depth (front + back) across bays 1..3!
      rowLabel: "778 – B Blok · Büyük Hol",
      bayIndex: 1,
      baySpan: 3,
      bayWidth: 27.10,
      groundArea: 921.95,
      mezzArea: 56.50,
      wcArea: 2.97,
      doorW: 8.55,
      doorH: 4.87,
      winCode: "P2-855/180",
      stairDir: 1,
    },
  ];
}

export const BLOCKS = [
  // ========================================================
  // 1. FİZİKSEL BLOK: ADA 777 / PARSEL 1 (Kuzeydoğu "B BLOK", Doğu–Batı)
  // ========================================================
  {
    id: "777-A",
    shortLabel: "777-A",
    name: "Ada 777 – A Blok",
    adaParsel: "Ada 777 / Parsel 1",
    position: [-0.96, 0, -27.80],
    rotationY: 0,
    cameraOverview: { pos: [-0.96 + 34, 24, -27.80 - 44], target: [-0.96, 3.2, -27.80] },
    parcelArea: 5766.72,
    footprintArea: 2257.83,
    totalArea: 2999.78,
    bayWidths: [8.95, 9.20, 9.20, 9.20, 9.20, 9.20, 9.20], // 64.15 m
    colSize: 0.50,
    frontDepth: 11.75,
    mezzDepth: 5.50,
    kots: STD_KOTS,
    shops: makeStandardShops(
      "777-A", "777 – A Blok",
      [8.95, 9.20, 9.20, 9.20, 9.20, 9.20, 9.20],
      [151.04, 152.30, 152.30, 152.30, 152.30, 152.30, 154.76],
      [151.04, 152.30, 152.30, 152.30, 152.30, 152.30, 154.76],
      [41.10, 42.30, 42.30, 42.30, 42.30, 42.30, 42.30],
      [8.45, 8.70, 8.70, 8.70, 8.70, 8.70, 8.70],
      ["P1-845/180", "P2-870/180", "P2-870/180", "P2-870/180", "P2-870/180", "P2-870/180", "P2-870/180"],
      ["Ön Sıra (A)", "Arka Sıra (C)"]
    ),
  },
  {
    id: "777-B",
    shortLabel: "777-B",
    name: "Ada 777 – B Blok",
    adaParsel: "Ada 777 / Parsel 1",
    position: [59.19, 0, -27.80], // 777-B doğusunda dilatasyon ile 777-A'ya bitişik
    rotationY: 0,
    cameraOverview: { pos: [59.19 + 32, 24, -27.80 - 42], target: [59.19, 3.2, -27.80] },
    parcelArea: 5766.72,
    footprintArea: 1928.50,
    totalArea: 2561.57,
    bayWidths: [8.95, 9.20, 9.20, 9.20, 9.20, 9.20], // 54.95 m
    colSize: 0.50,
    frontDepth: 11.75,
    mezzDepth: 5.50,
    kots: STD_KOTS,
    shops: makeStandardShops(
      "777-B", "777 – B Blok",
      [8.95, 9.20, 9.20, 9.20, 9.20, 9.20],
      [144.10, 152.30, 152.30, 152.30, 152.30, 153.99],
      [144.10, 152.30, 152.30, 152.30, 152.30, 153.99],
      [39.30, 41.10, 41.10, 41.10, 41.10, 43.95],
      [8.05, 8.70, 8.70, 8.70, 8.70, 8.45],
      ["P1-805/180", "P2-870/180", "P2-870/180", "P2-870/180", "P2-870/180", "P1-845/180"],
      ["Ön Sıra (A)", "Arka Sıra (C)"]
    ),
  },

  // ========================================================
  // 2. FİZİKSEL BLOK: ADA 778 / PARSEL 1 (Güneydoğu "C BLOK", Doğu–Batı)
  // ========================================================
  {
    id: "778-A",
    shortLabel: "778-A",
    name: "Ada 778 – A Blok",
    adaParsel: "Ada 778 / Parsel 1",
    position: [-2.07, 0, 31.81],
    rotationY: 0,
    cameraOverview: { pos: [-2.07 + 34, 24, 31.81 + 44], target: [-2.07, 3.2, 31.81] },
    parcelArea: 4756.11,
    footprintArea: 2220.69,
    totalArea: 2950.35,
    bayWidths: [8.85, 9.05, 9.05, 9.05, 9.05, 9.05, 9.05], // 63.15 m
    colSize: 0.50,
    frontDepth: 11.75,
    mezzDepth: 5.50,
    kots: STD_KOTS,
    shops: makeStandardShops(
      "778-A", "778 – A Blok",
      [8.85, 9.05, 9.05, 9.05, 9.05, 9.05, 9.05],
      [145.21, 149.70, 149.70, 149.70, 149.70, 149.70, 151.92],
      [145.21, 149.70, 149.70, 149.70, 149.70, 149.70, 151.92],
      [38.90, 50.00, 50.00, 50.00, 50.00, 50.00, 50.00],
      [8.15, 8.55, 8.55, 8.55, 8.55, 8.55, 8.55],
      ["P1-815/180", "P2-855/180", "P2-855/180", "P2-855/180", "P2-855/180", "P2-855/180", "P2-855/180"],
      ["Ön Sıra (A)", "Arka Sıra (C)"]
    ),
  },
  {
    id: "778-B",
    shortLabel: "778-B",
    name: "Ada 778 – B Blok",
    adaParsel: "Ada 778 / Parsel 1",
    position: [48.25, 0, 31.81], // Joined to east of 778-A (dilatasyon)
    rotationY: 0,
    cameraOverview: { pos: [48.25 + 26, 22, 31.81 + 38], target: [48.25, 3.2, 31.81] },
    parcelArea: 4756.11,
    footprintArea: 1267.00,
    totalArea: 1541.71,
    isSpecialHall: true,
    bayWidths: [9.20, 9.03, 9.03, 9.04], // 36.30 m (bay 0 = 1 & 3 B.B., bays 1..3 = 2. B.B. 921.95 m² hol)
    colSize: 0.50,
    frontDepth: 11.75,
    mezzDepth: 5.50,
    kots: STD_KOTS,
    shops: make778BShops(),
  },

  // ========================================================
  // 3. FİZİKSEL BLOK: ADA 792 / PARSEL 1 (Batı "A BLOK", Kuzey–Güney)
  // ========================================================
  {
    id: "792-A",
    shortLabel: "792-A",
    name: "Ada 792 – A Blok",
    adaParsel: "Ada 792 / Parsel 1",
    position: [-70.57, 0, -26.19],
    rotationY: Math.PI / 2, // North-South oriented!
    cameraOverview: { pos: [-70.57 - 42, 24, -26.19 - 28], target: [-70.57, 3.2, -26.19] },
    parcelArea: 4123.30,
    footprintArea: 1488.37,
    totalArea: 2036.48,
    bayWidths: [8.95, 9.20, 9.20, 9.20, 9.20], // 45.75 m
    colSize: 0.50,
    frontDepth: 11.00, // Narrower 32.20 m total width!
    mezzDepth: 5.10,
    kots: STD_KOTS,
    shops: makeStandardShops(
      "792-A", "792 – A Blok",
      [8.95, 9.20, 9.20, 9.20, 9.20],
      [137.87, 140.11, 140.11, 140.11, 142.96],
      [137.87, 140.11, 140.11, 140.11, 142.96],
      [52.12, 53.10, 53.10, 53.10, 53.10],
      [8.45, 8.80, 8.80, 8.80, 8.80],
      ["P1-845/180", "P1-880/180", "P1-880/180", "P1-880/180", "P1-880/180"],
      ["Batı Cephe", "Doğu Cephe"]
    ),
  },
  {
    id: "792-B",
    shortLabel: "792-B",
    name: "Ada 792 – B Blok",
    adaParsel: "Ada 792 / Parsel 1",
    position: [-70.57, 0, 20.16], // Joined south of 792-A (dilatasyon)
    rotationY: Math.PI / 2,
    cameraOverview: { pos: [-70.57 - 42, 24, 20.16 + 28], target: [-70.57, 3.2, 20.16] },
    parcelArea: 4123.30,
    footprintArea: 1488.37,
    totalArea: 2036.48,
    bayWidths: [8.95, 9.20, 9.20, 9.20, 9.20], // 45.75 m
    colSize: 0.50,
    frontDepth: 11.00,
    mezzDepth: 5.10,
    kots: STD_KOTS,
    shops: makeStandardShops(
      "792-B", "792 – B Blok",
      [8.95, 9.20, 9.20, 9.20, 9.20],
      [137.87, 140.11, 140.11, 140.11, 142.96],
      [137.87, 140.11, 140.11, 140.11, 142.96],
      [52.12, 53.10, 53.10, 53.10, 53.10],
      [8.45, 8.80, 8.80, 8.80, 8.80],
      ["P1-845/180", "P1-880/180", "P1-880/180", "P1-880/180", "P1-880/180"],
      ["Batı Cephe", "Doğu Cephe"]
    ),
  },
];
