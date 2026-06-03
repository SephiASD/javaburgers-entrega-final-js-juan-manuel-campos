const contenedorProductos = document.getElementById("cards-container");
const contenedorCarrito = document.getElementById("carrito-contenedor");
const totalNav = document.getElementById("total-carrito-nav");
const montoTotalHTML = document.getElementById("monto-total");
const btnVaciar = document.getElementById("btn-vaciar");
const btnComprar = document.getElementById("btn-comprar");
const comprobanteContenedor = document.getElementById("comprobante-contenedor");

const carritoBloqueActivo = document.getElementById("carrito-bloque-activo");
const checkoutContenedor = document.getElementById("checkout-contenedor");

async function cargarProductos() {
    try {
        const respuesta = await fetch("./productos.json");
        
        if (!respuesta.ok) {
            throw new Error("No se pudo conectar con el catálogo de productos.");
        }
        
        const listaProductos = await respuesta.json();
        imprimirProductosEnHTML(listaProductos);
        
    } catch (error) {
        contenedorProductos.innerHTML = `
            <div class="error-mensaje">
                <p>¡Oops! Tuvimos un problema al cargar el menú. Por favor, intenta de nuevo más tarde.</p>
            </div>
        `;
    }
}

function imprimirProductosEnHTML(productos) {
    contenedorProductos.innerHTML = ""; 

    productos.forEach(producto => {
        const card = document.createElement("div");
        card.classList.add("producto-card");

        card.innerHTML = `
            <img src="${producto.imagen}" alt="${producto.nombre}" class="producto-img">
            <div class="producto-info">
                <h3>${producto.nombre}</h3>
                <p>${producto.descripcion}</p>
                <span class="producto-precio">$${producto.precio}</span>
                <button class="btn-agregar">Agregar al Pedido</button>
            </div>
        `;

        contenedorProductos.appendChild(card);

        const botonSeleccionado = card.querySelector(".btn-agregar");
        botonSeleccionado.onclick = () => agregarAlCarrito(producto);
    });
}

function actualizarInterfazUsuario() {
    contenedorCarrito.innerHTML = "";
    let totalAcumulado = 0;

    if (carrito.length === 0) {
        contenedorCarrito.innerHTML = `<p class="carrito-vacio">Tu carrito está esperando por una buena hamburguesa.</p>`;
    } else {
        carrito.forEach(item => {
            const subtotal = item.precio * item.cantidad;
            totalAcumulado += subtotal;

            const itemCarrito = document.createElement("div");
            itemCarrito.classList.add("carrito-item");
            itemCarrito.innerHTML = `
                <div>
                    <h4>${item.nombre} x${item.cantidad}</h4>
                    <p>Subtotal: $${subtotal}</p>
                </div>
                <button class="btn-eliminar">❌</button>
            `;

            contenedorCarrito.appendChild(itemCarrito);

            const botonEliminar = itemCarrito.querySelector(".btn-eliminar");
            botonEliminar.onclick = () => eliminarDelCarrito(item.id);
        });
    }

    totalNav.innerText = totalAcumulado;
    montoTotalHTML.innerText = totalAcumulado;
}

btnComprar.onclick = () => {
    if (carrito.length === 0) {
        Swal.fire("Carrito vacío", "Debes agregar al menos una hamburguesa para comprar.", "warning");
        return;
    }
    mostrarFormularioCheckoutHTML();
};

