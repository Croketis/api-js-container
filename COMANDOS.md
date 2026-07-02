# Guía de comandos - Práctica Azure Container Instances

Reemplaza `TU_USUARIO_DOCKERHUB` por tu usuario real (ej. `alejo230106`).

---

## 0. Requisitos que faltan por instalar en tu equipo

Ninguno de estos está en el PATH ahora mismo:

- **Node.js 20 LTS** → https://nodejs.org/ (necesario solo si quieres probar sin Docker)
- **Docker Desktop** (instalado, pero NO está corriendo — ábrelo desde el menú Inicio y espera a que diga "Docker Desktop is running")
- **Azure CLI** (opcional, si prefieres la línea de comandos en vez del portal) → https://aka.ms/installazurecliwindows

---

## 1. Probar la app localmente con Docker

Abre **PowerShell** dentro de la carpeta del proyecto:

```powershell
cd "C:\Users\Josè Andrès\Documents\Computación en la Nube, II-26, SC-01\api-js-container"

# Construir la imagen
docker build -t api-js-container .

# Ejecutar el contenedor mapeando el puerto 80
docker run -d -p 80:80 --name api-local api-js-container

# Probar
Start-Process "http://localhost/api/status"

# Cuando termines
docker stop api-local
docker rm api-local
```

Deberías ver algo como:
```json
{"estado":"ok","servicio":"api-js-container","timestamp":"2026-07-02T..."}
```

**Screenshot #1:** captura el navegador mostrando esa respuesta.

---

## 2. Subir la imagen a DockerHub

```powershell
docker login
# usuario y contraseña de DockerHub

docker tag api-js-container TU_USUARIO_DOCKERHUB/api-js-container:latest
docker push TU_USUARIO_DOCKERHUB/api-js-container:latest
```

**Screenshot #2:** captura de DockerHub mostrando el repositorio publicado.

---

## 3. Desplegar en Azure Container Instances

### Opción A - Portal web (lo que pide el enunciado)

1. Entra a https://portal.azure.com
2. **Crear un recurso** → busca **Container Instances** → Crear.
3. Pestaña **Básico**:
   - Suscripción: la que tengas (Azure for Students sirve)
   - Grupo de recursos: **Crear nuevo** → `rg-computacion-nube`
   - Nombre del contenedor: `api-js-container`
   - Región: `East US` (o la más cercana)
   - Origen de la imagen: **Otro registro**
   - Tipo de imagen: **Público**
   - Imagen: `TU_USUARIO_DOCKERHUB/api-js-container:latest`
   - Tamaño: dejar el mínimo (1 vCPU, 1.5 GB)
4. Pestaña **Redes**:
   - Tipo: **Público**
   - Etiqueta DNS: `api-js-alejo` (o algo único — se convierte en `api-js-alejo.eastus.azurecontainer.io`)
   - Puertos: `80` TCP
5. **Revisar y crear** → **Crear**. Espera ~1-2 min.
6. Cuando esté listo, copia el **FQDN** de la página de Overview.

### Opción B - Azure CLI (mucho más rápido)

```powershell
az login

az group create --name rg-computacion-nube --location eastus

az container create `
  --resource-group rg-computacion-nube `
  --name api-js-container `
  --image TU_USUARIO_DOCKERHUB/api-js-container:latest `
  --dns-name-label api-js-alejo `
  --ports 80 `
  --os-type Linux `
  --cpu 1 --memory 1.5

# Ver la URL pública
az container show `
  --resource-group rg-computacion-nube `
  --name api-js-container `
  --query ipAddress.fqdn `
  --output tsv
```

**Screenshot #3:** captura del portal de Azure con el contenedor en estado `Running`.

---

## 4. Probar el API en la nube

Abre en el navegador:

```
http://api-js-alejo.eastus.azurecontainer.io/api/status
```

**Screenshot #4:** captura del navegador con la respuesta JSON del contenedor en Azure.

---

## 5. Subir el código a GitHub

```powershell
# Ya está inicializado el repo local (git init hecho)
# Crea un repo NUEVO en https://github.com/new  llamado api-js-container (público)

git remote add origin https://github.com/TU_USUARIO_GITHUB/api-js-container.git
git branch -M main
git push -u origin main
```

---

## 6. Crear el zip entregable

```powershell
# Desde la carpeta padre
Compress-Archive `
  -Path "C:\Users\Josè Andrès\Documents\Computación en la Nube, II-26, SC-01\api-js-container\*" `
  -DestinationPath "C:\Users\Josè Andrès\Documents\Computación en la Nube, II-26, SC-01\api-js-container.zip" `
  -Force
```

---

## 7. Limpiar recursos de Azure (IMPORTANTE - evita cobros)

```powershell
az group delete --name rg-computacion-nube --yes --no-wait
```

O desde el portal: elimina el **Grupo de recursos** completo.
