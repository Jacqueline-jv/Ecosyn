// C:\Users\USUARIO\OneDrive\Escritorio\Ecosyn\frontend\js\camara.js

const email = localStorage.getItem("ecosyn_email");

// Redirección si no hay email (Corrección para el error "Usuario no existe")
if (!email) {
    alert("Debes registrarte primero");
    window.location.href = "registro.html";
    throw new Error("Email no encontrado."); // Detener la ejecución del script
}

const video = document.getElementById("video");
let streamGlobal = null;

// Activar cámara del navegador
navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
      streamGlobal = stream;
      video.srcObject = stream;
  })
  .catch(err => {
      alert("No se pudo abrir la cámara: " + err);
  });

// Capturar foto
document.getElementById("capturar").addEventListener("click", () => {
    
    document.getElementById("capturar").disabled = true;
    document.getElementById("resultado").textContent = "Clasificando, espera un momento...";
    document.getElementById("resultado").style.backgroundColor = "#ff9800"; // Naranja de espera

    let canvas = document.getElementById("canvas");
    let ctx = canvas.getContext("2d");
    // Ajustar el tamaño del canvas al video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(async (blob) => {

        let formData = new FormData();
        formData.append("file", blob, "foto.jpg");

        // CORRECCIÓN: Uso de template literals (backticks)
        try {
            const res = await fetch(`http://127.0.0.1:8000/clasificar?email=${email}`, {
                method: "POST",
                body: formData
            });

            const data = await res.json();
            
            document.getElementById("capturar").disabled = false;
            
            let icon = data.puntos_ganados > 0 ? '✅' : '❌';
            let color = data.puntos_ganados > 0 ? 'var(--color-secondary)' : 'var(--color-danger)';
            
            document.getElementById("resultado").textContent =
                `${icon} Residuo: ${data.clase} | Puntos: +${data.puntos_ganados}`;
            document.getElementById("resultado").style.backgroundColor = color; 

        } catch (error) {
            document.getElementById("resultado").textContent = "❌ Error de conexión con el servidor.";
            document.getElementById("resultado").style.backgroundColor = "var(--color-danger)";
            document.getElementById("capturar").disabled = false;
        }

    }, "image/jpeg");
});

// Cerrar cámara
document.getElementById("detener").addEventListener("click", () => {
    if (streamGlobal) {
        streamGlobal.getTracks().forEach(track => track.stop());
        video.srcObject = null;
        alert("Cámara cerrada. Recarga para volver a usarla.");
        document.getElementById("capturar").disabled = true; 
    }
});