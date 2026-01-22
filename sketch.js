let estado = "inicio"; // inicio | juego | gameover

// ====================
// FACE MESH
// ====================
let faceMesh;
let video;
let faces = [];
let options = { maxFaces: 1, flipHorizontal: true };

// ====================
// SONIDO
// ====================
let osc;
let isOn = false;

// ====================
// JUEGO
// ====================
let personaje;
let muros = [];
let puntos = 0;

// ====================
// PRELOAD
// ====================
function preload() {
  faceMesh = ml5.faceMesh(options);
}

// ====================
// SETUP
// ====================
function setup() {
  createCanvas(900, 500);

  // Cámara
  video = createCapture(VIDEO);
  video.size(320, 240);
  video.hide();
  faceMesh.detectStart(video, gotFaces);

  // Sonido
  osc = new p5.Oscillator("sine");
  osc.amp(0.2);

  resetJuego();
}

// ====================
// RESET JUEGO
// ====================
function resetJuego() {
  personaje = {
    x: 180,
    y: height / 2, // SIEMPRE CENTRO
    size: 80,
  };

  muros = [];
  puntos = 0;
}

// ====================
// DRAW
// ====================
function draw() {
  background(15, 15, 30); // ambiente cueva

  if (estado === "inicio") pantallaInicio();
  if (estado === "juego") juego();
  if (estado === "gameover") gameOver();

  mostrarCamara();
}

// ====================
// PANTALLA INICIO
// ====================
function pantallaInicio() {
  fill(255);
  textAlign(CENTER);

  textSize(46);
  text("ABRE Y CIERRA LA BOCA", width / 2, height / 2 - 40);

  textSize(18);
  text("Ayuda a la bolita a escapar :)", width / 2, height / 2 + 10);

  fill(200, 50, 80);
  rect(width / 2 - 80, height / 2 + 70, 160, 45, 10);

  fill(255);
  textSize(22);
  text("PLAY", width / 2, height / 2 + 100);
}

// ====================
// JUEGO
// ====================
function juego() {
  let mouthOpen = 0;

  // --------------------
  // BOCA
  // --------------------
  if (faces.length > 0) {
    let lipsTop = faces[0].keypoints[13];
    let lipsBottom = faces[0].keypoints[14];

    mouthOpen = dist(lipsTop.x, lipsTop.y, lipsBottom.x, lipsBottom.y);

    // Tamaño del personaje
    personaje.size = map(mouthOpen, 5, 40, 120, 30, true);

    // Sonido
    let freq = map(mouthOpen, 5, 40, 150, 800, true);
    osc.freq(freq);

    if (!isOn) {
      osc.start();
      isOn = true;
    }
  } else {
    if (isOn) {
      osc.stop();
      isOn = false;
    }
  }

  // --------------------
  // PERSONAJE
  // --------------------
  fill(180, 220, 255);
  ellipse(personaje.x, personaje.y, personaje.size);

  // --------------------
  // OBSTÁCULOS
  // --------------------
  if (frameCount % 120 === 0) {
    muros.push(new Muro());
  }

  // --------------------
  // MUROS
  // --------------------
  for (let i = muros.length - 1; i >= 0; i--) {
    muros[i].update();
    muros[i].show();

    if (muros[i].colision(personaje)) {
      estado = "gameover";
      osc.stop();
      isOn = false;
    }

    if (!muros[i].pasado && muros[i].x < personaje.x) {
      muros[i].pasado = true;
      puntos++;
    }

    if (muros[i].x < -60) {
      muros.splice(i, 1);
    }
  }

  // --------------------
  // PUNTOS
  // --------------------
  fill(255);
  textSize(18);
  text("Puntos: " + puntos, 80, 30);
}

// ====================
// GAME OVER
// ====================
function gameOver() {
  fill(255);
  textAlign(CENTER);

  textSize(46);
  text("GAME OVER", width / 2, height / 2 - 20);
  textSize(22);
  text("Puntaje final: " + puntos, width / 2, height / 2 + 20);
  textSize(16);
  text("Click para reiniciar", width / 2, height / 2 + 55);
}

// ====================
// CLASE MURO CENTRAL
// ====================
class Muro {
  constructor() {
    this.x = width;
    this.w = 50;

    // Hueco centrado con tamaño aleatorio
    this.huecoSize = random(60, 180);

    this.speed = 3;
    this.pasado = false;
  }

  update() {
    this.x -= this.speed;
  }

  show() {
    fill(70, 70, 100);

    // Parte superior
    rect(this.x, 0, this.w, height / 2 - this.huecoSize / 2);

    // Parte inferior
    rect(this.x, height / 2 + this.huecoSize / 2, this.w, height);
  }

  colision(p) {
    let colX = p.x + p.size / 2 > this.x && p.x - p.size / 2 < this.x + this.w;

    let colY =
      p.y - p.size / 2 < height / 2 - this.huecoSize / 2 ||
      p.y + p.size / 2 > height / 2 + this.huecoSize / 2;

    return colX && colY;
  }
}

// ====================
// CÁMARA PEQUEÑA
// ====================
function mostrarCamara() {
  let w = 160;
  let h = 120;

  image(video, width - w - 20, height - h - 20, w, h);
  noFill();
  stroke(255);
  rect(width - w - 20, height - h - 20, w, h);
}

// ====================
// INTERACCIÓN
// ====================
function mousePressed() {
  if (estado === "inicio") {
    resetJuego();
    estado = "juego";
  } else if (estado === "gameover") {
    estado = "inicio";
  }
}

// ====================
// CALLBACK FACE MESH
// ====================
function gotFaces(results) {
  faces = results;
}
