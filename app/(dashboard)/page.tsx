"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table";
import {
  Calendar,
  Download,
  CheckCircle2,
  Receipt,
  FileText,
  Package,
  ShoppingCart,
  TrendingUp,
  RefreshCw,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useDolarRates } from "@/lib/hooks/useDolarRates";

export const runtime = "edge";

export default function DashboardClient() {
  const { oficial, binance, isLoading, isError } = useDolarRates();

  return (
    <div className="px-8 py-6 bg-fondo">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold text-gray-900">
            Resumen de Ventas
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Select defaultValue="30">
            <SelectTrigger className="w-[190px] bg-white hover:bg-accent hover:cursor-pointer">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Últimos 30 días" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Últimos 7 días</SelectItem>
              <SelectItem value="30">Últimos 30 días</SelectItem>
              <SelectItem value="90">Últimos 90 días</SelectItem>
              <SelectItem value="365">Último año</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            className="bg-white hover:bg-accent hover:cursor-pointer"
          >
            <Download className="mr-2 h-4 w-4" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Stats Grid - First Row */}
      <div className="mb-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-subtitulos">
              Ventas Concretadas (mes)
            </CardTitle>
            <CheckCircle2 className="h-5 w-5 text-primary-blue" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-titulos">1,254</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-subtitulos">
              Saldo del mes
            </CardTitle>
            <Receipt className="h-5 w-5 text-primary-blue" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-titulos">$23,450.80</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-subtitulos">
              Gastos generales (mes)
            </CardTitle>
            <FileText className="h-5 w-5 text-primary-blue" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-titulos">$1,890.25</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-subtitulos">
              Productos vendidos (mes)
            </CardTitle>
            <ShoppingCart className="h-5 w-5 text-primary-blue" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-titulos">3,120</div>
          </CardContent>
        </Card>
      </div>

      {/* Stats Grid - Second Row */}
      <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-subtitulos">
              Productos en stock
            </CardTitle>
            <Package className="h-5 w-5 text-primary-blue" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-titulos">8,745</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-subtitulos">
              Productos agotados
            </CardTitle>
            <ShoppingCart className="h-5 w-5 text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-titulos">15</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-subtitulos">
              Tasa de BCV
            </CardTitle>
            <TrendingUp className="h-5 w-5 text-primary-blue" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-primary-blue" />
                <span className="text-sm text-subtitulos">Cargando...</span>
              </div>
            ) : isError ? (
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-500" />
                <span className="text-sm text-red-500">Error</span>
              </div>
            ) : (
              <div className="text-3xl font-bold text-titulos">
                {oficial.data?.promedio}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-subtitulos">
              Tasa de Binance
            </CardTitle>
            <RefreshCw className="h-5 w-5 text-primary-blue" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-primary-blue" />
                <span className="text-sm text-subtitulos">Cargando...</span>
              </div>
            ) : isError ? (
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-500" />
                <span className="text-sm text-red-500">Error</span>
              </div>
            ) : (
              <div className="text-3xl font-bold text-titulos">
                {binance.data?.promedio}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Sales Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold text-titulos">
            Ventas Recientes
          </CardTitle>
          <CardDescription className="text-subtitulos">
            Aquí están las últimas transacciones de tu tienda.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-subtitulos font-medium">
                  ID DE VENTA
                </TableHead>
                <TableHead className="text-subtitulos font-medium">
                  FECHA DE VENTA
                </TableHead>
                <TableHead className="text-subtitulos font-medium">
                  CLIENTE
                </TableHead>
                <TableHead className="text-right text-subtitulos font-medium">
                  TOTAL DE VENTA
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>#INV-12345</TableCell>
                <TableCell>2023-10-27</TableCell>
                <TableCell>Ana Pérez</TableCell>
                <TableCell className="text-right font-medium">
                  $299.97
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>#INV-12344</TableCell>
                <TableCell>2023-10-27</TableCell>
                <TableCell>Carlos Gómez</TableCell>
                <TableCell className="text-right font-medium">
                  $199.99
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>#INV-12343</TableCell>
                <TableCell>2023-10-26</TableCell>
                <TableCell>Luis Martínez</TableCell>
                <TableCell className="text-right font-medium">
                  $602.50
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>#INV-12343</TableCell>
                <TableCell>2023-10-26</TableCell>
                <TableCell>Luis Martínez</TableCell>
                <TableCell className="text-right font-medium">
                  $602.50
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>#INV-12343</TableCell>
                <TableCell>2023-10-26</TableCell>
                <TableCell>Luis Martínez</TableCell>
                <TableCell className="text-right font-medium">
                  $602.50
                </TableCell>
              </TableRow>
            </TableBody>
            <TableFooter>
              <TableRow className="bg-fondo-cards hover:bg-fondo-cards-hover">
                <TableCell colSpan={4}>
                  <div className="flex pt-2">
                    <a
                      href="#"
                      className="text-sm font-medium text-primary-blue hover:underline inline-flex items-center gap-2"
                    >
                      Ver Todas las Ventas
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </a>
                  </div>
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
