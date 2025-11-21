from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import numpy as np
import tensorflow as tf
from users import router as users_router, sumar_punto_usuario
import uvicorn

app = FastAPI()

# CORS para permitir frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registrar rutas de usuarios
app.include_router(users_router)

# Cargar modelo TFLite
try:
    interpreter = tf.lite.Interpreter(model_path="modelo/model_unquant.tflite")
    interpreter.allocate_tensors()

    input_details = interpreter.get_input_details()
    output_details = interpreter.get_output_details()
except Exception as e:
    print(f"ERROR: No se pudo cargar el modelo TFLite. Asegúrate de que 'modelo/model_unquant.tflite' exista. Detalle: {e}")
 

# Cargar etiquetas
try:
    with open("modelo/labels.txt", "r", encoding="utf-8") as f:
        labels = [line.strip() for line in f.readlines()]
except Exception as e:
    print(f"ERROR: No se pudieron cargar las etiquetas. Asegúrate de que 'modelo/labels.txt' exista. Detalle: {e}")
    labels = [] # Lista vacía para evitar errores


# Definición de la Clase NO Premiada (¡CORRECCIÓN CRÍTICA!)

CLASE_NO_PREMIADA = "no reciclable" 

def predecir(img):
    img = img.resize((224, 224))
    arr = np.array(img).astype("float32") / 255.0
    arr = np.expand_dims(arr, axis=0)

    interpreter.set_tensor(input_details[0]['index'], arr)
    interpreter.invoke()

    pred = interpreter.get_tensor(output_details[0]['index'])
    clase_idx = np.argmax(pred)
    
    if clase_idx >= len(labels):
         return "Clase Desconocida"
         
    return labels[clase_idx]

# ----------- API de Clasificación -----------
@app.post("/clasificar")
async def clasificar(email: str, file: UploadFile = File(...)):
    if not email:
        raise HTTPException(status_code=400, detail="Email requerido")

    try:
        image = Image.open(file.file).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="Error leyendo imagen")

    clase = predecir(image)
    puntos_ganados = 1 # Por defecto, asumimos que todos los materiales separados suman 1 punto.

    # Lógica de Puntos: 0 puntos SOLO si la clasificación es la clase NO premiada
    if clase == CLASE_NO_PREMIADA:
        puntos_ganados = 0
        
    # Sumar puntos (la función en users.py registra el evento con 0 o 1 punto)
    try:
        sumar_punto_usuario(email, clase, puntos_ganados)
    except HTTPException as e:
         # Propaga el error si el usuario no existe
         raise e

    return {
        "clase": clase,
        "puntos_ganados": puntos_ganados
    }

# ----------- Ejecutar backend ----------
if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)