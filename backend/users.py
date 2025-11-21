from fastapi import APIRouter, HTTPException
import json
import os
from datetime import datetime

router = APIRouter()

DB_FILE = "usuarios.json"

# Si el archivo no existe, lo crea
if not os.path.exists(DB_FILE):
    with open(DB_FILE, "w") as f:
        json.dump([], f)

def leer_usuarios():
    """Lee el archivo JSON de usuarios."""
    try:
        with open(DB_FILE, "r") as f:
            return json.load(f)
    except FileNotFoundError:
        return []
    except json.JSONDecodeError:
        # Maneja el caso si el archivo está vacío o corrupto
        return []

def guardar_usuarios(data):
    """Guarda la lista de usuarios en el archivo JSON."""
    with open(DB_FILE, "w") as f:
        json.dump(data, f, indent=4)

# ----------------------------------------
# ENDPOINTS Y FUNCIONES
# ----------------------------------------

# -------- 1. Registrar usuario ----------
@router.post("/registrar")
def registrar(email: str, nombre: str):
    usuarios = leer_usuarios()

    for u in usuarios:
        if u["email"] == email:
            raise HTTPException(status_code=400, detail="Usuario ya existe")

    nuevo = {
        "email": email,
        "nombre": nombre,
        "puntos": 0,
        "historial": []
    }
    usuarios.append(nuevo)
    guardar_usuarios(usuarios)

    return {"mensaje": "Usuario registrado", "usuario": nuevo}

# -------- 2. Iniciar Sesión (Login Simple) ----------
@router.post("/login")
def login(email: str):
    """Verifica si el email existe en la base de datos para iniciar sesión."""
    usuarios = leer_usuarios()

    for u in usuarios:
        if u["email"] == email:
            return {"mensaje": "Inicio de sesión exitoso", "nombre": u["nombre"]}

    raise HTTPException(status_code=404, detail="Email no registrado. Intenta registrarte primero.")


# -------- 3. Sumar puntos (Usado por main.py) ----------
def sumar_punto_usuario(email, categoria, puntos_ganados):
    """Suma los puntos (0 o 1) y registra el evento de clasificación."""
    usuarios = leer_usuarios()
    
    # Crea el registro del evento
    registro = {
        "fecha": datetime.now().strftime("%Y-%m-%d %H:%M:%S"), 
        "clase": categoria,
        "puntos": puntos_ganados 
    }

    for u in usuarios:
        if u["email"] == email:
            u["puntos"] += puntos_ganados 
            u["historial"].insert(0, registro) 
            guardar_usuarios(usuarios)
            return

    raise HTTPException(status_code=404, detail="Usuario no existe")

# -------- 4. Obtener usuario (Se mantiene para compatibilidad) ----------
@router.get("/usuario/{email}")
def obtener_usuario(email: str):
    usuarios = leer_usuarios()

    for u in usuarios:
        if u["email"] == email:
            return u

    raise HTTPException(status_code=404, detail="Usuario no encontrado")

# -------- 5. Obtener historial (Para historial.html) ----------
@router.get("/historial/{email}")
def obtener_historial(email: str):
    usuarios = leer_usuarios()

    for u in usuarios:
        if u["email"] == email:
            return {
                "nombre": u["nombre"],
                "puntos": u["puntos"],
                "historial": u["historial"]
            }

    raise HTTPException(status_code=404, detail="Historial no encontrado")

# -------- 6. Obtener Ranking Global (Para admin.html) ----------
@router.get("/admin/ranking")
def obtener_ranking_global():
    usuarios = leer_usuarios()
    
    ranking = []
    for u in usuarios:
        ranking.append({
            "nombre": u["nombre"],
            "email": u["email"],
            "puntos": u["puntos"]
        })
        
    ranking_ordenado = sorted(ranking, key=lambda x: x["puntos"], reverse=True)
    
    return {"ranking": ranking_ordenado}