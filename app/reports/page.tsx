"use client";

import { Calendar as CalendarIcon, DownloadIcon } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";

import {
  SALES_COMPARISON_DATA,
  GENERAL_BALANCE_DATA,
  ALLIES_BALANCE_DATA,
  GOALS_DATA,
} from "@/types";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function ReportsPage() {
  // Función helper para formatear moneda
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);

  return (
    <div className="p-8 bg-fondo min-h-screen space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h1 className="text-3xl font-bold text-titulos">Reporte Financiero</h1>

        <div className="flex gap-3">
          <Select defaultValue="30days">
            <SelectTrigger className="w-[180px] bg-fondo-cards cursor-pointer text-subtitulos hover:text-black hover:bg-neutral-100">
              <CalendarIcon className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Últimos 7 días</SelectItem>
              <SelectItem value="30days">Últimos 30 días</SelectItem>
              <SelectItem value="90days">Últimos 3 meses</SelectItem>
              <SelectItem value="year">Este año</SelectItem>
            </SelectContent>
          </Select>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="text-subtitulos font-normal hover:cursor-pointer "
              >
                Exportar
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="text-lg mb-4 font-medium">
                  ¿En qué formato quieres exportar el reporte?
                </AlertDialogTitle>

                <AlertDialogDescription className="text-base flex gap-2 mb-6">
                  <Button className="rounded-md bg-red-600/90 border-2 border-red-600 hover:cursor-pointer hover:bg-red-700">
                    <DownloadIcon />
                    PDF
                  </Button>
                  <Button className="rounded-md bg-green-600/90 border-2 border-green-600 hover:cursor-pointer hover:bg-green-700">
                    <DownloadIcon />
                    EXCEL
                  </Button>
                </AlertDialogDescription>

                <AlertDialogCancel className="hover:cursor-pointer">
                  Cerrar
                </AlertDialogCancel>
              </AlertDialogHeader>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-titulos">
            Ventas comparativas por año
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={SALES_COMPARISON_DATA}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e5e7eb"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                  tickFormatter={(value) => `${value / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    borderRadius: "8px",
                    border: "1px solid #e5e7eb",
                  }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Legend verticalAlign="top" height={36} iconType="rect" />
                <Line
                  type="monotone"
                  dataKey="sales2023"
                  name="2023 Ventas"
                  stroke="#3b82f6" // Blue
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="sales2024"
                  name="2024 Ventas"
                  stroke="#4ade80" // Green
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-titulos">
            Objetivos de beneficio
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-subtitulos mb-1">
                <span>Objetivo semanal</span>
              </div>
              <div className="flex items-end gap-1 mb-2">
                <span className="text-xl font-bold text-titulos">
                  {formatCurrency(GOALS_DATA.weekly.current)}
                </span>
                <span className="text-subtitulos text-sm mb-1">
                  / {formatCurrency(GOALS_DATA.weekly.target)}
                </span>
                <span className="ml-auto text-sm font-medium text-green-500">
                  {GOALS_DATA.weekly.percentage}%
                </span>
              </div>
              <div className="relative">
                <Progress
                  value={GOALS_DATA.weekly.percentage}
                  className="h-2 bg-fondo"
                />
                <div
                  className="absolute top-0 left-0 h-2 bg-green-500 transition-all"
                  style={{ width: `${GOALS_DATA.weekly.percentage}%` }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm text-subtitulos mb-1">
                <span>Objetivo mensual</span>
              </div>
              <div className="flex items-end gap-1 mb-2">
                <span className="text-xl font-bold text-titulos">
                  {formatCurrency(GOALS_DATA.monthly.current)}
                </span>
                <span className="text-subtitulos text-sm mb-1">
                  / {formatCurrency(GOALS_DATA.monthly.target)}
                </span>
                <span className="ml-auto text-sm font-medium text-primary-blue">
                  {GOALS_DATA.monthly.percentage}%
                </span>
              </div>
              <div className="relative">
                <Progress
                  value={GOALS_DATA.monthly.percentage}
                  className="h-2 bg-fondo"
                />
                <div
                  className="absolute top-0 left-0 h-2 bg-blue-600 transition-all"
                  style={{ width: `${GOALS_DATA.monthly.percentage}%` }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm text-subtitulos mb-1">
                <span>Objetivo anual</span>
              </div>
              <div className="flex items-end gap-1 mb-2">
                <span className="text-xl font-bold text-titulos">
                  {formatCurrency(GOALS_DATA.annual.current)}
                </span>
                <span className="text-subtitulos text-sm mb-1">
                  / {formatCurrency(GOALS_DATA.annual.target)}
                </span>
                <span className="ml-auto text-sm font-medium text-yellow-500">
                  {GOALS_DATA.annual.percentage}%
                </span>
              </div>
              <div className="relative">
                <Progress
                  value={GOALS_DATA.annual.percentage}
                  className="h-2 bg-fondo"
                />
                <div
                  className="absolute top-0 left-0 h-2 bg-yellow-500 transition-all"
                  style={{ width: `${GOALS_DATA.annual.percentage}%` }}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-titulos">
              Saldo general y ventas (Mensual)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={GENERAL_BALANCE_DATA}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  barSize={20}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e5e7eb"
                  />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#6b7280", fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#6b7280", fontSize: 12 }}
                    tickFormatter={(value) => `${value / 1000}k`}
                  />
                  <Tooltip
                    cursor={{ fill: "transparent" }}
                    contentStyle={{
                      backgroundColor: "#fff",
                      borderRadius: "8px",
                      border: "1px solid #e5e7eb",
                    }}
                  />
                  <Legend verticalAlign="top" iconType="rect" />
                  <Bar
                    dataKey="balance"
                    name="Saldo"
                    fill="#3b82f6"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="sales"
                    name="Ventas"
                    fill="#a78bfa"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-titulos">
              Saldo y ventas de aliados comerciales (Mensual)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={ALLIES_BALANCE_DATA}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  barSize={20}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e5e7eb"
                  />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#6b7280", fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#6b7280", fontSize: 12 }}
                    tickFormatter={(value) => `${value / 1000}k`}
                  />
                  <Tooltip
                    cursor={{ fill: "transparent" }}
                    contentStyle={{
                      backgroundColor: "#fff",
                      borderRadius: "8px",
                      border: "1px solid #e5e7eb",
                    }}
                  />
                  <Legend verticalAlign="top" iconType="rect" />
                  <Bar
                    dataKey="balance"
                    name="Saldo"
                    fill="#facc15"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="sales"
                    name="Ventas"
                    fill="#fb923c"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