function mostrarFormularioCheckoutHTML() {
    carritoBloqueActivo.classList.add("oculto");
    checkoutContenedor.classList.remove("oculto");

    checkoutContenedor.innerHTML = `
        <h2>📋 Datos de Entrega</h2>
        <form id="form-checkout" class="form-checkout">
            <div class="form-control">
                <label for="checkout-nombre">Nombre Completo:</label>
                <input type="text" id="checkout-nombre" placeholder="Ej: Juan Pérez" required>
                <span class="error-input" id="error-nombre"></span>
            </div>
            
            <div class="form-control">
                <label for="checkout-telefono">Teléfono de Contacto:</label>
                <input type="text" id="checkout-telefono" placeholder="Ej: 1123456789" required>
                <span class="error-input" id="error-telefono"></span>
            </div>

            <div class="form-control">
                <label for="checkout-localidad">Localidad / Barrio:</label>
                <input type="text" id="checkout-localidad" placeholder="Ej: Palermo / Ramos Mejía" required>
                <span class="error-input" id="error-localidad"></span>
            </div>

            <div class="form-control">
                <label for="checkout-direccion">Dirección de Envío (Calle y Altura):</label>
                <input type="text" id="checkout-direccion" placeholder="Ej: Av. de Mayo 1234" required>
            </div>

            <div class="form-control">
                <label for="checkout-pago">Método de Pago:</label>
                <select id="checkout-pago" required>
                    <option value="Efectivo (Contra entrega)">Efectivo (Contra entrega)</option>
                    <option value="Tarjeta de Débito/Crédito">Tarjeta de Débito/Crédito</option>
                    <option value="Mercado Pago">Mercado Pago</option>
                </select>
            </div>

            <div id="campos-dinamicos-pago"></div>

            <div class="acciones-checkout">
                <button type="button" id="btn-volver-carrito" class="btn-secundario">Volver</button>
                <button type="submit" class="btn-primario">Confirmar Compra</button>
            </div>
        </form>
    `;

    const selectorPago = document.getElementById("checkout-pago");
    selectorPago.onchange = () => alternarCamposDePago(selectorPago.value);

    document.getElementById("btn-volver-carrito").onclick = () => {
        checkoutContenedor.classList.add("oculto");
        carritoBloqueActivo.classList.remove("oculto");
    };

    const form = document.getElementById("form-checkout");
    form.onsubmit = (e) => {
        e.preventDefault();
        if (validarDatosFormulario()) {
            procesarOrdenDeCompra();
        }
    };
}

function alternarCamposDePago(metodo) {
    const contenedorDinamico = document.getElementById("campos-dinamicos-pago");
    contenedorDinamico.innerHTML = ""; 

    if (metodo === "Tarjeta de Débito/Crédito") {
        contenedorDinamico.innerHTML = `
            <div class="form-control" style="margin-top: 10px;">
                <label for="pago-tarjeta-num">Número de Tarjeta:</label>
                <input type="text" id="pago-tarjeta-num" placeholder="16 dígitos de la tarjeta" maxlength="16" required>
                <span class="error-input" id="error-tarjeta-num"></span>
            </div>
            <div class="form-control">
                <label for="pago-tarjeta-cvv">Código de Seguridad (CVV):</label>
                <input type="password" id="pago-tarjeta-cvv" placeholder="123" maxlength="3" required>
                <span class="error-input" id="error-tarjeta-cvv"></span>
            </div>
        `;
    } else if (metodo === "Mercado Pago") {
        contenedorDinamico.innerHTML = `
            <div class="form-control" style="margin-top: 10px; background-color: #1e2235; padding: 12px; border-radius: 6px; border: 1px solid var(--accent-color);">
                <p style="font-size: 0.85rem; margin-bottom: 5px; color: #fff;"><strong>📲 Datos de Transferencia:</strong></p>
                <p style="font-size: 0.85rem; color: var(--text-muted);">Alias: <strong style="color: var(--accent-color);">javaburgers.mp</strong></p>
                <p style="font-size: 0.85rem; color: var(--text-muted);">Titular: JavaBurgers S.R.L.</p>
            </div>
            <div class="form-control" style="margin-top: 10px;">
                <label for="pago-mp-comprobante">Nro de Comprobante / Transacción:</label>
                <input type="text" id="pago-mp-comprobante" placeholder="Ej: 874521963" required>
                <span class="error-input" id="error-mp-comprobante"></span>
            </div>
        `;
    }
}

