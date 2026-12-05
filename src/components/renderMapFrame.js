const renderedCanvases = new WeakSet();

export function renderMapFrame(renderer, scene, camera) {
  renderer.render(scene, camera);
  const canvas = renderer.domElement;
  if (!renderedCanvases.has(canvas) && !renderer.getContext?.()?.isContextLost?.()) {
    renderedCanvases.add(canvas);
    canvas.setAttribute('data-map-frame-ready', '');
  }
}
