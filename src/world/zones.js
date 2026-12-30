// Zonas da campanha, segundo as duas plantas (quinta e mansão).
import { mansao } from './mansao.js';
import { quinta } from './quinta.js';
import { cave } from './cave.js';
import { capa } from './capa.js';
import { comInes } from './ines.js';
export const ZONES = { quinta: () => quinta('dia'), mansao, noite: () => quinta('noite'), cave, alva: () => quinta('alva'), capa };
export const zona = (id, camp) => camp === 'ines' ? comInes(id, ZONES[id]()) : ZONES[id](); // a Inês passa pelos mesmos sítios, dois dias antes
