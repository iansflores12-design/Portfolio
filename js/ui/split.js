// Filas de imagen y texto: cada lado entra desde su orilla al llegar a pantalla.
export function initSplit(root = document) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -12% 0px' });
  for (const node of root.querySelectorAll('.split')) {
    node.classList.add('pre');
    observer.observe(node);
  }
}
