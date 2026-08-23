/* =============================================================
   Zane Medicos & Dental Clinic — site configuration
   -------------------------------------------------------------
   Everything the clinic is likely to change lives in this one
   file. Edit the values below, save, and re-deploy. No build
   step and no other file needs to be touched.
   ============================================================= */

window.ZANE_CONFIG = {

  /* ---- identity ---------------------------------------- */
  clinicName: 'Zane Medicos & Dental Clinic',
  tagline: 'Giving your health a new lift',
  siteUrl: 'https://zanemedicos.alienweb.in',

  /* ---- how patients reach us --------------------------- */
  // `whatsapp` is the number appointment requests are sent to.
  // Country code + number, digits only, no "+" and no spaces.
  whatsapp: '916305551478',
  phoneDisplay: '+91 63055 51478',
  phoneDial: '+916305551478',
  email: 'zanemedicos@gmail.com',

  /* ---- where we are ------------------------------------ */
  address: {
    landmark: 'Opposite Kayakuchi Junior College',
    street: 'B.B. Road, Kayakuchi',
    region: 'Barpeta, Assam',
    pin: '781352',
    country: 'India'
  },

  /* ---- the clinic's pin on Google Maps ------------------
     Coordinates of the Google Business listing. These drive the
     "Get directions" button. If you ever move premises, update the
     two numbers here and the <iframe> src in index.html.
     -------------------------------------------------------- */
  map: {
    lat: 26.3948809,
    lng: 91.0677231,
    placeName: 'Zane Medicos and Dental Clinic',
    placeUrl: 'https://www.google.com/maps/place/Zane+Medicos+and+Dental+Clinic/@26.3948809,91.0677231,17z'
  },

  /* ---- medicine home delivery -------------------------- */
  delivery: {
    radiusKm: 5,
    withinHours: 2,
    origin: 'Kayakuchi Bazar'
  },

  /* ---- opening hours ----------------------------------------
     Drives both the "Opening Hours" table and the appointment
     time-slot list. Times are 24-hour "HH:MM".
     Give a day an empty array -> shown as Closed.
     Add as many shifts per day as you need.
     0 = Sunday ... 6 = Saturday
     ---------------------------------------------------------- */
  hours: {
    0: [{ from: '10:00', to: '13:00' }],
    1: [{ from: '09:00', to: '14:00' }, { from: '16:00', to: '20:00' }],
    2: [{ from: '09:00', to: '14:00' }, { from: '16:00', to: '20:00' }],
    3: [{ from: '09:00', to: '14:00' }, { from: '16:00', to: '20:00' }],
    4: [{ from: '09:00', to: '14:00' }, { from: '16:00', to: '20:00' }],
    5: [{ from: '09:00', to: '14:00' }, { from: '16:00', to: '20:00' }],
    6: [{ from: '09:00', to: '14:00' }, { from: '16:00', to: '20:00' }]
  },

  // Length of each bookable slot, in minutes.
  slotMinutes: 30,

  // How many days ahead patients may book.
  bookingWindowDays: 60,

  // Stop offering today's slots once they are this many minutes away.
  // (Gives the patient time to actually travel to the clinic.)
  minLeadMinutes: 60,

  /* ---- services offered in the booking form ------------- */
  services: [
    'Dental',
    'Psychiatry & De-addiction'
  ]
};
