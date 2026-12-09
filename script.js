const canvas = document.querySelector("#flowers");
const petalLights = document.querySelector("#petal-lights");
const greeting = document.querySelector("#greeting");
const fireworks = document.querySelector("#fireworks");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const asciiLetters = {
  a: [".***.", "*...*", "*****", "*...*", "*...*"],
  e: ["*****", "*....", "****.", "*....", "*****"],
  g: [".****", "*....", "*.***", "*...*", ".***."],
  h: ["*...*", "*...*", "*****", "*...*", "*...*"],
  i: ["*****", "..*..", "..*..", "..*..", "*****"],
  k: ["*...*", "*..*.", "***..", "*..*.", "*...*"],
  n: ["*...*", "**..*", "*.*.*", "*..**", "*...*"],
  p: ["****.", "*...*", "****.", "*....", "*...."],
  r: ["****.", "*...*", "****.", "*..*.", "*...*"],
  s: [".****", "*....", ".***.", "....*", "****."],
  v: ["*...*", "*...*", "*...*", ".*.*.", "..*.."],
  y: ["*...*", ".*.*.", "..*..", "..*..", "..*.."],
  4: ["*..*.", "*..*.", "*****", "...*.", "...*."],
};

function buildGreeting() {
  const message = document.querySelector("#anniversary").textContent.trim();
  const words = message.toLowerCase().split(/\s+/).map((word) => {
    const letters = Array.from(word, (char) => asciiLetters[char]);
    if (letters.some((letter) => !letter)) return null;

    const art = document.createElement("span");
    art.className = "ascii-word";
    art.setAttribute("aria-hidden", "true");
    art.textContent = letters[0].map((_, row) =>
      letters.map((letter) => letter[row]).join(" ").replaceAll(".", " ")
    ).join("\n");
    return art;
  });

  if (words.some((word) => !word)) return;
  document.querySelector("#ascii-greeting").replaceChildren(...words);
  greeting.classList.add("has-ascii");
}

function celebrate() {
  if (typeof fireworks.animate !== "function") return;

  const bursts = [
    { x: 17, y: 31, color: "#ffb2ca", delay: 0 },
    { x: 83, y: 24, color: "#ffd39e", delay: 240 },
    { x: 73, y: 53, color: "#d6b3ff", delay: 530 },
  ];

  for (const { x, y, color, delay } of bursts) {
    for (let ray = 0; ray < 14; ray++) {
      const angle = ray / 14 * Math.PI * 2;
      const radius = ray % 2 === 0 ? 6 : 10;
      const dx = Math.cos(angle) * radius;
      const dy = Math.sin(angle) * radius;
      const spark = document.createElement("span");
      spark.textContent = ray % 3 === 0 ? "+" : "*";
      spark.style.left = `${x}%`;
      spark.style.top = `${y}%`;
      spark.style.color = color;
      fireworks.append(spark);
      spark.animate([
        { transform: "translate(-50%, -50%) scale(.35)", opacity: 0 },
        { transform: `translate(calc(-50% + ${dx * .35}cqw), calc(-50% + ${dy * .35}cqw))`, opacity: 1, offset: .07 },
        { transform: `translate(calc(-50% + ${dx}cqw), calc(-50% + ${dy + 3}cqw)) scale(.35)`, opacity: 0, offset: .31 },
        { opacity: 0 },
      ], { delay, duration: 3100, iterations: Infinity, fill: "both" });
    }
  }
}

const blooms = [
  { x: 111, y: 153, radius: 48, petals: 6, angle: .2, colors: ["#b870a9", "#dfa1ce", "#f9c7e3"] },
  { x: 370, y: 153, radius: 47, petals: 7, angle: .4, colors: ["#a681b5", "#c8a6da", "#edcafa"] },
  { x: 177, y: 99, radius: 48, petals: 7, angle: 0, colors: ["#c27d72", "#e6a08e", "#ffd0ae"] },
  { x: 308, y: 93, radius: 52, petals: 6, angle: .6, colors: ["#ab627d", "#df8ba5", "#ffc4d4"] },
  { x: 239, y: 137, radius: 57, petals: 8, angle: .1, colors: ["#ac566e", "#df8198", "#ffc0cc"] },
];

