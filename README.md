# Parcial 5 - Rutas Turísticas - Cliente Web

Cliente web de la API de Rutas Turísticas hecho con HTML, CSS (Bootstrap), AngularJS y Leaflet.

## Funcionalidades
- Listar las ciudades y seleccionar una
- Listar las rutas de la ciudad seleccionada
- Agregar, modificar y eliminar rutas
- Listar las paradas de una ruta ordenadas por el campo orden
- Agregar, modificar y eliminar paradas
- Ver las paradas de la ruta en un mapa

## Estructura
```
index.html
css/
  estilos.css
js/
  app.js
  servicios/apiServicio.js
  controladores/rutasControlador.js
```

## Ejecución
1. Iniciar la API en `http://localhost:8080` (la URL se configura en `js/app.js`).
2. Abrir `index.html` con Live Server (VS Code). No abrirlo con doble clic: OpenStreetMap bloquea el mapa cuando la página se abre como archivo (`file://`).
