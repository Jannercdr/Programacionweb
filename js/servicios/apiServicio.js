app.factory("ApiServicio", ["$http", "URL_API", function ($http, URL_API) {

    const crud = (recurso) => ({
        listar: () => $http.get(`${URL_API}/${recurso}/`).then(r => r.data),
        obtener: (id) => $http.get(`${URL_API}/${recurso}/${id}`).then(r => r.data),
        agregar: (entidad) => $http.post(`${URL_API}/${recurso}/`, entidad).then(r => r.data),
        modificar: (entidad) => $http.put(`${URL_API}/${recurso}/`, entidad).then(r => r.data),
        eliminar: (id) => $http.delete(`${URL_API}/${recurso}/${id}`).then(r => r.data)
    });

    const rutas = crud("rutas");
    rutas.listarPorCiudad = (idCiudad) =>
        $http.get(`${URL_API}/rutas/ciudad/${idCiudad}`).then(r => r.data);

    const paradas = crud("paradas");
    paradas.listarPorRuta = (idRuta) =>
        $http.get(`${URL_API}/paradas/ruta/${idRuta}`).then(r => r.data);

    return {
        tipos: crud("tipos"),
        paises: crud("paises"),
        ciudades: crud("ciudades"),
        rutas: rutas,
        paradas: paradas
    };
}]);
