"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Store,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

import {
  useAllies,
  useCreateAlly,
  useUpdateAlly,
  useDeleteAlly,
} from "@/features/allies/hooks/useAllies";
import { TAlly, PartnerType } from "@/features/allies/types";

const formSchema = z.object({
  tipo: z.enum([
    "Aliado Comercial",
    "Persona de Confianza",
    "Proveedor",
    "Cliente",
  ]),
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres."),
  cedulaRif: z.string().min(5, "Rif/Cédula inválido."),
  direccion: z.string().min(5, "La dirección es muy corta."),
  telefono: z.string().min(10, "Número inválido."),
  email: z.string().email("Correo inválido."),
});

type FormValues = z.infer<typeof formSchema>;

interface PartnerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: FormValues) => void;
  initialData?: TAlly | null;
  isLoading?: boolean;
}

const PartnerModal = ({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  isLoading,
}: PartnerModalProps) => {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tipo: "Proveedor",
      nombre: "",
      cedulaRif: "",
      direccion: "",
      telefono: "",
      email: "",
    },
  });

  React.useEffect(() => {
    if (open && !initialData) {
      form.reset({
        tipo: "Proveedor",
        nombre: "",
        cedulaRif: "",
        direccion: "",
        telefono: "",
        email: "",
      });
    } else if (open && initialData) {
      form.reset({
        tipo: initialData.tipo,
        nombre: initialData.nombre,
        cedulaRif: initialData.cedulaRif,
        direccion: initialData.direccion,
        telefono: initialData.telefono,
        email: initialData.email,
      });
    }
  }, [open, initialData, form]);

  const handleSubmit = (data: FormValues) => {
    onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <Store className="h-5 w-5 text-primary-blue" />
            <DialogTitle>
              {initialData ? "Editar Negociante" : "Añadir Nuevo Negociante"}
            </DialogTitle>
          </div>
          <p className="text-sm text-subtitulos">
            Ingrese los datos del{" "}
            {initialData ? "negociante" : "nuevo negociante"} para poder
            seleccionarlo en el pedido.
          </p>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4 py-2"
          >
            <FormField
              control={form.control}
              name="tipo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-subtitulos">
                    Tipo de Aliado
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione tipo" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Proveedor">Proveedor</SelectItem>
                      <SelectItem value="Aliado Comercial">
                        Aliado Comercial
                      </SelectItem>
                      <SelectItem value="Persona de Confianza">
                        Persona de Confianza
                      </SelectItem>
                      <SelectItem value="Cliente">Cliente</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="nombre"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-subtitulos">
                    Nombre
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder=""
                      {...field}
                      className="border-border-custom focus-visible:ring-primary-blue"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="cedulaRif"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-subtitulos">
                    Cédula/RIF
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder=""
                      {...field}
                      className="border-border-custom focus-visible:ring-primary-blue"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="direccion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-subtitulos">
                    Dirección
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder=""
                      {...field}
                      className="border-border-custom focus-visible:ring-primary-blue"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="telefono"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-subtitulos">
                    Teléfono
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder=""
                      {...field}
                      className="border-border-custom focus-visible:ring-primary-blue"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-subtitulos">
                    Correo
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder=""
                      {...field}
                      className="border-border-custom focus-visible:ring-primary-blue"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="text-subtitulos hover:text-titulos cursor-pointer"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-primary-blue hover:bg-primary-blue/80 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Guardando...
                  </>
                ) : (
                  "Guardar"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default function NegociantesPage() {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"Todos" | PartnerType>("Todos");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TAlly | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // React Query hooks
  const {
    data: alliesResponse,
    isLoading,
    isError,
  } = useAllies({
    page: currentPage,
    limit: itemsPerPage,
    search: search || undefined,
    type: filterType !== "Todos" ? filterType : undefined,
  });

  const createAllyMutation = useCreateAlly();
  const updateAllyMutation = useUpdateAlly();
  const deleteAllyMutation = useDeleteAlly();

  // Datos de la respuesta
  const allies = alliesResponse?.data || [];
  const totalPages = alliesResponse?.pagination?.totalPages || 1;
  const totalItems = alliesResponse?.pagination?.total || 0;

  // Handlers
  const handleCreate = (values: FormValues) => {
    createAllyMutation.mutate(values, {
      onSuccess: () => {
        setIsModalOpen(false);
      },
    });
  };

  const handleEdit = (values: FormValues) => {
    if (!editingItem) return;
    updateAllyMutation.mutate(
      { id: editingItem.id, data: values },
      {
        onSuccess: () => {
          setIsModalOpen(false);
          setEditingItem(null);
        },
      }
    );
  };

  const handleDelete = (id: string) => {
    if (confirm("¿Estás seguro de eliminar este negociante?")) {
      deleteAllyMutation.mutate(id);
    }
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item: TAlly) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleFilterChange = (filter: "Todos" | PartnerType) => {
    setFilterType(filter);
    setCurrentPage(1);
  };

  const getBadgeStyles = (tipo: string) => {
    switch (tipo) {
      case "Aliado Comercial":
        return "bg-blue-100 text-blue-600 border-none";
      case "Persona de Confianza":
        return "bg-purple-100 text-purple-600 border-none";
      case "Proveedor":
        return "bg-orange-100 text-orange-600 border-none";
      case "Cliente":
        return "bg-green-100 text-green-600 border-none";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="p-8 bg-fondo min-h-screen space-y-6">
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-titulos">Negociantes</h1>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-subtitulos" />
          <Input
            placeholder="Buscar aliado por nombre, ID o dirección..."
            className="pl-10 py-6 bg-fondo-cards border-border-custom focus-visible:ring-primary-blue"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                "Todos",
                "Aliados Comerciales",
                "Personas de Confianza",
                "Proveedores",
                "Clientes",
              ] as const
            ).map((filter) => {
              const logicFilter =
                filter === "Proveedores"
                  ? "Proveedor"
                  : filter === "Clientes"
                  ? "Cliente"
                  : filter === "Aliados Comerciales"
                  ? "Aliado Comercial"
                  : filter === "Personas de Confianza"
                  ? "Persona de Confianza"
                  : filter;

              return (
                <Button
                  key={filter}
                  variant={filterType === logicFilter ? "default" : "outline"}
                  className={`rounded-md py-4 px-8 ${
                    filterType === logicFilter
                      ? "bg-primary-blue hover:bg-primary-blue/80 text-white border-transparent"
                      : "bg-fondo-cards text-subtitulos border-border-custom hover:bg-fondo cursor-pointer"
                  }`}
                  onClick={() =>
                    handleFilterChange(logicFilter as "Todos" | PartnerType)
                  }
                >
                  {filter}
                </Button>
              );
            })}
          </div>

          <Button
            onClick={openCreateModal}
            className="bg-primary-blue hover:bg-primary-blue/80 text-white cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Agregar Nuevo
          </Button>
        </div>
      </div>

      <div className="bg-fondo-cards border rounded-lg shadow-md overflow-hidden">
        <Table>
          <TableHeader className="bg-fondo">
            <TableRow>
              <TableHead className="font-semibold text-xs text-subtitulos uppercase">
                Nombre
              </TableHead>
              <TableHead className="font-semibold text-xs text-subtitulos uppercase">
                Tipo
              </TableHead>
              <TableHead className="font-semibold text-xs text-subtitulos uppercase">
                Cédula/RIF
              </TableHead>
              <TableHead className="font-semibold text-xs text-subtitulos uppercase">
                Dirección
              </TableHead>
              <TableHead className="font-semibold text-xs text-subtitulos uppercase">
                Teléfono
              </TableHead>
              <TableHead className="font-semibold text-xs text-subtitulos uppercase">
                Email
              </TableHead>
              <TableHead className="font-semibold text-xs text-subtitulos uppercase text-center">
                Acciones
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-24 text-center text-subtitulos"
                >
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Cargando aliados...
                  </div>
                </TableCell>
              </TableRow>
            ) : isError ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-24 text-center text-red-500"
                >
                  Error al cargar los aliados. Por favor, intenta de nuevo.
                </TableCell>
              </TableRow>
            ) : allies.length > 0 ? (
              allies.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium py-4 text-titulos">
                    {item.nombre}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`font-normal whitespace-nowrap ${getBadgeStyles(
                        item.tipo
                      )}`}
                    >
                      {item.tipo}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-subtitulos text-sm">
                    {item.cedulaRif}
                  </TableCell>
                  <TableCell
                    className="text-subtitulos text-sm max-w-[200px] truncate"
                    title={item.direccion}
                  >
                    {item.direccion}
                  </TableCell>
                  <TableCell className="text-subtitulos text-sm whitespace-nowrap">
                    {item.telefono}
                  </TableCell>
                  <TableCell className="text-subtitulos text-sm">
                    {item.email}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-primary-blue hover:text-primary-blue hover:bg-primary-blue/10 cursor-pointer"
                        onClick={() => openEditModal(item)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-500 hover:bg-red-100 cursor-pointer"
                        onClick={() => handleDelete(item.id)}
                        disabled={deleteAllyMutation.isPending}
                      >
                        {deleteAllyMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-24 text-center text-subtitulos"
                >
                  No se encontraron resultados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-subtitulos">
          Mostrando <span className="font-bold">{allies.length}</span> de{" "}
          <span className="font-bold">{totalItems}</span> resultados.
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="border-border-custom text-primary-blue hover:text-primary-blue hover:bg-fondo cursor-pointer"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1 || isLoading}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <span className="text-sm font-medium">
              Página {currentPage} de {Math.max(1, totalPages)}
            </span>

            <Button
              variant="outline"
              size="icon"
              className="border-border-custom text-primary-blue hover:text-primary-blue hover:bg-fondo cursor-pointer"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={
                currentPage === totalPages || totalPages === 0 || isLoading
              }
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <PartnerModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSubmit={editingItem ? handleEdit : handleCreate}
        initialData={editingItem}
        isLoading={createAllyMutation.isPending || updateAllyMutation.isPending}
      />
    </div>
  );
}
