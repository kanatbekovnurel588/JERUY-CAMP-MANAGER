/**
 * ============================================================================
 * JERUY CAMP MANAGER — ИГРОВОЙ ДВИЖОК 2D-СИМУЛЯЦИИ (СТРОГИЙ ВИД СВЕРХУ 90°)
 * ============================================================================
 */

// 1. ГЛОБАЛЬНОЕ СОСТОЯНИЕ И НАСТРОЙКИ КАМЕРЫ
const STATE = {
  isNight: false,
  isSnow: false,
  activeFilter: 'all',
  selectedBuildingId: null,
  hoveredBuildingId: null,
  activeCampFocus: 'pioneer',
  camera: {
    x: -120,
    y: -140,
    zoom: 0.85,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    hasMoved: false
  },
  worldWidth: 2400,
  worldHeight: 1500,
  selectedRoomId: null,
  selectedFloor: 1,
  portalMode: 'worker',
  adminAuthenticated: false,
  workerTab: 'beds',
  workerCamp: 'all'
};

// Расписание спортивных секций и фитнес-зала с контролем вместимости
const SPORTS_SLOTS = [
  { id: 's1', camp: 'Пионерский', title: 'Фитнес-зал (Утро)', time: '08:00 – 09:30', capacity: 15, booked: 11, attendees: ['Токтогулов А.', 'Исаков Б.', 'Алиев Р.', 'Касымов Э.'] },
  { id: 's2', camp: 'Пионерский', title: 'Мини-футбол (Поле)', time: '19:00 – 20:30', capacity: 14, booked: 14, attendees: ['Садыков Т.', 'Беков Н.', 'Султанов Д.', 'Осмонов К.'] },
  { id: 's3', camp: 'Пионерский', title: 'Волейбол (Площадка)', time: '20:30 – 22:00', capacity: 12, booked: 9, attendees: ['Асанова Г.', 'Джумабаева А.', 'Ким В.'] },
  { id: 's4', camp: 'Лагерь 2700', title: 'Фитнес-центр 2700 (Дневная)', time: '20:00 – 21:30', capacity: 12, booked: 10, attendees: ['Мамбетов У.', 'Эркинбеков Т.'] },
  { id: 's5', camp: 'Лагерь 2700', title: 'Фитнес-центр 2700 (Ночная)', time: '09:00 – 10:30', capacity: 12, booked: 6, attendees: ['Сыдыков Б.', 'Жумалиев Н.'] }
];

// Очередь нераспределенных сотрудников при нехватке мест или конфликте правил
let HR_WAITLIST = [
  { id: 'w1', name: 'Садыков Талант М.', role: 'Слесарь-ремонтник', dept: 'Фабрика', camp: 'Пионерский', shift: 'night', gender: 'M', reason: 'Корпус П2 (Ночь): свободные комнаты заполнены' },
  { id: 'w2', name: 'Асанова Гульнара К.', role: 'Инженер-геолог', dept: 'Рудник', camp: 'Лагерь 2700', shift: 'day', gender: 'F', reason: 'Конфликт правил №1 и №4: женщина приписана к 2700, но женский этаж только в П3' },
  { id: 'w3', name: 'Ниязов Бакытбек О.', role: 'Водитель БелАЗ', dept: 'Транспорт', camp: 'Пионерский', shift: 'day', gender: 'M', reason: 'Ожидает подтверждения выезда сменщика' }
];

// Список зданий и объектов инфраструктуры на карте двух лагерей
const BUILDINGS = [
  // ================= ЛАГЕРЬ «ПИОНЕРСКИЙ» (1800 м) =================
  {
    id: 'P1', code: 'П1', name: 'Корпус П1', camp: 'pioneer', campLabel: 'Пионерский • 1800 м',
    category: 'residential', subtitle: 'Инженеры и руководители',
    x: 240, y: 690, w: 220, h: 110, roofColor: '#334155', accentColor: '#f59e0b',
    floors: 2, roomsCount: 30, totalBeds: 60, occupiedBeds: 52, status: 'Работает',
    hasWarning: false, hasMaintenance: true
  },
  {
    id: 'P2', code: 'П2', name: 'Корпус П2', camp: 'pioneer', campLabel: 'Пионерский • 1800 м',
    category: 'residential', subtitle: 'Фабрика, энергетика, ремонт',
    x: 510, y: 690, w: 280, h: 120, roofColor: '#293548', accentColor: '#3b82f6',
    floors: 2, roomsCount: 35, totalBeds: 140, occupiedBeds: 124, status: 'Работает',
    hasWarning: true, hasMaintenance: true
  },
  {
    id: 'P3', code: 'П3', name: 'Корпус П3', camp: 'pioneer', campLabel: 'Пионерский • 1800 м',
    category: 'residential', subtitle: 'Транспорт, хозслужба; 2-й этаж женский',
    x: 240, y: 860, w: 250, h: 115, roofColor: '#334155', accentColor: '#ec4899',
    floors: 2, roomsCount: 25, totalBeds: 100, occupiedBeds: 82, status: 'Работает',
    hasWarning: false, hasMaintenance: false
  },
  {
    id: 'P4', code: 'П4', name: 'Корпус П4', camp: 'pioneer', campLabel: 'Пионерский • 1800 м',
    category: 'residential', subtitle: 'Гости и подрядчики',
    x: 540, y: 860, w: 210, h: 110, roofColor: '#3b485e', accentColor: '#10b981',
    floors: 2, roomsCount: 25, totalBeds: 50, occupiedBeds: 31, status: 'Работает',
    hasWarning: false, hasMaintenance: false
  },
  // Спортивные объекты лагеря «Пионерский»
  {
    id: 'FIT_P', code: 'ФИТ', name: 'Фитнес-центр', camp: 'pioneer', campLabel: 'Пионерский • 1800 м',
    category: 'sports', subtitle: 'Тренажерный зал и кардиозона (15 мест/слот)',
    x: 840, y: 690, w: 150, h: 105, roofColor: '#1e3a5f', accentColor: '#38bdf8',
    roomsCount: 3, totalBeds: 15, occupiedBeds: 11, status: 'Работает'
  },
  {
    id: 'FOOTBALL', code: 'ФУТ', name: 'Футбольное поле', camp: 'pioneer', campLabel: 'Пионерский • 1800 м',
    category: 'sports', subtitle: 'Открытое поле с искусственным газоном (14 мест)',
    x: 840, y: 830, w: 230, h: 145, roofColor: '#15803d', accentColor: '#4ade80',
    isPitch: true, roomsCount: 1, totalBeds: 14, occupiedBeds: 14, status: 'Заполнено'
  },
  {
    id: 'VOLLEY', code: 'ВОЛ', name: 'Волейбольная площадка', camp: 'pioneer', campLabel: 'Пионерский • 1800 м',
    category: 'sports', subtitle: 'Спортивная площадка с разметкой (12 мест)',
    x: 1100, y: 830, w: 120, h: 145, roofColor: '#b45309', accentColor: '#fbbf24',
    isCourt: true, roomsCount: 1, totalBeds: 12, occupiedBeds: 9, status: 'Работает'
  },
  // Административные и хозяйственные здания лагеря «Пионерский»
  {
    id: 'ADMIN_P', code: 'АДМ', name: 'Администрация и КПП', camp: 'pioneer', campLabel: 'Пионерский • 1800 м',
    category: 'admin', subtitle: 'Комендатура, диспетчерская, охрана',
    x: 240, y: 540, w: 180, h: 90, roofColor: '#1e293b', accentColor: '#f59e0b',
    roomsCount: 8, totalBeds: 0, occupiedBeds: 0, status: 'Работает'
  },
  {
    id: 'CANTEEN_P', code: 'СТЛ', name: 'Столовая «Пионерский»', camp: 'pioneer', campLabel: 'Пионерский • 1800 м',
    category: 'admin', subtitle: 'Горячее питание для дневной и ночной смен',
    x: 460, y: 540, w: 200, h: 90, roofColor: '#273549', accentColor: '#f97316',
    roomsCount: 4, totalBeds: 0, occupiedBeds: 0, status: 'Работает'
  },
  {
    id: 'MED_P', code: 'МЕД', name: 'Медпункт и Котельная', camp: 'pioneer', campLabel: 'Пионерский • 1800 м',
    category: 'admin', subtitle: 'Предсменный медосмотр и энергоблок',
    x: 700, y: 540, w: 160, h: 90, roofColor: '#334155', accentColor: '#ef4444',
    roomsCount: 5, totalBeds: 0, occupiedBeds: 0, status: 'Работает'
  },

  // ================= ЛАГЕРЬ «2700» (ВЫСОТА 2700 м) =================
  {
    id: 'L1', code: 'Л1', name: 'Корпус Л1', camp: 'camp2700', campLabel: 'Лагерь 2700 • 2700 м',
    category: 'residential', subtitle: 'Рудник, дневная смена [ДЕНЬ]',
    x: 1520, y: 260, w: 270, h: 120, roofColor: '#1e3a8a', accentColor: '#3b82f6',
    floors: 2, roomsCount: 32, totalBeds: 125, occupiedBeds: 114, status: 'Работает',
    hasWarning: false, hasMaintenance: false
  },
  {
    id: 'L2', code: 'Л2', name: 'Корпус Л2', camp: 'camp2700', campLabel: 'Лагерь 2700 • 2700 м',
    category: 'residential', subtitle: 'Рудник, ночная смена [НОЧЬ]',
    x: 1840, y: 260, w: 270, h: 120, roofColor: '#312e81', accentColor: '#818cf8',
    floors: 2, roomsCount: 32, totalBeds: 125, occupiedBeds: 109, status: 'Работает',
    hasWarning: true, hasMaintenance: true
  },
  {
    id: 'FIT_2700', code: 'ФИТ', name: 'Фитнес-центр 2700', camp: 'camp2700', campLabel: 'Лагерь 2700 • 2700 м',
    category: 'sports', subtitle: 'Тренажерный зал высокогорного лагеря (12 мест)',
    x: 1840, y: 430, w: 160, h: 100, roofColor: '#1e3a5f', accentColor: '#38bdf8',
    roomsCount: 2, totalBeds: 12, occupiedBeds: 10, status: 'Работает'
  },
  {
    id: 'ADMIN_2700', code: 'ШТАБ', name: 'Штаб рудника и Столовая 2700', camp: 'camp2700', campLabel: 'Лагерь 2700 • 2700 м',
    category: 'admin', subtitle: 'Диспетчерская карьера, медпункт и столовая',
    x: 1520, y: 430, w: 270, h: 100, roofColor: '#1e293b', accentColor: '#f59e0b',
    roomsCount: 6, totalBeds: 0, occupiedBeds: 0, status: 'Работает'
  }
];

// База данных комнат и койко-мест по корпусам и этажам
const ROOMS_DB = {};

function initRoomsDatabase() {
  const sampleNamesM = ['Иванов А.С.', 'Беков Н.К.', 'Касымов Э.Т.', 'Алиев Р.М.', 'Осмонов К.Б.', 'Султанов Д.А.', 'Мамбетов У.Р.', 'Эркинбеков Т.С.', 'Сыдыков Б.А.', 'Жумалиев Н.К.'];
  const sampleNamesF = ['Асанова Г.К.', 'Джумабаева А.С.', 'Токтосунова М.Б.', 'Кыдырова Н.А.', 'Абдыкадырова З.Т.', 'Исмаилова Ч.Р.'];
  let nameIdx = 0;

  BUILDINGS.filter(b => b.category === 'residential').forEach(b => {
    ROOMS_DB[b.id] = { 1: [], 2: [] };
    const bedsPerRoom = b.id === 'P1' || b.id === 'P4' ? 2 : 4;
    const roomsPerFloor = 8;

    for (let floor = 1; floor <= 2; floor++) {
      // Второй этаж корпуса П3 закреплен за женщинами (Правило №4)
      const isFemaleFloor = (b.id === 'P3' && floor === 2);
      for (let r = 1; r <= roomsPerFloor; r++) {
        const roomNum = `${floor}0${r}`;
        let shift = (r % 2 === 1) ? 'day' : 'night';
        if (b.id === 'L1') shift = 'day';
        if (b.id === 'L2') shift = 'night';

        // Отдельные комнаты выведены на ремонт (Правило №5)
        const isRenovation = ((b.id === 'P2' && floor === 2 && r === 4) ||
                              (b.id === 'P1' && floor === 1 && r === 8) ||
                              (b.id === 'L2' && floor === 2 && r === 7));

        const beds = [];
        for (let k = 1; k <= bedsPerRoom; k++) {
          let occupant = null;
          let rotator = null;
          if (!isRenovation) {
            if ((r + k) % 3 !== 0) {
              const pool = isFemaleFloor ? sampleNamesF : sampleNamesM;
              occupant = pool[nameIdx % pool.length];
              rotator = pool[(nameIdx + 3) % pool.length] + ' (дома)';
              nameIdx++;
            }
          }
          beds.push({
            bedNum: k,
            occupant: occupant,
            rotator: rotator,
            shift: shift
          });
        }

        ROOMS_DB[b.id][floor].push({
          id: `${b.id}_${roomNum}`,
          buildingId: b.id,
          floor: floor,
          number: roomNum,
          shift: shift,
          isFemaleOnly: isFemaleFloor,
          isRenovation: isRenovation,
          beds: beds
        });
      }
    }
  });
}

