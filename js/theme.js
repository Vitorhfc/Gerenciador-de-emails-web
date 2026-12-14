export function applyTheme({ theme, background, blur, opacity }) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.setProperty('--blur', `${blur}px`);
  root.style.setProperty('--opacity', opacity / 100);
  document.querySelector('#bg').style.backgroundImage = background ? `url(${JSON.stringify(background)})` : '';
}

/** Reduz a imagem (máx. 1600px) para caber no localStorage. */
export async function readImage(file) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}
