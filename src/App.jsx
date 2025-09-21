import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import NavBar from "./components/NavBar";
import ItemListContainer from "./components/ItemListContainer";
import ItemDetailContainer from "./components/ItemDetailContainer";
import "./index.css";

function NotFound() {
  return (
    <section className="container ilc">
      <h2 className="ilc__title">404</h2>
      <p className="ilc__text">La página que buscás no existe.</p>
    </section>
  );
}

export default function App() {
  const base = import.meta.env.BASE_URL;

  // ---- Estado de carrito global ----
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState([]); // [{id,title,price,qty,image}]
  const [buyer, setBuyer] = useState({ name: "", email: "", phone: "" });

  const addToCart = (p, qty = 1) => {
    setCart((prev) => {
      const found = prev.find((it) => it.id === p.id);
      if (found) return prev.map((it) => it.id === p.id ? { ...it, qty: it.qty + qty } : it);
      return [...prev, { id: p.id, title: p.title, price: p.price, image: p.image, qty }];
    });
  };
  const removeItem = (id) => setCart((prev) => prev.filter((it) => it.id !== id));
  const inc = (id) => setCart((prev) => prev.map((it) => it.id === id ? { ...it, qty: it.qty + 1 } : it));
  const dec = (id) => setCart((prev) => prev.map((it) => it.id === id ? { ...it, qty: Math.max(1, it.qty - 1) } : it));
  const clear = () => setCart([]);

  const count = cart.reduce((n, it) => n + it.qty, 0);
  const subtotal = cart.reduce((s, it) => s + it.price * it.qty, 0);

  const canBuy =
    cart.length > 0 &&
    buyer.name.trim().length >= 2 &&
    /\S+@\S+\.\S+/.test(buyer.email) &&
    /^\+?\d[\d\s-]{5,}$/.test(buyer.phone);

  const doBuy = () => {
    if (!canBuy) return;
    alert(`¡Gracias, ${buyer.name}! Compra por $${subtotal.toLocaleString("es-AR")}. Te escribimos a ${buyer.email}`);
    clear();
    setBuyer({ name: "", email: "", phone: "" });
    setCartOpen(false);
  };

  return (
    <div className="page">
      <NavBar onToggleCart={() => setCartOpen((v) => !v)} cartCount={count} />

      <Routes>
        <Route path="/" element={<ItemListContainer base={base} addToCart={addToCart} />} />
        <Route path="/categoria/:categoryId" element={<ItemListContainer base={base} addToCart={addToCart} />} />
        <Route path="/item/:itemId" element={<ItemDetailContainer base={base} addToCart={addToCart} />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      {cartOpen && (
        <div className="cart-panel" onClick={() => setCartOpen(false)}>
          <div className="cart-panel__inner container" onClick={(e) => e.stopPropagation()}>
            {/* IZQUIERDA */}
            <aside className="cart-col cart-col--left">
              <h3>Resumen</h3>
              <div className="summary-row"><span>Ítems</span><b>{count}</b></div>
              <div className="summary-row"><span>Subtotal</span><b>${subtotal.toLocaleString("es-AR")}</b></div>
              <button className="btn btn--danger" onClick={clear} disabled={cart.length === 0}>Vaciar carrito</button>
            </aside>

            {/* CENTRO */}
            <main className="cart-col cart-col--center">
              <h3>Tu selección</h3>
              {cart.length === 0 ? (
                <p className="muted">Aún no agregaste productos.</p>
              ) : (
                <div className="table">
                  <div className="thead">
                    <span>Imagen</span><span>Nombre</span><span>Cantidad</span><span>Precio</span><span>Total</span><span>Acción</span>
                  </div>
                  {cart.map((it) => (
                    <div className="trow" key={it.id}>
                      <img src={`${base}img/${it.image}`} alt={it.title} />
                      <span>{it.title}</span>
                      <div className="qty">
                        <button onClick={() => dec(it.id)}>-</button>
                        <span>{it.qty}</span>
                        <button onClick={() => inc(it.id)}>+</button>
                      </div>
                      <span>${it.price.toLocaleString("es-AR")}</span>
                      <b>${(it.price * it.qty).toLocaleString("es-AR")}</b>
                      <button className="link danger" onClick={() => removeItem(it.id)}>Eliminar</button>
                    </div>
                  ))}
                </div>
              )}
            </main>

            {/* DERECHA */}
            <aside className="cart-col cart-col--right">
              <h3>Datos del comprador</h3>
              <label>Nombre
                <input type="text" value={buyer.name} onChange={(e) => setBuyer({ ...buyer, name: e.target.value })} />
              </label>
              <label>Email
                <input type="email" value={buyer.email} onChange={(e) => setBuyer({ ...buyer, email: e.target.value })} />
              </label>
              <label>Teléfono
                <input type="tel" value={buyer.phone} onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })} />
              </label>
              <button className="btn btn--primary" disabled={!canBuy} onClick={doBuy}>Comprar</button>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
