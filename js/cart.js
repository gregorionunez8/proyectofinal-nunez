class Carrito {
  constructor() {
    this.items = JSON.parse(localStorage.getItem("carrito-cafe-barrio")) || [];
  }

  guardar() {
    localStorage.setItem("carrito-cafe-barrio", JSON.stringify(this.items));
  }

  obtenerItems() {
    return this.items;
  }

  agregarProducto(producto) {
    const productoExistente = this.items.find((item) => item.id === producto.id);

    if (productoExistente) {
      productoExistente.cantidad += 1;
    } else {
      this.items.push({ ...producto, cantidad: 1 });
    }

    this.guardar();
  }

  aumentarCantidad(id) {
    const producto = this.items.find((item) => item.id === id);

    if (producto) {
      producto.cantidad += 1;
      this.guardar();
    }
  }

  disminuirCantidad(id) {
    const producto = this.items.find((item) => item.id === id);

    if (!producto) return;

    if (producto.cantidad > 1) {
      producto.cantidad -= 1;
    } else {
      this.eliminarProducto(id);
      return;
    }

    this.guardar();
  }

  eliminarProducto(id) {
    this.items = this.items.filter((item) => item.id !== id);
    this.guardar();
  }

  vaciar() {
    this.items = [];
    this.guardar();
  }

  obtenerCantidadTotal() {
    return this.items.reduce((acumulador, item) => acumulador + item.cantidad, 0);
  }

  obtenerTotal() {
    return this.items.reduce((acumulador, item) => acumulador + item.precio * item.cantidad, 0);
  }
}