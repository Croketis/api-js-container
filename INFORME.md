# Informe - Despliegue de una App JavaScript en Azure Container Instances

**Curso:** Computación en la Nube — II-26, SC-01
**Estudiante:** José Andrés
**Fecha:** 2 de julio de 2026

---

## 1. Objetivo

Ejecutar una aplicación web básica desarrollada en JavaScript (Node.js + Express), empaquetarla en un contenedor Docker y desplegarla en **Azure Container Instances (ACI)**, sin administrar máquinas virtuales, aprovechando el modelo **PaaS** de Microsoft Azure.

## 2. Herramientas utilizadas

| Herramienta | Rol en la práctica |
|---|---|
| Node.js 20 + Express | Framework para el API HTTP |
| Docker Desktop | Empaquetado en contenedor Linux |
| DockerHub (`croketis`) | Registro público donde se aloja la imagen |
| Azure Container Instances | Servicio PaaS que ejecuta el contenedor |
| Azure CLI | Automatización del despliegue |
| Git + GitHub CLI | Control de versiones y publicación del código |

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
   │  FQDN: api-js-croketis.eastus.      │
   │        azurecontainer.io            │
   │  IP:   20.121.148.54                │
   └─────────────────────────────────────┘
              ▲
              │  pull autenticado (credencial DockerHub)
   [ DockerHub: croketis/api-js-container:latest ]
              ▲
              │  docker build / docker tag / docker push
   [ Máquina local + Docker Desktop ]
```

## 4. Pasos realizados

### 4.1. Desarrollo de la app
Se creó un servidor Express mínimo (`app.js`) con dos rutas:
- `GET /` — mensaje de bienvenida
- `GET /api/status` — responde `{ "estado": "ok", "servicio": "api-js-container", "timestamp": "..." }`

El puerto se toma de `process.env.PORT` con default `80`, lo que permite reutilizar la imagen tanto en local como en Azure.

### 4.2. Contenerización
Se escribió un `Dockerfile` basado en `node:20-alpine` (imagen ligera de ~50 MB comprimida). Se aprovechó el layer caching de Docker copiando primero `package*.json` (capa de dependencias) y después el resto del código fuente, para que cambios en `app.js` no invaliden la capa de `npm install`.

### 4.3. Prueba local
```powershell
docker build -t api-js-container .
docker run -d -p 8080:80 --name api-local api-js-container
# → http://localhost:8080/api/status responde el JSON esperado
```
*(Se usó el puerto 8080 en el host porque Windows tenía el 80 reservado; el contenedor internamente escucha en 80.)*

### 4.4. Publicación en DockerHub
```powershell
docker tag api-js-container croketis/api-js-container:latest
docker login -u croketis     # con Personal Access Token (Read/Write/Delete)
docker push croketis/api-js-container:latest
```
Imagen pública disponible en: <https://hub.docker.com/r/croketis/api-js-container>

### 4.5. Despliegue en Azure Container Instances

Se usó Azure CLI. Primero se registró el proveedor `Microsoft.ContainerInstance` (necesario en suscripciones nuevas de Azure for Students):

```powershell
az group create --name rg-computacion-nube --location eastus
az provider register --namespace Microsoft.ContainerInstance --wait

az container create `
  --resource-group rg-computacion-nube `
  --name api-js-container `
  --image croketis/api-js-container:latest `
  --dns-name-label api-js-croketis `
  --ports 80 --os-type Linux --cpu 1 --memory 1.5 `
  --registry-login-server "index.docker.io" `
  --registry-username "croketis" `
  --registry-password "<token DockerHub read-only>"
```

Se pasó un token de DockerHub explícito para que Azure hiciera un pull autenticado y evitara el rate limit anónimo (100 pulls/6h) que suele afectar a las IPs compartidas de Azure.

### 4.6. Verificación en la nube
```
FQDN: api-js-croketis.eastus.azurecontainer.io
IP:   20.121.148.54
```
Se accedió a `http://api-js-croketis.eastus.azurecontainer.io/api/status` y se comprobó la respuesta:

