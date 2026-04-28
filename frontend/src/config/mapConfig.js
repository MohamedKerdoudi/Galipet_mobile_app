/**
 * Configuration d'intégration pour la carte géographique avec historique
 * Fichier: frontend/src/config/mapConfig.js
 * 
 * Ce fichier contient la configuration pour le système de carte et d'historique
 */

// ==================== CONFIGURATION COULEURS ====================
export const STATUS_COLORS = {
  COMPLETED: {
    hex: '#10B981',
    rgb: 'rgb(16, 185, 129)',
    light: '#D1FAE5',
    name: 'Vert (Complété)'
  },
  IN_PROGRESS: {
    hex: '#F59E0B',
    rgb: 'rgb(245, 158, 11)',
    light: '#FEF3C7',
    name: 'Orange (En cours)'
  },
  CANCELLED: {
    hex: '#EF4444',
    rgb: 'rgb(239, 68, 68)',
    light: '#FEE2E2',
    name: 'Rouge (Annulé)'
  },
  DEFAULT: {
    hex: '#6B7280',
    rgb: 'rgb(107, 114, 128)',
    light: '#F3F4F6',
    name: 'Gris (Défaut)'
  }
};

// ==================== CONFIGURATION ICÔNES ====================
export const STATUS_ICONS = {
  COMPLETED: '✅',
  IN_PROGRESS: '⏳',
  CANCELLED: '❌',
  DEFAULT: '📍',
  SERVICE: '🔧',
  LOCATION: '📍',
  CLOCK: '⏱️',
  CALENDAR: '📅',
  REPORT: '📝',
  NOTES: '📌',
  PHONE: '📞',
  EMAIL: '✉️',
  PROFESSIONAL: '👨‍💼',
  USER: '👤'
};

// ==================== TEXTES ET LABELS ====================
export const LABELS = {
  MAP_TITLE: 'Historique avec Géolocalisation',
  MAP_SUBTITLE: 'Consultez l\'historique de vos interventions',
  FILTER_ALL: 'Tous',
  FILTER_COMPLETED: 'Complétés',
  FILTER_PENDING: 'En cours',
  SORT_DATE: 'Date',
  SORT_PROVIDER: 'Prestataire',
  NO_INTERVENTIONS: 'Aucune intervention enregistrée',
  INTERVENTIONS_COUNT: 'Détail des interventions',
  
  // Intervention Details
  PROFESSIONAL_INFO: 'Informations Prestataire',
  CLIENT_INFO: 'Informations Client',
  LOCATION: 'Localisation du Service',
  TIMELINE: 'Chronologie de l\'Intervention',
  REPORT: 'Rapport d\'Intervention',
  NOTES: 'Notes Additionnelles',
  ADDITIONAL_NOTES: 'Notes Additionnelles',
  
  // Fields
  NAME: 'Nom',
  EMAIL: 'Email',
  PHONE: 'Téléphone',
  ADDRESS: 'Adresse',
  LATITUDE: 'Latitude',
  LONGITUDE: 'Longitude',
  DATE: 'Date',
  DURATION: 'Durée',
  STATUS: 'Statut',
  NOTES_FIELD: 'Notes',
  
  // Timeline
  APPOINTMENT_SCHEDULED: 'Rendez-vous prévu',
  INTERVENTION_COMPLETED: 'Intervention complétée',
  TOTAL_DURATION: 'Durée totale',
  
  // Actions
  CONTACT_PROFESSIONAL: '📞 Contacter le Prestataire',
  DOWNLOAD_REPORT: '📥 Télécharger le Rapport',
  EDIT_REPORT: 'Modifier',
  CANCEL_EDIT: 'Annuler',
  SAVE_REPORT: 'Enregistrer le Rapport',
  
  // Messages
  NO_REPORT: 'Aucun rapport enregistré',
  EDIT_REPORT_HINT: 'Cliquez sur "Modifier" pour en ajouter un',
  REPORT_REQUIRED: 'Le rapport ne peut pas être vide',
  REPORT_SAVED: 'Rapport enregistré avec succès',
  LOADING: 'Chargement...',
  ERROR: 'Une erreur est survenue'
};

// ==================== CONFIGURATION MAP ====================
export const MAP_CONFIG = {
  DEFAULT_REGION: {
    latitude: 48.8566,
    longitude: 2.3522,
    latitudeDelta: 0.5,
    longitudeDelta: 0.5
  },
  
  // Zoom levels
  INITIAL_ZOOM: {
    latitudeDelta: 0.5,
    longitudeDelta: 0.5
  },
  
  ZOOM_TO_REGION: {
    latitudeDelta: 0.05,
    longitudeDelta: 0.05
  },
  
  // Padding
  MAP_PADDING: 100,
  PADDING_PERCENTAGE: 1.5 // 50% padding
};

// ==================== CONFIGURATION API ====================
export const API_CONFIG = {
  ENDPOINTS: {
    HISTORY_MAP: '/history/map',
    HISTORY_DETAILS: '/history/:bookingId/details',
    HISTORY_REPORT: '/history/:bookingId/report',
    HISTORY_STATS: '/history/stats'
  },
  
  TIMEOUT: 10000,
  LIMIT: 50,
  
  // Cache duration in ms
  CACHE_DURATION: 5 * 60 * 1000 // 5 minutes
};

// ==================== CONFIGURATION FILTRES ====================
export const FILTER_OPTIONS = [
  {
    id: 'all',
    label: 'Tous',
    status: null
  },
  {
    id: 'completed',
    label: 'Complétés',
    status: ['Terminé', 'Completed']
  },
  {
    id: 'pending',
    label: 'En cours',
    status: ['En cours', 'In Progress']
  }
];

