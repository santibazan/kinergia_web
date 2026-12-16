import { Route } from "react-router";
import { Routes } from "react-router";

import { LandingScreen } from "../Components/Screens/Landing/LandingScreen";
import { ContactoScreen } from "../Components/Screens/Contacto/ContactoScreen";
// import { NosotrosScreen } from "../Components/Screens/Nosotros/NosotrosScreen";
import { OilGasScreen } from "../Components/Screens/OilGas/OilGasScreen";
import { SolarScreen } from "../Components/Screens/Solar/SolarScreen";
import { ProductosScreen } from "../Components/Screens/Productos/ProductosScreen";
import { CalculadoraElectricaScreen } from "../Components/Screens/Solar/CalculadoraElectricaScreen";
import { CalculadoraSolarScreen } from "../Components/Screens/Solar/CalculadoraSolarScreen";
import { CalculadorasScreen } from "../Components/Screens/Calculadora/CalculadorasScreen";
import { PoliticaPrivacidadScreen } from "../Components/Screens/Legal/PoliticaPrivacidadScreen";


export const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingScreen />} />
      <Route path="/contacto" element={<ContactoScreen />} />
      {/* <Route path="/nosotros" element={<NosotrosScreen />} /> */}
      <Route path="/servicios/oilgas" element={<OilGasScreen />} />
      <Route path="/servicios/solar" element={<SolarScreen />} />
      <Route path="/productos" element={<ProductosScreen />} />
      <Route path="/calculadoras" element={<CalculadorasScreen />} />
      <Route path="/calculadora-electrica" element={<CalculadoraElectricaScreen />} />
      <Route path="/calculadora-termotanque" element={<CalculadoraSolarScreen />} />
      <Route path="/politica-privacidad" element={<PoliticaPrivacidadScreen />} />
    </Routes>
  );
};
