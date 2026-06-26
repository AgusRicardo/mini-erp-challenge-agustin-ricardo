import { useCallback, useEffect, useState } from "react";
import { Table, Button, Modal, Space } from "antd";
import { DeleteOutlined, CopyOutlined, FileDoneOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import toast from "react-hot-toast";
import { listarPresupuestos, eliminarPresupuesto, duplicarPresupuesto } from "../api/presupuestos";
import { facturarPresupuesto } from "../api/facturas";
import type { PresupuestoDto } from "../types";

export default function PresupuestosLista() {
  const [presupuestos, setPresupuestos] = useState<PresupuestoDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [facturando, setFacturando] = useState<number | null>(null);
  const [duplicando, setDuplicando] = useState<number | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listarPresupuestos();
      setPresupuestos(data);
    } catch {
      toast.error("Error al cargar presupuestos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function handleFacturar(id: number) {
    setFacturando(id);
    try {
      await facturarPresupuesto(id);
      toast.success("Presupuesto facturado con éxito");
      await cargar();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al facturar";
      toast.error(msg);
    } finally {
      setFacturando(null);
    }
  }

  async function handleDuplicar(id: number) {
    setDuplicando(id);
    try {
      await duplicarPresupuesto(id);
      toast.success("Presupuesto duplicado con éxito");
      await cargar();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al duplicar";
      toast.error(msg);
    } finally {
      setDuplicando(null);
    }
  }

  function handleEliminar(id: number) {
    Modal.confirm({
      title: "Eliminar presupuesto",
      content: "¿Está seguro? Esta acción no se puede deshacer.",
      okText: "Eliminar",
      okType: "danger",
      cancelText: "Cancelar",
      onOk: async () => {
        try {
          await eliminarPresupuesto(id);
          toast.success("Presupuesto eliminado");
          await cargar();
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Error al eliminar";
          toast.error(msg);
        }
      },
    });
  }

  const columns: ColumnsType<PresupuestoDto> = [
    { title: "Número", dataIndex: "numero", key: "numero" },
    {
      title: "Fecha",
      dataIndex: "fecha",
      key: "fecha",
      render: (fecha: string) => new Date(fecha).toLocaleDateString("es-AR"),
    },
    { title: "Cliente", dataIndex: "clienteRazonSocial", key: "clienteRazonSocial" },
    { title: "Estado", dataIndex: "estado", key: "estado" },
    {
      title: "Subtotal",
      dataIndex: "subtotal",
      key: "subtotal",
      render: (v: number) => `$${v.toFixed(2)}`,
    },
    {
      title: "IVA",
      dataIndex: "iva",
      key: "iva",
      render: (v: number) => `$${v.toFixed(2)}`,
    },
    {
      title: "Total",
      dataIndex: "total",
      key: "total",
      render: (v: number) => `$${v.toFixed(2)}`,
    },
    {
      title: "Acciones",
      key: "acciones",
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<FileDoneOutlined />}
            onClick={() => handleFacturar(record.id)}
            disabled={record.estado === "Facturado" || facturando === record.id}
            loading={facturando === record.id}
          >
            Facturar
          </Button>
          <Button
            size="small"
            icon={<CopyOutlined />}
            onClick={() => handleDuplicar(record.id)}
            loading={duplicando === record.id}
          >
            Duplicar
          </Button>
          <Button
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleEliminar(record.id)}
          >
            Eliminar
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h2>Presupuestos</h2>
      <Table
        dataSource={presupuestos}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={false}
      />
    </div>
  );
}
