const express = require('express');
const { Resend } = require('resend');

const router = express.Router();

// Comprobar que exista la API Key.
const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

// RUTA PARA ENVIAR UN CORREO DE PRUEBA
router.post('/prueba', async (req, res) => {
  try {
    const { correo } = req.body;

    // Validar que se proporcione un correo.
    if (!correo?.trim()) {
      return res.status(400).json({
        mensaje: 'Debes proporcionar un correo destinatario.',
      });
    }

    const correoNormalizado = correo.trim().toLowerCase();

    // Validar formato del correo.
    const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatoCorreo.test(correoNormalizado)) {
      return res.status(400).json({
        mensaje: 'Ingresa un correo electrónico válido.',
      });
    }

    // Comprobar configuración de Resend.
    if (!resend) {
      return res.status(500).json({
        mensaje: 'El servicio de correo no está configurado.',
      });
    }

    // Enviar correo.
    const { data, error } = await resend.emails.send({
      from: 'Semaforización <onboarding@resend.dev>',
      to: [correoNormalizado],
      subject: 'Prueba de Resend - Semaforización',
      html: `
        <h2>¡Hola!</h2>
        <p>Este es un correo de prueba de la aplicación
        de Semaforización de ventas y desempeño.</p>
        <p>La integración con Resend funciona correctamente.</p>
      `,
    });

    if (error) {
      console.error('Error de Resend:', error);

      return res.status(400).json({
        mensaje: 'No se pudo enviar el correo.',
      });
    }

    return res.status(200).json({
      mensaje: 'Correo enviado correctamente.',
      id: data.id,
    });

  } catch (error) {
    console.error('Error al enviar correo:', error.message);

    return res.status(500).json({
      mensaje: 'Error interno al enviar el correo.',
    });
  }
});

module.exports = router;
