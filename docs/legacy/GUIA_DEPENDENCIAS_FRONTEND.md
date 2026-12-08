====================================================================
GUIA DE CONFIGURACION Y SOLUCION DE DEPENDENCIAS FRONTEND (NPM/VITE)
====================================================================

1. INSTALACION DE DEPENDENCIAS Y NUEVAS LIBRERIAS
--------------------------------------------------------------------
En caso de incorporar nuevos componentes de interfaz o animaciones,
se deben instalar las librerias faltantes en el entorno local:

   npm install
   npm install gsap

2. COMPILACION DE ASSETS PARA PRODUCCION (VITE)
--------------------------------------------------------------------
Para generar los archivos estatificados y optimizados de JavaScript,
React/Vue y CSS, ejecutar:

   npm run build

3. LIMPIEZA DE CACHE Y REFRESCO DE INTERFAZ
--------------------------------------------------------------------
Si la interfaz no refleja las vistas actualizadas despues de compilar,
limpiar las caches del backend y del navegador:

   php artisan config:clear
   php artisan route:clear
   php artisan view:clear

En el navegador: Presionar Ctrl + F5 (o Ctrl + Shift + R) para forzar
la recarga sin cache almacenada.
====================================================================