// 2. ОБЪЕКТЫ ОКРУЖЕНИЯ, ТРАНСПОРТ И ВАХТОВИКИ НА КАРТЕ
const TREES = [];
const ROCKS = [];
const STREET_LAMPS = [];
const VEHICLES = [];
const WORKERS = [];

function initWorldEntities() {
  // Деревья вокруг лагеря «Пионерский» (1800 м)
  const treeZones = [
    { xMin: 80, xMax: 1250, yMin: 430, yMax: 495, count: 12 },
    { xMin: 80, xMax: 190, yMin: 520, yMax: 1050, count: 9 },
    { xMin: 200, xMax: 1250, yMin: 1030, yMax: 1180, count: 12 },
    { xMin: 1180, xMax: 1300, yMin: 560, yMax: 950, count: 5 }
  ];
  treeZones.forEach(z => {
    for (let i = 0; i < z.count; i++) {
      const x = z.xMin + Math.random() * (z.xMax - z.xMin);
      const y = z.yMin + Math.random() * (z.yMax - z.yMin);
      const radius = 10 + Math.random() * 9;
      const overlapsBuilding = BUILDINGS.some(b =>
        x + radius > b.x - 12 &&
        x - radius < b.x + b.w + 12 &&
        y + radius > b.y - 12 &&
        y - radius < b.y + b.h + 12
      );
      if (!overlapsBuilding) {
        TREES.push({
          x,
          y,
          radius,
          shade: Math.random() > 0.5 ? '#3f684c' : '#4a7055'
        });
      }
    }
  });

  // Горные камни и валуны на плато 2700 м
  for (let i = 0; i < 26; i++) {
    const x = 1350 + Math.random() * 950;
    const y = 80 + Math.random() * 620;
    const rx = 8 + Math.random() * 16;
    const ry = 6 + Math.random() * 12;
    const overlapsBuilding = BUILDINGS.some(b =>
      x + rx > b.x - 12 &&
      x - rx < b.x + b.w + 12 &&
      y + ry > b.y - 12 &&
      y - ry < b.y + b.h + 12
    );
    if (!overlapsBuilding) {
      ROCKS.push({
        x,
        y,
        rx,
        ry,
        angle: Math.random() * Math.PI
      });
    }
  }

  // Уличные фонари вдоль дорожек
  const lampCoords = [
    [220, 665], [485, 665], [810, 665], [220, 835], [515, 835], [810, 835],
    [1500, 405], [1815, 405], [2120, 405]
  ];
  lampCoords.forEach(([x, y]) => STREET_LAMPS.push({ x, y }));

  // Вахтовый и служебный транспорт на дорогах
  VEHICLES.push(
    { x: 180, y: 1005, speed: 55, dir: 1, color: '#f59e0b', label: 'ВАХТА-01', route: 'pioneer' },
    { x: 950, y: 1005, speed: 45, dir: -1, color: '#38bdf8', label: 'СЛУЖБ-04', route: 'pioneer' },
    { x: 1480, y: 565, speed: 40, dir: 1, color: '#eab308', label: 'РУДНИК-12', route: 'camp2700' }
  );

  // Сотрудники, перемещающиеся по пешеходным дорожкам
  const workerPaths = [
    { x1: 350, y1: 660, x2: 560, y2: 660, color: '#f59e0b' },
    { x1: 620, y1: 830, x2: 890, y2: 830, color: '#38bdf8' },
    { x1: 360, y1: 835, x2: 360, y2: 650, color: '#ec4899' },
    { x1: 1620, y1: 400, x2: 1920, y2: 400, color: '#60a5fa' },
    { x1: 1750, y1: 400, x2: 1750, y2: 430, color: '#f59e0b' }
  ];
  workerPaths.forEach((p, idx) => {
    WORKERS.push({
      ...p,
      t: (idx * 0.23) % 1,
      dir: idx % 2 === 0 ? 1 : -1,
      speed: 0.12 + (idx % 3) * 0.04
    });
  });
}

// Частицы снега для погодного эффекта
const SNOW_PARTICLES = Array.from({ length: 120 }, () => ({
  x: Math.random() * 2000,
  y: Math.random() * 1200,
  r: 1.5 + Math.random() * 2.5,
  vy: 25 + Math.random() * 35,
  vx: -10 + Math.random() * 20
}));

// Границы каждой карты лагеря (карта не двигается, показывается целиком)
const CAMP_REGIONS = {
  pioneer: { x: 60, y: 410, w: 1270, h: 820, label: 'Пионерский • 1800 м' },
  camp2700: { x: 1380, y: 110, w: 900, h: 600, label: 'Лагерь 2700 • 2700 м' }
};
const CAMP_ORDER = ['pioneer', 'camp2700'];

// 3. ИНИЦИАЛИЗАЦИЯ ХОЛСТА И ЦИКЛА ОТРИСОВКИ
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let lastTime = performance.now();

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  fitCampView();
}
window.addEventListener('resize', resizeCanvas);

// Перевод экранных координат в мировые координаты карты
function screenToWorld(sx, sy) {
  return {
    x: (sx - STATE.camera.x) / STATE.camera.zoom,
    y: (sy - STATE.camera.y) / STATE.camera.zoom
  };
}

// 4. ПОСЛОЙНАЯ ОТРИСОВКА КАРТЫ (СТРОГИЙ ВИД СВЕРХУ 90°)
function drawTerrainLayer() {
  // Базовый высокогорный рельеф
  ctx.fillStyle = '#263238';
  ctx.fillRect(0, 0, STATE.worldWidth, STATE.worldHeight);

  // Долина лагеря «Пионерский» (1800 м)
  ctx.fillStyle = '#2d3b32';
  ctx.beginPath();
  ctx.roundRect(60, 410, 1260, 820, 40);
  ctx.fill();

  // Координатная сетка ландшафта
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 1;
  const tileSize = 60;
  for (let x = 0; x < STATE.worldWidth; x += tileSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, STATE.worldHeight);
    ctx.stroke();
  }
  for (let y = 0; y < STATE.worldHeight; y += tileSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(STATE.worldWidth, y);
    ctx.stroke();
  }

  // Горный гребень между отметками 1800 м и 2700 м
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(1250, 0);
  ctx.quadraticCurveTo(1380, 500, 1320, 1500);
  ctx.stroke();

  // Высокогорное плато лагеря «2700»
  ctx.fillStyle = '#374151';
  ctx.beginPath();
  ctx.roundRect(1420, 160, 820, 480, 36);
  ctx.fill();

  // Снежный покров у верхних границ карты и горных склонов
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(2400, 0);
  ctx.lineTo(2400, 140);
  ctx.quadraticCurveTo(1900, 110, 1500, 155);
  ctx.quadraticCurveTo(900, 90, 0, 160);
  ctx.closePath();
  ctx.fill();

  // Локальные снежные участки на высоте 2700 м
  ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.beginPath();
  ctx.ellipse(2180, 210, 90, 45, 0.2, 0, Math.PI * 2);
  ctx.ellipse(1470, 200, 70, 35, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Подписи зон на местности
  ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
  ctx.font = '800 22px Inter, sans-serif';
  ctx.fillText('ЛАГЕРЬ «ПИОНЕРСКИЙ» • ВЫСОТА 1800 М', 240, 505);
  ctx.fillText('ЛАГЕРЬ «2700» • ВЫСОТА 2700 М (РУДНИК)', 1520, 225);
}

function drawRoadsAndPathsLayer() {
  // Основная асфальтовая дорога в лагере «Пионерский»
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(100, 990, 1180, 36);

  // Осевая разметка дороги
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(110, 1008);
  ctx.lineTo(1270, 1008);
  ctx.stroke();
  ctx.setLineDash([]);

  // Горная грунтовая трасса между лагерями 1800 м и 2700 м
  ctx.strokeStyle = '#57534e';
  ctx.lineWidth = 28;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(1260, 1008);
  ctx.lineTo(1380, 880);
  ctx.lineTo(1350, 700);
  ctx.lineTo(1460, 565);
  ctx.lineTo(2150, 565);
  ctx.stroke();

  // Внутреннее гравийное покрытие трассы
  ctx.strokeStyle = '#78716c';
  ctx.lineWidth = 18;
  ctx.stroke();

  // Пешеходные дорожки в лагере «Пионерский»
  ctx.fillStyle = '#64748b';
  ctx.fillRect(220, 650, 800, 18);
  ctx.fillRect(220, 825, 860, 18);
  ctx.fillRect(485, 650, 18, 340);
  ctx.fillRect(805, 650, 18, 340);

  // Пешеходные дорожки в лагере «2700»
  ctx.fillRect(1500, 395, 630, 18);
  ctx.fillRect(1810, 260, 18, 280);
}

function isBuildingMatchedByFilter(b) {
  const f = STATE.activeFilter;
  if (f === 'all') return true;
  if (f === 'residential') return b.category === 'residential';
  if (f === 'sports') return b.category === 'sports';
  if (f === 'admin') return b.category === 'admin';
  if (f === 'available') return b.totalBeds > 0 && (b.totalBeds - b.occupiedBeds) > 0;
  if (f === 'warning') return b.hasWarning || (b.totalBeds > 0 && b.occupiedBeds >= b.totalBeds);
  if (f === 'maintenance') return b.hasMaintenance;
  return true;
}

function drawBuildingsLayer() {
  BUILDINGS.forEach(b => {
    const isMatched = isBuildingMatchedByFilter(b);
    const isSelected = STATE.selectedBuildingId === b.id;
    const isHovered = STATE.hoveredBuildingId === b.id;

    ctx.save();
    if (!isMatched) {
      ctx.globalAlpha = 0.28;
    }

    // Мягкая тень здания на земле
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(b.x + 8, b.y + 10, b.w, b.h);

    // Специальная отрисовка открытых спортивных площадок
    if (b.isPitch) {
      drawFootballPitch(b);
    } else if (b.isCourt) {
      drawVolleyballCourt(b);
    } else {
      // Крыша здания (строгий вид сверху 90°)
      ctx.fillStyle = b.roofColor;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 6);
      ctx.fill();

      // Продольный конек крыши
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x + 12, b.y + b.h / 2);
      ctx.lineTo(b.x + b.w - 12, b.y + b.h / 2);
      ctx.stroke();

      // Поперечные ребра кровли
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 1;
      for (let rx = b.x + 20; rx < b.x + b.w - 15; rx += 22) {
        ctx.beginPath();
        ctx.moveTo(rx, b.y + 6);
        ctx.lineTo(rx, b.y + b.h - 6);
        ctx.stroke();
      }

      // Вентиляционные и климатические блоки на крыше
      ctx.fillStyle = '#475569';
      ctx.fillRect(b.x + 18, b.y + 14, 18, 18);
      ctx.strokeStyle = '#94a3b8';
      ctx.strokeRect(b.x + 18, b.y + 14, 18, 18);

      if (b.w > 220) {
        ctx.fillStyle = '#475569';
        ctx.fillRect(b.x + b.w - 42, b.y + b.h - 32, 20, 18);
        ctx.strokeRect(b.x + b.w - 42, b.y + b.h - 32, 20, 18);
      }

      // Цветная акцентная полоса корпуса
      ctx.fillStyle = b.accentColor;
      ctx.fillRect(b.x, b.y, 6, b.h);
    }

    // Контур выделения/наведения здания
    ctx.lineWidth = isSelected ? 4 : (isHovered ? 3 : 1.5);
    ctx.strokeStyle = isSelected ? '#f59e0b' : (isHovered ? '#fbbf24' : '#64748b');
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 6);
    ctx.stroke();

    // Подсветка объектов по активному фильтру
    if (STATE.activeFilter !== 'all' && isMatched) {
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      ctx.strokeRect(b.x - 3, b.y - 3, b.w + 6, b.h + 6);
    }

    // Информационная табличка на крыше
    const plateW = Math.min(b.w - 16, 150);
    const plateH = 34;
    const plateX = b.x + (b.w - plateW) / 2;
    const plateY = b.y + (b.h - plateH) / 2;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.beginPath();
    ctx.roundRect(plateX, plateY, plateW, plateH, 5);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.name, b.x + b.w / 2, plateY + 14);

    if (b.totalBeds > 0) {
      const free = b.totalBeds - b.occupiedBeds;
      ctx.fillStyle = free > 0 ? '#4ade80' : '#f87171';
      ctx.font = '700 10px JetBrains Mono, monospace';
      ctx.fillText(`${b.occupiedBeds}/${b.totalBeds} мест`, b.x + b.w / 2, plateY + 27);
    } else {
      ctx.fillStyle = '#fbbf24';
      ctx.font = '600 10px Inter, sans-serif';
      ctx.fillText(b.status, b.x + b.w / 2, plateY + 27);
    }

    // Геометрический индикатор ремонтных работ (без эмодзи)
    if (b.hasMaintenance) {
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(b.x + b.w - 10, b.y + 10, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px JetBrains Mono, sans-serif';
      ctx.fillText('Р', b.x + b.w - 10, b.y + 13);
    }

    ctx.restore();
  });
  ctx.textAlign = 'left';
}

