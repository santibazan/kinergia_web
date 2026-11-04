import { useSearchParams } from "react-router";
import styles from "./Calculadoras.module.css";
import { CalculadoraElectricaUI } from "./CalculadoraElectricaUI";
import { CalculadoraTermotanqueUI } from "./CalculadoraTermotanqueUI";

type Calc = "electrica" | "termotanque";

const ICONO_ELECTRICA = (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polygon points="13 2 3 14 10 14 9 22 19 10 12 10 13 2" />
  </svg>
);

const ICONO_TERMOTANQUE = (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
  </svg>
);

const TABS: { id: Calc; label: string; icono: React.ReactNode }[] = [
  { id: "electrica", label: "Eléctrica", icono: ICONO_ELECTRICA },
  { id: "termotanque", label: "Termotanque solar", icono: ICONO_TERMOTANQUE },
];

const esCalc = (v: string | null): v is Calc =>
  v === "electrica" || v === "termotanque";

export const CalculadorasUI: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // El tipo viaja en la URL (?tipo=termotanque) para poder compartir el link
  // y para que las tarjetas del home entren directo a la calculadora que toca.
  const tipoParam = searchParams.get("tipo");
  const activa: Calc = esCalc(tipoParam) ? tipoParam : "electrica";

  const cambiar = (tipo: Calc) => {
    // replace: true para no llenar el historial con cada cambio de pestaña
    setSearchParams({ tipo }, { replace: true });
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <p className={styles.eyebrow}>Calculadoras</p>
        <p className={styles.intro}>
          Estimá el sistema que necesitás y el ahorro que podés obtener. Elegí
          qué querés calcular.
        </p>

        <div className={styles.tabs} role="group" aria-label="Tipo de calculadora">
          {TABS.map((t) => {
            const activo = activa === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => cambiar(t.id)}
                aria-pressed={activo}
                className={`${styles.tab} ${
                  activo
                    ? t.id === "termotanque"
                      ? `${styles.tabActive} ${styles.tabActiveSolar}`
                      : styles.tabActive
                    : ""
                }`}
              >
                <span className={styles.tabIcon}>{t.icono}</span>
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {activa === "electrica" ? (
        <CalculadoraElectricaUI />
      ) : (
        <CalculadoraTermotanqueUI />
      )}
    </div>
  );
};