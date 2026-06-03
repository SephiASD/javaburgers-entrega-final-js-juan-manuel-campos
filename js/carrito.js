const carrito = JSON.parse(localStorage.getItem("carrito_burgers")) || [];

function guardarCarritoEnStorage() {
    localStorage.setItem("carrito_burgers", JSON.stringify(carrito));
}

function agregarAlCarrito(producto) {
    const productoExistente = carrito.find(item => item.id === producto.id);

    if (productoExistente) {
        productoExistente.cantidad++;
    } else {
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: 1
        });
    }

    guardarCarritoEnStorage();
    actualizarInterfazUsuario();
    
    Toastify({
        text: `🍔 ${producto.nombre} agregado al pedido`,
        duration: 2000,
        gravity: "top", 
        position: "right", 
        style: {
            background: "linear-gradient(to right, #ff9f1c, #e08a10)",
            color: "#000000",
            fontWeight: "bold",
            borderRadius: "8px"
        }
    }).showToast();
}

function eliminarDelCarrito(id) {
    const index = carrito.findIndex(item => item.id === id);
    if (index !== -1) {
        carrito.splice(index, 1);
        guardarCarritoEnStorage();
        actualizarInterfazUsuario();
    }
}

function vaciarCarrito() {
    carrito.length = 0;
    guardarCarritoEnStorage();
    actualizarInterfazUsuario();
}