function drawFootballPitch(b) {
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 6);
  ctx.fill();

  // Разметка футбольного поля вид сверху
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2;
  ctx.strokeRect(b.x + 12, b.y + 12, b.w - 24, b.h - 24);

  // Центральная линия и центральный круг
  ctx.beginPath();
  ctx.moveTo(b.x + b.w / 2, b.y + 12);
  ctx.lineTo(b.x + b.w / 2, b.y + b.h - 12);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(b.x + b.w / 2, b.y + b.h / 2, 22, 0, Math.PI * 2);
  ctx.stroke();

  // Штрафные площадки
  ctx.strokeRect(b.x + 12, b.y + 38, 28, b.h - 76);
  ctx.strokeRect(b.x + b.w - 40, b.y + 38, 28, b.h - 76);
}

function drawVolleyballCourt(b) {
  ctx.fillStyle = '#c2410c';
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 6);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(b.x + 14, b.y + 14, b.w - 28, b.h - 28);

  // Линия сетки по центру площадки
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(b.x + 10, b.y + b.h / 2);
  ctx.lineTo(b.x + b.w - 10, b.y + b.h / 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawVegetationAndPropsLayer() {
  // Камни и скальные выходы на плато 2700 м
  ROCKS.forEach(r => {
    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.rotate(r.angle);
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.ellipse(2, 3, r.rx, r.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4b5563';
    ctx.beginPath();
    ctx.ellipse(0, 0, r.rx, r.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Деревья с видом сверху (многослойная векторная крона)
  TREES.forEach(t => {
    ctx.save();
    ctx.globalAlpha = 0.72;

    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.arc(t.x + 4, t.y + 5, t.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = t.shade;
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#6b8c72';
    ctx.beginPath();
    ctx.arc(t.x - 2, t.y - 2, t.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Фонарные столбы
  STREET_LAMPS.forEach(l => {
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(l.x, l.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = STATE.isNight ? '#fef08a' : '#cbd5e1';
    ctx.beginPath();
    ctx.arc(l.x, l.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });
}

function updateAndDrawCharacters(dt) {
  // Обновление и отрисовка движущегося транспорта
  VEHICLES.forEach(v => {
    v.x += v.speed * v.dir * dt;
    if (v.route === 'pioneer') {
      if (v.x > 1220) v.dir = -1;
      if (v.x < 140) v.dir = 1;
    } else {
      if (v.x > 2100) v.dir = -1;
      if (v.x < 1480) v.dir = 1;
    }

    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(-16, -7, 34, 18);
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.roundRect(-18, -9, 36, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(v.dir === 1 ? 8 : -14, -7, 6, 14);
    // Световые пучки фар в ночное время
    if (STATE.isNight) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
      ctx.beginPath();
      const hx = v.dir === 1 ? 18 : -18;
      ctx.moveTo(hx, -5);
      ctx.lineTo(hx + v.dir * 55, -22);
      ctx.lineTo(hx + v.dir * 55, 22);
      ctx.lineTo(hx, 5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  });

  // Обновление и отрисовка идущих вахтовиков (вид сверху)
  WORKERS.forEach(w => {
    w.t += w.speed * w.dir * dt;
    if (w.t >= 1) { w.t = 1; w.dir = -1; }
    if (w.t <= 0) { w.t = 0; w.dir = 1; }

    const wx = w.x1 + (w.x2 - w.x1) * w.t;
    const wy = w.y1 + (w.y2 - w.y1) * w.t;

    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.arc(wx + 2, wy + 2, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = w.color;
    ctx.beginPath();
    ctx.arc(wx, wy, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(wx, wy, 2.6, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawLightingAndWeatherLayer(dt) {
  // Ночное освещение и радиальные зоны света у фонарей
  if (STATE.isNight) {
    ctx.fillStyle = 'rgba(7, 13, 28, 0.56)';
    ctx.fillRect(0, 0, STATE.worldWidth, STATE.worldHeight);

    STREET_LAMPS.forEach(l => {
      const grad = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, 85);
      grad.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
      grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(l.x, l.y, 85, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Анимация снегопада поверх экрана
  if (STATE.isSnow) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    SNOW_PARTICLES.forEach(p => {
      p.y += p.vy * dt;
      p.x += p.vx * dt;
      if (p.y > canvas.height) p.y = 0;
      if (p.x > canvas.width) p.x = 0;
      if (p.x < 0) p.x = canvas.width;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }
}

function renderLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(STATE.camera.x, STATE.camera.y);
  ctx.scale(STATE.camera.zoom, STATE.camera.zoom);

  const region = CAMP_REGIONS[STATE.activeCampFocus];
  ctx.beginPath();
  ctx.roundRect(region.x, region.y, region.w, region.h, 28);
  ctx.clip();

  drawTerrainLayer();
  drawRoadsAndPathsLayer();
  drawBuildingsLayer();
  drawVegetationAndPropsLayer();
  updateAndDrawCharacters(dt);

  ctx.restore();

  // Рамка вокруг карты лагеря
  ctx.save();
  ctx.translate(STATE.camera.x, STATE.camera.y);
  ctx.scale(STATE.camera.zoom, STATE.camera.zoom);
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
  ctx.lineWidth = 2 / STATE.camera.zoom;
  ctx.beginPath();
  ctx.roundRect(region.x, region.y, region.w, region.h, 28);
  ctx.stroke();
  ctx.restore();
  requestAnimationFrame(renderLoop);
}

// 5. ПЕРЕТАСКИВАНИЕ КАРТЫ, МАСШТАБИРОВАНИЕ И ВЫБОР ЗДАНИЙ
function getBuildingAtWorldPos(wx, wy) {
  for (let i = BUILDINGS.length - 1; i >= 0; i--) {
    const b = BUILDINGS[i];
    if (wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h) {
      return b;
    }
  }
  return null;
}

function isInActiveCamp(b) {
  return b && b.camp === STATE.activeCampFocus;
}

canvas.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  const worldPos = screenToWorld(e.clientX, e.clientY);
  let hovered = getBuildingAtWorldPos(worldPos.x, worldPos.y);
  if (!isInActiveCamp(hovered)) hovered = null;
  STATE.hoveredBuildingId = hovered ? hovered.id : null;

  const tooltip = document.getElementById('hoverTooltip');
  if (!hovered) {
    canvas.style.cursor = 'default';
    tooltip.classList.add('hidden');
    return;
  }
  canvas.style.cursor = 'pointer';
  tooltip.classList.remove('hidden');
  const tipX = Math.min(e.clientX + 14, window.innerWidth - 240);
  tooltip.style.left = tipX + 'px';
  tooltip.style.top = (e.clientY + 14) + 'px';
  document.getElementById('ttName').innerText = hovered.name;
  document.getElementById('ttDesc').innerText = hovered.subtitle;
  document.getElementById('ttStatus').innerText = hovered.status;
  if (hovered.totalBeds > 0) {
    document.getElementById('ttCapRow').classList.remove('hidden');
    document.getElementById('ttCapText').innerText = `${hovered.occupiedBeds} / ${hovered.totalBeds}`;
    document.getElementById('ttCapBar').style.width = Math.round((hovered.occupiedBeds / hovered.totalBeds) * 100) + '%';
  } else {
    document.getElementById('ttCapRow').classList.add('hidden');
  }
});

canvas.addEventListener('pointerleave', () => {
  STATE.hoveredBuildingId = null;
  document.getElementById('hoverTooltip').classList.add('hidden');
});

canvas.addEventListener('click', e => {
  const worldPos = screenToWorld(e.clientX, e.clientY);
  const clicked = getBuildingAtWorldPos(worldPos.x, worldPos.y);
  if (isInActiveCamp(clicked)) selectBuilding(clicked.id);
});

// Камера подбирается так, чтобы карта лагеря целиком помещалась на экране
function fitCampView() {
  const region = CAMP_REGIONS[STATE.activeCampFocus];
  if (!region) return;
  const isMobile = window.innerWidth <= 700;
  const top = isMobile ? 150 : 112;
  const bottom = isMobile ? 130 : 80;
  const left = (!isMobile && STATE.portalMode === 'admin') ? 180 : 12;
  const right = 12;
  const availW = Math.max(200, canvas.width - left - right);
  const availH = Math.max(200, canvas.height - top - bottom);
  const zoom = Math.min(availW / region.w, availH / region.h);
  STATE.camera.zoom = zoom;
  STATE.camera.x = left + (availW - region.w * zoom) / 2 - region.x * zoom;
  STATE.camera.y = top + (availH - region.h * zoom) / 2 - region.y * zoom;
}

function nextCamp() {
  const idx = CAMP_ORDER.indexOf(STATE.activeCampFocus);
  focusCamp(CAMP_ORDER[(idx + 1) % CAMP_ORDER.length]);
}

function prevCamp() {
  const idx = CAMP_ORDER.indexOf(STATE.activeCampFocus);
  focusCamp(CAMP_ORDER[(idx - 1 + CAMP_ORDER.length) % CAMP_ORDER.length]);
}

function focusCamp(campKey) {
  STATE.activeCampFocus = CAMP_REGIONS[campKey] ? campKey : 'pioneer';
  const active = 'px-3 py-1 rounded-md text-xs font-bold bg-amber-500 text-slate-950 transition';
  const idle = 'px-3 py-1 rounded-md text-xs font-bold text-slate-300 hover:text-white transition';
  document.getElementById('btnCampPioneer').className = STATE.activeCampFocus === 'pioneer' ? active : idle;
  document.getElementById('btnCamp2700').className = STATE.activeCampFocus === 'camp2700' ? active : idle;
  document.getElementById('campNavLabel').innerText = CAMP_REGIONS[STATE.activeCampFocus].label;
  const selected = BUILDINGS.find(b => b.id === STATE.selectedBuildingId);
  if (selected && selected.camp !== STATE.activeCampFocus) deselectBuilding();
  document.getElementById('hoverTooltip').classList.add('hidden');
  fitCampView();
}

// 6. ПЕРЕСЧЕТ ЗАГРУЗКИ И ОБНОВЛЕНИЕ ИНТЕРФЕЙСА
function recalculateBuildingStats() {
  let totalCap = 0;
  let totalOcc = 0;

  BUILDINGS.forEach(b => {
    if (b.category === 'residential' && ROOMS_DB[b.id]) {
      let cap = 0;
      let occ = 0;
      let hasMaint = false;
      [1, 2].forEach(fl => {
        ROOMS_DB[b.id][fl].forEach(r => {
          if (r.isRenovation) hasMaint = true;
          r.beds.forEach(bed => {
            if (!r.isRenovation) cap++;
            if (bed.occupant) occ++;
          });
        });
      });
      b.totalBeds = cap;
      b.occupiedBeds = occ;
      b.hasMaintenance = hasMaint;
      b.roomsCount = ROOMS_DB[b.id][1].length + ROOMS_DB[b.id][2].length;
      b.status = cap > 0 && occ >= cap ? 'Заполнено' : 'Работает';
      totalCap += cap;
      totalOcc += occ;
    }
  });

  const pct = totalCap > 0 ? Math.round((totalOcc / totalCap) * 100) : 0;
  document.getElementById('hudTotalWorkers').innerText = `${totalOcc} / ${totalCap} чел.`;
  document.getElementById('hudOccupancyPct').innerText = pct + '%';
  document.getElementById('hudOccupancyBar').style.width = pct + '%';

  if (STATE.selectedBuildingId && !document.getElementById('buildingCard').classList.contains('hidden')) {
    updateSelectedBuildingHUD(STATE.selectedBuildingId);
  }
  saveCampData();
}

function selectBuilding(buildingId) {
  STATE.selectedBuildingId = buildingId;
  updateSelectedBuildingHUD(buildingId);
}

function updateSelectedBuildingHUD(buildingId) {
  const b = BUILDINGS.find(item => item.id === buildingId);
  if (!b) return;

  const card = document.getElementById('buildingCard');
  card.classList.remove('hidden');

  document.getElementById('bcCampTag').innerText = b.campLabel;
  document.getElementById('bcTitle').innerText = b.name;
  document.getElementById('bcSubtitle').innerText = b.subtitle;
  document.getElementById('bcRooms').innerText = b.roomsCount;
  document.getElementById('bcTotalBeds').innerText = b.totalBeds || '—';
  document.getElementById('bcOccupiedBeds').innerText = b.totalBeds ? b.occupiedBeds : '—';
  const free = b.totalBeds ? Math.max(0, b.totalBeds - b.occupiedBeds) : 0;
  document.getElementById('bcFreeBeds').innerText = b.totalBeds ? free : '—';
  document.getElementById('bcStatus').innerText = b.status;

  const btn = document.getElementById('btnOpenBuilding');
  if (b.category === 'residential') {
    btn.classList.remove('hidden');
    btn.innerHTML = '<span>Открыть корпус</span>';
    btn.onclick = () => openFloorPlanModal(b.id);
  } else if (b.category === 'sports') {
    btn.classList.remove('hidden');
    btn.innerHTML = '<span>Расписание и запись</span>';
    btn.onclick = () => openSidePanel('sports');
  } else {
    btn.classList.add('hidden');
  }

  document.getElementById('bottomSelectedName').innerText = `${b.name} (${b.campLabel})`;
  document.getElementById('bottomBuildingInfo').innerText = b.subtitle;
  const stBadge = document.getElementById('bottomStatusBadge');
  stBadge.classList.remove('hidden');
  stBadge.innerText = `Статус: ${b.status}`;

  const capText = document.getElementById('bottomCapacityText');
  if (b.totalBeds > 0) {
    capText.classList.remove('hidden');
    capText.innerText = `Свободно: ${free} из ${b.totalBeds} мест`;
  } else {
    capText.classList.add('hidden');
  }
}

function deselectBuilding() {
  STATE.selectedBuildingId = null;
  document.getElementById('buildingCard').classList.add('hidden');
  document.getElementById('bottomSelectedName').innerText = 'Не выбран (кликните по зданию на карте)';
  document.getElementById('bottomBuildingInfo').innerText = 'Лагерь «Пионерский» (1800 м) и «Лагерь 2700» (2700 м)';
  document.getElementById('bottomStatusBadge').classList.add('hidden');
  document.getElementById('bottomCapacityText').classList.add('hidden');
}

// 7. 2D ПЛАН ЭТАЖА И УПРАВЛЕНИЕ КОМНАТАМИ
function openFloorPlanModal(buildingId) {
  const b = BUILDINGS.find(item => item.id === buildingId);
  if (!b || b.category !== 'residential') return;

  STATE.selectedBuildingId = buildingId;
  STATE.selectedFloor = 1;
  STATE.selectedRoomId = null;

  document.getElementById('fpBadgeCode').innerText = b.code;
  document.getElementById('fpModalTitle').innerText = `${b.name} — План этажа (Вид сверху 90°)`;
  document.getElementById('fpCampLabel').innerText = b.campLabel;

  renderFloorTabs(b);
  renderFloorRooms();
  resetRoomInspector();

  document.getElementById('floorPlanModal').classList.remove('hidden');
}

function closeFloorPlanModal() {
  document.getElementById('floorPlanModal').classList.add('hidden');
  recalculateBuildingStats();
}

function renderFloorTabs(b) {
  const tabs = document.getElementById('fpFloorTabs');
  const f2Label = b.id === 'P3' ? '2 этаж [Ж]' : '2 этаж';
  tabs.innerHTML = `
    <button onclick="switchFloor(1)" class="px-3 py-1 rounded text-xs font-bold ${STATE.selectedFloor === 1 ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'}">1 этаж</button>
    <button onclick="switchFloor(2)" class="px-3 py-1 rounded text-xs font-bold ${STATE.selectedFloor === 2 ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'}">${f2Label}</button>
  `;
  const hint = document.getElementById('fpWingConstraint');
  if (b.id === 'P3' && STATE.selectedFloor === 2) {
    hint.innerText = 'Только для женщин (Правило №4)';
  } else if (b.id === 'L1') {
    hint.innerText = '[ДЕНЬ] Только дневная смена';
  } else if (b.id === 'L2') {
    hint.innerText = '[НОЧЬ] Только ночная смена';
  } else {
    hint.innerText = 'Разделение комнат по сменам';
  }
}

function switchFloor(floorNum) {
  STATE.selectedFloor = floorNum;
  STATE.selectedRoomId = null;
  const b = BUILDINGS.find(item => item.id === STATE.selectedBuildingId);
  renderFloorTabs(b);
  renderFloorRooms();
  resetRoomInspector();
}

function getRoomVisualState(room) {
  if (room.isRenovation) {
    return {
      key: 'maintenance',
      label: 'Ремонт',
      borderClass: 'border-red-500/80 bg-red-950/30',
      badgeClass: 'bg-red-500/20 text-red-300'
    };
  }
  const occCount = room.beds.filter(b => b.occupant !== null).length;
  if (occCount === 0) {
    return {
      key: 'available',
      label: 'Свободно',
      borderClass: 'border-emerald-500/80 bg-emerald-950/25',
      badgeClass: 'bg-emerald-500/20 text-emerald-300'
    };
  }
  if (occCount < room.beds.length) {
    return {
      key: 'partial',
      label: `${occCount}/${room.beds.length}`,
      borderClass: 'border-amber-500/80 bg-amber-950/25',
      badgeClass: 'bg-amber-500/20 text-amber-300'
    };
  }
  return {
    key: 'occupied',
    label: 'Занято',
    borderClass: 'border-blue-500/80 bg-blue-950/25',
    badgeClass: 'bg-blue-500/20 text-blue-300'
  };
}

function renderFloorRooms() {
  const rooms = ROOMS_DB[STATE.selectedBuildingId][STATE.selectedFloor];
  const topEl = document.getElementById('fpRoomsTop');
  const botEl = document.getElementById('fpRoomsBottom');
  topEl.innerHTML = '';
  botEl.innerHTML = '';

  rooms.forEach((room, idx) => {
    const st = getRoomVisualState(room);
    const isSelected = STATE.selectedRoomId === room.id;
    const shiftTag = room.shift === 'day' ? '[ДЕНЬ]' : '[НОЧЬ]';

    // Отображение койко-мест внутри комнаты на плане сверху
    const bedsHTML = room.beds.map(bed => {
      if (room.isRenovation) {
        return `<div class="h-6 rounded bg-red-950/60 border border-red-500/40 flex items-center justify-center text-[9px] text-red-300 font-mono">РЕМОНТ</div>`;
      }
      if (bed.occupant) {
        return `
          <div class="h-6 rounded bg-blue-900/60 border border-blue-400/60 px-1 flex items-center gap-1 overflow-hidden">
            <span class="w-1.5 h-3.5 rounded-xs bg-blue-300 shrink-0"></span>
            <span class="text-[9px] text-white truncate">${escapeHTML(bed.occupant.split(' ')[0])}</span>
          </div>`;
      }
      return `
        <div class="h-6 rounded bg-emerald-900/40 border border-emerald-400/60 px-1 flex items-center gap-1">
          <span class="w-1.5 h-3.5 rounded-xs bg-emerald-400 shrink-0"></span>
          <span class="text-[9px] text-emerald-300">Своб.</span>
        </div>`;
    }).join('');

    const cardHTML = `
      <div onclick="selectRoom('${room.id}')" class="cursor-pointer rounded-xl border-2 p-2.5 transition ${st.borderClass} ${isSelected ? 'ring-2 ring-amber-400 scale-[1.02]' : 'hover:brightness-110'}">
        <div class="flex items-center justify-between mb-1.5 pb-1 border-b border-slate-700/60">
          <span class="font-extrabold text-[11px] mono text-white">№${room.number} ${shiftTag}</span>
          <span class="text-[9px] px-1.5 py-0.5 rounded font-bold ${st.badgeClass}">${st.label}</span>
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          ${bedsHTML}
        </div>
        <div class="mt-1.5 flex justify-between items-center text-[9px] text-slate-400">
          <span>Дверь</span>
          <span>${room.isFemaleOnly ? 'Жен.' : 'Муж.'}</span>
        </div>
      </div>
    `;

    if (idx < 4) topEl.innerHTML += cardHTML;
    else botEl.innerHTML += cardHTML;
  });
}

function resetRoomInspector() {
  document.getElementById('roomInspectorContent').innerHTML = `
    <div class="text-center py-12 text-slate-400">
      <div class="text-xs font-mono uppercase tracking-wider text-amber-400 mb-2">[КОМНАТА]</div>
      <div class="text-sm font-bold text-slate-200">Выберите комнату на плане</div>
      <p class="text-xs mt-1">Нажмите на любую комнату слева, чтобы увидеть кровати, проживающих вахтовиков, сменщиков и управлять заселением.</p>
    </div>
  `;
}

function selectRoom(roomId) {
  STATE.selectedRoomId = roomId;
  renderFloorRooms();

  const rooms = ROOMS_DB[STATE.selectedBuildingId][STATE.selectedFloor];
  const room = rooms.find(r => r.id === roomId);
  if (!room) return;

  const inspector = document.getElementById('roomInspectorContent');
  const shiftLabel = room.shift === 'day' ? '[ДЕНЬ] Дневная смена' : '[НОЧЬ] Ночная смена';

  if (room.isRenovation) {
    inspector.innerHTML = `
      <div class="space-y-4">
        <div class="pb-3 border-b border-slate-800">
          <span class="px-2 py-0.5 rounded bg-red-500/20 text-red-300 text-[10px] font-bold uppercase">Правило №5: Блокировка</span>
          <h3 class="text-lg font-extrabold text-white mt-1">Комната №${room.number} — Ремонт</h3>
          <p class="text-xs text-slate-400">Заселение сотрудников невозможно до завершения ремонтных работ.</p>
        </div>
        <button onclick="toggleRoomRenovation('${room.id}')" class="w-full py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition">
          Завершить ремонт и открыть комнату
        </button>
      </div>
    `;
    return;
  }

  const bedsListHTML = room.beds.map(bed => {
    if (bed.occupant) {
      return `
        <div class="p-2.5 rounded-lg bg-slate-800/90 border border-slate-700 flex items-center justify-between gap-2">
          <div>
            <div class="text-xs font-bold text-white">Койка №${bed.bedNum}: ${escapeHTML(bed.occupant)}</div>
            <div class="text-[10px] text-slate-400">Сменщик (правило №3): <span class="text-amber-300">${escapeHTML(bed.rotator || '—')}</span></div>
          </div>
          <button onclick="evictWorker('${room.id}', ${bed.bedNum})" class="px-2 py-1 rounded bg-red-500/20 hover:bg-red-500/40 text-red-300 text-[10px] font-bold">Выселить</button>
        </div>
      `;
    } else {
      return `
        <div class="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/40 flex items-center justify-between gap-2">
          <div>
            <div class="text-xs font-bold text-emerald-300">Койка №${bed.bedNum}: Свободно</div>
            <div class="text-[10px] text-slate-400">Готово к заселению (${shiftLabel})</div>
          </div>
          <div class="flex items-center gap-1.5">
            <input id="assignName_${room.id}_${bed.bedNum}" type="text" maxlength="80" placeholder="ФИО" class="w-24 px-2 py-1 rounded bg-slate-950 border border-slate-600 text-white text-[10px]">
            <button onclick="assignWorkerToBed('${room.id}', ${bed.bedNum})" class="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-extrabold">Заселить</button>
          </div>
        </div>
      `;
    }
  }).join('');

  inspector.innerHTML = `
    <div class="space-y-4">
      <div class="pb-3 border-b border-slate-800">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-extrabold text-white">Комната №${room.number}</h3>
          <span class="text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-400">${shiftLabel}</span>
        </div>
        <p class="text-xs text-slate-400 mt-1">${room.isFemaleOnly ? 'Женский этаж П3 (Правило №4)' : 'Мужской жилой блок'} • Вместимость: ${room.beds.length} чел.</p>
      </div>

      <div class="space-y-2">
        <div class="text-[11px] uppercase tracking-wider font-bold text-slate-400">Койко-места и сменщики:</div>
        ${bedsListHTML}
      </div>

      <div class="pt-3 border-t border-slate-800">
        <button onclick="toggleRoomRenovation('${room.id}')" class="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-red-950/70 border border-slate-700 text-red-300 text-xs font-semibold transition">
          Закрыть комнату на ремонт
        </button>
      </div>
    </div>
  `;
}

function assignWorkerToBed(roomId, bedNum) {
  const rooms = ROOMS_DB[STATE.selectedBuildingId][STATE.selectedFloor];
  const room = rooms.find(r => r.id === roomId);
  const bed = room.beds.find(b => b.bedNum === bedNum);
  const input = document.getElementById(`assignName_${roomId}_${bedNum}`);
  const typedName = input ? input.value.trim() : '';
  const samplePool = room.isFemaleOnly
    ? ['Сатыбалдиева А.К.', 'Орозбаева М.Т.', 'Турдубекова Г.С.']
    : ['Токтогулов А.С.', 'Жоробеков Н.М.', 'Абдрахманов Э.К.'];
  const pickedName = typedName || samplePool[Math.floor(Math.random() * samplePool.length)];
  bed.occupant = pickedName;
  bed.rotator = 'Сменщик (на отдыхе)';
  renderFloorRooms();
  selectRoom(roomId);
  recalculateBuildingStats();
  showToast(`Сотрудник ${pickedName} заселен в комн. №${room.number}, койка №${bedNum}`);
}

function evictWorker(roomId, bedNum) {
  const rooms = ROOMS_DB[STATE.selectedBuildingId][STATE.selectedFloor];
  const room = rooms.find(r => r.id === roomId);
  const bed = room.beds.find(b => b.bedNum === bedNum);
  const prev = bed.occupant;
  bed.occupant = null;
  bed.rotator = null;
  renderFloorRooms();
  selectRoom(roomId);
  recalculateBuildingStats();
  showToast(`Место освобождено (${prev} выселен из комн. №${room.number})`);
}

function toggleRoomRenovation(roomId) {
  const rooms = ROOMS_DB[STATE.selectedBuildingId][STATE.selectedFloor];
  const room = rooms.find(r => r.id === roomId);
  room.isRenovation = !room.isRenovation;
  if (room.isRenovation) {
    room.beds.forEach(b => { b.occupant = null; b.rotator = null; });
    showToast(`Комната №${room.number} переведена в статус «Ремонт»`);
  } else {
    showToast(`Комната №${room.number} снова доступна для расселения`);
  }
  renderFloorRooms();
  selectRoom(roomId);
  recalculateBuildingStats();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function switchPortal(mode) {
  if (mode === 'admin' && !STATE.adminAuthenticated) {
    openAdminAuth();
    return;
  }

  STATE.portalMode = mode === 'admin' ? 'admin' : 'worker';
  document.body.classList.toggle('worker-mode', STATE.portalMode === 'worker');
  document.getElementById('workerPortal').classList.toggle('hidden', STATE.portalMode !== 'worker');

  const adminButton = document.getElementById('btnAdminPortal');
  const workerButton = document.getElementById('btnWorkerPortal');
  const logoutButton = document.getElementById('btnAdminLogout');
  adminButton.classList.toggle('is-active', STATE.portalMode === 'admin');
  workerButton.classList.toggle('is-active', STATE.portalMode === 'worker');
  logoutButton.classList.toggle('hidden', STATE.portalMode !== 'admin');
  adminButton.setAttribute('aria-pressed', String(STATE.portalMode === 'admin'));
  workerButton.setAttribute('aria-pressed', String(STATE.portalMode === 'worker'));

  if (STATE.portalMode === 'worker') {
    closeToolModal();
    closeFloorPlanModal();
    deselectBuilding();
    document.getElementById('notifPanel').classList.add('hidden');
    renderWorkerPortal();
  }
  fitCampView();
}

const ADMIN_CREDENTIAL_KEY = 'jeruy-camp-admin-credential';
const ADMIN_PASSWORD_ITERATIONS = 120000;

function openAdminAuth() {
  const modal = document.getElementById('adminAuthModal');
  const confirmWrap = document.getElementById('adminPasswordConfirmWrap');
  const confirmInput = document.getElementById('adminPasswordConfirm');
  const error = document.getElementById('adminAuthError');
  const setupMode = localStorage.getItem(ADMIN_CREDENTIAL_KEY) === null;

  document.getElementById('adminAuthTitle').innerText = setupMode ? 'Создайте пароль администратора' : 'Вход администратора';
  document.getElementById('adminAuthDescription').innerText = setupMode
    ? 'Задайте пароль для этого браузера. Минимум 8 символов.'
    : 'Введите пароль, чтобы открыть инструменты администратора.';
  document.getElementById('adminAuthWarning').innerText = 'Демо-вход: парольный экран не защищает данные от обхода. Для реальной защиты нужна серверная авторизация.';
  document.getElementById('adminAuthSubmit').innerText = setupMode ? 'Создать пароль и войти' : 'Войти';
  confirmWrap.classList.toggle('hidden', !setupMode);
  confirmInput.required = setupMode;
  document.getElementById('adminPassword').autocomplete = setupMode ? 'new-password' : 'current-password';
  document.getElementById('adminPassword').value = '';
  confirmInput.value = '';
  error.innerText = '';
  error.classList.add('hidden');
  modal.classList.remove('hidden');
  document.getElementById('adminPassword').focus();
}

function closeAdminAuth() {
  document.getElementById('adminAuthModal').classList.add('hidden');
}

function bytesToHex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) {
    throw new Error('Сохраненные данные пароля повреждены. Очистите данные сайта и задайте пароль заново.');
  }
  return new Uint8Array(hex.match(/.{2}/g).map(byte => parseInt(byte, 16)));
}

async function deriveAdminPasswordHash(password, salt) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('В этом браузере недоступно безопасное хеширование пароля.');
  }
  const key = await window.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await window.crypto.subtle.deriveBits({
    name: 'PBKDF2',
    salt: salt,
    iterations: ADMIN_PASSWORD_ITERATIONS,
    hash: 'SHA-256'
  }, key, 256);
  return bytesToHex(new Uint8Array(bits));
}

function hashesMatch(first, second) {
  if (first.length !== second.length) return false;
  let difference = 0;
  for (let index = 0; index < first.length; index++) {
    difference |= first.charCodeAt(index) ^ second.charCodeAt(index);
  }
  return difference === 0;
}

async function submitAdminAuth(event) {
  event.preventDefault();
  const error = document.getElementById('adminAuthError');
  const submitButton = document.getElementById('adminAuthSubmit');
  const password = document.getElementById('adminPassword').value;
  const confirmPassword = document.getElementById('adminPasswordConfirm').value;
  submitButton.disabled = true;

  try {
    const storedCredential = localStorage.getItem(ADMIN_CREDENTIAL_KEY);
    if (storedCredential === null) {
      if (password.length < 8) {
        throw new Error('Пароль должен содержать не менее 8 символов.');
      }
      if (password !== confirmPassword) {
        throw new Error('Пароли не совпадают.');
      }
      const salt = window.crypto.getRandomValues(new Uint8Array(16));
      const hash = await deriveAdminPasswordHash(password, salt);
      localStorage.setItem(ADMIN_CREDENTIAL_KEY, `${bytesToHex(salt)}.${hash}`);
    } else {
      const parts = storedCredential.split('.');
      if (parts.length !== 2 || parts[0].length !== 32 || parts[1].length !== 64) {
        throw new Error('Сохраненные данные пароля повреждены. Очистите данные сайта и задайте пароль заново.');
      }
      const hash = await deriveAdminPasswordHash(password, hexToBytes(parts[0]));
      if (!hashesMatch(hash, parts[1])) {
        throw new Error('Неверный пароль.');
      }
    }

    STATE.adminAuthenticated = true;
    closeAdminAuth();
    switchPortal('admin');
  } catch (authError) {
    error.innerText = authError.message;
    error.classList.remove('hidden');
  } finally {
    submitButton.disabled = false;
  }
}

function logoutAdmin() {
  STATE.adminAuthenticated = false;
  switchPortal('worker');
}

function setWorkerTab(tab) {
  STATE.workerTab = ['sports', 'complaints'].includes(tab) ? tab : 'beds';
  renderWorkerPortal();
}

function setWorkerCamp(camp) {
  STATE.workerCamp = camp;
  renderWorkerPortal();
}

function renderWorkerPortal() {
  const content = document.getElementById('workerPortalContent');
  if (!content) return;

  const bedsTab = document.getElementById('workerBedsTab');
  const sportsTab = document.getElementById('workerSportsTab');
  const complaintsTab = document.getElementById('workerComplaintsTab');
  bedsTab.classList.toggle('is-active', STATE.workerTab === 'beds');
  sportsTab.classList.toggle('is-active', STATE.workerTab === 'sports');
  complaintsTab.classList.toggle('is-active', STATE.workerTab === 'complaints');
  bedsTab.setAttribute('aria-selected', String(STATE.workerTab === 'beds'));
  sportsTab.setAttribute('aria-selected', String(STATE.workerTab === 'sports'));
  complaintsTab.setAttribute('aria-selected', String(STATE.workerTab === 'complaints'));

  renderMyBooking();

  if (STATE.workerTab === 'beds') {
    const gender = document.getElementById('workerGender').value;
    const shift = document.getElementById('workerShift').value;
    const camps = [
      { id: 'all', label: 'Все лагеря' },
      { id: 'pioneer', label: 'Пионерский • 1800 м' },
      { id: 'camp2700', label: 'Лагерь 2700 • 2700 м' }
    ];
    const buildings = BUILDINGS.filter(building =>
      building.category === 'residential' &&
      (STATE.workerCamp === 'all' || building.camp === STATE.workerCamp)
    );
    let totalFree = 0;
    const buildingGroups = buildings.map(building => {
      const rooms = [1, 2].flatMap(floor => ROOMS_DB[building.id][floor]);
      const availableRooms = rooms
        .filter(room => !room.isRenovation && room.isFemaleOnly === (gender === 'F') && room.shift === shift)
        .map(room => ({ room, beds: room.beds.filter(bed => !bed.occupant) }))
        .filter(item => item.beds.length > 0);
      const buildingFree = availableRooms.reduce((sum, item) => sum + item.beds.length, 0);
      totalFree += buildingFree;
      if (!buildingFree) return '';

      return `
        <section class="worker-building-group">
          <div class="flex items-center justify-between gap-3 mb-2">
            <h2 class="text-sm sm:text-base font-extrabold text-white">${escapeHTML(building.name)}</h2>
            <span class="text-xs font-bold text-emerald-400">${buildingFree} свободно</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${availableRooms.map(({ room, beds }) => `
              <article class="p-3 rounded-xl bg-slate-900 border border-slate-700">
                <div class="flex items-center justify-between gap-2 mb-2">
                  <div class="font-bold text-slate-100">Комната ${room.number}</div>
                  <span class="text-[11px] text-slate-400">${room.shift === 'day' ? 'Дневная смена' : 'Ночная смена'}${room.isFemaleOnly ? ' • Женский этаж' : ''}</span>
                </div>
                <div class="flex flex-col gap-2">
                  ${beds.map(bed => `
                    <button type="button" class="worker-bed-button flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-emerald-950/50 border border-emerald-700/70 text-left hover:bg-emerald-900/70 transition" onclick="bookWorkerBed('${room.id}', ${bed.bedNum})">
                      <span class="text-sm text-emerald-200">Койка №${bed.bedNum} • Свободна</span>
                      <span class="text-xs font-bold text-amber-300">Записаться</span>
                    </button>
                  `).join('')}
                </div>
              </article>
            `).join('')}
          </div>
        </section>
      `;
    }).join('');

    content.innerHTML = `
      <div class="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <h2 class="text-lg font-extrabold text-white">Свободные койки</h2>
          <p class="text-xs text-slate-400 mt-1">Показаны места для вашей смены${gender === 'F' ? ' на женском этаже корпуса П3' : ''}. Дневная и ночная смены живут в разных комнатах.</p>
        </div>
        <label class="text-xs text-slate-300">Лагерь
          <select onchange="setWorkerCamp(this.value)" class="block mt-1 min-h-10 px-3 rounded-lg bg-slate-900 border border-slate-600 text-white">
            ${camps.map(camp => `<option value="${camp.id}" ${STATE.workerCamp === camp.id ? 'selected' : ''}>${camp.label}</option>`).join('')}
          </select>
        </label>
      </div>
      <div class="p-3 mb-4 rounded-xl bg-emerald-950/40 border border-emerald-800/70 text-sm">
        Свободных коек: <strong class="text-emerald-300">${totalFree}</strong>
      </div>
      ${totalFree ? buildingGroups : `<div class="p-5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-300">${gender === 'F' && STATE.workerCamp === 'camp2700' ? 'В лагере 2700 нет женского этажа. Женщин селят на 2-й этаж корпуса П3 в лагере «Пионерский».' : 'Свободных мест для вашей смены в выбранном лагере сейчас нет. Обратитесь к коменданту.'}</div>`}
    `;
  } else if (STATE.workerTab === 'sports') {
    const slots = SPORTS_SLOTS.filter(slot => {
      if (STATE.workerCamp === 'pioneer') return slot.camp === 'Пионерский';
      if (STATE.workerCamp === 'camp2700') return slot.camp === 'Лагерь 2700';
      return true;
    });
    content.innerHTML = `
      <div class="mb-4">
        <h2 class="text-lg font-extrabold text-white">Спортивные секции</h2>
        <p class="text-xs text-slate-400 mt-1">Выберите тренировку и подтвердите участие своим именем.</p>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${slots.map(slot => {
          const freePlaces = Math.max(0, slot.capacity - slot.booked);
          const alreadyBooked = slot.attendees.includes((document.getElementById('workerName').value || '').trim());
          return `
            <article class="p-4 rounded-xl bg-slate-900 border border-slate-700">
              <div class="text-[10px] uppercase tracking-wide text-amber-400 font-bold">${escapeHTML(slot.camp)}</div>
              <h3 class="text-sm font-extrabold text-white mt-1">${escapeHTML(slot.title)}</h3>
              <div class="text-xs text-slate-300 mt-2">Время: <strong>${escapeHTML(slot.time)}</strong></div>
              <div class="text-xs mt-1 ${freePlaces ? 'text-emerald-300' : 'text-red-300'}">${freePlaces} из ${slot.capacity} мест свободно</div>
              <button type="button" class="mt-3 w-full min-h-10 px-3 py-2 rounded-lg font-bold ${freePlaces && !alreadyBooked ? 'bg-amber-500 hover:bg-amber-400 text-slate-950' : 'bg-slate-700 text-slate-400 cursor-not-allowed'}" onclick="bookWorkerSportSlot('${slot.id}')" ${freePlaces && !alreadyBooked ? '' : 'disabled'}>
                ${alreadyBooked ? 'Вы уже записаны' : freePlaces ? 'Записаться на секцию' : 'Мест нет'}
              </button>
            </article>
          `;
        }).join('')}
      </div>
    `;
  } else {
    content.innerHTML = `
      <section class="max-w-2xl">
        <h2 class="text-lg font-extrabold text-white">Сообщить о проблеме</h2>
        <p class="text-xs text-slate-400 mt-1 mb-4">Жалоба появится в журнале уведомлений администратора.</p>
        <form onsubmit="submitWorkerComplaint(event)" class="p-4 sm:p-5 rounded-xl bg-slate-900 border border-slate-700 space-y-4">
          <label class="block text-xs font-semibold text-slate-300">Тип проблемы
            <select name="category" required class="block mt-1.5 w-full min-h-10 px-3 rounded-lg bg-slate-950 border border-slate-600 text-white">
              <option value="Ремонт">Ремонт / поломка</option>
              <option value="Санузел">Санузел / сантехника</option>
              <option value="Электрика">Электрика / освещение</option>
              <option value="Отопление">Отопление / вентиляция</option>
              <option value="Уборка">Уборка / санитарное состояние</option>
              <option value="Другое">Другое</option>
            </select>
          </label>
          <label class="block text-xs font-semibold text-slate-300">Лагерь и место проблемы
            <input name="location" type="text" maxlength="120" required placeholder="Например: Пионерский, корпус П2, санузел 2 этажа" class="block mt-1.5 w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-600 text-white text-sm placeholder:text-slate-500">
          </label>
          <label class="block text-xs font-semibold text-slate-300">Описание
            <textarea name="description" rows="4" maxlength="1000" required placeholder="Опишите, что произошло и насколько срочно требуется помощь" class="block mt-1.5 w-full resize-y px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-600 text-white text-sm placeholder:text-slate-500"></textarea>
          </label>
          <button type="submit" class="min-h-10 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs">Отправить жалобу</button>
        </form>
      </section>
    `;
  }
}

const WORKER_COMPLAINTS_KEY = 'jeruy-camp-worker-complaints';

function getWorkerComplaints() {
  const storedComplaints = localStorage.getItem(WORKER_COMPLAINTS_KEY);
  if (storedComplaints === null) return [];

  const complaints = JSON.parse(storedComplaints);
  if (!Array.isArray(complaints) || complaints.some(complaint =>
    !complaint ||
    typeof complaint.name !== 'string' ||
    typeof complaint.category !== 'string' ||
    typeof complaint.location !== 'string' ||
    typeof complaint.description !== 'string' ||
    typeof complaint.createdAt !== 'string'
  )) {
    throw new Error('Сохраненные жалобы повреждены. Проверьте данные сайта в браузере.');
  }
  return complaints;
}

function renderComplaintNotifications() {
  const complaints = getWorkerComplaints();
  const container = document.getElementById('workerComplaintNotifications');
  container.innerHTML = complaints.map((complaint, index) => ({ complaint, index })).reverse().map(({ complaint, index }) => `
    <article class="p-2 rounded-lg bg-amber-950/50 border border-amber-500/40 ${complaint.resolved ? 'complaint-resolved' : ''}">
      <div class="font-bold text-amber-300">[ЖАЛОБА • ${escapeHTML(complaint.category)}] ${escapeHTML(complaint.location)}</div>
      <div class="text-slate-200 text-[11px] mt-1">${escapeHTML(complaint.description)}</div>
      <div class="flex items-center justify-between gap-2 mt-1">
        <span class="text-slate-400 text-[10px]">${escapeHTML(complaint.name)} • ${escapeHTML(new Date(complaint.createdAt).toLocaleString('ru-RU'))}</span>
        ${complaint.resolved
          ? '<span class="text-emerald-300 text-[10px] font-bold">Решено</span>'
          : `<button type="button" onclick="resolveComplaint(${index})" class="px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-[10px] font-bold">Отметить решённой</button>`}
      </div>
    </article>
  `).join('');
  const open = complaints.filter(item => !item.resolved).length;
  document.getElementById('notifBadge').innerText = String(3 + open);
}

function resolveComplaint(index) {
  try {
    const complaints = getWorkerComplaints();
    if (!complaints[index]) return;
    complaints[index].resolved = true;
    localStorage.setItem(WORKER_COMPLAINTS_KEY, JSON.stringify(complaints));
    renderComplaintNotifications();
    showToast('Жалоба отмечена как решённая');
  } catch (error) {
    showToast(error.message || 'Не удалось обновить жалобу');
  }
}

function submitWorkerComplaint(event) {
  event.preventDefault();
  const name = document.getElementById('workerName').value.trim();
  if (!name) {
    document.getElementById('workerName').focus();
    showToast('Сначала укажите ваше имя');
    return;
  }

  const form = event.currentTarget;
  const formData = new FormData(form);
  const complaint = {
    name,
    category: String(formData.get('category') || '').trim(),
    location: String(formData.get('location') || '').trim(),
    description: String(formData.get('description') || '').trim(),
    createdAt: new Date().toISOString()
  };
  if (!complaint.category || !complaint.location || !complaint.description) {
    showToast('Заполните все поля жалобы');
    return;
  }

  try {
    const complaints = getWorkerComplaints();
    complaints.push(complaint);
    localStorage.setItem(WORKER_COMPLAINTS_KEY, JSON.stringify(complaints));
    renderComplaintNotifications();
    form.reset();
    showToast('Жалоба отправлена администратору');
  } catch (error) {
    showToast(error.message || 'Не удалось сохранить жалобу');
  }
}

window.addEventListener('storage', event => {
  if (event.key !== WORKER_COMPLAINTS_KEY) return;
  try {
    renderComplaintNotifications();
  } catch (error) {
    showToast(error.message || 'Не удалось обновить уведомления');
  }
});

function allRooms() {
  return Object.values(ROOMS_DB).flatMap(floors => [1, 2].flatMap(floor => floors[floor]));
}

function findBookingByName(name) {
  if (!name) return null;
  for (const room of allRooms()) {
    const bed = room.beds.find(item => item.occupant === name);
    if (bed) return { room, bed, building: BUILDINGS.find(b => b.id === room.buildingId) };
  }
  return null;
}

function renderMyBooking() {
  const box = document.getElementById('workerMyBooking');
  if (!box) return;
  const name = document.getElementById('workerName').value.trim();
  const booking = findBookingByName(name);
  const sports = SPORTS_SLOTS.filter(slot => name && slot.attendees.includes(name));
  if (!booking && !sports.length) {
    box.innerHTML = '';
    return;
  }
  box.innerHTML = `
    <div class="p-3 rounded-xl bg-slate-950 border border-amber-500/40 text-sm space-y-2">
      <div class="font-bold text-amber-300">Мои записи</div>
      ${booking ? `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-slate-200">${escapeHTML(booking.building.name)}, комната ${booking.room.number}, койка №${booking.bed.bedNum} • ${booking.room.shift === 'day' ? 'дневная смена' : 'ночная смена'}</span>
          <button type="button" onclick="cancelMyBed()" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-red-900/70 text-red-300 text-xs font-bold">Отменить койку</button>
        </div>` : ''}
      ${sports.map(slot => `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-slate-200">${escapeHTML(slot.title)} • ${escapeHTML(slot.time)}</span>
          <button type="button" onclick="cancelMySport('${slot.id}')" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-red-900/70 text-red-300 text-xs font-bold">Отменить запись</button>
        </div>`).join('')}
    </div>
  `;
}

function cancelMyBed() {
  const name = document.getElementById('workerName').value.trim();
  const booking = findBookingByName(name);
  if (!booking) return;
  booking.bed.occupant = null;
  booking.bed.rotator = null;
  recalculateBuildingStats();
  renderWorkerPortal();
  showToast('Запись на койку отменена');
}

function cancelMySport(slotId) {
  const name = document.getElementById('workerName').value.trim();
  const slot = SPORTS_SLOTS.find(item => item.id === slotId);
  if (!slot || !slot.attendees.includes(name)) return;
  slot.attendees = slot.attendees.filter(person => person !== name);
  slot.booked = Math.max(0, slot.booked - 1);
  saveCampData();
  renderWorkerPortal();
  showToast(`Запись отменена: ${slot.title}`);
}

function bookWorkerBed(roomId, bedNum) {
  const nameInput = document.getElementById('workerName');
  const name = nameInput.value.trim();
  if (!name) {
    nameInput.focus();
    showToast('Сначала укажите имя для записи');
    return;
  }

  const room = Object.values(ROOMS_DB).flatMap(floors => [1, 2].flatMap(floor => floors[floor]))
    .find(item => item.id === roomId);
  const bed = room && room.beds.find(item => item.bedNum === bedNum);
  if (!room || !bed || room.isRenovation || bed.occupant) {
    renderWorkerPortal();
    showToast('Это место уже недоступно. Проверьте свободные койки');
    return;
  }

  if (findBookingByName(name)) {
    showToast('У вас уже есть койка. Сначала отмените текущую запись');
    return;
  }
  const gender = document.getElementById('workerGender').value;
  const shift = document.getElementById('workerShift').value;
  if (room.isFemaleOnly !== (gender === 'F') || room.shift !== shift) {
    showToast('Это место не подходит по правилам расселения');
    renderWorkerPortal();
    return;
  }

  bed.occupant = name;
  bed.rotator = 'Сменщик (на отдыхе)';
  recalculateBuildingStats();
  renderWorkerPortal();
  const building = BUILDINGS.find(b => b.id === room.buildingId);
  showToast(`Вы записаны: ${building ? building.name : ''}, комн. ${room.number}, койка №${bedNum}`);
}

function bookWorkerSportSlot(slotId) {
  const nameInput = document.getElementById('workerName');
  const name = nameInput.value.trim();
  if (!name) {
    nameInput.focus();
    showToast('Сначала укажите имя для записи');
    return;
  }

  const slot = SPORTS_SLOTS.find(item => item.id === slotId);
  if (!slot || slot.booked >= slot.capacity) {
    renderWorkerPortal();
    showToast('Свободных мест на эту секцию больше нет');
    return;
  }
  if (slot.attendees.includes(name)) {
    showToast('Вы уже записаны на эту секцию');
    return;
  }

  slot.booked++;
  slot.attendees.push(name);
  saveCampData();
  renderWorkerPortal();
  showToast(`Вы записаны: ${slot.title}`);
}

// 8. ХРАНЕНИЕ ДАННЫХ В БРАУЗЕРЕ (заселение, спорт, лист ожидания)
const CAMP_DATA_KEY = 'jeruy-camp-data-v1';

function saveCampData() {
  try {
    localStorage.setItem(CAMP_DATA_KEY, JSON.stringify({
      rooms: ROOMS_DB,
      sports: SPORTS_SLOTS,
      waitlist: HR_WAITLIST,
      savedAt: new Date().toISOString()
    }));
  } catch (error) {
    console.warn('Не удалось сохранить данные лагеря', error);
  }
}

function loadCampData() {
  try {
    const raw = localStorage.getItem(CAMP_DATA_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    const ids = BUILDINGS.filter(b => b.category === 'residential').map(b => b.id);
    const valid = data && Array.isArray(data.sports) && Array.isArray(data.waitlist) && data.rooms &&
      ids.every(id => data.rooms[id] && Array.isArray(data.rooms[id][1]) && Array.isArray(data.rooms[id][2]));
    if (!valid) return false;
    ids.forEach(id => { ROOMS_DB[id] = data.rooms[id]; });
    SPORTS_SLOTS.splice(0, SPORTS_SLOTS.length, ...data.sports);
    HR_WAITLIST = data.waitlist;
    return true;
  } catch (error) {
    return false;
  }
}

function resetCampData() {
  localStorage.removeItem(CAMP_DATA_KEY);
  window.location.reload();
}

// 9. АВТОРАСПРЕДЕЛЕНИЕ ПО ПРАВИЛАМ ПРИЛОЖЕНИЯ 2
// №1 лагерь по месту работы • №2 смены не смешиваются в комнате • №3 у каждой койки есть сменщик
// №4 женщины только на 2-м этаже П3 • №5 ремонтные комнаты закрыты • №6 П4 — гости и подрядчики
function normalizeWorker(raw, index) {
  const pick = (...keys) => {
    for (const key of keys) {
      const found = Object.keys(raw).find(k => k.trim().toLowerCase() === key);
      if (found && String(raw[found]).trim()) return String(raw[found]).trim();
    }
    return '';
  };
  const campText = pick('лагерь', 'camp').toLowerCase();
  const shiftText = pick('смена', 'shift').toLowerCase();
  const genderText = pick('пол', 'gender').toLowerCase();
  const typeText = pick('тип', 'категория', 'type').toLowerCase();
  return {
    id: 'imp_' + Date.now().toString(36) + '_' + index,
    name: pick('фио', 'имя', 'name'),
    role: pick('должность', 'role') || 'Сотрудник',
    dept: pick('отдел', 'подразделение', 'dept'),
    camp: campText.includes('2700') ? 'Лагерь 2700' : 'Пионерский',
    shift: shiftText.startsWith('н') || shiftText.startsWith('n') ? 'night' : 'day',
    gender: genderText.startsWith('ж') || genderText.startsWith('f') ? 'F' : 'M',
    isGuest: typeText.includes('гост') || typeText.includes('подряд') || typeText.includes('guest'),
    reason: ''
  };
}

function findBedForWorker(worker) {
  const campKey = worker.camp === 'Лагерь 2700' ? 'camp2700' : 'pioneer';
  let candidates;
  if (worker.isGuest) {
    candidates = BUILDINGS.filter(b => b.id === 'P4');
  } else if (worker.gender === 'F') {
    if (campKey === 'camp2700') return null;
    candidates = BUILDINGS.filter(b => b.id === 'P3');
  } else {
    candidates = BUILDINGS.filter(b => b.category === 'residential' && b.camp === campKey && b.id !== 'P4');
  }
  for (const b of candidates) {
    for (const floor of [1, 2]) {
      for (const room of ROOMS_DB[b.id][floor]) {
        if (room.isRenovation) continue;
        if (!worker.isGuest && room.isFemaleOnly !== (worker.gender === 'F')) continue;
        if (worker.isGuest && worker.gender === 'F') continue;
        if (room.shift !== worker.shift) continue;
        const bed = room.beds.find(item => !item.occupant);
        if (bed) return { building: b, room, bed };
      }
    }
  }
  return null;
}

function explainNoBed(worker) {
  if (worker.gender === 'F' && worker.camp === 'Лагерь 2700') return 'Правила №1 и №4: женщина приписана к 2700, а женский этаж есть только в П3';
  if (worker.gender === 'F') return 'Правило №4: на женском этаже П3 нет свободных мест для этой смены';
  if (worker.isGuest) return 'Правило №6: в гостевом корпусе П4 нет мест для этой смены';
  return `Нет свободных коек для ${worker.shift === 'day' ? 'дневной' : 'ночной'} смены в лагере «${worker.camp}»`;
}

function allocateWorkers(list) {
  const placed = [];
  const failed = [];
  list.forEach(worker => {
    if (!worker.name) return;
    if (findBookingByName(worker.name)) {
      failed.push({ ...worker, reason: 'Сотрудник уже заселён' });
      return;
    }
    const spot = findBedForWorker(worker);
    if (spot) {
      spot.bed.occupant = worker.name;
      spot.bed.rotator = 'Сменщик (на отдыхе)';
      placed.push({ worker, spot });
    } else {
      failed.push({ ...worker, reason: explainNoBed(worker) });
    }
  });
  return { placed, failed };
}

const DEMO_INCOMING = [
  { 'ФИО': 'Турсунов Бакыт А.', 'Должность': 'Электрик', 'Лагерь': 'Пионерский', 'Смена': 'День', 'Пол': 'М' },
  { 'ФИО': 'Омуров Нурлан К.', 'Должность': 'Оператор фабрики', 'Лагерь': 'Пионерский', 'Смена': 'Ночь', 'Пол': 'М' },
  { 'ФИО': 'Каримова Айгуль С.', 'Должность': 'Лаборант', 'Лагерь': 'Пионерский', 'Смена': 'День', 'Пол': 'Ж' },
  { 'ФИО': 'Шаршеев Эрлан Т.', 'Должность': 'Проходчик', 'Лагерь': 'Лагерь 2700', 'Смена': 'День', 'Пол': 'М' },
  { 'ФИО': 'Абдиев Руслан М.', 'Должность': 'Взрывник', 'Лагерь': 'Лагерь 2700', 'Смена': 'Ночь', 'Пол': 'М' },
  { 'ФИО': 'Бейшеналиева Динара Ж.', 'Должность': 'Геолог', 'Лагерь': 'Лагерь 2700', 'Смена': 'День', 'Пол': 'Ж' },
  { 'ФИО': 'Петров Игорь В.', 'Должность': 'Сервисный инженер', 'Лагерь': 'Пионерский', 'Смена': 'День', 'Пол': 'М', 'Тип': 'Подрядчик' }
];

function runAutoAllocationDemo() {
  runAllocation(DEMO_INCOMING.map(normalizeWorker), 'Тестовый список');
}

function runAllocation(incoming, sourceLabel) {
  const queue = HR_WAITLIST.concat(incoming);
  const { placed, failed } = allocateWorkers(queue);
  HR_WAITLIST = failed;
  STATE.lastAllocation = { source: sourceLabel, placed: placed.length, failed: failed.length, at: new Date() };
  recalculateBuildingStats();
  openSidePanel('accommodation');
  showToast(`${sourceLabel}: расселено ${placed.length}, коменданту передано ${failed.length}`);
}

function importWorkersFile(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  if (!window.XLSX) {
    showToast('Модуль чтения Excel не загрузился. Проверьте интернет и обновите страницу');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const book = XLSX.read(new Uint8Array(reader.result), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]], { defval: '' });
      const workers = rows.map(normalizeWorker).filter(w => w.name);
      if (!workers.length) {
        showToast('В файле не найдена колонка «ФИО» или она пустая');
        return;
      }
      runAllocation(workers, file.name);
    } catch (error) {
      showToast('Не удалось прочитать файл. Нужен .xlsx или .csv по шаблону');
    }
    input.value = '';
  };
  reader.readAsArrayBuffer(file);
}

function downloadTemplate() {
  const csv = '\uFEFFФИО;Должность;Отдел;Лагерь;Смена;Пол;Тип\n' +
    'Иванов Иван И.;Слесарь;Фабрика;Пионерский;День;М;Сотрудник\n' +
    'Асанова Айжан К.;Геолог;Рудник;Лагерь 2700;Ночь;Ж;Сотрудник\n';
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  link.download = 'shablon_vahty.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function resolveWaitlistItem(id) {
  const worker = HR_WAITLIST.find(item => item.id === id);
  if (!worker) return;
  // Комендант может разместить в резерве: мужчины и подрядчики — П4, женщины — П3 (2 этаж), любая смена
  const reserve = worker.gender === 'F'
    ? ROOMS_DB.P3[2]
    : ROOMS_DB.P4[1].concat(ROOMS_DB.P4[2]);
  const room = reserve.find(r => !r.isRenovation && r.shift === worker.shift && r.beds.some(b => !b.occupant)) ||
               reserve.find(r => !r.isRenovation && r.beds.some(b => !b.occupant));
  if (!room) {
    showToast('В резервном фонде нет свободных коек');
    return;
  }
  const bed = room.beds.find(b => !b.occupant);
  bed.occupant = worker.name;
  bed.rotator = 'Сменщик (на отдыхе)';
  HR_WAITLIST = HR_WAITLIST.filter(item => item.id !== id);
  recalculateBuildingStats();
  openSidePanel('accommodation');
  const building = BUILDINGS.find(b => b.id === room.buildingId);
  showToast(`${worker.name} → ${building.name}, комн. ${room.number}`);
}

function removeWaitlistItem(id) {
  HR_WAITLIST = HR_WAITLIST.filter(item => item.id !== id);
  saveCampData();
  openSidePanel('accommodation');
  showToast('Сотрудник убран из листа ожидания');
}

// 10. ПАНЕЛИ ЛЕВОГО МЕНЮ (ЗДАНИЯ, РАССЕЛЕНИЕ, СОТРУДНИКИ, СПОРТ, ГОСТИ, СТАТИСТИКА)
function collectResidents(filterFn) {
  const list = [];
  BUILDINGS.filter(b => b.category === 'residential').forEach(b => {
    [1, 2].forEach(floor => ROOMS_DB[b.id][floor].forEach(room => room.beds.forEach(bed => {
      if (bed.occupant && (!filterFn || filterFn(b, room))) {
        list.push({ name: bed.occupant, building: b, room, bed });
      }
    })));
  });
  return list.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
}

function renderResidentsList() {
  const box = document.getElementById('residentsList');
  if (!box) return;
  const query = (document.getElementById('residentsSearch').value || '').trim().toLowerCase();
  const onlyGuests = STATE.residentsPanel === 'guests';
  const list = collectResidents(b => onlyGuests ? b.id === 'P4' : b.id !== 'P4')
    .filter(item => !query || item.name.toLowerCase().includes(query) || item.room.number.includes(query) || item.building.code.toLowerCase().includes(query));
  document.getElementById('residentsCount').innerText = `Найдено: ${list.length}`;
  box.innerHTML = list.slice(0, 200).map(item => `
    <div class="p-3 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-between gap-3">
      <div>
        <div class="font-bold text-white">${escapeHTML(item.name)}</div>
        <div class="text-slate-400">${item.room.shift === 'day' ? 'Дневная смена' : 'Ночная смена'} • Сменщик: ${escapeHTML(item.bed.rotator || '—')}</div>
        <div class="${item.building.camp === 'pioneer' ? 'text-emerald-400' : 'text-blue-400'} mt-1 font-mono">${item.building.camp === 'pioneer' ? 'Пионерский' : 'Лагерь 2700'} • ${item.building.name} • Комн. ${item.room.number} • Койка ${item.bed.bedNum}</div>
      </div>
      <button onclick="openResidentRoom('${item.building.id}', ${item.room.floor}, '${item.room.id}')" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shrink-0">Комната</button>
    </div>
  `).join('') || '<div class="p-4 rounded-xl bg-slate-800 border border-slate-700 text-slate-300">Никого не найдено. Измените запрос.</div>';
}

function openResidentRoom(buildingId, floor, roomId) {
  closeToolModal();
  const b = BUILDINGS.find(item => item.id === buildingId);
  focusCamp(b.camp);
  openFloorPlanModal(buildingId);
  switchFloor(floor);
  selectRoom(roomId);
}

function openSidePanel(panelType) {
  document.querySelectorAll('#adminTools .tool-btn').forEach(button => {
    button.classList.toggle('is-active', button.dataset.panel === panelType);
  });
  const modal = document.getElementById('toolModal');
  const title = document.getElementById('toolModalTitle');
  const body = document.getElementById('toolModalBody');
  modal.classList.remove('hidden');

  if (panelType === 'buildings') {
    title.innerText = 'Реестр корпусов и инфраструктуры Джеруй';
    body.innerHTML = BUILDINGS.map(b => `
      <div class="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="font-bold text-white text-sm">${b.name} <span class="text-[11px] text-amber-400">(${b.campLabel})</span></div>
          <div class="text-slate-400">${b.subtitle}</div>
        </div>
        <div class="flex items-center gap-3">
          ${b.totalBeds > 0 && b.category === 'residential' ? `<span class="mono font-bold text-emerald-400">${b.occupiedBeds}/${b.totalBeds} мест</span>` : ''}
          <button onclick="closeToolModal(); focusCamp('${b.camp}'); selectBuilding('${b.id}');" class="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold">На карте</button>
        </div>
      </div>
    `).join('');
  } else if (panelType === 'accommodation') {
    title.innerText = 'Расселение заезжающей вахты';
    const last = STATE.lastAllocation;
    body.innerHTML = `
      <div class="p-4 rounded-xl bg-slate-950 border border-amber-500/40 space-y-3">
        <div>
          <div class="font-bold text-white text-sm">Импорт списка вахты (.xlsx или .csv)</div>
          <div class="text-slate-400 mt-0.5">Колонки: ФИО, Должность, Отдел, Лагерь, Смена, Пол, Тип. Алгоритм проверяет правила расселения и не селит наугад: кого нельзя разместить, получает комендант.</div>
        </div>
        <div class="flex flex-wrap gap-2">
          <label class="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold cursor-pointer">
            Загрузить файл
            <input type="file" accept=".xlsx,.xls,.csv" class="hidden" onchange="importWorkersFile(this)">
          </label>
          <button onclick="runAutoAllocationDemo()" class="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold">Проверить на тестовом списке</button>
          <button onclick="downloadTemplate()" class="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold">Скачать шаблон</button>
        </div>
        ${last ? `<div class="text-emerald-300">${escapeHTML(last.source)}: расселено ${last.placed}, передано коменданту ${last.failed} (${last.at.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })})</div>` : ''}
      </div>
      <div>
        <div class="font-bold text-red-400 uppercase tracking-wider mb-2">Ждут решения коменданта: ${HR_WAITLIST.length} чел.</div>
        <div class="space-y-2">
          ${HR_WAITLIST.map(w => `
            <div class="p-3 rounded-xl bg-red-950/30 border border-red-500/40 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div class="font-bold text-white">${escapeHTML(w.name)} • <span class="text-amber-300">${escapeHTML(w.role)}</span></div>
                <div class="text-slate-400 mt-0.5">${escapeHTML(w.camp)} • ${w.shift === 'day' ? 'Дневная' : 'Ночная'} смена • ${w.gender === 'F' ? 'Жен.' : 'Муж.'}</div>
                <div class="text-red-300 mt-0.5">${escapeHTML(w.reason)}</div>
              </div>
              <div class="flex gap-2 shrink-0">
                <button onclick="resolveWaitlistItem('${w.id}')" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600 text-white font-bold">${w.gender === 'F' ? 'В резерв П3' : 'В резерв П4'}</button>
                <button onclick="removeWaitlistItem('${w.id}')" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-red-800 text-red-300 font-bold">Убрать</button>
              </div>
            </div>
          `).join('') || '<div class="text-emerald-400 font-bold">Все сотрудники распределены по корпусам.</div>'}
        </div>
      </div>
    `;
  } else if (panelType === 'sports') {
    title.innerText = 'Спорткомплекс: расписание и контроль вместимости';
    body.innerHTML = `
      <p class="text-slate-400">Вахтовики записываются с телефона в личном кабинете. Запись закрывается, когда все места заняты.</p>
      <div class="space-y-2.5">
        ${SPORTS_SLOTS.map(s => {
          const isFull = s.booked >= s.capacity;
          return `
            <div class="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-amber-400 font-bold">${escapeHTML(s.camp)}</span>
                    <span class="font-bold text-white text-sm">${escapeHTML(s.title)}</span>
                  </div>
                  <div class="text-slate-400 mt-1">Время: <strong class="text-slate-200">${escapeHTML(s.time)}</strong> • Участники: ${s.attendees.map(escapeHTML).join(', ') || '—'}</div>
                </div>
                <span class="mono font-bold ${isFull ? 'text-red-400' : 'text-emerald-400'}">${s.booked} / ${s.capacity} мест</span>
              </div>
              <div class="flex gap-2">
                <input id="sportName_${s.id}" type="text" maxlength="80" placeholder="ФИО участника" ${isFull ? 'disabled' : ''} class="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-600 text-white">
                <button onclick="bookSportSlot('${s.id}')" ${isFull ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg font-bold ${isFull ? 'bg-slate-700 text-slate-400 cursor-not-allowed' : 'bg-amber-500 hover:bg-amber-400 text-slate-950'}">
                  ${isFull ? 'Мест нет' : 'Записать'}
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  } else if (panelType === 'employees' || panelType === 'guests') {
    STATE.residentsPanel = panelType;
    title.innerText = panelType === 'guests' ? 'Гости и подрядчики (корпус П4)' : 'Сотрудники на вахте (график 15/15)';
    body.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <input id="residentsSearch" type="search" oninput="renderResidentsList()" placeholder="Поиск по ФИО, корпусу или комнате" class="flex-1 min-w-[12rem] px-3 py-2 rounded-lg bg-slate-950 border border-slate-600 text-white text-sm">
        <span id="residentsCount" class="mono text-slate-400"></span>
      </div>
      <div id="residentsList" class="space-y-2"></div>
    `;
    renderResidentsList();
  } else if (panelType === 'stats') {
    title.innerText = 'Операционная аналитика лагерей «Альянс Алтын»';
    const campStats = key => {
      const bs = BUILDINGS.filter(b => b.category === 'residential' && b.camp === key);
      const occ = bs.reduce((s, b) => s + b.occupiedBeds, 0);
      const cap = bs.reduce((s, b) => s + b.totalBeds, 0);
      return { occ, cap, pct: cap ? Math.round(occ / cap * 100) : 0 };
    };
    const p = campStats('pioneer');
    const c = campStats('camp2700');
    const sportBooked = SPORTS_SLOTS.reduce((s, x) => s + x.booked, 0);
    const sportCap = SPORTS_SLOTS.reduce((s, x) => s + x.capacity, 0);
    const renovation = allRooms().filter(r => r.isRenovation).length;
    let complaints = [];
    try { complaints = getWorkerComplaints(); } catch (error) { complaints = []; }
    const openComplaints = complaints.filter(x => !x.resolved).length;
    const byBuilding = BUILDINGS.filter(b => b.category === 'residential').map(b => {
      const pct = b.totalBeds ? Math.round(b.occupiedBeds / b.totalBeds * 100) : 0;
      return `
        <div>
          <div class="flex justify-between mb-1"><span class="text-slate-300">${b.name}</span><span class="mono text-slate-400">${b.occupiedBeds}/${b.totalBeds} • ${pct}%</span></div>
          <div class="w-full h-2 bg-slate-800 rounded-full overflow-hidden"><div class="h-full ${pct >= 95 ? 'bg-red-500' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-500'}" style="width:${pct}%"></div></div>
        </div>`;
    }).join('');
    body.innerHTML = `
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="p-3 rounded-xl bg-slate-800 border border-slate-700">
          <div class="text-slate-400">Пионерский (1800 м)</div>
          <div class="text-lg font-extrabold text-amber-400 mono mt-1">${p.occ} / ${p.cap}</div>
          <div class="text-slate-500">${p.pct}% коек занято</div>
        </div>
        <div class="p-3 rounded-xl bg-slate-800 border border-slate-700">
          <div class="text-slate-400">Лагерь 2700</div>
          <div class="text-lg font-extrabold text-blue-400 mono mt-1">${c.occ} / ${c.cap}</div>
          <div class="text-slate-500">${c.pct}% коек занято</div>
        </div>
        <div class="p-3 rounded-xl bg-slate-800 border border-slate-700">
          <div class="text-slate-400">Спортзалы (запись)</div>
          <div class="text-lg font-extrabold text-emerald-400 mono mt-1">${sportCap ? Math.round(sportBooked / sportCap * 100) : 0}%</div>
          <div class="text-slate-500">${sportBooked} из ${sportCap} мест</div>
        </div>
        <div class="p-3 rounded-xl bg-slate-800 border border-slate-700">
          <div class="text-slate-400">Ремонт / жалобы</div>
          <div class="text-lg font-extrabold text-red-400 mono mt-1">${renovation} / ${openComplaints}</div>
          <div class="text-slate-500">комнат / открытых жалоб</div>
        </div>
      </div>
      <div class="p-4 rounded-xl bg-slate-950 border border-slate-700 space-y-3">
        <div class="font-bold text-white text-sm">Загрузка по корпусам</div>
        ${byBuilding}
      </div>
      <div class="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-950 border border-slate-700">
        <span class="text-slate-400">Лист ожидания: <strong class="text-white">${HR_WAITLIST.length}</strong> чел. Данные хранятся в этом браузере.</span>
        <button onclick="if (confirm('Вернуть демо-данные? Все заселения и записи будут сброшены.')) resetCampData()" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-red-900 text-red-300 font-bold">Сбросить демо-данные</button>
      </div>
    `;
  }
}

function closeToolModal() {
  document.querySelectorAll('#adminTools .tool-btn').forEach(button => {
    button.classList.remove('is-active');
  });
  document.getElementById('toolModal').classList.add('hidden');
}

function bookSportSlot(slotId) {
  const slot = SPORTS_SLOTS.find(s => s.id === slotId);
  if (!slot || slot.booked >= slot.capacity) return;
  const input = document.getElementById(`sportName_${slotId}`);
  const name = input ? input.value.trim() : '';
  if (!name) {
    if (input) input.focus();
    showToast('Укажите ФИО участника');
    return;
  }
  if (slot.attendees.includes(name)) {
    showToast('Этот участник уже записан');
    return;
  }
  slot.booked++;
  slot.attendees.push(name);
  saveCampData();
  openSidePanel('sports');
  showToast(`Запись подтверждена: ${slot.title} (${slot.booked}/${slot.capacity})`);
}

// Кнопка «Открыть корпус» в карточке выбранного здания
function openSelectedBuildingInterior() {
  const b = BUILDINGS.find(item => item.id === STATE.selectedBuildingId);
  if (!b) return;
  if (b.category === 'residential') openFloorPlanModal(b.id);
  else if (b.category === 'sports') openSidePanel('sports');
}

// 11. ФИЛЬТРЫ, ЧАСЫ И УВЕДОМЛЕНИЯ
function setMapFilter(filterKey) {
  STATE.activeFilter = filterKey;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    if (btn.dataset.filter === filterKey) {
      btn.className = 'filter-btn px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500 text-slate-950 transition';
    } else {
      btn.className = 'filter-btn px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-300 hover:bg-slate-800 transition';
    }
  });
}

function updateClock() {
  const now = new Date();
  document.getElementById('hudDate').innerText = now.toLocaleDateString('ru-RU');
  document.getElementById('hudClock').innerText = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function toggleNotifications() {
  document.getElementById('notifPanel').classList.toggle('hidden');
}

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!document.getElementById('adminAuthModal').classList.contains('hidden')) closeAdminAuth();
  else if (!document.getElementById('floorPlanModal').classList.contains('hidden')) closeFloorPlanModal();
  else if (!document.getElementById('toolModal').classList.contains('hidden')) closeToolModal();
  else if (!document.getElementById('notifPanel').classList.contains('hidden')) toggleNotifications();
});

let toastTimer = null;
function showToast(msg) {
  const box = document.getElementById('toastBox');
  document.getElementById('toastText').innerText = msg;
  box.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.add('hidden'), 3400);
}

// 12. ЗАПУСК ПОСЛЕ ЗАГРУЗКИ ОКНА
window.onload = function () {
  initRoomsDatabase();
  loadCampData();
  initWorldEntities();
  resizeCanvas();
  recalculateBuildingStats();
  try {
    renderComplaintNotifications();
  } catch (error) {
    showToast(error.message || 'Не удалось загрузить уведомления');
  }
  renderWorkerPortal();
  focusCamp('pioneer');
  updateClock();
  setInterval(updateClock, 15000);
  requestAnimationFrame(renderLoop);
};
