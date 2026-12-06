app.service("ApiServicio", function ($http, URL_API) {

    // Ciudades
    this.listarCiudades = function () {
        return $http.get(URL_API + "/ciudades/");
    };

    // Tipos
    this.listarTipos = function () {
        return $http.get(URL_API + "/tipos/");
    };

    // Rutas
    this.listarRutasPorCiudad = function (idCiudad) {
        return $http.get(URL_API + "/rutas/ciudad/" + idCiudad);
    };

    this.agregarRuta = function (ruta) {
        return $http.post(URL_API + "/rutas/", ruta);
    };

    this.modificarRuta = function (ruta) {
        return $http.put(URL_API + "/rutas/", ruta);
    };

    this.eliminarRuta = function (id) {
        return $http.delete(URL_API + "/rutas/" + id);
    };

    // Paradas
    this.listarParadasPorRuta = function (idRuta) {
        return $http.get(URL_API + "/paradas/ruta/" + idRuta);
    };

    this.agregarParada = function (parada) {
        return $http.post(URL_API + "/paradas/", parada);
    };

    this.modificarParada = function (parada) {
        return $http.put(URL_API + "/paradas/", parada);
    };

    this.eliminarParada = function (id) {
        return $http.delete(URL_API + "/paradas/" + id);
    };
});
