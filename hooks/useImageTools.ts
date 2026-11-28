"use client";

import { ChangeEvent, DragEvent, useCallback, useEffect, useRef, useState } from "react";
import { ApiRequestError, convertImage, createPdf } from "@/services/image-api";
import { useLanguage } from "@/i18n/LanguageProvider";
import type {
  ConversionResult,
  ImageItem,
  ImageOutputFormat,
  Notice,
  PdfOptions,
  PdfPageSize,
  PdfOrientation,
  PdfQuality,
  Rotation,
  ToolMode,
} from "@/types/image-tools";
import {
  ACCEPTED_IMAGE_EXTENSIONS,
  makeOutputFilename,
  MAX_PDF_FILES,
  validateImageFiles,
} from "@/utils/files";

const DEFAULT_PDF_OPTIONS: Required<Omit<PdfOptions, "rotations">> = {
  pageSize: "A4",
  orientation: "auto",
  quality: "balanced",
  marginMm: 10,
};

export function useImageTools() {
  const { language, t } = useLanguage();
  const [mode, setMode] = useState<ToolMode>("pdf");
  const [items, setItems] = useState<ImageItem[]>([]);
  const [pdfOptions, setPdfOptions] = useState(DEFAULT_PDF_OPTIONS);
  const [targetFormat, setTargetFormat] = useState<ImageOutputFormat>("png");
  const [convertQuality, setConvertQuality] = useState("90");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<ConversionResult | null>(null);
  const objectUrls = useRef(new Map<string, string>());
  const modeRef = useRef(mode);
  const itemCountRef = useRef(items.length);
  modeRef.current = mode;
  itemCountRef.current = items.length;

  useEffect(() => {
    const activeObjectUrls = objectUrls.current;
    return () => {
      activeObjectUrls.forEach((url) => URL.revokeObjectURL(url));
      activeObjectUrls.clear();
    };
  }, []);

  useEffect(() => {
    if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
  }, [result?.previewUrl]);

  const addFiles = useCallback((files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (!incoming.length) return;

    const currentMode = modeRef.current;
    const validation = validateImageFiles(
      incoming,
      currentMode,
      currentMode === "convert" ? 0 : itemCountRef.current,
      language,
    );
    if (!validation.accepted.length) {
      setNotice({
        kind: "error",
        message: validation.errors[0] ?? t("noFilesAccepted"),
      });
      return;
    }

    if (currentMode === "convert") {
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrls.current.clear();
    }
    setResult(null);

    const newItems = validation.accepted.map((file) => {
      const id = crypto.randomUUID();
      const previewUrl = URL.createObjectURL(file);
      objectUrls.current.set(id, previewUrl);
      return { id, file, previewUrl, rotation: 0 as Rotation };
    });

    setItems((current) =>
      currentMode === "convert" ? newItems : [...current, ...newItems],
    );
    itemCountRef.current =
      currentMode === "convert"
        ? newItems.length
        : itemCountRef.current + newItems.length;
    setNotice(
      validation.errors.length
        ? { kind: "error", message: validation.errors.join(" ") }
        : {
            kind: "info",
            message:
              newItems.length === 1
                ? t("addedOneImage")
                : t("addedManyImages", { count: newItems.length }),
          },
    );
  }, [language, t]);

  const onFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (event.target.files) addFiles(event.target.files);
      event.target.value = "";
    },
    [addFiles],
  );

  const onDrop = useCallback(
    (event: DragEvent<HTMLLabelElement>) => {
      event.preventDefault();
      if (!processing) addFiles(event.dataTransfer.files);
    },
    [addFiles, processing],
  );

  const removeItem = useCallback((id: string) => {
    const url = objectUrls.current.get(id);
    if (url) URL.revokeObjectURL(url);
    objectUrls.current.delete(id);
    setItems((current) => {
      const next = current.filter((item) => item.id !== id);
      itemCountRef.current = next.length;
      return next;
    });
    setNotice({ kind: "info", message: t("removedImage") });
  }, [t]);

  const clearSelectedFiles = useCallback(() => {
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.current.clear();
    itemCountRef.current = 0;
    setItems([]);
  }, []);

  const resetSelection = useCallback(() => {
    clearSelectedFiles();
    setResult(null);
    setNotice({ kind: "info", message: t("selectionReset") });
  }, [clearSelectedFiles, t]);

  const handleDownloadComplete = useCallback(() => {
    clearSelectedFiles();
    setResult(null);
    setNotice({
      kind: "info",
      message: t("downloadStarted"),
    });
  }, [clearSelectedFiles, t]);

  const moveItem = useCallback((index: number, direction: -1 | 1) => {
    setItems((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const reordered = [...current];
      [reordered[index], reordered[target]] = [
        reordered[target],
        reordered[index],
      ];
      return reordered;
    });
  }, []);

  const rotateItem = useCallback((id: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, rotation: ((item.rotation + 90) % 360) as Rotation }
          : item,
      ),
    );
  }, []);

  const changeMode = useCallback((nextMode: ToolMode) => {
    if (modeRef.current === nextMode) return;
    clearSelectedFiles();
    setResult(null);
    modeRef.current = nextMode;
    setMode(nextMode);
    setNotice({
      kind: "info",
      message: t("selectionResetForTool"),
    });
  }, [clearSelectedFiles, t]);

  const updatePdfOptions = useCallback(
    (key: keyof typeof DEFAULT_PDF_OPTIONS, value: string | number) => {
      setPdfOptions((current) => {
        if (key === "pageSize") return { ...current, pageSize: value as PdfPageSize };
        if (key === "orientation")
          return { ...current, orientation: value as PdfOrientation };
        if (key === "quality") return { ...current, quality: value as PdfQuality };
        return { ...current, marginMm: value as number };
      });
    },
    [],
  );

  const submit = useCallback(async () => {
    if (!items.length) {
      setNotice({ kind: "error", message: t("addImageToContinue") });
      return;
    }
    if (mode === "pdf" && items.length > MAX_PDF_FILES) {
      setNotice({ kind: "error", message: t("pdfImageLimit") });
      return;
    }
    if (
      mode === "pdf" &&
      (!Number.isInteger(pdfOptions.marginMm) ||
        pdfOptions.marginMm < 0 ||
        pdfOptions.marginMm > 100)
    ) {
      setNotice({ kind: "error", message: t("invalidMargin") });
      return;
    }
    const quality = Number(convertQuality);
    if (
      mode === "convert" &&
      (!Number.isInteger(quality) || quality < 1 || quality > 100)
    ) {
      setNotice({ kind: "error", message: t("invalidQuality") });
      return;
    }

    setResult(null);
    setProcessing(true);
    setNotice({
      kind: "info",
      message: t("sending"),
    });

    try {
      const response =
        mode === "pdf"
          ? await createPdf(
              items.map((item) => item.file),
              {
                ...pdfOptions,
                rotations: items.map((item) => item.rotation),
              },
              language,
            )
          : await convertImage(items[0].file, targetFormat, quality, language);

      const filename =
        response.filename ||
        (mode === "pdf"
          ? "imagenes-convertidas.pdf"
          : makeOutputFilename(items[0].file.name, targetFormat));
      const previewUrl = URL.createObjectURL(response.blob);
      setResult({
        ...response,
        filename,
        previewUrl,
        kind: mode === "pdf" ? "pdf" : "image",
      });
      setNotice({ kind: "success", message: t("resultAvailable") });
    } catch (error) {
      setNotice({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : t("connectionError"),
        retryable: error instanceof ApiRequestError,
      });
    } finally {
      setProcessing(false);
    }
  }, [convertQuality, items, language, mode, pdfOptions, t, targetFormat]);

  return {
    mode,
    items,
    pdfOptions,
    targetFormat,
    convertQuality,
    notice,
    processing,
    result,
    acceptedExtensions: ACCEPTED_IMAGE_EXTENSIONS.join(","),
    addFiles,
    onFileChange,
    onDrop,
    removeItem,
    resetSelection,
    handleDownloadComplete,
    moveItem,
    rotateItem,
    changeMode,
    updatePdfOptions,
    setTargetFormat,
    setConvertQuality,
    setNotice,
    submit,
  };
}
