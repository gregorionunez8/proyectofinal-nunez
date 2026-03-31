const carrito = new Carrito();

let productos = [];
let productosFiltrados = [];

const contenedorProductos = document.getElementById("contenedor-productos");
const contadorCarrito = document.getElementById("contador-carrito");
const itemsCarrito = document.getElementById("items-carrito");
const totalCarrito = document.getElementById("total-carrito");
const cantidadProductos = document.getElementById("cantidad-productos");
const cantidadUnidades = document.getElementById("cantidad-unidades");
const totalGeneral = document.getElementById("total-general");
const filtroCategoria = document.getElementById("filtro-categoria");
const ordenamiento = document.getElementById("ordenamiento");
const buscador = document.getElementById("buscador");
const formularioCheckout = document.getElementById("formulario-checkout");
const historialCompras = document.getElementById("historial-compras");
const panelCarrito = document.getElementById("panel-carrito");

const obtenerHistorial = () => JSON.parse(localStorage.getItem("historial-cafe-barrio")) || [];

const guardarHistorial = (historial) => {
  localStorage.setItem("historial-cafe-barrio", JSON.stringify(historial));
};

const renderizarProductos = (lista) => {
  if (!lista.length) {
    contenedorProductos.innerHTML = estadoVacio("No se encontraron productos para mostrar.");
    return;
  }

  contenedorProductos.innerHTML = lista.map(crearCardProducto).join("");
};

const renderizarCategorias = () => {
  const categorias = [...new Set(productos.map((producto) => producto.categoria))];

  categorias.forEach((categoria) => {
    const option = document.createElement("option");
    option.value = categoria;
    option.textContent = categoria;
    filtroCategoria.append(option);
  });
};

const aplicarFiltros = () => {
  const textoBuscado = buscador.value.trim().toLowerCase();
  const categoriaSeleccionada = filtroCategoria.value;
  const criterioOrden = ordenamiento.value;

  productosFiltrados = productos.filter((producto) => {
    const coincideTexto =
      producto.nombre.toLowerCase().includes(textoBuscado) ||
      producto.descripcion.toLowerCase().includes(textoBuscado);

    const coincideCategoria =
      categoriaSeleccionada === "todos" || producto.categoria === categoriaSeleccionada;

    return coincideTexto && coincideCategoria;
  });

  if (criterioOrden === "menor-mayor") {
    productosFiltrados.sort((a, b) => a.precio - b.precio);
  } else if (criterioOrden === "mayor-menor") {
    productosFiltrados.sort((a, b) => b.precio - a.precio);
  } else if (criterioOrden === "nombre") {
    productosFiltrados.sort((a, b) => a.nombre.localeCompare(b.nombre));
  }

  renderizarProductos(productosFiltrados);
};

const actualizarResumen = () => {
  contadorCarrito.textContent = carrito.obtenerCantidadTotal();
  totalCarrito.textContent = formatearPrecio(carrito.obtenerTotal());
  cantidadProductos.textContent = productos.length;
  cantidadUnidades.textContent = carrito.obtenerCantidadTotal();
  totalGeneral.textContent = formatearPrecio(carrito.obtenerTotal());
};

const renderizarCarrito = () => {
  const items = carrito.obtenerItems();

  if (!items.length) {
    itemsCarrito.innerHTML = estadoVacio("Todavía no agregaste productos al carrito.");
    actualizarResumen();
    return;
  }

  itemsCarrito.innerHTML = items.map(crearItemCarrito).join("");
  actualizarResumen();
};

const renderizarHistorial = () => {
  const historial = obtenerHistorial().reverse();

  if (!historial.length) {
    historialCompras.innerHTML = estadoVacio("Todavía no hay compras registradas.");
    return;
  }

  historialCompras.innerHTML = historial.map(crearHistorialCompra).join("");
};

const abrirCarrito = () => {
  panelCarrito.classList.add("activo");
  panelCarrito.setAttribute("aria-hidden", "false");
};

const cerrarCarrito = () => {
  panelCarrito.classList.remove("activo");
  panelCarrito.setAttribute("aria-hidden", "true");
};

const cargarProductos = async () => {
  try {
    const response = await fetch("./data/productos.json");

    if (!response.ok) {
      throw new Error("No se pudieron cargar los productos.");
    }

    productos = await response.json();
    productosFiltrados = [...productos];

    renderizarCategorias();
    renderizarProductos(productosFiltrados);
    actualizarResumen();
  } catch (error) {
    contenedorProductos.innerHTML = estadoVacio("Ocurrió un problema al cargar el catálogo. Intentá recargar la página.");
    console.error(error);
  }
};

