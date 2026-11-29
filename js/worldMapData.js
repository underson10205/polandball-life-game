// Realistic World Map Coastline Polygons (Equirectangular Projection -> 9600 x 4800)
window.PBWorldMap = (() => {
  const WORLD_W = 9600;
  const WORLD_H = 4800;

  // Map longitude (-175..180) and latitude (-62..80) onto 9600 x 4800 canvas
  function project(lon, lat) {
    const x = Math.round(((lon + 175) / 355) * (WORLD_W - 240) + 120);
    const y = Math.round(((80 - lat) / 142) * (WORLD_H - 200) + 100);
    return [x, y];
  }

  // Detailed continent & major island polygons in [lon, lat]
  const LANDMASSES = [
    // === NORTH AMERICA ===
    {
      name: 'North America',
      fill: '#86efac',
      stroke: '#dcfce7',
      coords: [
        [-166, 65], [-161, 70], [-141, 70], [-126, 70], [-110, 68], [-94, 69], [-83, 66],
        [-79, 62], [-90, 58], [-82, 55], [-79, 51], [-76, 55], [-78, 62], [-66, 60],
        [-56, 52], [-61, 46], [-66, 45], [-70, 42], [-74, 40.5], [-76, 35], [-81, 31],
        [-80, 25], [-82, 27], [-84, 30], [-90, 29], [-97, 26], [-97, 20], [-92, 18],
        [-87, 21], [-88, 16], [-83, 15], [-83, 10], [-78, 8], [-80, 7], [-85, 10],
        [-92, 15], [-104, 19], [-109, 24], [-114, 31], [-110, 23], [-115, 28], [-117, 32.5],
        [-121, 35], [-124, 40], [-124.5, 48], [-131, 54], [-139, 59], [-149, 60],
        [-154, 57], [-162, 55], [-166, 59], [-162, 62]
      ]
    },
    // Cuba
    {
      name: 'Cuba',
      fill: '#86efac',
      stroke: '#dcfce7',
      coords: [[-85, 22], [-80, 23], [-74, 20], [-77, 19.8], [-82, 21.5]]
    },
    // Greenland
    {
      name: 'Greenland',
      fill: '#f1f5f9',
      stroke: '#ffffff',
      coords: [
        [-72, 77], [-55, 81], [-32, 82], [-18, 79], [-21, 71], [-32, 68],
        [-43, 60], [-51, 63], [-54, 70], [-61, 75]
      ]
    },
    // Baffin Island
    {
      name: 'Baffin',
      fill: '#cbd5e1',
      stroke: '#f8fafc',
      coords: [[-85, 73], [-72, 71], [-62, 66], [-66, 62], [-77, 64], [-83, 69]]
    },
    // Iceland
    {
      name: 'Iceland',
      fill: '#e0f2fe',
      stroke: '#ffffff',
      coords: [[-24, 65.5], [-19, 66.3], [-13.5, 65], [-15, 63.5], [-22, 63.8]]
    },

    // === SOUTH AMERICA ===
    {
      name: 'South America',
      fill: '#4ade80',
      stroke: '#dcfce7',
      coords: [
        [-78, 9], [-75, 11], [-70, 12], [-62, 10], [-52, 5], [-49, 0], [-42, -3],
        [-35, -6], [-35, -10], [-39, -15], [-40, -21], [-43, -23], [-48, -26],
        [-53, -34], [-58, -38], [-64, -41], [-67, -47], [-69, -54], [-73, -53],
        [-75, -46], [-73, -37], [-71, -29], [-70, -18], [-77, -12], [-81, -5],
        [-80, 1], [-78, 5]
      ]
    },

    // === EUROPE (Detailed: Iberia, France, Italy boot, Greece, Scandinavia, Eastern Europe) ===
    {
      name: 'Europe',
      fill: '#a3e635',
      stroke: '#ecfccb',
      coords: [
        // Iberia & Western Europe
        [-9.5, 37], [-9, 43], [-2, 43.5], [-4.5, 48.5], [2, 51], [6, 53.5], [8.5, 54],
        // Denmark & Scandinavia
        [8.5, 57], [11, 57.5], [10, 55.5], [13, 55.5], [11, 59], [5, 60], [6, 63],
        [13, 66], [19, 70], [28, 71], [32, 69], [28, 65], [21, 65], [21, 60],
        [28, 60.5], [24, 59], [21, 56], [18, 54.5], [14, 54], [24, 59.5], [30, 60],
        // Eastern border into Asia (Urals -> Black Sea)
        [42, 66], [58, 68], [60, 56], [52, 47], [46, 46], [39, 47], [37, 45],
        [33, 45.5], [30, 46], [28.5, 41.5],
        // Greece, Balkans, Italy boot, Southern France, Spain
        [26, 40.5], [23.5, 37.5], [22, 36.5], [20, 39.5], [19, 42], [14, 45.5],
        [12.5, 44.5], [16, 41.5], [18.5, 40], [16, 38], [13.5, 41], [10, 44],
        [7.5, 43.8], [5, 43.3], [3, 42.5], [0, 39], [-5.5, 36]
      ]
    },
    // Great Britain
    {
      name: 'UK',
      fill: '#bef264',
      stroke: '#ecfccb',
      coords: [[-5.5, 50.2], [-3, 51.5], [-4.5, 53.3], [-3.5, 55], [-5.5, 57.5], [-3, 58.6], [-1.5, 57], [0, 53.5], [1.7, 52.5], [1.3, 51], [-2, 50.5]]
    },
    // Ireland
    {
      name: 'Ireland',
      fill: '#bef264',
      stroke: '#ecfccb',
      coords: [[-10, 51.8], [-9.5, 54.5], [-6, 55.2], [-6, 52.2]]
    },
    // Sicily & Sardinia
    {
      name: 'Sicily',
      fill: '#a3e635',
      stroke: '#ecfccb',
      coords: [[12.5, 37.8], [15.5, 38.2], [15, 36.7]]
    },

    // === AFRICA ===
    {
      name: 'Africa',
      fill: '#fde047',
      stroke: '#fef9c3',
      coords: [
        [-6, 35.8], [2, 36.8], [10.5, 37], [11.5, 33], [15, 32], [20, 32.5], [25, 31.5],
        [32.5, 31.2], [35, 25], [39, 18], [43, 12], [51, 11.5], [49, 6], [42, 0],
        [40, -6], [40.5, -14], [35, -20], [32.5, -26], [28, -33], [20, -34.8],
        [18, -33], [15, -26], [12, -17], [13, -9], [9, -2], [9.5, 4], [3, 6.4],
        [-4, 5], [-8, 4.5], [-14, 9], [-17.5, 14.7], [-16, 21], [-13, 28], [-9.5, 32]
      ]
    },
    // Madagascar
    {
      name: 'Madagascar',
      fill: '#fde047',
      stroke: '#fef9c3',
      coords: [[49.5, -12.5], [50, -16], [47, -25], [44, -25], [44.5, -17]]
    },

    // === ARABIA & ASIA (Middle East, India, SE Asia, China, Korea, Siberia) ===
    {
      name: 'Asia',
      fill: '#6ee7b7',
      stroke: '#d1fae5',
      coords: [
        // Turkey & Middle East
        [27, 41], [35, 42], [41, 41.5], [48, 40], [50, 46], [58, 56], [60, 68],
        // Northern Russia / Siberia
        [72, 72], [88, 74], [105, 77], [125, 73], [148, 72], [170, 69], [178, 66],
        [168, 60], [160, 52], [155, 58], [142, 59], [136, 54], [141, 51],
        // East Asia (Korea, China)
        [135, 44], [131, 42.5], [129, 35.2], [126, 35], [126, 38], [124, 40],
        [121, 39], [118, 39], [122, 37], [120, 34], [122, 31], [120, 26],
        [114, 22.3], [108, 21.5],
        // Southeast Asia (Vietnam, Thailand, Malay Peninsula)
        [109, 13], [105, 9], [101, 13.5], [100, 9], [104, 1.3], [100, 5], [98, 14],
        [96, 16.5], [92, 21.5], [88, 22],
        // India
        [85, 19.5], [80, 13], [77.5, 8], [75, 12], [72.5, 20], [69, 23],
        // Pakistan, Iran, Arabian Peninsula
        [66, 25], [57, 25.5], [52, 27], [48, 30], [50, 26], [56, 26], [59.5, 22.5],
        [54, 17], [45, 13], [43, 13], [39, 21], [35, 29.5], [34.5, 31.5], [36, 36.5], [27, 36.8]
      ]
    },
    // Sri Lanka
    {
      name: 'Sri Lanka',
      fill: '#6ee7b7',
      stroke: '#d1fae5',
      coords: [[80, 9.8], [81.8, 7.5], [80.5, 6], [79.8, 7.8]]
    },
    // Taiwan
    {
      name: 'Taiwan',
      fill: '#6ee7b7',
      stroke: '#d1fae5',
      coords: [[121.5, 25.2], [121.8, 22.8], [120.7, 22], [120.2, 23.8]]
    },
    // Japan (Hokkaido, Honshu, Kyushu)
    {
      name: 'Japan Hokkaido',
      fill: '#fda4af',
      stroke: '#ffe4e6',
      coords: [[140, 42], [141.5, 45.3], [145.5, 43.4], [143.2, 42], [141, 41.5]]
    },
    {
      name: 'Japan Honshu',
      fill: '#fda4af',
      stroke: '#ffe4e6',
      coords: [[131, 34], [133, 35.5], [136.5, 37], [139.5, 39], [141.5, 41.2], [141.8, 38.5], [140.8, 35.7], [139, 35.2], [136, 34], [133, 33.8]]
    },
    {
      name: 'Japan Kyushu',
      fill: '#fda4af',
      stroke: '#ffe4e6',
      coords: [[129.6, 33.5], [131.8, 33.2], [131.2, 31.2], [130, 31.5]]
    },
    // Philippines
    {
      name: 'Philippines',
      fill: '#6ee7b7',
      stroke: '#d1fae5',
      coords: [[120, 18.5], [122.5, 16.5], [126, 9], [124.5, 6], [122, 7.5], [120.5, 14]]
    },
    // Indonesia (Sumatra, Java, Borneo, New Guinea)
    {
      name: 'Sumatra',
      fill: '#6ee7b7',
      stroke: '#d1fae5',
      coords: [[95.5, 5.5], [99, 3], [105.5, -5.8], [103.5, -5.5], [98, 0.5]]
    },
    {
      name: 'Java',
      fill: '#6ee7b7',
      stroke: '#d1fae5',
      coords: [[105.5, -6.2], [114.5, -8.2], [113.5, -8.8], [105.8, -7]]
    },
    {
      name: 'Borneo',
      fill: '#6ee7b7',
      stroke: '#d1fae5',
      coords: [[109, 1.5], [117, 6.8], [119, 1], [116, -3.5], [111, -3]]
    },
    {
      name: 'New Guinea',
      fill: '#fdba74',
      stroke: '#ffedd5',
      coords: [[131, -1.5], [141, -2.5], [150, -10], [143, -8.5], [136, -5]]
    },

    // === OCEANIA ===
    {
      name: 'Australia',
      fill: '#fdba74',
      stroke: '#ffedd5',
      coords: [
        [114, -22], [122, -18], [129, -15], [136, -12], [136, -15], [141, -16],
        [142.5, -11], [146, -18], [153.5, -28], [150, -37.5], [145, -38.5],
        [139, -35.5], [135, -34], [129, -31.8], [122, -34], [115, -34], [113.5, -27]
      ]
    },
    {
      name: 'Tasmania',
      fill: '#fdba74',
      stroke: '#ffedd5',
      coords: [[145, -40.8], [148.2, -41.2], [147, -43.5], [145.5, -43]]
    },
    {
      name: 'New Zealand',
      fill: '#fdba74',
      stroke: '#ffedd5',
      coords: [[173, -35], [178, -37.5], [175, -41.5], [170, -46], [167, -45.5], [172, -40]]
    },
    // Hawaii
    {
      name: 'Hawaii',
      fill: '#86efac',
      stroke: '#dcfce7',
      coords: [[-158, 21.5], [-155, 19.5], [-156, 18.8], [-159.5, 22]]
    },

    // === ANTARCTICA ===
    {
      name: 'Antarctica',
      fill: '#e2e8f0',
      stroke: '#ffffff',
      coords: [
        [-175, -66], [-120, -64], [-65, -62], [-30, -65], [20, -64],
        [80, -63], [140, -65], [180, -66], [180, -78], [-175, -78]
      ]
    }
  ];

  // Pre-project all landmasses once for ultra-fast Canvas2D rendering
  const PROJECTED_LANDMASSES = LANDMASSES.map(lm => ({
    name: lm.name,
    fill: lm.fill,
    stroke: lm.stroke,
    pts: lm.coords.map(([lon, lat]) => project(lon, lat))
  }));

  return {
    WORLD_W,
    WORLD_H,
    project,
    PROJECTED_LANDMASSES
  };
})();
