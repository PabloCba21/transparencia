# Entorno de prueba de la v3

`https://transparencia-v3.unlar.edu.ar` muestra la v3 al equipo, a Legal y Técnica y a la Rectora **sin tocar producción**. Corre en la misma VM y con la misma configuración de Nginx que producción, pero en otra carpeta y con usuario y contraseña.

| | Producción | Prueba v3 |
|---|---|---|
| Dominio | transparencia.unlar.edu.ar | transparencia-v3.unlar.edu.ar |
| Carpeta | /var/www/transparencia | /var/www/transparencia-v3 |
| Nginx | transparencia.unlar.edu.ar.conf | transparencia-v3.unlar.edu.ar.conf |
| Acceso | público | usuario y contraseña |
| Buscadores | indexan | `noindex` |

> El nombre es `transparencia-v3` y no `v3.transparencia` porque el certificado wildcard `*.unlar.edu.ar` cubre un solo nivel de subdominio.

## Preparación (una sola vez)

### 1. DNS
Crear un registro **A** `transparencia-v3.unlar.edu.ar` que apunte a la misma IP pública que `transparencia.unlar.edu.ar`.

### 2. Carpeta del sitio (en la VM, con el usuario administrador)
```bash
sudo mkdir -p /var/www/transparencia-v3/releases
sudo chown -R deploy:www-data /var/www/transparencia-v3
sudo chmod -R 755 /var/www/transparencia-v3
```

### 3. Usuario y contraseña para la revisión
`openssl` ya viene en Ubuntu: no hace falta instalar nada. El comando pide la contraseña dos veces.
```bash
printf 'revision:%s\n' "$(openssl passwd -apr1)" | sudo tee /etc/nginx/transparencia-v3.htpasswd > /dev/null
sudo chown root:www-data /etc/nginx/transparencia-v3.htpasswd
sudo chmod 640 /etc/nginx/transparencia-v3.htpasswd
```
La contraseña se pasa al equipo por un canal interno, nunca en el mismo mensaje que el link.

### 4. Configuración de Nginx (desde esta PC)
```powershell
scp -P <PUERTO_SSH> deploy/nginx/transparencia-v3.unlar.edu.ar.conf <admin>@<IP_VM>:/tmp/
```
En la VM:
```bash
sudo mv /tmp/transparencia-v3.unlar.edu.ar.conf /etc/nginx/sites-available/
sudo chown root:root /etc/nginx/sites-available/transparencia-v3.unlar.edu.ar.conf
sudo ln -sfn /etc/nginx/sites-available/transparencia-v3.unlar.edu.ar.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```
`reload` (no `restart`) aplica la config nueva sin cortar las conexiones de producción. Si `nginx -t` falla, no se recarga nada y producción sigue igual.

## Publicar la v3 (cada vez que haya cambios)

Desde la rama `v3/estructura-institucional`:
```powershell
.\deploy\publicar.ps1 -Servidor deploy@<IP_VM> -Destino /var/www/transparencia-v3 -Dominio transparencia-v3.unlar.edu.ar
```
**Ojo con los dos parámetros:** sin `-Destino` y `-Dominio`, el script publica en **producción**.

Para volver a una release anterior de la prueba: `.\deploy\revertir.ps1` con el mismo `-Destino`.

## Cuando la Rectora apruebe la v3

1. Merge de la rama a `main` y publicar en producción con el comando de siempre (sin `-Destino` ni `-Dominio`).
2. Dar de baja la prueba:
   ```bash
   sudo rm /etc/nginx/sites-enabled/transparencia-v3.unlar.edu.ar.conf
   sudo nginx -t && sudo systemctl reload nginx
   sudo rm -rf /var/www/transparencia-v3 /etc/nginx/transparencia-v3.htpasswd
   ```
3. Borrar el registro DNS.