function validarDatosFormulario() {
    const nombre = document.getElementById("checkout-nombre").value.trim();
    const telefono = document.getElementById("checkout-telefono").value.trim();
    const localidad = document.getElementById("checkout-localidad").value.trim();
    const metodoPago = document.getElementById("checkout-pago").value;
    
    const errorNombre = document.getElementById("error-nombre");
    const errorTelefono = document.getElementById("error-telefono");
    const errorLocalidad = document.getElementById("error-localidad");
    
    let esValido = true;

    const regexLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s\d\.\-]+$/; // Permite letras y variantes para nombres/localidades
    const regexSoloLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;

    if (!regexSoloLetras.test(nombre)) {
        errorNombre.innerText = "❌ El nombre completo no puede contener números ni símbolos.";
        esValido = false;
    } else {
        errorNombre.innerText = "";
    }

    if (!regexLetras.test(localidad)) {
        errorLocalidad.innerText = "❌ Ingrese una localidad válida.";
        esValido = false;
    } else {
        errorLocalidad.innerText = "";
    }

    const regexNumeros = /^[0-9]{8,15}$/;
    if (!regexNumeros.test(telefono)) {
        errorTelefono.innerText = "❌ El teléfono debe contener solo números (mínimo 8 dígitos).";
        esValido = false;
    } else {
        errorTelefono.innerText = "";
    }

    if (metodoPago === "Tarjeta de Débito/Crédito") {
        const tarjetaNum = document.getElementById("pago-tarjeta-num").value.trim();
        const tarjetaCvv = document.getElementById("pago-tarjeta-cvv").value.trim();
        const errorTarjetaNum = document.getElementById("error-tarjeta-num");
        const errorTarjetaCvv = document.getElementById("error-tarjeta-cvv");

        const regexTarjeta = /^[0-9]{16}$/;
        if (!regexTarjeta.test(tarjetaNum)) {
            errorTarjetaNum.innerText = "❌ Debe ingresar los 16 números de la tarjeta.";
            esValido = false;
        } else {
            errorTarjetaNum.innerText = "";
        }

        const regexCvv = /^[0-9]{3}$/;
        if (!regexCvv.test(tarjetaCvv)) {
            errorTarjetaCvv.innerText = "❌ El CVV debe ser de 3 dígitos.";
            esValido = false;
        } else {
            errorTarjetaCvv.innerText = "";
        }
    } else if (metodoPago === "Mercado Pago") {
        const comprobante = document.getElementById("pago-mp-comprobante").value.trim();
        const errorComp = document.getElementById("error-mp-comprobante");

        const regexComprobante = /^[0-9]{5,15}$/;
        if (!regexComprobante.test(comprobante)) {
            errorComp.innerText = "❌ Ingrese un número de comprobante válido (solo números).";
            esValido = false;
        } else {
            errorComp.innerText = "";
        }
    }

    return esValido;
}

function generarContenidoRecibo(orden) {
    let itemsHTML = "";
    orden.items.forEach(item => {
        itemsHTML += `
            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 5px; border-bottom: 1px dashed #3a4263; padding-bottom: 4px;">
                <span>${item.nombre} (x${item.cantidad})</span>
                <span style="font-weight: bold;">$${item.precio * item.cantidad}</span>
            </div>
        `;
    });

    return `
        <div style="text-align: left; color: #ffffff; font-family: 'Segoe UI', sans-serif; font-size: 0.9rem;">
            <p style="margin-bottom: 6px;"><strong>Nro. Orden:</strong> <span style="color: var(--accent-color); font-weight: bold;">${orden.idOrden}</span></p>
            <p style="margin-bottom: 6px;"><strong>Fecha:</strong> ${orden.fecha}</p>
            <hr style="border: 0; border-top: 1px dashed #3a4263; margin: 10px 0;">
            <p style="margin-bottom: 4px;"><strong>Cliente:</strong> ${orden.cliente.nombre}</p>
            <p style="margin-bottom: 4px;"><strong>📞 Teléfono:</strong> ${orden.cliente.telefono}</p>
            <p style="margin-bottom: 4px;"><strong>🏙️ Localidad:</strong> ${orden.cliente.localidad}</p>
            <p style="margin-bottom: 4px;"><strong>📍 Envío:</strong> ${orden.cliente.direccion}</p>
            <p style="margin-bottom: 12px;"><strong>💳 Pago:</strong> ${orden.cliente.pago}</p>
            
            <div style="background-color: #1a1d2e; padding: 12px; border-radius: 6px; border: 1px solid #3a4263; margin-top: 10px;">
                <h4 style="margin-bottom: 8px; color: var(--accent-color); font-size: 0.90rem;">Productos:</h4>
                ${itemsHTML}
                <div style="display: flex; justify-content: space-between; margin-top: 10px; font-weight: bold; font-size: 1.05rem; color: var(--success-color);">
                    <span>TOTAL:</span>
                    <span>$${orden.total}</span>
                </div>
            </div>
        </div>
    `;
}

