document.getElementById("formLogin").addEventListener("submit", async (e) => {
    e.preventDefault();

    const emailInput = document.getElementById("email");
    const email = emailInput.value;
    const msg = document.getElementById("msg");

    // En un sistema real, aquí se usaría la contraseña. En tu caso, solo enviamos el email.
    
    // Llamada al nuevo endpoint /login
    const res = await fetch(`http://127.0.0.1:8000/login?email=${email}`, {
        method: "POST"
        // No se necesita body ni headers, el email se envía como query parameter
    });

    const data = await res.json();

    if (res.ok) {
        msg.textContent = `¡Bienvenido/a, ${data.nombre}! Ingresando...`;
        msg.style.color = "var(--color-primary)"; 

        // Guardar el email en localStorage para la sesión
        localStorage.setItem("ecosyn_email", email); 
        
        setTimeout(() => {
            window.location.href = "camara.html";
        }, 1000); 

    } else {
        msg.textContent = data.detail;
        msg.style.color = "var(--color-danger)";
    }
});