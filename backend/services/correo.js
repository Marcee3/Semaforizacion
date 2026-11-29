
const { Resend } = require('resend');

// Inicializar Resend utilizando la API Key del entorno.
const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

// Dirección que utilizaremos mientras estemos en modo de pruebas.
const REMITENTE = 'Semaforización <onboarding@resend.dev>';

// FUNCIÓN GENERAL PARA ENVIAR CORREOS
const enviarCorreo = async (destinatario, asunto, contenido) => {
  try {
    // Comprobar que Resend esté configurado.
    if (!resend) {
      console.error('Resend no está configurado.');
      return false;
    }

    // Enviar el correo.
    const { data, error } = await resend.emails.send({
      from: REMITENTE,
      to: [destinatario],
      subject: asunto,
      html: contenido,
    });

    if (error) {
      console.error('Error de Resend:', error);
      return false;
    }

    console.log('Correo enviado correctamente:', data.id);
    return true;

  } catch (error) {
    console.error('Error al enviar correo:', error.message);
    return false;
  }
};

module.exports = {
  enviarCorreo,
};
