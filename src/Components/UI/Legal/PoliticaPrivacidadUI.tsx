import { Link } from "react-router";
import styles from "./PoliticaPrivacidad.module.css";

/* ─────────────────────────────────────────────────────────────
   ⬇️ COMPLETAR ANTES DE PUBLICAR. Estos datos se los tiene que
      pasar Aldo; sin ellos la política no identifica al
      responsable, que es el primer requisito de la ley.
   ───────────────────────────────────────────────────────────── */
const RAZON_SOCIAL = "Kinergia S.A.S.";
const CUIT = "COMPLETAR — CUIT";
const DOMICILIO = "COMPLETAR — domicilio legal";
const EMAIL = "contacto@kinergiasas.com";
const ULTIMA_ACTUALIZACION = "16 de diciembre de 2026";

export const PoliticaPrivacidadUI = () => {
  return (
    <main className={styles.pagina}>
      <header className={styles.encabezado}>
        <p className={styles.volver}>
          <Link to="/" className={styles.volverLink}>
            ← Volver al inicio
          </Link>
        </p>
        <h1 className={styles.titulo}>Política de privacidad</h1>
        <p className={styles.fecha}>
          Última actualización: {ULTIMA_ACTUALIZACION}
        </p>
      </header>

      <div className={styles.contenido}>
        <p className={styles.intro}>
          Esta política explica qué datos personales recopila este sitio, para
          qué se usan, con quién se comparten y qué podés hacer al respecto.
          Está escrita para que se entienda: si algo no te queda claro,
          escribinos a <a href={"mailto:" + EMAIL}>{EMAIL}</a>.
        </p>

        <section className={styles.seccion}>
          <h2>1. Quién es responsable de tus datos</h2>
          <p>
            El responsable del tratamiento es <strong>{RAZON_SOCIAL}</strong>,
            CUIT {CUIT}, con domicilio en {DOMICILIO}, República Argentina.
          </p>
          <p>
            Para cualquier consulta sobre tus datos personales, el canal es{" "}
            <a href={"mailto:" + EMAIL}>{EMAIL}</a>.
          </p>
        </section>

        <section className={styles.seccion}>
          <h2>2. Qué datos recopilamos</h2>

          <h3>Los que nos entregás vos</h3>
          <p>
            Cuando completás alguna de nuestras calculadoras solares te pedimos:
          </p>
          <ul>
            <li>Nombre</li>
            <li>Número de WhatsApp</li>
            <li>Tipo de instalación (residencial, comercial o industrial)</li>
            <li>
              Datos de consumo energético: kWh consumidos e importe de tu
              factura
            </li>
          </ul>
          <p>
            Si elegís subir una <strong>foto o PDF de tu factura de luz</strong>{" "}
            para que la calculadora se complete sola, la imagen se envía a un
            servicio de inteligencia artificial que lee solamente el importe
            total, el consumo en kWh, los días del período y el nombre de la
            distribuidora. La factura puede mostrar también tu nombre, tu
            domicilio y tu número de cliente: esos datos no se extraen, y
            nosotros no guardamos la imagen. Subir la factura es opcional;
            podés cargar los números a mano.
          </p>
          <p>Cuando usás el formulario de contacto te pedimos:</p>
          <ul>
            <li>Nombre</li>
            <li>Correo electrónico</li>
            <li>El mensaje que escribas</li>
          </ul>
          <p className={styles.nota}>
            No pedimos datos sensibles, ni documentos de identidad, ni
            información bancaria. Si nos los enviás por tu cuenta dentro de un
            mensaje libre, te pedimos que no lo hagas.
          </p>

          <h3>Los que se recopilan automáticamente</h3>
          <p>Cuando navegás el sitio se registran:</p>
          <ul>
            <li>
              <strong>Origen de tu visita:</strong> si llegaste desde un
              anuncio, una publicación o un enlace, y cuál. Esto incluye los
              parámetros de campaña de la dirección web y el identificador de
              clic que agregan Meta o Google a sus enlaces.
            </li>
            <li>
              <strong>Datos técnicos de navegación:</strong> páginas visitadas,
              fecha y hora, tipo de dispositivo, resolución de pantalla y
              dirección IP.
            </li>
          </ul>
        </section>

        <section className={styles.seccion}>
          <h2>3. Para qué usamos tus datos</h2>
          <ul>
            <li>
              <strong>Responder tu consulta y elaborar un presupuesto.</strong>{" "}
              Es el motivo principal: si dejaste tus datos en una calculadora,
              es para que te contactemos.
            </li>
            <li>
              <strong>Medir y mejorar nuestra publicidad.</strong> Para saber
              qué anuncios funcionan y cuáles no, y no gastar en los que no
              sirven.
            </li>
            <li>
              <strong>Mejorar el sitio</strong> entendiendo qué secciones se
              usan.
            </li>
          </ul>
          <p>
            No vendemos tus datos. No los cedemos a terceros para que te
            ofrezcan productos ajenos a {RAZON_SOCIAL}.
          </p>
          <p>
            La base legal es tu <strong>consentimiento</strong>, que das al
            enviar el formulario. Completar las calculadoras es voluntario:
            podés usar el sitio sin dejar ningún dato.
          </p>
        </section>

        <section className={styles.seccion}>
          <h2>4. Con quién se comparten</h2>
          <p>
            No publicamos tus datos. Sí usamos proveedores que los procesan por
            nuestra cuenta para que el sitio funcione:
          </p>
          <ul>
            <li>
              <strong>Google LLC.</strong> Los datos de los formularios se
              guardan en una planilla de Google y se nos avisa por correo
              electrónico de Gmail.
            </li>
            <li>
              <strong>Meta Platforms, Inc.</strong> El sitio tiene instalado el
              píxel de Meta, que informa a Meta qué páginas visitaste y si
              completaste una calculadora. Sirve para medir nuestros anuncios en
              Instagram y Facebook.
            </li>
            <li>
              <strong>Vercel Inc.</strong> Es la empresa donde está alojado el
              sitio.
            </li>
            <li>
              <strong>Anthropic, PBC.</strong> Si subís una foto o PDF de tu
              factura, su servicio de inteligencia artificial (Claude) la
              procesa para leer los números de consumo e importe.
            </li>
          </ul>
          <p>
            También podemos divulgar información si una autoridad judicial o
            administrativa competente lo requiere.
          </p>
        </section>

        <section className={styles.seccion}>
          <h2>5. Transferencia internacional</h2>
          <p>
            Los proveedores mencionados tienen sus servidores fuera de la
            República Argentina, principalmente en los Estados Unidos. Al usar
            este sitio, tus datos se transfieren a esos servidores. Trabajamos
            únicamente con proveedores que ofrecen garantías contractuales de
            protección de datos.
          </p>
        </section>

        <section className={styles.seccion}>
          <h2>6. Cookies y tecnologías de seguimiento</h2>
          <p>Este sitio usa dos cosas que conviene que conozcas:</p>
          <ul>
            <li>
              <strong>Cookie del píxel de Meta.</strong> Meta deja en tu
              navegador un identificador que permite reconocerlo en visitas
              posteriores. Con eso, Meta puede mostrarte nuestros anuncios más
              adelante y atribuir una consulta al anuncio que la originó. No
              contiene tu nombre.
            </li>
            <li>
              <strong>Almacenamiento de sesión del navegador.</strong>{" "}
              Guardamos de dónde viniste mientras dura tu visita, para poder
              adjuntarlo a tu consulta si decidís dejarnos tus datos. Se borra
              al cerrar la pestaña.
            </li>
          </ul>
          <p>
            Podés bloquear o eliminar las cookies desde la configuración de tu
            navegador, y desactivar la publicidad personalizada desde la
            configuración de tu cuenta de Facebook o Instagram. El sitio sigue
            funcionando igual si lo hacés.
          </p>
        </section>

        <section className={styles.seccion}>
          <h2>7. Cuánto tiempo los conservamos</h2>
          <p>
            Conservamos los datos de las consultas mientras sean necesarios para
            atenderte y durante el tiempo que exijan las obligaciones legales y
            comerciales aplicables. Si querés que los eliminemos antes,
            escribinos y lo hacemos.
          </p>
        </section>

        <section className={styles.seccion}>
          <h2>8. Tus derechos</h2>
          <p>
            Tenés derecho a <strong>acceder</strong> a tus datos personales,{" "}
            <strong>rectificarlos</strong> si son incorrectos,{" "}
            <strong>actualizarlos</strong> y pedir su{" "}
            <strong>supresión</strong>.
          </p>
          <p>
            Para ejercerlos escribinos a{" "}
            <a href={"mailto:" + EMAIL}>{EMAIL}</a> indicando qué necesitás.
            Respondemos los pedidos de acceso dentro de los diez días corridos
            de recibidos, y los de rectificación o supresión dentro de los cinco
            días hábiles, conforme la Ley N.º 25.326.
          </p>

          <div className={styles.legal}>
            <p>
              El titular de los datos personales tiene la facultad de ejercer el
              derecho de acceso a los mismos en forma gratuita a intervalos no
              inferiores a seis meses, salvo que se acredite un interés legítimo
              al efecto, conforme lo establecido en el artículo 14, inciso 3 de
              la Ley N.º 25.326.
            </p>
            <p>
              La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de
              Órgano de Control de la Ley N.º 25.326, tiene la atribución de
              atender las denuncias y reclamos que interpongan quienes resulten
              afectados en sus derechos por incumplimiento de las normas
              vigentes en materia de protección de datos personales.
            </p>
          </div>
        </section>

        <section className={styles.seccion}>
          <h2>9. Seguridad</h2>
          <p>
            Adoptamos medidas razonables para proteger la información que nos
            confiás. Ninguna transmisión por internet es completamente segura,
            así que no podemos garantizar seguridad absoluta, pero sí que
            tratamos tus datos con cuidado y que el acceso está restringido a
            quienes necesitan usarlos para responderte.
          </p>
        </section>

        <section className={styles.seccion}>
          <h2>10. Menores de edad</h2>
          <p>
            Este sitio está dirigido a personas mayores de 18 años. No
            recopilamos intencionalmente datos de menores. Si detectamos que
            recibimos datos de un menor, los eliminamos.
          </p>
        </section>

        <section className={styles.seccion}>
          <h2>11. Cambios en esta política</h2>
          <p>
            Podemos actualizar esta política. Cuando lo hagamos, cambiaremos la
            fecha de última actualización que figura al comienzo. Te
            recomendamos revisarla cada tanto.
          </p>
        </section>

        <section className={styles.seccion}>
          <h2>12. Contacto</h2>
          <p>
            Por cualquier duda sobre esta política o sobre el tratamiento de tus
            datos: <a href={"mailto:" + EMAIL}>{EMAIL}</a>.
          </p>
        </section>
      </div>
    </main>
  );
};