function procesarOrdenDeCompra() {
    const nombreCliente = document.getElementById("checkout-nombre").value;
    const telefonoCliente = document.getElementById("checkout-telefono").value;
    const localidadCliente = document.getElementById("checkout-localidad").value;
    const direccionCliente = document.getElementById("checkout-direccion").value;
    const metodoPagoCliente = document.getElementById("checkout-pago").value;

    let detallePagoTexto = metodoPagoCliente;
    if (metodoPagoCliente === "Tarjeta de Débito/Crédito") {
        const tarjetaNum = document.getElementById("pago-tarjeta-num").value;
        detallePagoTexto += ` (Terminada en *${tarjetaNum.slice(-4)})`;
    } else if (metodoPagoCliente === "Mercado Pago") {
        const comprobante = document.getElementById("pago-mp-comprobante").value;
        detallePagoTexto += ` (Comprobante: #${comprobante})`;
    }

    const nuevaOrden = {
        idOrden: "JB-" + Math.floor(Math.random() * 90000 + 10000), 
        fecha: new Date().toLocaleString(),
        cliente: {
            nombre: nombreCliente,
            telefono: telefonoCliente,
            localidad: localidadCliente,
            direccion: direccionCliente,
            pago: detallePagoTexto
        },
        items: [...carrito], 
        total: montoTotalHTML.innerText
    };

    const historialExistente = JSON.parse(localStorage.getItem("historial_ordenes")) || [];
    historialExistente.push(nuevaOrden);
    localStorage.setItem("historial_ordenes", JSON.stringify(historialExistente));

    vaciarCarrito();
    checkoutContenedor.classList.add("oculto");
    carritoBloqueActivo.classList.remove("oculto");
    
    mostrarHistorialOrdenesHTML();
    
    Swal.fire({
        title: '🎉 ¡Pedido Confirmado!',
        html: generarContenidoRecibo(nuevaOrden),
        background: '#161925',
        confirmButtonColor: '#ff9f1c',
        confirmButtonText: '¡Excelente, a esperar la Burger! 🍔'
    });
}

function mostrarHistorialOrdenesHTML() {
    const historial = JSON.parse(localStorage.getItem("historial_ordenes")) || [];

    if (historial.length === 0) {
        comprobanteContenedor.innerHTML = "";
        return;
    }

    comprobanteContenedor.innerHTML = `<h3 class="historial-titulo">🧾 Historial de Pedidos y Resúmenes</h3>`;

    historial.slice().reverse().forEach(orden => {
        const ticketCard = document.createElement("div");
        ticketCard.classList.add("ticket-compra");
        
        ticketCard.innerHTML = `
            <div class="ticket-header">
                <h3>Pedido: ${orden.idOrden}</h3>
                <span style="font-size: 0.75rem; color: var(--text-muted);">${orden.fecha}</span>
            </div>
            <p><strong>Cliente:</strong> ${orden.cliente.nombre}</p>
            <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 2px;"><strong>Ubicación:</strong> ${orden.cliente.localidad} - ${orden.cliente.direccion}</p>
            <div class="ticket-item-linea" style="font-weight: bold; color: var(--accent-color); margin-top: 5px;">
                <span>Total:</span>
                <span>$${orden.total}</span>
            </div>
            <div class="ticket-acciones-historial">
                <button class="btn-ver-recibo">📄 Ver Recibo</button>
                <button class="btn-cancelar-orden">Cancelar Pedido</button>
            </div>
        `;

        comprobanteContenedor.appendChild(ticketCard);
        
        ticketCard.querySelector(".btn-ver-recibo").onclick = () => {
            Swal.fire({
                title: '🧾 Recibo de Compra',
                html: generarContenidoRecibo(orden),
                background: '#161925',
                confirmButtonColor: '#ff9f1c',
                confirmButtonText: 'Cerrar'
            });
        };

        ticketCard.querySelector(".btn-cancelar-orden").onclick = () => confirmarCancelacionOrden(orden.idOrden);
    });
}

function confirmarCancelacionOrden(idOrden) {
    Swal.fire({
        title: '¿Anular este pedido?',
        text: `Se cancelará la orden ${idOrden} y se eliminará del historial de forma permanente.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#e74c3c',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, cancelar pedido',
        cancelButtonText: 'Mantener orden'
    }).then((result) => {
        if (result.isConfirmed) {
            let historial = JSON.parse(localStorage.getItem("historial_ordenes")) || [];
            historial = historial.filter(orden => orden.idOrden !== idOrden);
            localStorage.setItem("historial_ordenes", JSON.stringify(historial));
            
            mostrarHistorialOrdenesHTML();
            
            Swal.fire('Pedido Anulado', `La orden ${idOrden} fue dada de baja con éxito.`, 'success');
        }
    });
}

btnVaciar.onclick = () => {
    if (carrito.length > 0) {
        vaciarCarrito();
        Swal.fire("Carrito vaciado", "Tu pedido actual fue cancelado.", "info");
    }
};

cargarProductos();
actualizarInterfazUsuario();
mostrarHistorialOrdenesHTML();