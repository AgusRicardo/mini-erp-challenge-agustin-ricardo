import { useState } from "react";
import { DatePicker, InputNumber, Table, Button } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { Dayjs } from "dayjs";
import toast from "react-hot-toast";
import { topArticulos } from "../api/reportes";
import type { TopArticuloDto } from "../types";

export default function ReporteTopArticulos() {
  const [top, setTop] = useState(10);
  const [fechas, setFechas] = useState<[Dayjs | null, Dayjs | null]>([null, null]);
  const [resultados, setResultados] = useState<TopArticuloDto[] | null>(null);
  const [cargando, setCargando] = useState(false);

  async function handleBuscar() {
    const [desde, hasta] = fechas;
    if (desde && hasta && desde.isAfter(hasta)) {
      toast.error("La fecha 'desde' debe ser anterior a 'hasta'");
      return;
    }

    setCargando(true);
    try {
      const data = await topArticulos(
        top,
        desde?.format("YYYY-MM-DD") || undefined,
        hasta?.format("YYYY-MM-DD") || undefined,
      );
      setResultados(data);
    } catch {
      toast.error("Error al generar el reporte");
    } finally {
      setCargando(false);
    }
  }

  const columns: ColumnsType<TopArticuloDto> = [
    {
      title: "#",
      key: "index",
      render: (_, __, i) => i + 1,
    },
    { title: "Código", dataIndex: "codigo", key: "codigo" },
    { title: "Descripción", dataIndex: "descripcion", key: "descripcion" },
    { title: "Cantidad Vendida", dataIndex: "cantidadTotal", key: "cantidadTotal" },
    {
      title: "Monto Facturado",
      dataIndex: "montoFacturado",
      key: "montoFacturado",
      render: (v: number) => `$${v.toFixed(2)}`,
    },
  ];

  return (
    <div>
      <h2>Reporte: Top Artículos Facturados</h2>

      <div
        style={{
          marginBottom: 16,
          display: "flex",
          gap: 12,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <span>Top:</span>
        <InputNumber
          min={1}
          value={top}
          onChange={(v) => v !== null && setTop(v)}
          style={{ width: 80 }}
        />
        <span>Período:</span>
        <DatePicker.RangePicker
          value={fechas}
          onChange={(dates) => setFechas(dates || [null, null])}
        />
        <Button type="primary" onClick={handleBuscar} loading={cargando}>
          {cargando ? "Buscando..." : "Buscar"}
        </Button>
      </div>

      {resultados && resultados.length > 0 && (
        <Table
          dataSource={resultados}
          columns={columns}
          rowKey="articuloId"
          pagination={false}
        />
      )}

      {resultados && resultados.length === 0 && (
        <p>No se encontraron resultados para el período seleccionado.</p>
      )}
    </div>
  );
}