```json
{
  "estado": "ok",
  "servicio": "api-js-container",
  "timestamp": "2026-07-02T20:44:53.020Z"
}
```

### 4.7. Limpieza de recursos
Al finalizar la práctica se eliminó el grupo de recursos completo para no consumir crédito de Azure for Students:
```powershell
az group delete --name rg-computacion-nube --yes --no-wait
```

## 5. Evidencias (Screenshots)

1. **Screenshot #1** — App corriendo localmente en `http://localhost:8080/api/status` desde el contenedor Docker.
2. **Screenshot #2** — Imagen publicada en DockerHub (`croketis/api-js-container:latest`).
3. **Screenshot #3** — Contenedor en estado `Running` en el portal de Azure.
4. **Screenshot #4** — API respondiendo desde el FQDN público `api-js-croketis.eastus.azurecontainer.io/api/status`.

## 6. Aprendizajes

- **PaaS vs IaaS:** Con ACI no gestioné ninguna máquina virtual ni sistema operativo. Solo entregué una imagen y Azure la ejecutó. Ese es el corazón del modelo **PaaS** (Unidad II del curso).
- **Portabilidad del contenedor:** La misma imagen que corre en mi laptop corre igual en Azure. Docker garantiza que todas las dependencias viajan con la app — no hay el clásico *"en mi máquina sí funciona"*.
- **Registro de imágenes como intermediario:** DockerHub actúa como puente entre el ambiente de desarrollo (mi máquina) y el de ejecución (Azure). Cualquier servicio de contenedores en cualquier nube (AWS ECS, Google Cloud Run, ACI) puede consumir esa misma imagen.
- **Autenticación en la cadena de despliegue:** Aprendí que DockerHub bloquea pulls anónimos desde IPs compartidas (rate limit). La solución profesional es pasar credenciales al servicio de nube (`--registry-username / --registry-password`).
- **Provider registration en Azure:** Las suscripciones nuevas de Azure no traen todos los proveedores habilitados. Hay que registrar explícitamente el proveedor `Microsoft.ContainerInstance` antes de crear ACI por primera vez.
- **Costo y velocidad:** ACI se factura por segundo mientras el contenedor está encendido; es ideal para cargas cortas o demos, mucho más barato que dejar una VM prendida 24/7.
- **DNS público automático:** Con solo elegir una etiqueta DNS, Azure genera un FQDN accesible desde Internet — sin configurar nginx, sin certificados, sin abrir firewalls manualmente.
- **Ciclo de trabajo profesional:** Código → build local → registro → deploy en nube. Este flujo es el mismo que usan equipos reales con CI/CD; entenderlo a esta escala pequeña facilita escalar a orquestadores como Kubernetes/AKS (Unidad V) más adelante.
- **Higiene de credenciales:** Los tokens no deben pegarse en chats, capturas ni en el código. Se revocan apenas se sospecha que se expusieron.

## 7. Enlaces entregables

- **Repositorio GitHub:** <https://github.com/Croketis/api-js-container>
- **Imagen DockerHub:** <https://hub.docker.com/r/croketis/api-js-container>
- **URL pública del API** *(activa durante la práctica; eliminada al limpiar recursos):*
  `http://api-js-croketis.eastus.azurecontainer.io/api/status`
- **Código comprimido:** `api-js-container.zip`

## 8. Conclusión

La práctica permitió aterrizar de forma concreta los conceptos de **PaaS**, **contenedores** y **microservicios**. Sin haber tocado nunca una máquina virtual ni un sistema operativo servidor, se publicó un API JavaScript accesible desde Internet en menos de 3 comandos. El mismo patrón visto aquí escala luego a orquestadores como Kubernetes/AKS con muy pocos cambios en el código. Se cumplió el objetivo de desplegar y validar un API JavaScript en la nube de Azure sin administrar infraestructura.
