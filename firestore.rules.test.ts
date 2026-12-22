/**
 * Phase 0 Security Rules Test Spec for Piwwa•Hyustore (/testimonials/{testimonialId}).
 * Run with @firebase/rules-unit-testing against the Firestore emulator.
 */

export const VALID_APP_NAMES = [
  'Netflix',
  'Disney+ Hotstar',
  'LokLok',
  'HBOGO',
  'WeTV',
  'iQIYI',
  'Viu Anti Limit',
  'Vidio Platinum',
  'Amazon Prime Mobile Only',
  'Bstation',
  'Youku',
  'YouTube',
  'CapCut',
  'CanvaPro',
  'ChatGPT Plus',
  'ChatGPT Go',
  'Claude AI Pro',
] as const;

export const DIRTY_DOZEN_PAYLOADS = [
  { label: 'Shadow field injection', payload: { name: 'Rina', app: 'Netflix', rating: 5, comment: 'Mantap!', isVerified: true } },
  { label: 'Comment exceeds 300 chars', payload: { name: 'Rina', app: 'Netflix', rating: 5, comment: 'a'.repeat(301) } },
  { label: 'Comment shorter than 3 chars', payload: { name: 'Rina', app: 'Netflix', rating: 5, comment: 'ok' } },
  { label: 'Empty name', payload: { name: '', app: 'Netflix', rating: 5, comment: 'Mantap sekali!' } },
  { label: 'Name exceeds 50 chars', payload: { name: 'a'.repeat(51), app: 'Netflix', rating: 5, comment: 'Mantap sekali!' } },
  { label: 'Rating above 5', payload: { name: 'Rina', app: 'Netflix', rating: 6, comment: 'Mantap sekali!' } },
  { label: 'Rating below 1', payload: { name: 'Rina', app: 'Netflix', rating: 0, comment: 'Mantap sekali!' } },
  { label: 'Float rating', payload: { name: 'Rina', app: 'Netflix', rating: 4.5, comment: 'Mantap sekali!' } },
  { label: 'Client-spoofed timestamp', payload: { name: 'Rina', app: 'Netflix', rating: 5, comment: 'Mantap sekali!', createdAt: new Date('2020-01-01') } },
  { label: 'Unlisted app name', payload: { name: 'Rina', app: 'UnknownApp', rating: 5, comment: 'Mantap sekali!' } },
  { label: 'Missing required field', payload: { name: 'Rina', app: 'Netflix', rating: 5 } },
  { label: 'Type mismatch on comment', payload: { name: 'Rina', app: 'Netflix', rating: 5, comment: 12345 } },
] as const;
