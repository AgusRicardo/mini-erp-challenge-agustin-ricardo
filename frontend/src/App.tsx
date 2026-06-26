import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Layout from "./components/Layout";
import PresupuestosLista from "./pages/PresupuestosLista";
import PresupuestoNuevo from "./pages/PresupuestoNuevo";

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="bottom-left" />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<PresupuestosLista />} />
          <Route path="/nuevo" element={<PresupuestoNuevo />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