const validarFormulario = (datos) => {
  return (
    datos.nombre &&
    datos.apellido &&
    datos.email &&
    datos.telefono &&
    datos.entrega &&
    datos.pago
  );
};

const generarIdCompra = () => {
  return Math.floor(Date.now() / 1000);
};

const limpiarFormulario = () => {
  formularioCheckout.reset();
};

contenedorProductos.addEventListener("click", (event) => {
  if (!event.target.classList.contains("agregar-producto")) return;

  const idSeleccionado = Number(event.target.dataset.id);
  const producto = productos.find((item) => item.id === idSeleccionado);

  if (!producto) return;

  carrito.agregarProducto(producto);
  renderizarCarrito();
  mostrarToast("Producto agregado al carrito");
});

itemsCarrito.addEventListener("click", (event) => {
  const boton = event.target.closest("button");

  if (!boton) return;

  const id = Number(boton.dataset.id);
  const accion = boton.dataset.accion;

  if (accion === "sumar") carrito.aumentarCantidad(id);
  if (accion === "restar") carrito.disminuirCantidad(id);
  if (accion === "eliminar") carrito.eliminarProducto(id);

  renderizarCarrito();
});

filtroCategoria.addEventListener("change", aplicarFiltros);
ordenamiento.addEventListener("change", aplicarFiltros);
buscador.addEventListener("input", aplicarFiltros);

document.getElementById("abrir-carrito").addEventListener("click", abrirCarrito);
document.getElementById("cerrar-carrito").addEventListener("click", cerrarCarrito);
document.getElementById("cerrar-carrito-overlay").addEventListener("click", cerrarCarrito);

document.getElementById("ir-a-checkout").addEventListener("click", () => {
  cerrarCarrito();
  formularioCheckout.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.getElementById("vaciar-carrito").addEventListener("click", async () => {
  if (!carrito.obtenerItems().length) {
    mostrarToast("El carrito ya está vacío", "#8a5a44");
    return;
  }

  const resultado = await Swal.fire({
    title: "¿Vaciar carrito?",
    text: "Se eliminarán todos los productos seleccionados.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, vaciar",
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#5d3b2e",
    cancelButtonColor: "#c78b55"
  });

  if (resultado.isConfirmed) {
    carrito.vaciar();
    renderizarCarrito();
    mostrarToast("Se vació el carrito");
  }
});

formularioCheckout.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!carrito.obtenerItems().length) {
    mostrarToast("Agregá al menos un producto antes de comprar", "#8a5a44");
    return;
  }

  const datosCliente = {
    nombre: document.getElementById("nombre").value.trim(),
    apellido: document.getElementById("apellido").value.trim(),
    email: document.getElementById("email").value.trim(),
    telefono: document.getElementById("telefono").value.trim(),
    entrega: document.getElementById("entrega").value,
    pago: document.getElementById("pago").value,
    comentarios: document.getElementById("comentarios").value.trim()
  };

  if (!validarFormulario(datosCliente)) {
    mostrarToast("Completá todos los campos obligatorios", "#8a5a44");
    return;
  }

  const compra = {
    id: generarIdCompra(),
    cliente: datosCliente,
    productos: carrito.obtenerItems(),
    total: carrito.obtenerTotal(),
    totalUnidades: carrito.obtenerCantidadTotal(),
    fecha: new Date().toLocaleString("es-AR")
  };

  const historialActual = obtenerHistorial();
  historialActual.push(compra);
  guardarHistorial(historialActual);

  await Swal.fire({
    title: "¡Compra realizada!",
    html: `
      <p>Gracias, <strong>${datosCliente.nombre} ${datosCliente.apellido}</strong>.</p>
      <p>Recibimos tu pedido por un total de <strong>${formatearPrecio(compra.total)}</strong>.</p>
      <p>Te enviamos el resumen a <strong>${datosCliente.email}</strong>.</p>
    `,
    icon: "success",
    confirmButtonText: "Aceptar",
    confirmButtonColor: "#5d3b2e"
  });

  carrito.vaciar();
  limpiarFormulario();
  renderizarCarrito();
  renderizarHistorial();
});

document.addEventListener("DOMContentLoaded", () => {
  cargarProductos();
  renderizarCarrito();
  renderizarHistorial();
});