// Zonas da campanha, segundo as duas plantas (quinta e mansão).
import { mansao } from './mansao.js';
import { quinta } from './quinta.js';
import { cave } from './cave.js';
export const ZONES = { quinta: () => quinta('dia'), mansao, noite: () => quinta('noite'), cave, alva: () => quinta('alva') };
