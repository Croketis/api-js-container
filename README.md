# API JS Container - Práctica Azure Container Instances

App Node.js + Express empaquetada en Docker y desplegada en **Azure Container Instances (ACI)**.

Curso: **Computación en la Nube** - II-26, SC-01

## Endpoints

| Método | Ruta          | Respuesta                                       |
| ------ | ------------- | ----------------------------------------------- |
| GET    | `/`           | Mensaje de bienvenida                           |
| GET    | `/api/status` | `{ "estado": "ok", "servicio": "...", ... }`    |

## Ejecución local (sin Docker)

```bash
npm install
npm start
# abrir http://localhost/api/status
```

## Ejecución local con Docker

```bash
docker build -t api-js-container .
docker run -p 80:80 api-js-container
# abrir http://localhost/api/status
```

## Publicar en DockerHub

```bash
docker tag api-js-container croketis/api-js-container:latest
docker login -u croketis
docker push croketis/api-js-container:latest
```

Imagen publicada: <https://hub.docker.com/r/croketis/api-js-container>

## Desplegar en Azure Container Instances

Ver `COMANDOS.md` para el paso a paso (portal + Azure CLI).

## Estructura

```
api-js-container/
├── app.js              # Servidor Express con /api/status
├── package.json        # Dependencias
├── Dockerfile          # Imagen node:20-alpine
├── .dockerignore
├── .gitignore
├── README.md
├── COMANDOS.md         # Comandos exactos para Docker y Azure
└── INFORME.md          # Informe entregable
```
