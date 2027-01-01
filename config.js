/*
 * Configuración de la app Botiquín Urgencia.
 *
 * api: pega aquí la URL de la "Aplicación web" de Google Apps Script
 *      (termina en /exec). Si queda vacía, la app funciona en MODO DEMOSTRACIÓN:
 *      los datos quedan solo en el dispositivo que la usa.
 */
window.BOTIQUIN = {
  api: 'https://script.google.com/macros/s/AKfycbwVDhV2rYPXfQcZp42ZrHy22-lz1D1IlPPT2E8ijgsFEuELjdD_JyOzalU8dc94bTj2/exec',
  titulo: 'Botiquín Urgencia',
  subtitulo: 'Urgencia General · Salvo Providencia',
  // Medicamentos controlados: ID de cliente OAuth de Google para enviar el reporte desde tu Gmail (vacío = solo «Abrir en mi correo»)
  googleClientId: ''
  // Los turnos son fijos: Turno Largo 08:00 y Turno Noche 20:00 (la app cambia sola)
};