export const SORT_OPTIONS = [
  {
    id: 'date',
    label: 'Date (Plus récent)',
    compareFn: (a, b) => new Date(b.date) - new Date(a.date)
  },
  {
    id: 'provider',
    label: 'Prestataire (A-Z)',
    compareFn: (a, b) => (a.provider_name || '').localeCompare(b.provider_name || '')
  }
];

// ==================== CONFIGURATION STYLE ====================
export const STYLE_CONFIG = {
  // Dimensions
  HEADER_HEIGHT: 60,
  FILTER_BAR_HEIGHT: 50,
  MAP_HEIGHT: 300,
  CARD_PADDING: 16,
  CARD_BORDER_RADIUS: 12,
  MODAL_BORDER_RADIUS: 24,
  
  // Colors
  BACKGROUND: '#fff7f1',
  CARD_BACKGROUND: '#FFFFFF',
  TEXT_PRIMARY: '#111827',
  TEXT_SECONDARY: '#6B7280',
  BORDER_COLOR: '#E5E7EB',
  BORDER_LIGHT: '#F3F4F6',
  
  // Shadows
  SHADOW_ELEVATION: 2,
  SHADOW_COLOR: '#000',
  SHADOW_OPACITY: 0.1,
  SHADOW_RADIUS: 2,
  
  // Font sizes
  FONT_TITLE: 24,
  FONT_SECTION: 18,
  FONT_LABEL: 16,
  FONT_BODY: 14,
  FONT_SMALL: 13,
  FONT_TINY: 12,
  
  // Font weights
  FONT_WEIGHT_BOLD: '700',
  FONT_WEIGHT_SEMI: '600',
  FONT_WEIGHT_NORMAL: '400'
};

// ==================== UTILITAIRES ====================

/**
 * Obtenir la couleur associée à un statut
 * @param {string} status - Statut de l'intervention
 * @returns {object} Objet couleur
 */
export function getStatusColor(status) {
  const statusLower = (status || '').toLowerCase();
  
  if (statusLower === 'terminé' || statusLower === 'completed') {
    return STATUS_COLORS.COMPLETED;
  }
  if (statusLower === 'en cours' || statusLower === 'in progress') {
    return STATUS_COLORS.IN_PROGRESS;
  }
  if (statusLower === 'annulé' || statusLower === 'cancelled') {
    return STATUS_COLORS.CANCELLED;
  }
  
  return STATUS_COLORS.DEFAULT;
}

/**
 * Formater une durée en secondes
 * @param {number} seconds - Durée en secondes
 * @returns {string} Durée formatée
 */
export function formatDuration(seconds) {
  if (!seconds || seconds <= 0) return 'Non spécifié';
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

/**
 * Formater une date
 * @param {string|Date} date - Date à formater
 * @param {object} options - Options de formatage
 * @returns {string} Date formatée
 */
export function formatDate(date, options = {}) {
  const defaultOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  
  const mergedOptions = { ...defaultOptions, ...options };
  const dateObj = new Date(date);
  
  return dateObj.toLocaleDateString('fr-FR', mergedOptions);
}

/**
 * Calculer la région optimale pour afficher plusieurs points
 * @param {array} locations - Array of {latitude, longitude}
 * @returns {object} Region pour MapView
 */
export function calculateMapRegion(locations) {
  if (!locations || locations.length === 0) {
    return MAP_CONFIG.DEFAULT_REGION;
  }
  
  if (locations.length === 1) {
    return {
      latitude: locations[0].latitude || MAP_CONFIG.DEFAULT_REGION.latitude,
      longitude: locations[0].longitude || MAP_CONFIG.DEFAULT_REGION.longitude,
      latitudeDelta: 0.1,
      longitudeDelta: 0.1
    };
  }
  
  let minLat = locations[0].latitude;
  let maxLat = locations[0].latitude;
  let minLng = locations[0].longitude;
  let maxLng = locations[0].longitude;
  
  locations.forEach(loc => {
    if (loc.latitude) minLat = Math.min(minLat, loc.latitude);
    if (loc.latitude) maxLat = Math.max(maxLat, loc.latitude);
    if (loc.longitude) minLng = Math.min(minLng, loc.longitude);
    if (loc.longitude) maxLng = Math.max(maxLng, loc.longitude);
  });
  
  const centerLat = (minLat + maxLat) / 2;
  const centerLng = (minLng + maxLng) / 2;
  const deltaLat = Math.max((maxLat - minLat) * MAP_CONFIG.PADDING_PERCENTAGE, 0.1);
  const deltaLng = Math.max((maxLng - minLng) * MAP_CONFIG.PADDING_PERCENTAGE, 0.1);
  
  return {
    latitude: centerLat,
    longitude: centerLng,
    latitudeDelta: deltaLat,
    longitudeDelta: deltaLng
  };
}

/**
 * Vérifier si l'utilisateur peut éditer le rapport
 * @param {object} booking - Objet booking
 * @param {object} user - Utilisateur courant
 * @returns {boolean}
 */
export function canEditReport(booking, user) {
  return user?.role === 'professional' && booking?.provider_id === user?.id;
}

export default {
  STATUS_COLORS,
  STATUS_ICONS,
  LABELS,
  MAP_CONFIG,
  API_CONFIG,
  FILTER_OPTIONS,
  SORT_OPTIONS,
  STYLE_CONFIG,
  getStatusColor,
  formatDuration,
  formatDate,
  calculateMapRegion,
  canEditReport
};
