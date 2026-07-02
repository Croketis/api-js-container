# Informe - Despliegue de una App JavaScript en Azure Container Instances

**Curso:** Computación en la Nube - II-26, SC-01
**Estudiante:** José Andrés
**Fecha:** 2 de julio de 2026

---

## 1. Objetivo

Ejecutar una aplicación web básica desarrollada en JavaScript (Node.js + Express), empaquetarla en un contenedor Docker y desplegarla en **Azure Container Instances (ACI)**, sin administrar máquinas virtuales, aprovechando el modelo **PaaS** de Microsoft Azure.

## 2. Herramientas utilizadas

| Herramienta        | Rol en la práctica                              |
| ------------------ | ----------------------------------------------- |
| Node.js 20 + Express | Framework para el API HTTP                    |
| Docker Desktop     | Empaquetado en contenedor Linux                 |
| DockerHub          | Registro público donde se aloja la imagen       |
| Azure Container Instances | Servicio PaaS que ejecuta el contenedor  |
| Visual Studio 2022 / VS Code | Editor de código                      |
| Git + GitHub       | Control de versiones y entrega del código       |

## 3. Arquitectura de la solución

```
   [ Cliente / Navegador ]
             │  HTTP GET /api/status
             ▼
   ┌─────────────────────────────────────┐
   │  Azure Container Instances (ACI)    │
   │  ┌───────────────────────────────┐  │
   │  │  Contenedor Docker Linux      │  │
   │  │  node:20-alpine + Express     │  │
   │  │  Puerto 80                    │  │
   │  └───────────────────────────────┘  │
   │  FQDN: api-js-alejo.eastus.         │
   │        azurecontainer.io            │
   └─────────────────────────────────────┘
             ▲
             │  docker push
   [ DockerHub: TU_USUARIO/api-js-container:latest ]
             ▲
             │  docker build / docker push
   [ Máquina local + Docker Desktop ]
```

## 4. Pasos realizados

### 4.1. Desarrollo de la app
Se creó un servidor Express mínimo (`app.js`) con dos rutas:
- `GET /` - mensaje de bienvenida
- `GET /api/status` - responde `{ "estado": "ok", "servicio": "...", "timestamp": "..." }`

### 4.2. Contenerización
Se escribió un `Dockerfile` basado en `node:20-alpine` (imagen ligera de ~50 MB). Se aprovechó el layer caching copiando primero `package*.json` y luego el código fuente.

### 4.3. Prueba local
```
docker build -t api-js-container .
docker run -p 80:80 api-js-container
```
Se verificó que `http://localhost/api/status` respondiera el JSON esperado.

### 4.4. Publicación en DockerHub
```
docker tag api-js-container TU_USUARIO/api-js-container:latest
docker push TU_USUARIO/api-js-container:latest
```

### 4.5. Despliegue en Azure Container Instances
Desde el Portal de Azure, en Container Instances:
- Grupo de recursos: `rg-computacion-nube`
- Imagen: `TU_USUARIO/api-js-container:latest` (registro público)
- Sistema operativo: Linux
- DNS: `api-js-alejo.eastus.azurecontainer.io`
- Puerto expuesto: 80

### 4.6. Verificación
Se accedió a la URL pública `/api/status` y se comprobó la respuesta correcta desde la nube.

## 5. Evidencias (Screenshots)

1. **Screenshot #1** - App corriendo localmente en `http://localhost/api/status`.
2. **Screenshot #2** - Imagen publicada en DockerHub.
3. **Screenshot #3** - Contenedor en estado `Running` en el portal de Azure.
4. **Screenshot #4** - API respondiendo desde el FQDN público en Azure.

## 6. Aprendizajes

- **PaaS vs IaaS:** Con ACI no gestioné ninguna máquina virtual ni sistema operativo. Solo entregué una imagen y Azure la ejecutó. Este es el corazón del modelo **PaaS** (Unidad II del curso).
- **Portabilidad del contenedor:** La misma imagen que corre en mi laptop corre igual en Azure. Docker garantiza que las dependencias viajan con la app.
- **Registro de imágenes:** DockerHub actúa como intermediario entre desarrollo (mi máquina) y producción (ACI). Cualquier servicio de contenedores en cualquier nube puede consumir esa imagen.
- **Costo y velocidad:** ACI se factura por segundo mientras el contenedor está encendido; es ideal para cargas cortas o demos, mucho más barato que dejar una VM prendida.
- **DNS público automático:** Con solo elegir una etiqueta DNS, Azure genera un FQDN accesible desde Internet - sin configurar nginx, sin certificados, sin firewall manual.
- **Ciclo de trabajo profesional:** Código → build local → registro → deploy en nube. Este flujo es el mismo que usan equipos reales con CI/CD; entenderlo a esta escala pequeña facilita escalar a Kubernetes (AKS) más adelante (Unidad V).

## 7. Enlaces entregables

- Repositorio GitHub: `https://github.com/TU_USUARIO_GITHUB/api-js-container`
- Imagen DockerHub: `https://hub.docker.com/r/TU_USUARIO_DOCKERHUB/api-js-container`
- URL pública del API: `http://api-js-alejo.eastus.azurecontainer.io/api/status`
- Código comprimido: `api-js-container.zip`

## 8. Conclusión

La práctica permitió aterrizar de forma concreta el concepto de **PaaS** y de **microservicios** contenerizados. El mismo patrón visto aquí escala luego a orquestadores como Kubernetes/AKS. Se cumplió el objetivo de desplegar y validar un API JavaScript en la nube de Azure sin administrar máquinas virtuales.
