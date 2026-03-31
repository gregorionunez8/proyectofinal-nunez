const formatearPrecio = (valor) => {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  }).format(valor);
};

const mostrarToast = (mensaje, color = "#5d3b2e") => {
  Toastify({
    text: mensaje,
    duration: 2300,
    gravity: "top",
    position: "right",
    stopOnFocus: true,
    style: {
      background: color,
      borderRadius: "12px"
    }
  }).showToast();
};

const crearCardProducto = (producto) => {
  return `
    <article class="tarjeta producto">
      <img class="producto__imagen" src="${producto.imagen}" alt="${producto.nombre}">
      <div class="producto__contenido">
        <span class="producto__categoria">${producto.categoria}</span>
        <h3 class="producto__nombre">${producto.nombre}</h3>
        <p class="producto__descripcion">${producto.descripcion}</p>
        <div class="producto__footer">
          <span class="producto__precio">${formatearPrecio(producto.precio)}</span>
          <button class="boton boton-principal agregar-producto" data-id="${producto.id}">
            Agregar
          </button>
        </div>
      </div>
    </article>
  `;
};

const crearItemCarrito = (item) => {
  return `
    <article class="item-carrito">
      <img src="${item.imagen}" alt="${item.nombre}">
      <div class="item-carrito__info">
        <h3>${item.nombre}</h3>
        <p>Precio: ${formatearPrecio(item.precio)}</p>
        <p>Cantidad: ${item.cantidad}</p>
        <p>Subtotal: ${formatearPrecio(item.precio * item.cantidad)}</p>

        <div class="item-carrito__acciones">
          <button data-accion="sumar" data-id="${item.id}">+1</button>
          <button data-accion="restar" data-id="${item.id}">-1</button>
          <button data-accion="eliminar" data-id="${item.id}">Eliminar</button>
        </div>
      </div>
    </article>
  `;
};

const crearHistorialCompra = (compra) => {
  return `
    <article class="historial__item">
      <h3>Pedido #${compra.id}</h3>
      <p><strong>Cliente:</strong> ${compra.cliente.nombre} ${compra.cliente.apellido}</p>
      <p><strong>Productos:</strong> ${compra.totalUnidades}</p>
      <p><strong>Total:</strong> ${formatearPrecio(compra.total)}</p>
      <p><strong>Pago:</strong> ${compra.cliente.pago}</p>
      <p><strong>Entrega:</strong> ${compra.cliente.entrega}</p>
      <p><strong>Fecha:</strong> ${compra.fecha}</p>
    </article>
  `;
};

const estadoVacio = (mensaje) => {
  return `<div class="estado-vacio">${mensaje}</div>`;
};