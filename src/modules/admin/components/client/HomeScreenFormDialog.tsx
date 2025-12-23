"use client";

import { useState, useEffect } from "react";
import { Dialog } from "@/global/components/ui/Dialog";
import { Input } from "@/global/components/ui/Input";
import { Button } from "@/global/components/ui/Button";
import { Alert, AlertDescription } from "@/global/components/ui/Alert";
import { Checkbox } from "@/global/components/ui/Checkbox";
import { ErrorMessage } from "@/global/components/ui/ErrorMessage";
import { Monitor, Plus, X } from "lucide-react";
import {
  HomeScreen,
  CreateHomeScreenData,
  UpdateHomeScreenData,
} from "../../actions/home-screens";
import { useToast } from "@/global/components/ui/Toast";

interface HomeScreenFormDialogProps {
  open: boolean;
  onClose: () => void;
  homeScreen: HomeScreen | null;
  onSubmit: (
    data: CreateHomeScreenData | UpdateHomeScreenData,
  ) => Promise<void>;
}

interface Enlace {
  titulo: string;
  enlace: string;
}

interface Noticia {
  titulo: string;
  descripcion: string;
  imagen?: string;
  fecha: string;
}

export function HomeScreenFormDialog({
  open,
  onClose,
  homeScreen,
  onSubmit,
}: HomeScreenFormDialogProps) {
  const [formData, setFormData] = useState<Partial<CreateHomeScreenData>>({
    nombrePantalla: "",
    imagenPrincipal: "",
    descripcionPrincipal: "",
    enlaces: [],
    noticias: [],
    activo: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const { addToast } = useToast();

  useEffect(() => {
    if (open) {
      if (homeScreen) {
        const nombrePantalla =
          homeScreen.nombre_pantalla || homeScreen.nombrePantalla || "";
        const imagenPrincipal =
          homeScreen.imagen_principal || homeScreen.imagenPrincipal || "";
        const descripcionPrincipal =
          homeScreen.descripcion_principal ||
          homeScreen.descripcionPrincipal ||
          "";

        setFormData({
          nombrePantalla: nombrePantalla,
          imagenPrincipal: imagenPrincipal,
          descripcionPrincipal: descripcionPrincipal,
          enlaces: homeScreen.enlaces || [],
          noticias: homeScreen.noticias || [],
          activo: homeScreen.activo,
        });
      } else {
        setFormData({
          nombrePantalla: "",
          imagenPrincipal: "",
          descripcionPrincipal: "",
          enlaces: [],
          noticias: [],
          activo: false,
        });
      }
      setError(null);
      setFieldErrors({});
    }
  }, [open, homeScreen]);

  const handleChange = (
    field:
      | keyof CreateHomeScreenData
      | "nombrePantalla"
      | "imagenPrincipal"
      | "descripcionPrincipal",
    value: any,
  ) => {
    const cleanValue =
      typeof value === "string" ||
      typeof value === "boolean" ||
      Array.isArray(value)
        ? value
        : String(value);
    setFormData((prev) => ({ ...prev, [field]: cleanValue }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const addEnlace = () => {
    setFormData((prev) => ({
      ...prev,
      enlaces: [...prev.enlaces, { titulo: "", enlace: "" }],
    }));
  };

  const updateEnlace = (index: number, field: keyof Enlace, value: string) => {
    setFormData((prev) => ({
      ...prev,
      enlaces: prev.enlaces.map((enlace, i) =>
        i === index ? { ...enlace, [field]: value } : enlace,
      ),
    }));

    const errorKey = `enlace_${index}_${field}`;
    if (fieldErrors[errorKey]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[errorKey];
        return newErrors;
      });
    }
  };

  const removeEnlace = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      enlaces: prev.enlaces.filter((_, i) => i !== index),
    }));
  };

  const addNoticia = () => {
    const today = new Date().toISOString().split("T")[0];
    setFormData((prev) => ({
      ...prev,
      noticias: [
        ...prev.noticias,
        { titulo: "", descripcion: "", imagen: "", fecha: today },
      ],
    }));
  };

  const updateNoticia = (
    index: number,
    field: keyof Noticia,
    value: string,
  ) => {
    setFormData((prev) => ({
      ...prev,
      noticias: prev.noticias.map((noticia, i) =>
        i === index ? { ...noticia, [field]: value } : noticia,
      ),
    }));

    const errorKey = `noticia_${index}_${field}`;
    if (fieldErrors[errorKey]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[errorKey];
        return newErrors;
      });
    }
  };

  const removeNoticia = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      noticias: prev.noticias.filter((_, i) => i !== index),
    }));
  };

  // Verificar si se puede agregar un nuevo enlace
  const canAddEnlace = () => {
    if (!formData.enlaces || formData.enlaces.length === 0) return true;

    const lastEnlace = formData.enlaces[formData.enlaces.length - 1];
    return lastEnlace.titulo?.trim() && lastEnlace.enlace?.trim();
  };

  // Verificar si se puede agregar una nueva noticia
  const canAddNoticia = () => {
    if (!formData.noticias || formData.noticias.length === 0) return true;

    const lastNoticia = formData.noticias[formData.noticias.length - 1];
    return lastNoticia.titulo?.trim() && lastNoticia.descripcion?.trim();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validar campos requeridos
    const errors: Record<string, string> = {};

    if (!formData.nombrePantalla?.trim()) {
      errors.nombrePantalla = "El nombre de la pantalla es requerido";
    }

    if (!formData.descripcionPrincipal?.trim()) {
      errors.descripcionPrincipal = "La descripción principal es requerida";
    }

    // Validar enlaces
    const enlacesErrors: Record<string, string> = {};
    let hasEnlaceErrors = false;

    formData.enlaces?.forEach((enlace, index) => {
      if (enlace.titulo?.trim() && !enlace.enlace?.trim()) {
        enlacesErrors[`enlace_${index}_enlace`] =
          `El enlace es requerido cuando hay un título`;
        hasEnlaceErrors = true;
      }
      if (!enlace.titulo?.trim() && enlace.enlace?.trim()) {
        enlacesErrors[`enlace_${index}_titulo`] =
          `El título es requerido cuando hay un enlace`;
        hasEnlaceErrors = true;
      }
    });

    // Validar noticias
    const noticiasErrors: Record<string, string> = {};
    let hasNoticiaErrors = false;
    const today = new Date().toISOString().split("T")[0];

    formData.noticias?.forEach((noticia, index) => {
      if (noticia.titulo && !noticia.descripcion?.trim()) {
        noticiasErrors[`noticia_${index}_descripcion`] =
          `La descripción es requerida cuando hay un título`;
        hasNoticiaErrors = true;
      }
      if (!noticia.titulo?.trim() && noticia.descripcion?.trim()) {
        noticiasErrors[`noticia_${index}_titulo`] =
          `El título es requerido cuando hay una descripción`;
        hasNoticiaErrors = true;
      }
      if (noticia.fecha && noticia.fecha < today) {
        noticiasErrors[`noticia_${index}_fecha`] =
          `La fecha no puede ser anterior a hoy`;
        hasNoticiaErrors = true;
      }
    });

    // Combinar todos los errores
    const allErrors = { ...errors, ...enlacesErrors, ...noticiasErrors };

    if (Object.keys(allErrors).length > 0) {
      setFieldErrors(allErrors);
      setError("Por favor completa todos los campos marcados como requeridos");
      return;
    }

    if (loading) return;

    try {
      setLoading(true);
      setError(null);
      setFieldErrors({});

      const cleanData = {
        nombrePantalla: formData.nombrePantalla?.trim() || "",
        imagenPrincipal: formData.imagenPrincipal?.trim() || "",
        descripcionPrincipal: formData.descripcionPrincipal?.trim() || "",
        enlaces: Array.isArray(formData.enlaces)
          ? formData.enlaces
              .map((enlace) => ({
                titulo: enlace.titulo?.trim() || "",
                enlace: enlace.enlace?.trim() || "",
              }))
              .filter((enlace) => enlace.titulo && enlace.enlace)
          : [], // Solo incluir enlaces que tengan ambos campos
        noticias: Array.isArray(formData.noticias)
          ? formData.noticias
              .map((noticia) => ({
                titulo: noticia.titulo?.trim() || "",
                descripcion: noticia.descripcion?.trim() || "",
                imagen: noticia.imagen?.trim() || "",
                fecha: noticia.fecha || "",
              }))
              .filter((noticia) => noticia.titulo && noticia.descripcion)
          : [], // Solo incluir noticias que tengan ambos campos
        activo: Boolean(formData.activo),
      };

      await onSubmit(cleanData);
    } catch (err: any) {
      addToast({
        title: "Error",
        description: "Error al enviar formulario",
        variant: "destructive",
      });

      if (err.message.includes("unique") || err.message.includes("duplicado")) {
        setFieldErrors({ nombrePantalla: "Este nombre ya está en uso" });
      } else if (
        err.message.includes("validation") ||
        err.message.includes("validación")
      ) {
        setError("Por favor verifica los datos ingresados");
      } else {
        setError(err.message || "Error al guardar la pantalla");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} size="xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center gap-3">
          <Monitor className="h-6 w-6 text-blue-600" />
          <div>
            <h2 className="text-xl font-semibold">
              {homeScreen ? "Editar Pantalla" : "Crear Pantalla"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {homeScreen
                ? "Modifica los datos de la pantalla"
                : "Completa los datos de la nueva pantalla"}
            </p>
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Información Principal */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
          <h3 className="text-lg font-medium text-green-700 dark:text-green-300 mb-4">
            Información Principal
          </h3>

          <div>
            <label className="block text-sm font-medium mb-2">
              Nombre de la Pantalla *
            </label>
            <Input
              type="text"
              value={formData.nombrePantalla || ""}
              onChange={(e) => handleChange("nombrePantalla", e.target.value)}
              placeholder="Ingresa el nombre de la pantalla"
              className={
                fieldErrors.nombrePantalla
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                  : ""
              }
              required
            />
            {fieldErrors.nombrePantalla && (
              <ErrorMessage mensaje={fieldErrors.nombrePantalla} />
            )}
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium mb-2">
              Imagen Principal
            </label>
            <div className="space-y-3">
              <Input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,image/svg+xml"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    // Validar que sea realmente una imagen
                    if (!file.type.startsWith("image/")) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        imagenPrincipal:
                          "Por favor, selecciona solo archivos de imagen (JPG, PNG, GIF, WebP, SVG)",
                      }));
                      e.target.value = ""; // Limpiar la selección
                      return;
                    }
                    // Limpiar error si había uno
                    if (fieldErrors.imagenPrincipal) {
                      setFieldErrors((prev) => {
                        const newErrors = { ...prev };
                        delete newErrors.imagenPrincipal;
                        return newErrors;
                      });
                    }
                    // Por ahora solo guardamos el nombre del archivo
                    // En una implementación real, aquí subirías la imagen
                    handleChange("imagenPrincipal", URL.createObjectURL(file));
                  }
                }}
                className={`w-full text-center ${
                  fieldErrors.imagenPrincipal
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                    : ""
                }`}
                title="Seleccionar imagen (JPG, PNG, GIF, WebP, SVG)"
              />
              {fieldErrors.imagenPrincipal && (
                <ErrorMessage mensaje={fieldErrors.imagenPrincipal} />
              )}
              {formData.imagenPrincipal && (
                <div className="rounded-lg p-2">
                  <img
                    src={formData.imagenPrincipal}
                    alt="Vista previa"
                    className="w-full h-32 object-cover rounded"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Vista previa de la imagen principal
                  </p>
                </div>
              )}
            </div>
            {fieldErrors.imagenPrincipal && (
              <ErrorMessage message={fieldErrors.imagenPrincipal} />
            )}
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium mb-2">
              Descripción Principal *
            </label>
            <textarea
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 dark:bg-gray-700 dark:text-white ${
                fieldErrors.descripcionPrincipal
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                  : "border-gray-300 dark:border-gray-600 focus:ring-blue-500"
              }`}
              rows={3}
              value={formData.descripcionPrincipal || ""}
              onChange={(e) =>
                handleChange("descripcionPrincipal", e.target.value)
              }
              placeholder="Ingresa la descripción de la pantalla"
            />
            {fieldErrors.descripcionPrincipal && (
              <ErrorMessage mensaje={fieldErrors.descripcionPrincipal} />
            )}
          </div>
        </div>

        {/* Enlaces */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
          <h3 className="text-lg font-medium text-green-700 dark:text-green-300 mb-4">
            Enlaces o links que redirijan a otras webs
          </h3>

          {formData.enlaces?.map((enlace, index) => (
            <div
              key={index}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 p-4 border border-gray-200 dark:border-gray-600 rounded-lg"
            >
              <div>
                <label className="block text-sm font-medium mb-2">
                  Título
                  {enlace.enlace?.trim() && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </label>
                <Input
                  value={enlace.titulo}
                  onChange={(e) =>
                    updateEnlace(index, "titulo", e.target.value)
                  }
                  placeholder="Ingrese un título"
                  className={
                    fieldErrors[`enlace_${index}_titulo`]
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : ""
                  }
                />
                <ErrorMessage mensaje={fieldErrors[`enlace_${index}_titulo`]} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Enlace
                  {enlace.titulo?.trim() && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Input
                      value={enlace.enlace || ""}
                      onChange={(e) =>
                        updateEnlace(index, "enlace", e.target.value)
                      }
                      placeholder="Ingrese un enlace"
                      type="url"
                      className={
                        fieldErrors[`enlace_${index}_enlace`]
                          ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                          : ""
                      }
                    />
                    <ErrorMessage
                      mensaje={fieldErrors[`enlace_${index}_enlace`]}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => removeEnlace(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            onClick={addEnlace}
            disabled={!canAddEnlace()}
            className="flex items-center gap-2"
            title={
              !canAddEnlace()
                ? "Completa el título y enlace del último elemento antes de agregar uno nuevo"
                : ""
            }
          >
            <Plus className="h-4 w-4" />
            Agrega este enlace
          </Button>
        </div>

        {/* Noticias */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
          <h3 className="text-lg font-medium text-green-700 dark:text-green-300 mb-4">
            Información o Noticias
          </h3>

          {formData.noticias?.map((noticia, index) => (
            <div
              key={index}
              className="space-y-4 mb-4 p-4 border border-gray-200 dark:border-gray-600 rounded-lg"
            >
              <div>
                <label className="block text-sm font-medium mb-2">
                  Título
                  {noticia.descripcion?.trim() && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </label>
                <Input
                  value={noticia.titulo}
                  onChange={(e) =>
                    updateNoticia(index, "titulo", e.target.value)
                  }
                  placeholder="Ingrese un título"
                  className={
                    fieldErrors[`noticia_${index}_titulo`]
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : ""
                  }
                />
                <ErrorMessage
                  mensaje={fieldErrors[`noticia_${index}_titulo`]}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Descripción/Información
                  {noticia.titulo?.trim() && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </label>
                <textarea
                  value={noticia.descripcion}
                  onChange={(e) =>
                    updateNoticia(index, "descripcion", e.target.value)
                  }
                  placeholder="Ingrese una descripción"
                  rows={4}
                  maxLength={2000}
                  className={`w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:border-blue-500 dark:bg-gray-700 dark:text-white resize-none ${
                    fieldErrors[`noticia_${index}_descripcion`]
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-gray-300 dark:border-gray-600 focus:ring-blue-500"
                  }`}
                />
                <div className="flex justify-between items-center mt-1">
                  <ErrorMessage
                    mensaje={fieldErrors[`noticia_${index}_descripcion`]}
                  />
                  <span className="text-xs text-muted-foreground">
                    {noticia.descripcion?.length || 0} / 2000
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Imagen</label>
                <div className="space-y-3">
                  <Input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,image/svg+xml"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        // Validar que sea realmente una imagen
                        if (!file.type.startsWith("image/")) {
                          const errorKey = `noticia_${index}_imagen`;
                          setFieldErrors((prev) => ({
                            ...prev,
                            [errorKey]:
                              "Por favor, selecciona solo archivos de imagen (JPG, PNG, GIF, WebP, SVG)",
                          }));
                          e.target.value = ""; // Limpiar la selección
                          return;
                        }
                        // Limpiar error si había uno
                        const errorKey = `noticia_${index}_imagen`;
                        if (fieldErrors[errorKey]) {
                          setFieldErrors((prev) => {
                            const newErrors = { ...prev };
                            delete newErrors[errorKey];
                            return newErrors;
                          });
                        }
                        updateNoticia(
                          index,
                          "imagen",
                          URL.createObjectURL(file),
                        );
                      }
                    }}
                    className={`w-full text-center ${
                      fieldErrors[`noticia_${index}_imagen`]
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                        : ""
                    }`}
                    title="Seleccionar imagen (JPG, PNG, GIF, WebP, SVG)"
                  />
                  {fieldErrors[`noticia_${index}_imagen`] && (
                    <ErrorMessage
                      mensaje={fieldErrors[`noticia_${index}_imagen`]}
                    />
                  )}
                  {noticia.imagen && (
                    <div className="rounded-lg p-2">
                      <img
                        src={noticia.imagen}
                        alt={`Vista previa de ${noticia.titulo}`}
                        className="w-full h-24 object-cover rounded"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Vista previa de la imagen
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Fecha
                  </label>
                  <Input
                    type="date"
                    value={noticia.fecha}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) =>
                      updateNoticia(index, "fecha", e.target.value)
                    }
                    className={
                      fieldErrors[`noticia_${index}_fecha`]
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                        : ""
                    }
                  />
                  {fieldErrors[`noticia_${index}_fecha`] && (
                    <ErrorMessage
                      mensaje={fieldErrors[`noticia_${index}_fecha`]}
                    />
                  )}
                </div>

                <div className="flex items-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => removeNoticia(index)}
                    className="text-red-500 hover:text-red-700 w-full"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Eliminar noticia
                  </Button>
                </div>
              </div>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            onClick={addNoticia}
            disabled={!canAddNoticia()}
            className="flex items-center gap-2"
            title={
              !canAddNoticia()
                ? "Completa el título y descripción de la última noticia antes de agregar una nueva"
                : ""
            }
          >
            <Plus className="h-4 w-4" />
            Agregar noticia
          </Button>
        </div>

        {/* Botones */}
        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Guardando..." : homeScreen ? "Actualizar" : "Guardar"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
