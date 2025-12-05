# 📂 Estructura del Proyecto

No necesitas crear el archivo checkpoint.json manualmente. El código (en app.js) está diseñado para crear la carpeta y el archivo si no existen. Si lo creas vacío manualmente, podrías causar un error de JSON parse error. Deja que el código lo genere.

## Tu carpeta debe verse así:

```bash
/mi-proyecto-resiliente
│
├── app.js # El código del servicio (Node.js)
├── Dockerfile # Instrucciones para construir la imagen
├── docker-compose.yml # Orquestación (Volúmenes y Reinicio)
└── data/ # (Esta carpeta se creará sola al ejecutar, aquí vivirán los logs)
```

---

## Comandos

1. Eliminar los contenedores del proyecto

```bash
docker-compose down -v
```

2. Para correr la aplicación

```bash
docker-compose up -d --build
```
