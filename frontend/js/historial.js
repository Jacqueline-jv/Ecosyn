const email = localStorage.getItem("ecosyn_email");
const listaHistorial = document.getElementById("lista-historial");
const puntosTotales = document.getElementById("puntos");
const loadingIndicator = document.getElementById("historial-loading");

if (!email) {
    alert("Debes iniciar sesión para ver tu historial");
    window.location.href = "registro.html";
}

async function cargarHistorial() {
    try {
        loadingIndicator.textContent = "Cargando...";
        listaHistorial.innerHTML = ""; // Limpiar lista

        // Usamos el nuevo endpoint /historial/{email}
        const res = await fetch(`http://127.0.0.1:8000/historial/${email}`); 
        const data = await res.json();

        if (!res.ok) {
             loadingIndicator.textContent = `Error: ${data.detail || "No se pudo cargar el historial."}`;
             puntosTotales.textContent = 0;
             return;
        }

        const historial = data.historial;

        // 1. Mostrar Puntos Totales
        puntosTotales.textContent = data.puntos;

        // 2. Comprobar si hay clasificaciones
        if (historial.length === 0) {
            loadingIndicator.textContent = "Aún no tienes clasificaciones registradas.";
            return; // No hay historial para mostrar
        }
        
        loadingIndicator.style.display = 'none'; // Ocultar el indicador

        // 3. Renderizar el Historial
        historial.forEach(item => {
            const li = document.createElement("li");
            
            // Contenido HTML del ítem
            li.innerHTML = `
                <div class="historial-item-details">
                    <strong>Clasificación: ${item.clase}</strong>
                    <span class="historial-item-date">${item.fecha}</span>
                </div>
                <div class="puntos-badge">
                    +${item.puntos}
                </div>
            `;
            listaHistorial.appendChild(li);
        });

    } catch (error) {
        console.error("Error al cargar historial:", error);
        loadingIndicator.textContent = "Error de conexión al servidor.";
    }
}

// Cargar al iniciar la página
cargarHistorial();
