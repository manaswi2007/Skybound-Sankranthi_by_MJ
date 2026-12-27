/* Entry point: start the loop and show the menu. */
window.addEventListener("load", () => {
  G.last = performance.now();
  requestAnimationFrame(frame);
  showMenu();
});
