import { useState } from "react";
import styles from "./Contacto.module.css";
import { enviarConsulta } from "../Calculadora/leads";

interface FormState {
  name: string;
  email: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

type Estado = "idle" | "enviando" | "ok" | "error";

const WHATSAPP = "https://wa.me/5491126314831";
const EMAIL = "aldo.sarelli@kinergiasas.com";

const INFO_ITEMS = [
  {
    label: "Email",
    value: EMAIL,
    href: `mailto:${EMAIL}`,
    icon: (
      <svg fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
        />
      </svg>
    ),
  },
  {
    label: "Teléfono",
    value: "+54 11 2631-4831",
    href: "tel:+5491126314831",
    icon: (
      <svg fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
        />
      </svg>
    ),
  },
  {
    label: "Ubicación",
    value: "Buenos Aires, Argentina",
    href: null,
    icon: (
      <svg fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
        />
      </svg>
    ),
  },
];

const SOCIALS = [
  {
    title: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61577419451943&locale=es_LA",
    path: "M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z",
  },
  {
    title: "Instagram",
    href: "https://www.instagram.com/kinergia.solar/",
    path: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z",
  },
  {
    title: "LinkedIn",
    href: "https://www.linkedin.com/company/kinergia/",
    path: "M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z M4 6a2 2 0 100-4 2 2 0 000 4z",
  },
  {
    title: "WhatsApp",
    href: WHATSAPP,
    path: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z M12 0C5.373 0 0 5.373 0 12c0 2.136.558 4.139 1.535 5.874L.057 23.882a.75.75 0 00.981.904l6.184-1.981A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.725 9.725 0 01-4.952-1.355l-.355-.21-3.676 1.177 1.149-3.585-.23-.368A9.712 9.712 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z",
  },
];

export default function ContactoUI() {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [estado, setEstado] = useState<Estado>("idle");

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.name.trim()) newErrors.name = "El nombre es requerido";
    if (!form.email.trim()) newErrors.email = "El email es requerido";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = "Email inválido";
    if (!form.message.trim()) newErrors.message = "El mensaje es requerido";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setEstado("enviando");

    const ok = await enviarConsulta({
      nombre: form.name.trim(),
      email: form.email.trim(),
      mensaje: form.message.trim(),
    });

    if (ok) {
      setEstado("ok");
      setForm({ name: "", email: "", message: "" });
    } else {
      // No limpiamos el formulario: lo que escribió la persona no se pierde.
      setEstado("error");
    }
  };

  const handleChange = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (estado === "error") setEstado("idle");
  };

  return (
    <div className={styles.page}>
      <div className={styles.wrapper}>
        <div className={styles.inner}>
          {/* ── Izquierda: información ── */}
          <div className={styles.left}>
            <p className={styles.eyebrow}>Contacto</p>
            <h1 className={styles.title}>
              Hablemos de
              <br />
              energía <span className={styles.accent}>solar</span>
            </h1>
            <p className={styles.desc}>
              Contanos sobre tu proyecto y te ayudamos a diseñar la solución
              que mejor se adapte a tu consumo, tu espacio y tu presupuesto.
            </p>

            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.waBtn}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z M12 0C5.373 0 0 5.373 0 12c0 2.136.558 4.139 1.535 5.874L.057 23.882a.75.75 0 00.981.904l6.184-1.981A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.725 9.725 0 01-4.952-1.355l-.355-.21-3.676 1.177 1.149-3.585-.23-.368A9.712 9.712 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z"
                />
              </svg>
              Escribinos por WhatsApp
            </a>

            <div className={styles.infoItems}>
              {INFO_ITEMS.map(({ label, value, href, icon }) => {
                const contenido = (
                  <>
                    <span className={styles.infoIcon}>{icon}</span>
                    <span className={styles.infoTexts}>
                      <span className={styles.infoLabel}>{label}</span>
                      <span className={styles.infoValue}>{value}</span>
                    </span>
                  </>
                );

                return href ? (
                  <a key={label} href={href} className={styles.infoItem}>
                    {contenido}
                  </a>
                ) : (
                  <div key={label} className={styles.infoItem}>
                    {contenido}
                  </div>
                );
              })}
            </div>

            <div className={styles.socialRow}>
              {SOCIALS.map((social) => (
                <a
                  key={social.title}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialBtn}
                  title={social.title}
                  aria-label={social.title}
                >
                  <svg fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path fillRule="evenodd" d={social.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* ── Derecha: formulario ── */}
          <div className={styles.card}>
            {estado === "ok" ? (
              <div className={styles.successState}>
                <div className={styles.successIcon}>
                  <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </div>
                <p className={styles.successTitle}>Mensaje enviado</p>
                <p className={styles.successText}>
                  Te respondemos a la brevedad. Si preferís una respuesta más
                  rápida, escribinos por WhatsApp.
                </p>
                <a
                  href={WHATSAPP}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.successWa}
                >
                  Ir a WhatsApp
                </a>
                <button
                  className={styles.resetBtn}
                  onClick={() => setEstado("idle")}
                >
                  Enviar otro mensaje
                </button>
              </div>
            ) : (
              <>
                <p className={styles.cardTitle}>Escribinos</p>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="c-name">
                    Nombre
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    className={`${styles.input} ${errors.name ? styles.inputError : ""}`}
                    placeholder="Juan García"
                    value={form.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                  />
                  {errors.name && <span className={styles.error}>{errors.name}</span>}
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="c-email">
                    Email
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    className={`${styles.input} ${errors.email ? styles.inputError : ""}`}
                    placeholder="juan@empresa.com"
                    value={form.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                  />
                  {errors.email && <span className={styles.error}>{errors.email}</span>}
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="c-message">
                    Mensaje
                  </label>
                  <textarea
                    id="c-message"
                    className={`${styles.textarea} ${errors.message ? styles.inputError : ""}`}
                    placeholder="Contanos sobre tu proyecto: tipo de instalación, consumo aproximado, ubicación..."
                    value={form.message}
                    onChange={(e) => handleChange("message", e.target.value)}
                  />
                  {errors.message && <span className={styles.error}>{errors.message}</span>}
                </div>

                <button
                  className={styles.btn}
                  onClick={handleSubmit}
                  disabled={estado === "enviando"}
                >
                  {estado === "enviando" ? "Enviando..." : "Enviar mensaje →"}
                </button>

                {estado === "error" ? (
                  <div className={styles.errorBox}>
                    <p className={styles.errorBoxTitle}>
                      No pudimos enviar tu mensaje
                    </p>
                    <p className={styles.errorBoxText}>
                      Tu texto sigue acá, no se perdió. Podés reintentar, o
                      escribirnos directo por{" "}
                      <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">
                        WhatsApp
                      </a>{" "}
                      o a{" "}
                      <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                    </p>
                  </div>
                ) : (
                  <p className={styles.privacy}>
                    No compartimos tus datos. Solo los usamos para responderte.
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}