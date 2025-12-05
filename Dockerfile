# Usamos una imagen ligera de Node.js
FROM node:18-alpine

# Establecemos el directorio de trabajo dentro del contenedor
WORKDIR /app

# Copiamos el código fuente
COPY app.js .

# No necesitamos 'npm install' porque solo usamos módulos nativos (fs, path)
# Si tuvieras dependencias externas, aquí iría COPY package.json y RUN npm install

# Comando de inicio
CMD ["node", "app.js"]