import { Layout as AntLayout, Menu } from "antd";
import { Link, Outlet, useLocation } from "react-router-dom";
import { FileTextOutlined, PlusCircleOutlined, BarChartOutlined } from "@ant-design/icons";

const { Header, Content, Footer } = AntLayout;

const menuItems = [
  {
    key: "/",
    icon: <FileTextOutlined />,
    label: <Link to="/">Presupuestos</Link>,
  },
  {
    key: "/nuevo",
    icon: <PlusCircleOutlined />,
    label: <Link to="/nuevo">Nuevo Presupuesto</Link>,
  },
  {
    key: "/reportes/top-articulos",
    icon: <BarChartOutlined />,
    label: <Link to="/reportes/top-articulos">Reporte Top</Link>,
  },
];

export default function Layout() {
  const location = useLocation();

  return (
    <AntLayout style={{ minHeight: "100vh" }}>
      <Header style={{ display: "flex", alignItems: "center" }}>
        <div
          style={{
            color: "#fff",
            fontSize: 18,
            fontWeight: "bold",
            marginRight: 24,
            whiteSpace: "nowrap",
          }}
        >
          Mini ERP
        </div>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[location.pathname]}
          items={menuItems}
          style={{ flex: 1, minWidth: 0 }}
        />
      </Header>
      <Content style={{ padding: 24, maxWidth: 1200, width: "100%", margin: "0 auto" }}>
        <Outlet />
      </Content>
      <Footer style={{ textAlign: "center" }}>
        Mini ERP - SurisCode Challenger - Agustin Ricardo
      </Footer>
    </AntLayout>
  );
}
