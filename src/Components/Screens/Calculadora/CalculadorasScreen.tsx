import { CalculadorasUI } from "../../UI/Calculadora/CalculadorasUI";
import FooterUI from "../../UI/Footer/FooterUI";

import NavbarUI from "../../UI/Header/NavbarUI";

export const CalculadorasScreen = () => {
  return (
    <>
      <NavbarUI />
      <CalculadorasUI />
      <FooterUI/>
    </>
  );
};
