// C:\Users\USUARIO\OneDrive\Escritorio\Ecosyn\frontend\js\admin.js

const rankingBody = document.getElementById("ranking-body");
const loadingIndicator = document.getElementById("loading");

async function cargarRanking() {
    try {
        loadingIndicator.textContent = "Cargando...";
        rankingBody.innerHTML = ""; // Limpiar tabla

        // Llama al endpoint de administración /admin/ranking
        const res = await fetch("http://127.0.0.1:8000/admin/ranking"); 
        const data = await res.json();

        if (!res.ok) {
             loadingIndicator.textContent = `Error: ${data.detail || "No se pudo cargar el ranking."}`;
             return;
        }

        const ranking = data.ranking;
        
        loadingIndicator.style.display = 'none'; // Ocultar el indicador de carga

        if (ranking.length === 0) {
            rankingBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No hay usuarios registrados.</td></tr>';
            return;
        }

        // 3. Renderizar la tabla de Ranking
        ranking.forEach((usuario, index) => {
            const tr = document.createElement("tr");
            
            // Usamos index + 1 para mostrar la posición en el ranking
            tr.innerHTML = `
                <td>${index + 1}</td>
                <td>${usuario.nombre}</td>
                <td>${usuario.email}</td>
                <td>${usuario.puntos}</td>
            `;
            rankingBody.appendChild(tr);
        });

    } catch (error) {
        console.error("Error al cargar ranking:", error);
        loadingIndicator.textContent = "Error de conexión con el servidor. Asegúrate que FastAPI está corriendo.";
    }
}

// Cargar al iniciar la página
cargarRanking();
