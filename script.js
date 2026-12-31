
const ZONA_HORARIA = "America/Bogota";

// Medianoche colombiana: 1 de enero de 2027.
// Colombia está en UTC-5.
const FECHA_OBJETIVO = Date.UTC(2027, 0, 1, 5, 0, 0);

let celebracionIniciada = false;
let musicaActiva = false;
let intervaloReloj = null;

// =====================================
// NAVEGACIÓN ENTRE PANTALLAS
// =====================================

function goTo(id) {
    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.remove("active");
    });

    const pantalla = document.getElementById(id);

    if (pantalla) {
        pantalla.classList.add("active");
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// =====================================
// HORA REAL MOSTRADA EN COLOMBIA
// =====================================

function obtenerHoraColombia() {
    return new Intl.DateTimeFormat("es-CO", {
        timeZone: ZONA_HORARIA,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    }).format(new Date());
}

function actualizarHoraVisible() {
    const reloj = document.getElementById("reloj");

    if (reloj) {
        reloj.textContent = obtenerHoraColombia();
    }
}

// =====================================
// CUENTA REGRESIVA
// =====================================

function actualizarCuentaRegresiva() {
    actualizarHoraVisible();

    // Date.now() representa el tiempo Unix del dispositivo.
    // La hora objetivo se expresa en UTC para evitar
    // diferencias por la zona horaria del computador.
    const ahora = Date.now();
    const diferencia = FECHA_OBJETIVO - ahora;

    if (diferencia <= 0) {
        mostrarCeros();

        if (!celebracionIniciada) {
            celebrar();
        }

        return;
    }

    const dias = Math.floor(diferencia / 86400000);
    const horas = Math.floor((diferencia % 86400000) / 3600000);
    const minutos = Math.floor((diferencia % 3600000) / 60000);
    const segundos = Math.floor((diferencia % 60000) / 1000);

    actualizarNumero("dias", dias);
    actualizarNumero("horas", horas);
    actualizarNumero("minutos", minutos);
    actualizarNumero("segundos", segundos);
}

function actualizarNumero(id, valor) {
    const elemento = document.getElementById(id);

    if (elemento) {
        elemento.textContent = String(valor).padStart(2, "0");
    }
}

function mostrarCeros() {
    ["dias", "horas", "minutos", "segundos"].forEach(id => {
        actualizarNumero(id, 0);
    });
}

// =====================================
// MÚSICA
// =====================================

function toggleMusic() {
    const musica = document.getElementById("music");
    const boton = document.getElementById("musicButton");

    if (!musica || !boton) return;

    if (!musicaActiva) {
        musica.play()
            .then(() => {
                musicaActiva = true;
                boton.textContent = "♫ PAUSAR MÚSICA";
            })
            .catch(() => {
                boton.textContent = "NO SE PUDO REPRODUCIR";
            });
    } else {
        musica.pause();
        musicaActiva = false;
        boton.textContent = "♫ ACTIVAR MÚSICA";
    }
}

// =====================================
// CELEBRACIÓN DE AÑO NUEVO
// =====================================

function celebrar() {
    if (celebracionIniciada) return;

    celebracionIniciada = true;

    goTo("celebracion");

    iniciarFuegosArtificiales();
    reproducirCampanadas();
}

// =====================================
// CAMPANADAS
// =====================================

function reproducirCampanadas() {
    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    const contexto = new AudioContextClass();

    if (contexto.state === "suspended") {
        contexto.resume();
    }

    const frecuencias = [
        523.25, 659.25, 783.99, 1046.50,
        783.99, 659.25, 523.25, 1046.50,
        783.99, 659.25, 523.25, 1046.50
    ];

    frecuencias.forEach((frecuencia, indice) => {
        const oscilador = contexto.createOscillator();
        const volumen = contexto.createGain();

        const inicio = contexto.currentTime + indice * 0.55;

        oscilador.type = "sine";
        oscilador.frequency.value = frecuencia;

        volumen.gain.setValueAtTime(0.0001, inicio);
        volumen.gain.exponentialRampToValueAtTime(0.18, inicio + 0.03);
        volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.5);

        oscilador.connect(volumen);
        volumen.connect(contexto.destination);

        oscilador.start(inicio);
        oscilador.stop(inicio + 0.55);
    });

    setTimeout(() => {
        contexto.close();
    }, 9000);
}

// =====================================
// FUEGOS ARTIFICIALES
// =====================================

const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let particulas = [];
let animacionActiva = false;

function ajustarCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener("resize", ajustarCanvas);
ajustarCanvas();

function crearExplosion(x, y) {
    const colores = [
        "#ff416d",
        "#ffcf70",
        "#ffffff",
        "#d98aff",
        "#ff7d48"
    ];

    const color = colores[
        Math.floor(Math.random() * colores.length)
    ];

    for (let i = 0; i < 65; i++) {
        const angulo = Math.random() * Math.PI * 2;
        const velocidad = Math.random() * 5 + 1.5;

        particulas.push({
            x: x,
            y: y,
            vx: Math.cos(angulo) * velocidad,
            vy: Math.sin(angulo) * velocidad,
            alpha: 1,
            radio: Math.random() * 2.5 + 1,
            color: color
        });
    }
}

function dibujarFuegos() {
    if (!animacionActiva) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particulas.forEach((p, indice) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.alpha -= 0.012;

        ctx.globalAlpha = Math.max(p.alpha, 0);
        ctx.fillStyle = p.color;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radio, 0, Math.PI * 2);
        ctx.fill();

        if (p.alpha <= 0) {
            particulas.splice(indice, 1);
        }
    });

    ctx.globalAlpha = 1;

    requestAnimationFrame(dibujarFuegos);
}

function iniciarFuegosArtificiales() {
    if (animacionActiva) return;

    animacionActiva = true;
    dibujarFuegos();

    setInterval(() => {
        if (!animacionActiva) return;

        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height * 0.65;

        crearExplosion(x, y);
    }, 500);

    // Primera explosión inmediata.
    crearExplosion(
        canvas.width / 2,
        canvas.height / 3
    );
}

// =====================================
// INICIALIZACIÓN
// =====================================

document.addEventListener("DOMContentLoaded", () => {
    actualizarCuentaRegresiva();

    // Se actualiza cada segundo.
    intervaloReloj = setInterval(
        actualizarCuentaRegresiva,
        1000
    );
});
