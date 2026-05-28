
document.addEventListener('click', function() {
    var audio = document.getElementById('musicafondo');
    audio.play();
}, { once: true }); 
const stages = [
    {
        img: "img/1.jpeg",
        titulo: "¿Quieres ser mi San Valentin 🫠🥴❤️?",
        desc: "",
        yesSize: 18
    },
    {
        img: "img/2.jpeg",
        titulo: "¿Estas segura 💔?",
        desc: "Sospechosa seguro se va ir donde el vecino",
        yesSize: 26
    },
    {
        img: "img/3.jpeg",
        titulo: "Asi no era 💔?",
        desc: "Ni modo la voy a secuestrar",
        yesSize: 36
    },
    {
        img: "img/4.jpeg",
        titulo: "No me dejas obcion",
        desc: "muuajaja muajaja",
        yesSize: 52
    }
];

let current = 0;

const imagen = document.getElementById("imagen");
const titulo = document.getElementById("titulo");
const descripcion = document.getElementById("descripcion");
const btnSi = document.getElementById("si");
const btnNo = document.getElementById("no");

function updateStage() {
    imagen.src = stages[current].img;
    titulo.innerText = stages[current].titulo;
    descripcion.innerText = stages[current].desc;
    
    // Aumentar tamaño del botón Sí
    const size = stages[current].yesSize;
    btnSi.style.fontSize = size + "px";
    btnSi.style.padding = (size * 0.7) + "px " + (size * 1.6) + "px";
}

function rechazar() {
    current++;
    if (current >= stages.length) {
        current = stages.length - 1; // queda en el último
    }
    updateStage();
}

function aceptar() {
    window.location.href = "notas.html";
}

btnNo.addEventListener("click", rechazar);
btnSi.addEventListener("click", aceptar);

updateStage();