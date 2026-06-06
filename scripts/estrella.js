let puntosEstrella = { x: [], y: [] };
let anguloEstrella = 0;
let anguloEjeX = 0;
let anguloEjeY = 0;

const GRADOS_GIRO_Z = 5;
const GRADOS_GIRO_XY = 5;

function Estrella() {
    anguloEstrella = 0;
    anguloEjeX = 0;
    anguloEjeY = 0;
    const centroX = canvas.width / 2;
    const centroY = canvas.height / 2;
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1;
    for (let i = 5; i < 260; i += 5) {
        ctx.beginPath(); ctx.moveTo(centroX + i, centroY); ctx.lineTo(centroX, canvas.height - i); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(centroX - i, centroY); ctx.lineTo(centroX, canvas.height - i); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(centroX + i, centroY); ctx.lineTo(centroX, i); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(centroX - i, centroY); ctx.lineTo(centroX, i); ctx.stroke();
    }
    guardarPuntosEstrella();
}

function guardarPuntosEstrella() {
    const centroX = canvas.width / 2;
    const centroY = canvas.height / 2;
    puntosEstrella = { x: [], y: [] };
    for (let i = 5; i < 260; i += 5) {
        puntosEstrella.x.push(centroX + i); puntosEstrella.y.push(centroY);
        puntosEstrella.x.push(centroX);     puntosEstrella.y.push(canvas.height - i);
        puntosEstrella.x.push(centroX - i); puntosEstrella.y.push(centroY);
        puntosEstrella.x.push(centroX);     puntosEstrella.y.push(canvas.height - i);
        puntosEstrella.x.push(centroX + i); puntosEstrella.y.push(centroY);
        puntosEstrella.x.push(centroX);     puntosEstrella.y.push(i);
        puntosEstrella.x.push(centroX - i); puntosEstrella.y.push(centroY);
        puntosEstrella.x.push(centroX);     puntosEstrella.y.push(i);
    }
    // construir representación 3D inicial
    buildPuntos3D();
}

// Representación 3D de los puntos (añade z=0 inicialmente)
let puntos3D = [];

function buildPuntos3D() {
    puntos3D = [];
    const len = Math.min(puntosEstrella.x.length, puntosEstrella.y.length);
    for (let i = 0; i < len; i++) {
        puntos3D.push({ x: puntosEstrella.x[i], y: puntosEstrella.y[i], z: 0 });
    }
}

function projectPoint(p, centroX, centroY) {
    // proyección simple: aplicar escala según z para dar sensación de profundidad
    const depthFactor = 500; // mayor -> menos efecto
    const dx = p.x - centroX;
    const dy = p.y - centroY;
    const scale = 1 + (p.z / depthFactor);
    return { x: centroX + dx * scale, y: centroY + dy * scale };
}

function drawStar() {
    // borra y dibuja la figura usando puntos3D proyectados
    if (typeof borrarCanvas === 'function') borrarCanvas(); else ctx.clearRect(0, 0, canvas.width, canvas.height);
    const centroX = canvas.width / 2;
    const centroY = canvas.height / 2;

    ctx.strokeStyle = 'black';
    ctx.lineWidth = 1;

    for (let i = 0; i < puntos3D.length - 1; i += 2) {
        const p1 = projectPoint(puntos3D[i], centroX, centroY);
        const p2 = projectPoint(puntos3D[i + 1], centroX, centroY);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
    }
}

function RotateStarOnZ(centroX = canvas.width / 2, centroY = canvas.height / 2, centroZ = 0, angle) {
    const rad = angle * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const nuevos = [];
    for (let i = 0; i < puntos3D.length; i++) {
        const x = puntos3D[i].x - centroX;
        const y = puntos3D[i].y - centroY;
        const xRot = x * cos - y * sin;
        const yRot = x * sin + y * cos;
        const zRot = puntos3D[i].z;
        nuevos.push({ x: xRot + centroX, y: yRot + centroY, z: zRot + centroZ });
    }
    puntos3D = nuevos;
    drawStar();
}

function RotateStarOnX(centroX = canvas.width / 2, centroY = canvas.height / 2, centroZ = 0, angle) {
    const rad = angle * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const nuevos = [];
    for (let i = 0; i < puntos3D.length; i++) {
        const x = puntos3D[i].x - centroX;
        const y = puntos3D[i].y - centroY;
        const z = puntos3D[i].z - centroZ;
        const xRot = x;
        const yRot = y * cos - z * sin;
        const zRot = y * sin + z * cos;
        nuevos.push({ x: xRot + centroX, y: yRot + centroY, z: zRot + centroZ });
    }
    puntos3D = nuevos;
    drawStar();
}

function RotateStarOnY(centroX = canvas.width / 2, centroY = canvas.height / 2, centroZ = 0, angle) {
    const rad = angle * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const nuevos = [];
    for (let i = 0; i < puntos3D.length; i++) {
        const x = puntos3D[i].x - centroX;
        const y = puntos3D[i].y - centroY;
        const z = puntos3D[i].z - centroZ;
        const yRot = y;
        const xRot = x * cos + z * sin;
        const zRot = -x * sin + z * cos;
        nuevos.push({ x: xRot + centroX, y: yRot + centroY, z: zRot + centroZ });
    }
    puntos3D = nuevos;
    drawStar();
}

function redibujarEstrella() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const centroX = canvas.width / 2;
    const centroY = canvas.height / 2;
    const cos = Math.cos(anguloEstrella);
    const sin = Math.sin(anguloEstrella);

    // Mantener la figura visible usando valor absoluto del coseno con mínimo de 0.15
    const escalaX = Math.max(0.15, Math.abs(Math.cos(anguloEjeY)));
    const escalaY = Math.max(0.15, Math.abs(Math.cos(anguloEjeX)));

    ctx.save();
    ctx.translate(centroX, centroY);
    ctx.scale(escalaX, escalaY);
    ctx.translate(-centroX, -centroY);

    for (let i = 0; i < puntosEstrella.x.length - 1; i += 2) {
        const x1r = cos * (puntosEstrella.x[i]   - centroX) - sin * (puntosEstrella.y[i]   - centroY) + centroX;
        const y1r = sin * (puntosEstrella.x[i]   - centroX) + cos * (puntosEstrella.y[i]   - centroY) + centroY;
        const x2r = cos * (puntosEstrella.x[i+1] - centroX) - sin * (puntosEstrella.y[i+1] - centroY) + centroX;
        const y2r = sin * (puntosEstrella.x[i+1] - centroX) + cos * (puntosEstrella.y[i+1] - centroY) + centroY;
        ctx.beginPath();
        ctx.moveTo(x1r, y1r);
        ctx.lineTo(x2r, y2r);
        ctx.strokeStyle = "black";
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    ctx.restore();
}

function dibujarEstrellaRotada(grados) {
    // rotación alrededor del eje Z
    RotateStarOnZ(undefined, undefined, undefined, grados);
}

function rotarEjeX() {
    RotateStarOnX(undefined, undefined, undefined, GRADOS_GIRO_XY);
}

function rotarEjeY() {
    RotateStarOnY(undefined, undefined, undefined, GRADOS_GIRO_XY);
}