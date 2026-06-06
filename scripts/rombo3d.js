let pyramidCanvas;
let pyramidCtx;
let shadowEnabled = true;

const half = 80;

let pyramidVertices = [
    { x: -half, y: -half, z: -half },
    { x:  half, y: -half, z: -half },
    { x:  half, y: -half, z:  half },
    { x: -half, y: -half, z:  half },
    { x:   0,   y:  half * 1.25, z: 0 }
];

const pyramidFaces = [
    { indices: [0, 1, 2, 3], color: 'red'    }, // base
    { indices: [0, 1, 4],    color: 'green'  }, // cara 1
    { indices: [1, 2, 4],    color: 'orange' }, // cara 2
    { indices: [2, 3, 4],    color: 'blue'   }, // cara 3
    { indices: [3, 0, 4],    color: 'purple' }  // cara 4
];

function clearCanvas() {
    pyramidCtx.clearRect(0, 0, pyramidCanvas.width, pyramidCanvas.height);
}

function drawPolygon(points, fillStyle, strokeStyle = 'black', lineWidth = 1) {
    pyramidCtx.beginPath();
    pyramidCtx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
        pyramidCtx.lineTo(points[i].x, points[i].y);
    }
    pyramidCtx.closePath();
    pyramidCtx.fillStyle = fillStyle;
    pyramidCtx.fill();
    pyramidCtx.strokeStyle = strokeStyle;
    pyramidCtx.lineWidth = lineWidth;
    pyramidCtx.stroke();
}

function project3D(vertex, cx, cy) {
    return {
        x: cx + vertex.x,
        y: cy - vertex.y,
        z: vertex.z
    };
}

function rotatePoint3D(p, cx, cy, cz, axis, angleDeg) {
    const rad = angleDeg * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    let x = p.x - cx;
    let y = p.y - cy;
    let z = p.z - cz;
    let xRot, yRot, zRot;

    if (axis === 'Z') {
        xRot = x * cos - y * sin;
        yRot = x * sin + y * cos;
        zRot = z;
    } else if (axis === 'X') {
        xRot = x;
        yRot = y * cos - z * sin;
        zRot = y * sin + z * cos;
    } else {
        xRot = x * cos + z * sin;
        yRot = y;
        zRot = -x * sin + z * cos;
    }

    return { x: xRot + cx, y: yRot + cy, z: zRot + cz };
}

function convexHull2D(pts) {
    if (pts.length < 3) return pts.slice();
    let lo = 0;
    for (let i = 1; i < pts.length; i++) {
        if (pts[i].x < pts[lo].x || (pts[i].x === pts[lo].x && pts[i].y < pts[lo].y)) {
            lo = i;
        }
    }
    const hull = [];
    let cur = lo;
    do {
        hull.push(pts[cur]);
        let nxt = (cur + 1) % pts.length;
        for (let i = 0; i < pts.length; i++) {
            const cross = (pts[nxt].x - pts[cur].x) * (pts[i].y - pts[cur].y)
                        - (pts[nxt].y - pts[cur].y) * (pts[i].x - pts[cur].x);
            if (cross < 0) nxt = i;
        }
        cur = nxt;
    } while (cur !== lo && hull.length <= pts.length);
    return hull;
}

function drawPyramidShadow(cx, cy) {
    const light = { x: -200, y: 400, z: -150 };
    const groundY = -(half + 80);

    const shadowPts = pyramidVertices.map(v => {
        const dy = v.y - light.y;
        if (Math.abs(dy) < 0.001) return null;
        const t = (groundY - light.y) / dy;
        if (t < 0) return null;
        const sx = light.x + t * (v.x - light.x);
        const sz = light.z + t * (v.z - light.z);
        return {
            x: cx + sx + sz * 0.3,
            y: (cy - groundY) - sz * 0.2
        };
    }).filter(p => p !== null);

    if (shadowPts.length >= 3) {
        const hull = convexHull2D(shadowPts);
        pyramidCtx.save();
        pyramidCtx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        pyramidCtx.beginPath();
        pyramidCtx.moveTo(hull[0].x, hull[0].y);
        for (let i = 1; i < hull.length; i++) pyramidCtx.lineTo(hull[i].x, hull[i].y);
        pyramidCtx.closePath();
        pyramidCtx.fill();
        pyramidCtx.restore();
    }

    const lightCanvasX = Math.max(8, Math.min(pyramidCanvas.width - 8, cx + light.x));
    const lightCanvasY = Math.max(8, Math.min(pyramidCanvas.height - 8, cy - light.y));
    pyramidCtx.save();
    pyramidCtx.beginPath();
    pyramidCtx.arc(lightCanvasX, lightCanvasY, 7, 0, Math.PI * 2);
    pyramidCtx.fillStyle = 'yellow';
    pyramidCtx.fill();
    pyramidCtx.strokeStyle = 'orange';
    pyramidCtx.lineWidth = 1.5;
    pyramidCtx.stroke();
    pyramidCtx.restore();
}

function drawPyramid() {
    const cx = pyramidCanvas.width / 2;
    const cy = pyramidCanvas.height / 2;
    clearCanvas();

    if (shadowEnabled) {
        drawPyramidShadow(cx, cy);
    }

    const facesToDraw = pyramidFaces.map(face => {
        const projected = face.indices.map(i => project3D(pyramidVertices[i], cx, cy));
        const avgZ = projected.reduce((sum, p) => sum + p.z, 0) / projected.length;
        return { face, projected, avgZ };
    });

    facesToDraw.sort((a, b) => a.avgZ - b.avgZ);

    for (const { face, projected } of facesToDraw) {
        drawPolygon(projected, face.color, 'black', 2);
    }
}

function rotatePyramid(axis, angle) {
    pyramidVertices = pyramidVertices.map(v => rotatePoint3D(v, 0, 0, 0, axis, angle));
    drawPyramid();
}

function toggleShadow() {
    shadowEnabled = !shadowEnabled;
    const button = document.getElementById("btnToggleShadow");
    button.textContent = shadowEnabled ? 'Desactivar sombra' : 'Activar sombra';
    drawPyramid();
}

function setupPyramid() {
    pyramidCanvas = document.getElementById("miCanvas");
    if (!pyramidCanvas) return;
    pyramidCtx = pyramidCanvas.getContext("2d");

    document.getElementById("btnDibujarPiramide").onclick = drawPyramid;
    document.getElementById("btnToggleShadow").onclick = toggleShadow;
    document.getElementById("btnRotarPX").onclick = () => rotatePyramid('X', 10);
    document.getElementById("btnRotarPY").onclick = () => rotatePyramid('Y', 10);
    document.getElementById("btnRotarPZ").onclick = () => rotatePyramid('Z', 10);

    const shadowButton = document.getElementById("btnToggleShadow");
    shadowButton.textContent = shadowEnabled ? 'Desactivar sombra' : 'Activar sombra';

    drawPyramid();
}

document.addEventListener("DOMContentLoaded", setupPyramid);
