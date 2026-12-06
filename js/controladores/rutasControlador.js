app.controller("RutasControlador", function ($scope, $timeout, ApiServicio) {

    $scope.ciudades = [];
    $scope.tipos = [];
    $scope.rutas = [];
    $scope.paradas = [];

    $scope.ciudadSeleccionada = null;
    $scope.rutaSeleccionada = null;

    $scope.ruta = null;
    $scope.parada = null;

    let miMapa = null;
    let marcadores = [];
    let lineaRuta = null;

    // ---------- Ciudades ----------

    $scope.listarCiudades = function () {
        ApiServicio.listarCiudades().then(function (respuesta) {
            $scope.ciudades = respuesta.data;
        }, function () {
            alert("No se pudo conectar con la API");
        });
    };

    $scope.listarTipos = function () {
        ApiServicio.listarTipos().then(function (respuesta) {
            $scope.tipos = respuesta.data;
        });
    };

    $scope.seleccionarCiudad = function (ciudad) {
        $scope.ciudadSeleccionada = ciudad;
        $scope.rutaSeleccionada = null;
        $scope.ruta = null;
        $scope.parada = null;
        $scope.paradas = [];
        $scope.listarRutas();
    };

    // ---------- Rutas ----------

    $scope.listarRutas = function () {
        ApiServicio.listarRutasPorCiudad($scope.ciudadSeleccionada.id).then(function (respuesta) {
            $scope.rutas = respuesta.data;
        });
    };

    $scope.seleccionarRuta = function (ruta) {
        $scope.rutaSeleccionada = ruta;
        $scope.parada = null;
        $scope.listarParadas();
    };

    $scope.nuevaRuta = function () {
        $scope.ruta = { id: 0, nombre: "", tipo: null, descripcion: "" };
    };

    $scope.editarRuta = function (ruta) {
        $scope.ruta = angular.copy(ruta);
    };

    $scope.cancelarRuta = function () {
        $scope.ruta = null;
    };

    $scope.guardarRuta = function () {
        $scope.ruta.ciudad = { id: $scope.ciudadSeleccionada.id };

        let peticion;
        if ($scope.ruta.id == 0) {
            peticion = ApiServicio.agregarRuta($scope.ruta);
        } else {
            peticion = ApiServicio.modificarRuta($scope.ruta);
        }

        peticion.then(function (respuesta) {
            $scope.ruta = null;
            $scope.listarRutas();
            $scope.seleccionarRuta(respuesta.data);
        }, function () {
            alert("No se pudo guardar la ruta");
        });
    };

    $scope.eliminarRuta = function (ruta) {
        if (!confirm("¿Eliminar la ruta " + ruta.nombre + " y sus paradas?")) {
            return;
        }
        ApiServicio.eliminarRuta(ruta.id).then(function () {
            if ($scope.rutaSeleccionada != null && $scope.rutaSeleccionada.id == ruta.id) {
                $scope.rutaSeleccionada = null;
                $scope.paradas = [];
            }
            $scope.listarRutas();
        }, function () {
            alert("No se pudo eliminar la ruta");
        });
    };

    // ---------- Paradas ----------

    $scope.listarParadas = function () {
        ApiServicio.listarParadasPorRuta($scope.rutaSeleccionada.id).then(function (respuesta) {
            $scope.paradas = respuesta.data;
            $scope.actualizarMapa();
        });
    };

    $scope.nuevaParada = function () {
        let siguienteOrden = 1;
        for (let i = 0; i < $scope.paradas.length; i++) {
            if ($scope.paradas[i].orden >= siguienteOrden) {
                siguienteOrden = $scope.paradas[i].orden + 1;
            }
        }
        $scope.parada = { id: 0, orden: siguienteOrden, nombre: "", latitud: null, longitud: null, tiempo: null, descripcion: "" };
    };

    $scope.editarParada = function (parada) {
        $scope.parada = angular.copy(parada);
    };

    $scope.cancelarParada = function () {
        $scope.parada = null;
    };

    $scope.guardarParada = function () {
        $scope.parada.ruta = { id: $scope.rutaSeleccionada.id };

        let peticion;
        if ($scope.parada.id == 0) {
            peticion = ApiServicio.agregarParada($scope.parada);
        } else {
            peticion = ApiServicio.modificarParada($scope.parada);
        }

        peticion.then(function () {
            $scope.parada = null;
            $scope.listarParadas();
        }, function () {
            alert("No se pudo guardar la parada");
        });
    };

    $scope.eliminarParada = function (parada) {
        if (!confirm("¿Eliminar la parada " + parada.nombre + "?")) {
            return;
        }
        ApiServicio.eliminarParada(parada.id).then(function () {
            $scope.listarParadas();
        }, function () {
            alert("No se pudo eliminar la parada");
        });
    };

    // ---------- Mapa ----------

    $scope.actualizarMapa = function () {
        $timeout(function () {
            const contenedorMapa = document.getElementById("mapa-rutas");
            if (!contenedorMapa) return;

            if (!miMapa) {
                miMapa = L.map("mapa-rutas").setView([6.2442, -75.5812], 13);
                L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
                    attribution: "&copy; OpenStreetMap contributors",
                    maxZoom: 19
                }).addTo(miMapa);
            } else {
                for (let i = 0; i < marcadores.length; i++) {
                    miMapa.removeLayer(marcadores[i]);
                }
                if (lineaRuta) miMapa.removeLayer(lineaRuta);
                marcadores = [];
            }

            miMapa.invalidateSize();

            let coordenadas = [];
            for (let i = 0; i < $scope.paradas.length; i++) {
                const p = $scope.paradas[i];
                const marcador = L.marker([p.latitud, p.longitud]).addTo(miMapa);
                marcador.bindPopup("<b>" + p.orden + ". " + p.nombre + "</b><br>" + p.tiempo + " min");
                marcadores.push(marcador);
                coordenadas.push([p.latitud, p.longitud]);
            }

            if (coordenadas.length > 0) {
                lineaRuta = L.polyline(coordenadas, { color: "blue", dashArray: "8, 10" }).addTo(miMapa);
                miMapa.fitBounds(lineaRuta.getBounds(), { padding: [40, 40] });
            } else {
                miMapa.setView([$scope.ciudadSeleccionada.latitud, $scope.ciudadSeleccionada.longitud], 13);
            }
        }, 100);
    };

    $scope.listarCiudades();
    $scope.listarTipos();
});
