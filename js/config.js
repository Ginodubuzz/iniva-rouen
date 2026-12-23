/**
 * INIVA — Réglages du site
 * ------------------------------------------------------------
 * Modifiez uniquement les valeurs ci-dessous pour mettre à jour
 * le site (elles sont reportées automatiquement dans la page).
 * Les textes longs (prestations, FAQ, avis) restent dans index.html.
 */
window.INIVA_CONFIG = {
  // WhatsApp : indicatif pays sans "+" ni espace (France = 33)
  phone: '33746425738',
  phoneDisplay: '07 46 42 57 38',

  // Adresse provisoire (remplacer xxxxxxxxx par l'adresse exacte)
  address: 'xxxxxxxxx',
  city: 'Rouen',
  postalCode: '76000',

  // Horaires d'accueil
  hours: '16h00 – 19h30',
  hoursShort: '16h – 19h30',

  // Prénom / nom affiché sous le portrait (provisoire)
  practitionerName: 'xxxxxxxxx',

  // Réseaux sociaux (remplacer xxxxxxxxx par le compte, ou retirer le bloc dans index.html)
  social: {
    instagram: 'https://www.instagram.com/xxxxxxxxx/',
    facebook: 'https://www.facebook.com/xxxxxxxxx/'
  },

  // Analyse d'audience facultative, sans cookies.
  // Laisser vide pour ne rien charger. Exemple : provider: 'plausible', domain: 'iniva-rouen.fr'
  analytics: {
    provider: '',
    domain: ''
  }
};
