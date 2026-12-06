app.controller("RutasControlador", ["$scope", "$timeout", "ApiServicio",
    function ($scope, $timeout, ApiServicio) {

        $scope.ciudades = [];
        $scope.tipos = [];
        $scope.rutas = [];
        $scope.paradas = [];
        $scope.ciudadSeleccionada = null;
        $scope.rutaSeleccionada = null;
        $scope.rutaEdicion = null;
        $scope.paradaEdicion = null;

        let miMapa = null;
        let marcadores = [];
        let lineaRuta = null;

        const mostrarMensaje = (texto, tipo = "success") => {
            $scope.mensaje = texto;
            $scope.tipoMensaje = tipo;
            $timeout(() => { if ($scope.mensaje === texto) $scope.mensaje = null; }, 4000);
        };
        const mostrarError = (error) => {
            const detalle = error && error.data && error.data.mensaje
                ? error.data.mensaje
                : "No fue posible comunicarse con la API";
            mostrarMensaje(detalle, "danger");
        };

        const iniciar = () => {
            ApiServicio.ciudades.listar().then(datos => $scope.ciudades = datos).catch(mostrarError);
            ApiServicio.tipos.listar().then(datos => $scope.tipos = datos).catch(mostrarError);
        };

        $scope.seleccionarCiudad = (ciudad) => {
            $scope.ciudadSeleccionada = ciudad;
            $scope.rutaSeleccionada = null;
            $scope.rutaEdicion = null;
            $scope.paradaEdicion = null;
            $scope.paradas = [];
            cargarRutas();
        };

        const cargarRutas = () => {
            ApiServicio.rutas.listarPorCiudad($scope.ciudadSeleccionada.id)
                .then(datos => {
                    $scope.rutas = datos;
                    if ($scope.rutaSeleccionada) {
                        $scope.rutaSeleccionada = datos.find(r => r.id === $scope.rutaSeleccionada.id) || null;
                    }
                })
                .catch(mostrarError);
        };

        $scope.seleccionarRuta = (ruta) => {
            $scope.rutaSeleccionada = ruta;
            $scope.paradaEdicion = null;
            cargarParadas();
        };

        $scope.nuevaRuta = () => {
            $scope.rutaEdicion = { id: 0, nombre: "", tipo: null, descripcion: "" };
        };

        $scope.editarRuta = (ruta) => {
            $scope.rutaEdicion = angular.copy(ruta);
        };

        $scope.cancelarRuta = () => $scope.rutaEdicion = null;

        $scope.guardarRuta = () => {
            const ruta = {
                id: $scope.rutaEdicion.id,
                nombre: $scope.rutaEdicion.nombre,
                descripcion: $scope.rutaEdicion.descripcion,
                tipo: { id: $scope.rutaEdicion.tipo.id },
                ciudad: { id: $scope.ciudadSeleccionada.id }
            };
            const esNueva = ruta.id === 0;
            const operacion = esNueva ? ApiServicio.rutas.agregar(ruta) : ApiServicio.rutas.modificar(ruta);

            operacion
                .then(guardada => {
                    mostrarMensaje(esNueva ? "Ruta agregada" : "Ruta modificada");
                    $scope.rutaEdicion = null;
                    cargarRutas();
                    if (esNueva) $scope.seleccionarRuta(guardada);
                })
                .catch(mostrarError);
        };

        $scope.eliminarRuta = (ruta) => {
            if (!confirm(`¿Eliminar la ruta "${ruta.nombre}" y todas sus paradas?`)) return;
            ApiServicio.rutas.eliminar(ruta.id)
                .then(() => {
                    mostrarMensaje("Ruta eliminada");
                    if ($scope.rutaSeleccionada && $scope.rutaSeleccionada.id === ruta.id) {
                        $scope.rutaSeleccionada = null;
                        $scope.paradas = [];
                    }
                    cargarRutas();
                })
                .catch(mostrarError);
        };

        const cargarParadas = () => {
            ApiServicio.paradas.listarPorRuta($scope.rutaSeleccionada.id)
                .then(datos => {
                    $scope.paradas = datos;
                    $scope.actualizarMapa();
                })
                .catch(mostrarError);
        };

        $scope.nuevaParada = () => {
            const siguienteOrden = $scope.paradas.reduce((max, p) => Math.max(max, p.orden), 0) + 1;
            $scope.paradaEdicion = {
                id: 0, orden: siguienteOrden, nombre: "",
                latitud: null, longitud: null, tiempo: null, descripcion: ""
            };
        };

        $scope.editarParada = (parada) => {
            $scope.paradaEdicion = angular.copy(parada);
        };

        $scope.cancelarParada = () => $scope.paradaEdicion = null;

        $scope.guardarParada = () => {
            const parada = angular.copy($scope.paradaEdicion);
            parada.ruta = { id: $scope.rutaSeleccionada.id };
            const esNueva = parada.id === 0;
            const operacion = esNueva ? ApiServicio.paradas.agregar(parada) : ApiServicio.paradas.modificar(parada);

            operacion
                .then(() => {
                    mostrarMensaje(esNueva ? "Parada agregada" : "Parada modificada");
                    $scope.paradaEdicion = null;
                    cargarParadas();
                })
                .catch(mostrarError);
        };

        $scope.eliminarParada = (parada) => {
            if (!confirm(`¿Eliminar la parada "${parada.nombre}"?`)) return;
            ApiServicio.paradas.eliminar(parada.id)
                .then(() => {
                    mostrarMensaje("Parada eliminada");
                    cargarParadas();
                })
                .catch(mostrarError);
        };

        $scope.actualizarMapa = () => {
            $timeout(() => {
                const contenedorMapa = document.getElementById('mapa-rutas');
                if (!contenedorMapa) return;

                if (!miMapa) {
                    miMapa = L.map('mapa-rutas').setView([6.2442, -75.5812], 13);

                    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                        attribution: '&copy; OpenStreetMap contributors'
                    }).addTo(miMapa);

                    miMapa.on('click', (e) => {
                        if (!$scope.paradaEdicion) return;
                        $scope.$apply(() => {
                            $scope.paradaEdicion.latitud = +e.latlng.lat.toFixed(4);
                            $scope.paradaEdicion.longitud = +e.latlng.lng.toFixed(4);
                        });
                    });
                } else {
                    marcadores.forEach(m => miMapa.removeLayer(m));
                    if (lineaRuta) miMapa.removeLayer(lineaRuta);
                    marcadores = [];
                    lineaRuta = null;
                }

                miMapa.invalidateSize();

                const puntos = $scope.paradas
                    .filter(p => p.latitud != null && p.longitud != null)
                    .sort((a, b) => a.orden - b.orden);

                puntos.forEach(p => {
                    const marcador = L.marker([p.latitud, p.longitud])
                        .addTo(miMapa)
                        .bindPopup(`<b>${p.orden}. ${p.nombre}</b><br>${p.descripcion || ''}<br><small>${p.tiempo || 0} min</small>`)
                        .bindTooltip(String(p.orden), { permanent: true, direction: 'top', offset: [-15, -15] });
                    marcadores.push(marcador);
                });

                if (puntos.length > 0) {
                    const coordenadas = puntos.map(p => [p.latitud, p.longitud]);
                    lineaRuta = L.polyline(coordenadas, { color: '#0d6efd', weight: 4, dashArray: '8, 10' }).addTo(miMapa);
                    miMapa.fitBounds(lineaRuta.getBounds(), { padding: [40, 40], maxZoom: 16 });
                } else if ($scope.ciudadSeleccionada && $scope.ciudadSeleccionada.latitud != null) {
                    miMapa.setView([$scope.ciudadSeleccionada.latitud, $scope.ciudadSeleccionada.longitud], 13);
                }
            }, 100);
        };

        iniciar();
    }
]);
