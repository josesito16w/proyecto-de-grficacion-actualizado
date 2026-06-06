let puntosBorde = [];
let clockInterval = null;
let clockTime = { horas: 0, minutos: 0, segundos: 0 };

function CirculoLineas(cx, cy, radio, pasos) {
    puntosBorde = [];
    for (let i = 0; i < pasos; i++) {
        const angulo = (i / pasos) * Math.PI * 2;
        const x = cx + radio * Math.cos(angulo);
        const y = cy + radio * Math.sin(angulo);
        puntosBorde.push({ x, y });
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(x, y);
        ctx.strokeStyle = "red";
        ctx.lineWidth = 1;
        ctx.stroke();
    }
}

function stopClock() {
    if (clockInterval !== null) {
        clearInterval(clockInterval);
        clockInterval = null;
    }
}

function drawClock() {
    DibujarCircunferencia();
    DibujarManecillas(clockTime.horas, clockTime.minutos, clockTime.segundos);
}

function tickClock() {
    clockTime.segundos += 1;
    if (clockTime.segundos >= 60) {
        clockTime.segundos = 0;
        clockTime.minutos += 1;
    }
    if (clockTime.minutos >= 60) {
        clockTime.minutos = 0;
        clockTime.horas = (clockTime.horas + 1) % 24;
    }
    drawClock();
}

function startClockAt(horas = 0, minutos = 0, segundos = 0) {
    stopClock();
    clockTime.horas = horas % 24;
    clockTime.minutos = minutos % 60;
    clockTime.segundos = segundos % 60;
    drawClock();
    clockInterval = setInterval(tickClock, 1000);
}

function DibujarCircunferencia() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = 250, cy = 250, radio = 150;

    const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, radio + 20);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.55, "#eff5fd");
    grad.addColorStop(1, "#d7e0f0");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radio, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, radio, 0, Math.PI * 2);
    ctx.stroke();

    if (puntosBorde.length > 0) {
        ctx.strokeStyle = "rgba(220, 38, 38, 0.35)";
        ctx.lineWidth = 1;
        puntosBorde.forEach(({ x, y }) => {
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(x, y);
            ctx.stroke();
        });
    }

    for (let tick = 0; tick < 60; tick++) {
        const angulo = (tick / 60) * Math.PI * 2 - Math.PI / 2;
        const isHora = tick % 5 === 0;
        const start = cx + (radio - (isHora ? 22 : 12)) * Math.cos(angulo);
        const startY = cy + (radio - (isHora ? 22 : 12)) * Math.sin(angulo);
        const end = cx + (radio - 6) * Math.cos(angulo);
        const endY = cy + (radio - 6) * Math.sin(angulo);

        ctx.lineWidth = isHora ? 3 : 1;
        ctx.strokeStyle = isHora ? "#1f2937" : "#475569";
        ctx.beginPath();
        ctx.moveTo(start, startY);
        ctx.lineTo(end, endY);
        ctx.stroke();
    }

    ctx.font = "bold 18px Arial";
    ctx.fillStyle = "#1f2937";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let num = 1; num <= 12; num++) {
        const angulo = (num / 12) * Math.PI * 2 - Math.PI / 2;
        ctx.fillText(num,
            cx + (radio - 35) * Math.cos(angulo),
            cy + (radio - 35) * Math.sin(angulo)
        );
    }
}

function DibujarManecillas(horas, minutos, segundos) {
    const cx = 250, cy = 250;
    const totalHoras = ((horas % 12) + minutos / 60 + segundos / 3600);
    const anguloHoras = (totalHoras / 12) * Math.PI * 2 - Math.PI / 2;
    const anguloMinutos = (minutos / 60) * Math.PI * 2 - Math.PI / 2;
    const anguloSegundos = (segundos / 60) * Math.PI * 2 - Math.PI / 2;

    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 70 * Math.cos(anguloHoras), cy + 70 * Math.sin(anguloHoras));
    ctx.stroke();

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 105 * Math.cos(anguloMinutos), cy + 105 * Math.sin(anguloMinutos));
    ctx.stroke();

    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 118 * Math.cos(anguloSegundos), cy + 118 * Math.sin(anguloSegundos));
    ctx.stroke();

    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fill();
}
