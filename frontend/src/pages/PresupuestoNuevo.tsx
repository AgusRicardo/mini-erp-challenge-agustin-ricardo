import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Select, InputNumber, Table, Button } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import toast from "react-hot-toast";
import { listarClientes } from "../api/clientes";
import { buscarArticulos } from "../api/articulos";
import { crearPresupuesto } from "../api/presupuestos";
import type { ClienteDto, ArticuloDto } from "../types";
import { CalculadoraPresupuesto } from "../utils/CalculadoraPresupuesto";

interface ItemForm {
  articuloId: number;
  codigo: string;
  descripcion: string;
  cantidad: number;
  precioUnitario: number;
  descuentoPct: number;
  alicuotaIva: number;
}

export default function PresupuestoNuevo() {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState<ClienteDto[]>([]);
  const [cargandoClientes, setCargandoClientes] = useState(true);
  const [clienteId, setClienteId] = useState<number | undefined>(undefined);
  const [validezDias, setValidezDias] = useState(15);
  const [items, setItems] = useState<ItemForm[]>([]);
  const [resultados, setResultados] = useState<ArticuloDto[]>([]);
  const [searching, setSearching] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [selectKey, setSelectKey] = useState(0);
  const searchRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    listarClientes()
      .then(setClientes)
      .catch(() => toast.error("Error al cargar clientes"))
      .finally(() => setCargandoClientes(false));
  }, []);

  useEffect(() => {
    return () => {
      if (searchRef.current) clearTimeout(searchRef.current);
    };
  }, []);

  function handleSearch(value: string) {
    if (searchRef.current) clearTimeout(searchRef.current);
    setResultados([]);

    if (!value.trim()) return;

    searchRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const data = await buscarArticulos(value);
        setResultados(data);
      } catch {
        toast.error("Error al buscar artículos");
      } finally {
        setSearching(false);
      }
    }, 300);
  }

  function agregarItem(art: ArticuloDto) {
    setItems((prev) => [
      ...prev,
      {
        articuloId: art.id,
        codigo: art.codigo,
        descripcion: art.descripcion,
        cantidad: 1,
        precioUnitario: art.precioUnitario,
        descuentoPct: 0,
        alicuotaIva: art.alicuotaIva,
      },
    ]);
  }

  function quitarItem(articuloId: number) {
    setItems((prev) => prev.filter((i) => i.articuloId !== articuloId));
  }

  function actualizarItem(
    articuloId: number,
    campo: "cantidad" | "descuentoPct",
    valor: number | null,
  ) {
    if (valor === null) return;
    setItems((prev) =>
      prev.map((i) =>
        i.articuloId === articuloId ? { ...i, [campo]: valor } : i,
      ),
    );
  }

  const totales = CalculadoraPresupuesto.calcularTotales(
    items.map((i) => ({
      cantidad: i.cantidad,
      precioUnitario: i.precioUnitario,
      descuentoPct: i.descuentoPct,
      alicuotaIva: i.alicuotaIva,
    })),
  );

  async function handleSubmit() {
    if (!clienteId || clienteId <= 0) {
      toast.error("Debe seleccionar un cliente.");
      return;
    }
    if (items.length === 0) {
      toast.error("Debe agregar al menos un artículo.");
      return;
    }

    setEnviando(true);
    try {
      await crearPresupuesto({
        clienteId,
        validezDias,
        items: items.map((i) => ({
          articuloId: i.articuloId,
          cantidad: i.cantidad,
          descuentoPct: i.descuentoPct,
        })),
      });
      toast.success("Presupuesto creado con éxito");
      navigate("/");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al crear";
      toast.error(msg);
    } finally {
      setEnviando(false);
    }
  }

  const itemColumns: ColumnsType<ItemForm> = [
    { title: "Código", dataIndex: "codigo", key: "codigo" },
    { title: "Descripción", dataIndex: "descripcion", key: "descripcion" },
    {
      title: "Cantidad",
      key: "cantidad",
      width: 100,
      render: (_, record) => (
        <InputNumber
          min={1}
          value={record.cantidad}
          onChange={(v) => actualizarItem(record.articuloId, "cantidad", v)}
        />
      ),
    },
    {
      title: "Precio Unit.",
      key: "precioUnitario",
      render: (_, record) => `$${record.precioUnitario.toFixed(2)}`,
    },
    {
      title: "Dto. %",
      key: "descuentoPct",
      width: 100,
      render: (_, record) => (
        <InputNumber
          min={0}
          max={100}
          value={record.descuentoPct}
          onChange={(v) => actualizarItem(record.articuloId, "descuentoPct", v)}
        />
      ),
    },
    {
      title: "IVA %",
      key: "alicuotaIva",
      render: (_, record) => `${record.alicuotaIva}%`,
    },
    {
      title: "Subtotal",
      key: "subtotal",
      render: (_, record) =>
        `$${CalculadoraPresupuesto.calcularLinea(
          record.cantidad,
          record.precioUnitario,
          record.descuentoPct,
          record.alicuotaIva,
        ).subtotalLinea.toFixed(2)}`,
    },
    {
      title: "",
      key: "accion",
      width: 60,
      render: (_, record) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => quitarItem(record.articuloId)}
        />
      ),
    },
  ];

  return (
    <div>
      <h2>Nuevo Presupuesto</h2>

      <div style={{ marginBottom: 16 }}>
        <label style={{ marginRight: 8 }}>Cliente:</label>
        <Select
          showSearch={{
            filterOption: (input, option) =>
              (option?.label as string)?.toLowerCase().includes(input.toLowerCase()),
          }}
          placeholder="Seleccionar cliente..."
          loading={cargandoClientes}
          value={clienteId}
          onChange={setClienteId}
          options={clientes.map((c) => ({
            value: c.id,
            label: c.razonSocial,
          }))}
          style={{ minWidth: 300 }}
        />
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ marginRight: 8 }}>Validez (días):</label>
        <InputNumber
          min={1}
          value={validezDias}
          onChange={(v) => v !== null && setValidezDias(v)}
        />
      </div>

      <fieldset style={{ marginBottom: 16, padding: 12 }}>
        <legend>Artículos</legend>

        <div style={{ marginBottom: 12 }}>
          <Select
            key={selectKey}
            showSearch={{
              onSearch: handleSearch,
              filterOption: false,
            }}
            placeholder="Buscar por código o descripción..."
            loading={searching}
            notFoundContent={
              resultados.length === 0 && searching ? "Buscando..." : null
            }
            options={resultados.map((a) => ({
              value: a.id,
              label: `${a.codigo} - ${a.descripcion} ($${a.precioUnitario.toFixed(2)}, stock: ${a.stockActual})`,
            }))}
            onSelect={(value) => {
              const art = resultados.find((a) => a.id === value);
              if (!art) return;
              if (items.some((i) => i.articuloId === art.id)) {
                toast.error("Artículo ya agregado");
              } else {
                agregarItem(art);
              }
              setResultados([]);
              setSelectKey((k) => k + 1);
            }}
            style={{ width: 500 }}
          />
        </div>

        {items.length > 0 && (
          <Table
            dataSource={items}
            columns={itemColumns}
            rowKey="articuloId"
            pagination={false}
            size="small"
          />
        )}

        <div
          style={{
            marginTop: 12,
            textAlign: "right",
            fontSize: 16,
          }}
        >
          <div>
            <strong>Subtotal:</strong> ${totales.subtotal.toFixed(2)}
          </div>
          <div>
            <strong>IVA:</strong> ${totales.iva.toFixed(2)}
          </div>
          <div>
            <strong>Total:</strong> ${totales.total.toFixed(2)}
          </div>
        </div>
      </fieldset>

      <Button type="primary" onClick={handleSubmit} loading={enviando}>
        {enviando ? "Creando..." : "Crear Presupuesto"}
      </Button>
    </div>
  );
}
