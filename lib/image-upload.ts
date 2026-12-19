const maxUploadBytes = 5 * 1024 * 1024;
const maxStoredDataUrlLength = 800_000;

async function encodeImage(file: File, maxImageDimension: number) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Selecciona un archivo de imagen.");
  }

  if (file.size > maxUploadBytes) {
    throw new Error("La imagen debe pesar menos de 5 MB.");
  }

  const image = await createImageBitmap(file).catch(() => {
    throw new Error("No se pudo leer la imagen seleccionada.");
  });
  const scale = Math.min(1, maxImageDimension / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));

  const context = canvas.getContext("2d");
  if (!context) {
    image.close();
    throw new Error("No se pudo preparar la imagen para guardarla.");
  }

  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  const dataUrl = canvas.toDataURL("image/webp", 0.82);
  if (dataUrl.length > maxStoredDataUrlLength) {
    throw new Error("La imagen sigue siendo demasiado grande después de comprimirla.");
  }

  return dataUrl;
}

export function encodeCharacterPhoto(file: File) {
  return encodeImage(file, 512);
}

export function encodeCampaignPhoto(file: File) {
  return encodeImage(file, 1024);
}
