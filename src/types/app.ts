// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface Gewohnheiten {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    gewohnheit_name?: string;
    beschreibung?: string;
    kategorie?: 'gesundheit_fitness' | 'persoenliche_entwicklung' | 'soziales_beziehungen' | 'kreativitaet_hobbys' | 'finanzen' | 'produktivitaet' | 'haushalt' | 'sonstiges';
    ziel_haeufigkeit?: 'taeglich' | 'mehrmals_woche' | 'woechentlich' | 'mehrmals_monat' | 'monatlich';
    startdatum?: string; // Format: YYYY-MM-DD oder ISO String
    aktiv?: boolean;
  };
}

export interface TrackingEintraege {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    datum?: string; // Format: YYYY-MM-DD oder ISO String
    erledigte_gewohnheiten?: string;
    notizen?: string;
  };
}

export interface DailyCheckIn {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    checkin_datum?: string; // Format: YYYY-MM-DD oder ISO String
    heutige_gewohnheiten?: string;
    tagesnotiz?: string;
  };
}

export const APP_IDS = {
  GEWOHNHEITEN: '6985abe81fcd9966826a78ed',
  TRACKING_EINTRAEGE: '6985abec508d4d0af92268d7',
  DAILY_CHECK_IN: '6985abedf2020ef07c88fd97',
} as const;

// Helper Types for creating new records
export type CreateGewohnheiten = Gewohnheiten['fields'];
export type CreateTrackingEintraege = TrackingEintraege['fields'];
export type CreateDailyCheckIn = DailyCheckIn['fields'];