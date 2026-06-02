export default function BottomMenu({ items, page, setPage }) {
  return (
    <footer className="bottomMenu">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <button
            key={item.id}
            className={page === item.id ? "active" : ""}
            onClick={() => setPage(item.id)}
          >
            <Icon size={20} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </footer>
  );
}