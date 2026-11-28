import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function openHome(page: Page) {
  await page.goto("/");
  const welcome = page.getByRole("status", { name: "Cargando Utilia" });
  await expect(welcome).toBeVisible();
  await expect(welcome).toBeHidden();
}

test("muestra la bienvenida animada y luego deja ver la aplicación", async ({ page }) => {
  await page.goto("/");
  const welcome = page.getByRole("status", { name: "Cargando Utilia" });
  await expect(welcome).toBeVisible();
  await expect(welcome).toBeHidden({ timeout: 3000 });
  await expect(page.getByRole("heading", { name: /Tus imágenes/ })).toBeVisible();
});

test("cambia todo el contenido a inglés y recuerda el idioma elegido", async ({ page }) => {
  await openHome(page);
  await page.getByRole("button", { name: "Cambiar idioma" }).click();

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { name: "Your images, in the format you need." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Create a PDF", exact: true })).toBeVisible();
  await expect(page.getByLabel("Page size")).toBeVisible();
  await expect(page.getByText("Your images will be sent to the server for processing.", { exact: false })).toBeVisible();
  await expect(page.getByRole("link", { name: "Alexis Beas", exact: true })).toBeVisible();

  await page.reload();
  const welcome = page.getByRole("status", { name: "Loading Utilia" });
  await expect(welcome).toBeVisible();
  await expect(welcome).toBeHidden();
  await expect(page.getByRole("heading", { name: "Your images, in the format you need." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Change language" })).toHaveText("ES");
});

test("crea PDF con orden, rotaciones y opciones seleccionadas", async ({ page }) => {
  let uploadedNames: string[] = [];
  let submittedOptions: Record<string, unknown> | undefined;
  await page.route("**/api/v1/pdfs/from-images", async (route) => {
    const body = (await route.request().postDataBuffer())?.toString("utf8") ?? "";
    uploadedNames = [...body.matchAll(/filename="([^"]+)"/g)].map((match) => match[1]);
    const optionsPart = body.match(/name="options"\r\n\r\n([\s\S]*?)\r\n--/);
    if (optionsPart) submittedOptions = JSON.parse(optionsPart[1]) as Record<string, unknown>;
    await route.fulfill({
      status: 200,
      contentType: "application/pdf",
      headers: {
        "content-disposition": 'attachment; filename="resultado.pdf"',
        "access-control-expose-headers": "Content-Disposition",
      },
      body: Buffer.from("%PDF-test"),
    });
  });

  await openHome(page);
  await page.getByLabel("Seleccionar imágenes").setInputFiles([
    { name: "primera.png", mimeType: "image/png", buffer: Buffer.from("first") },
    { name: "segunda.webp", mimeType: "image/webp", buffer: Buffer.from("second") },
  ]);
  await page.getByRole("button", { name: "Girar segunda.webp 90 grados" }).click();
  await page.getByRole("button", { name: "Mover segunda.webp hacia arriba" }).click();
  await page.getByLabel("Tamaño de página").selectOption("letter");
  await page.getByLabel("Margen").fill("100");

  await page.getByRole("button", { name: "Crear PDF con las imágenes seleccionadas" }).click();
  await expect(page.getByRole("region", { name: "Resultado listo" })).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Resultado listo" }).locator("iframe"),
  ).toBeVisible();
  expect(uploadedNames).toEqual(["segunda.webp", "primera.png"]);
  expect(submittedOptions).toMatchObject({
    pageSize: "letter",
    marginMm: 100,
    rotations: [90, 0],
  });

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar" }).click();
  expect((await downloadPromise).suggestedFilename()).toBe("resultado.pdf");
  await expect(page.getByRole("list", { name: "Imágenes seleccionadas" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Resultado listo" })).toHaveCount(0);
});

test("convierte los formatos admitidos y usa el nombre sugerido por la API", async ({ page }) => {
  let submittedBody = "";
  let requestedPath = "";
  await page.route("**/api/v1/images/convert", async (route) => {
    submittedBody = route.request().postDataBuffer()?.toString("utf8") ?? "";
    requestedPath = new URL(route.request().url()).pathname;
    await route.fulfill({
      status: 200,
      contentType: "image/webp",
      headers: {
        "content-disposition": "attachment; filename*=UTF-8''foto%20lista.webp",
        "access-control-expose-headers": "Content-Disposition",
      },
      body: Buffer.from("converted-image"),
    });
  });

  await openHome(page);
  await page.getByRole("button", { name: "Convertir imagen" }).click();
  await page.getByLabel("Seleccionar una imagen").setInputFiles({
    name: "foto.png",
    mimeType: "image/png",
    buffer: Buffer.from("input-image"),
  });
  await page.getByLabel("Formato de salida").selectOption("webp");
  await page.getByLabel(/Calidad/).fill("76");
  await page.getByRole("button", { name: "Convertir imagen al formato seleccionado" }).click();

  await expect(page.getByRole("region", { name: "Resultado listo" })).toBeVisible();
  await expect(page.getByText("foto lista.webp")).toBeVisible();
  expect(requestedPath).toBe("/api/v1/images/convert");
  expect(submittedBody).toContain('name="format"\r\n\r\nwebp');
  expect(submittedBody).toContain('name="quality"\r\n\r\n76');

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar" }).click();
  expect((await downloadPromise).suggestedFilename()).toBe("foto lista.webp");
  await expect(page.getByRole("list", { name: "Imágenes seleccionadas" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Resultado listo" })).toHaveCount(0);
});

test("muestra el error de servicio caído, detiene el loading y permite reintentar", async ({ page }) => {
  let attempts = 0;
  await page.route("**/api/v1/pdfs/from-images", async (route) => {
    attempts += 1;
    if (attempts === 1) {
      await route.abort("failed");
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/pdf",
      body: Buffer.from("%PDF-retry"),
    });
  });

  await openHome(page);
  await page.getByLabel("Seleccionar imágenes").setInputFiles({
    name: "retry.png",
    mimeType: "image/png",
    buffer: Buffer.from("source-image"),
  });
  await page.getByRole("button", { name: "Crear PDF con las imágenes seleccionadas" }).click();

  await expect(
    page.locator('[role="alert"]').filter({ hasText: "No se pudo conectar con el servicio" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Crear PDF con las imágenes seleccionadas" }),
  ).toBeEnabled();
  await expect(page.getByRole("button", { name: "Intentar de nuevo" })).toBeVisible();

  await page.getByRole("button", { name: "Intentar de nuevo" }).click();
  await expect(page.getByRole("region", { name: "Resultado listo" })).toBeVisible();
  expect(attempts).toBe(2);
});

test("cambia de herramienta limpiando selección y resultado anterior", async ({ page }) => {
  await openHome(page);
  await page.getByLabel("Seleccionar imágenes").setInputFiles({
    name: "origen.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("source-image"),
  });
  await expect(page.getByRole("list", { name: "Imágenes seleccionadas" })).toBeVisible();

  await page.getByRole("button", { name: "Convertir imagen" }).click();

  await expect(page.getByRole("list", { name: "Imágenes seleccionadas" })).toHaveCount(0);
  await expect(page.getByText("Selección reiniciada para empezar con esta herramienta.")).toBeVisible();
});

test("enlaza el crédito a los perfiles proporcionados", async ({ page }) => {
  await openHome(page);

  await expect(page.getByRole("link", { name: "Alexis Beas", exact: true })).toHaveAttribute(
    "href",
    "https://alexisbeasdev.vercel.app/",
  );
  await expect(page.getByRole("link", { name: "GitHub de Alexis Beas" })).toHaveAttribute(
    "href",
    "https://github.com/alexiscjscab",
  );
  await expect(page.getByRole("link", { name: "LinkedIn de Alexis Beas" })).toHaveAttribute(
    "href",
    "https://www.linkedin.com/in/alexis-beas-dev/",
  );
});

test("rechaza SVG/BMP y presenta errores estructurados del backend", async ({ page }) => {
  await page.route("**/api/v1/pdfs/from-images", async (route) => {
    await route.fulfill({
      status: 422,
      contentType: "application/json",
      body: JSON.stringify({ error: { code: "INVALID_IMAGE", message: "Imagen no válida" } }),
    });
  });
  await openHome(page);
  await page.getByLabel("Seleccionar imágenes").setInputFiles({
    name: "vector.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from("<svg />"),
  });
  await expect(
    page.locator('[role="alert"]').filter({ hasText: "No se admiten SVG ni BMP" }),
  ).toContainText("No se admiten SVG ni BMP");

  await page.getByLabel("Seleccionar imágenes").setInputFiles({
    name: "foto.gif",
    mimeType: "image/gif",
    buffer: Buffer.from("static-gif"),
  });
  await page.getByRole("button", { name: "Crear PDF con las imágenes seleccionadas" }).click();
  await expect(
    page.locator('[role="alert"]').filter({ hasText: "Imagen no válida" }),
  ).toContainText("Imagen no válida");
  await expect(page.getByRole("region", { name: "Resultado listo" })).toHaveCount(0);
});

test("limita la carga a 10 páginas y 15 MB por archivo", async ({ page }) => {
  await openHome(page);
  await page.getByLabel("Seleccionar imágenes").setInputFiles(
    Array.from({ length: 11 }, (_, index) => ({
      name: `foto-${index}.jpg`,
      mimeType: "image/jpeg",
      buffer: Buffer.from("image"),
    })),
  );
  await expect(page.getByRole("list", { name: "Imágenes seleccionadas" }).getByRole("listitem")).toHaveCount(10);
  await expect(
    page.locator('[role="alert"]').filter({ hasText: "El máximo es 10 imágenes por PDF" }),
  ).toContainText("El máximo es 10 imágenes por PDF");

  await page.getByLabel("Seleccionar imágenes").setInputFiles({
    name: "grande.png",
    mimeType: "image/png",
    buffer: Buffer.alloc(15 * 1024 * 1024 + 1),
  });
  await expect(
    page.locator('[role="alert"]').filter({ hasText: "supera el límite de 15 MB" }),
  ).toContainText("supera el límite de 15 MB");
});
