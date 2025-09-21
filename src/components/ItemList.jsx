import ItemCard from "./ItemCard";

export default function ItemList({ items, base, addToCart }) {
  if (!items.length) return <p className="muted">No se encontraron resultados.</p>;
  return (
    <div className="hero__grid">
      {items.map((p) => (
        <ItemCard key={p.id} product={p} base={base} addToCart={addToCart} />
      ))}
    </div>
  );
}
