export type ServiceType =
  | 'nomimopoihsh'
  | 'pea'
  | 'htk'
  | 'exoikonomo'
  | 'anakainizw_noikiazw'
  | 'eedmk'

export const SERVICE_LABELS: Record<ServiceType, string> = {
  nomimopoihsh: 'Νομιμοποίηση Αυθαιρέτου',
  pea: 'Πιστοποιητικό Ενεργειακής Απόδοσης (ΠΕΑ)',
  htk: 'Ηλεκτρονική Ταυτότητα Κτιρίου (ΗΤΚ)',
  exoikonomo: 'Πρόγραμμα Εξοικονομώ',
  anakainizw_noikiazw: 'Ανακαινίζω - Νοικιάζω',
  eedmk: 'Έγκριση Μικρής Κλίμακας (ΕΕΔΜΚ)',
}

export const SERVICE_ICONS: Record<ServiceType, string> = {
  nomimopoihsh: 'Gavel',
  pea: 'Zap',
  htk: 'FileText',
  exoikonomo: 'Leaf',
  anakainizw_noikiazw: 'Home',
  eedmk: 'Hammer',
}