function makeBouquet() {
  const cells = new Map();
  function put(x, y, char, color, time = Math.max(0, (410 - y) * 4)) {
    const col = Math.round(x / 8);
    const row = Math.round(y / 10);
    cells.set(`${col},${row}`, { x: col * 8, y: row * 10, char, color, time });
  }

  const leaves = [
    [214, 309, 156, 250], [260, 308, 321, 240], [189, 263, 124, 218],
    [284, 244, 345, 207], [235, 249, 194, 199], [166, 230, 99, 206],
    [306, 251, 377, 210], [241, 387, 274, 410],
  ];

  for (const [index, bloom] of blooms.entries()) {
    for (let y = 400; y >= bloom.y; y -= 5) {
      const progress = (400 - y) / (400 - bloom.y);
      const x = 240 + (bloom.x - 240) * progress ** 1.65;
      const char = progress < .25 ? "|" : bloom.x < 225 ? "\\" : bloom.x > 255 ? "/" : "|";
      put(x, y, char, "#82a68e");
    }
  }

  for (const [baseX, baseY, tipX, tipY] of leaves) {
    for (let step = 0; step <= 12; step++) {
      const t = step / 12;
      const x = baseX + (tipX - baseX) * t;
      const y = baseY + (tipY - baseY) * t;
      const width = Math.sin(t * Math.PI) * 13;
      put(x, y, tipX < baseX ? "\\" : "/", "#a9bc8c");
      if (width > 7) {
        put(x, y - width, "+", "#6a9c81");
        put(x, y + width, ".", "#719681");
      }
    }
  }

  for (const [index, bloom] of blooms.entries()) {
    for (let y = 40; y <= 200; y += 10) {
      for (let x = 48; x <= 432; x += 8) {
        const dx = x - bloom.x;
        const dy = y - bloom.y;
        const distance = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx) + bloom.angle;
        const petal = .73 + .27 * Math.cos(angle * bloom.petals);
        if (distance > bloom.radius * petal) continue;
        const texture = (x * 13 + y * 7) % 17;
        const center = distance < bloom.radius * .23;
        const band = distance > bloom.radius * petal * .8 ? 0 : texture < 6 ? 2 : 1;
        const marks = center ? "@*o" : ".:+*ox";
        put(x, y, marks[texture % marks.length], center ? "#ffe1a6" : bloom.colors[band],
          1250 + index * 125 + distance / bloom.radius * 950 + texture * 10);
      }
    }
  }

  const ribbon = [
    "  .-._ _.-.  ",
    " (    X    ) ",
    "  '-./|\\.-'  ",
    "    / | \\    ",
    "   /  |  \\   ",
    "   ~     ~   ",
  ];
  ribbon.forEach((row, index) => Array.from(row).forEach((char, col) => {
    if (char !== " ") put(192 + col * 8, 330 + index * 10, char, "#e49a9f");
  }));

  for (const [x, y] of [[56, 140], [88, 86], [132, 56], [231, 40], [350, 49],
    [402, 99], [424, 166], [66, 214], [399, 230], [111, 288], [355, 286]]) {
    put(x, y, x % 3 === 0 ? "+" : ".", "#ca9b86", 2300 + (x * y) % 400);
  }
  return [...cells.values()].sort((a, b) => a.time - b.time);
}

function prepareCanvas(surface, context, scale) {
  surface.width = 480 * scale;
  surface.height = 450 * scale;
  context.scale(scale, scale);
  context.font = "13px Consolas, 'Courier New', monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.shadowBlur = 8 * scale;
}

function twinklePetals(cells, scale) {
  const context = petalLights.getContext("2d");
  if (!context) return;

  prepareCanvas(petalLights, context, scale);
  const glints = cells.filter(({ char, x, y, time }) =>
    y <= 190 && time < 2300 && "*+o".includes(char) && (x / 8 + y / 10) % 3 === 0);
  context.fillStyle = "#fff2df";
  let previous = -Infinity;
  let frame;

  function twinkle(now) {
    if (now - previous >= 60) {
      context.clearRect(0, 0, 480, 450);
      for (const [index, cell] of glints.entries()) {
        const pulse = (1 + Math.sin(now / (225 + index % 7 * 28) + index * 2.4)) / 2;
        context.globalAlpha = pulse ** 5 * .9;
        context.shadowColor = cell.color;
        context.fillText(cell.char, cell.x, cell.y);
      }
      previous = now;
    }
    frame = requestAnimationFrame(twinkle);
  }

  function updateMotion() {
    if (reducedMotion.matches) {
      cancelAnimationFrame(frame);
      context.clearRect(0, 0, 480, 450);
      return;
    }
    frame = requestAnimationFrame(twinkle);
  }

  reducedMotion.addEventListener("change", updateMotion);
  updateMotion();
}

function drawBouquet() {
  const context = canvas.getContext("2d");
  if (!context) {
    canvas.hidden = true;
    return;
  }
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  prepareCanvas(canvas, context, scale);

  const cells = makeBouquet();
  let next = 0;
  let start;

  function draw(now) {
    start ??= now;
    const elapsed = reducedMotion.matches ? Infinity : now - start;

    while (next < cells.length && cells[next].time <= elapsed) {
      const cell = cells[next++];
      context.fillStyle = cell.color;
      context.shadowColor = cell.color;
      context.fillText(cell.char, cell.x, cell.y);
    }

    if (next < cells.length) {
      requestAnimationFrame(draw);
    } else {
      greeting.classList.remove("waiting");
      twinklePetals(cells, scale);
      celebrate();
    }
  }

  if (reducedMotion.matches) {
    draw(0);
  } else {
    greeting.classList.add("waiting");
    requestAnimationFrame(draw);
  }
}

buildGreeting();
drawBouquet();
