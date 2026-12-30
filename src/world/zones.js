// Zonas da campanha, segundo as duas plantas (quinta e mansão).
import { mansao } from './mansao.js';
import { quinta } from './quinta.js';
import { cave } from './cave.js';
import { vila } from './vila.js';
import { quartel } from './quartel.js';
import { casa } from './casa.js';
import { capa } from './capa.js';
import { memorial, lar } from './fim.js';
import { comInes } from './ines.js';
import { comMerc } from './merc.js';
export const ZONES = { quartel, quinta: () => quinta('dia'), mansao, noite: () => quinta('noite'), cave, alva: () => quinta('alva'), vila: () => vila('noite'), casa, memorial, lar, capa };
export const zona = (id, camp) => camp === 'merc' ? comMerc(id, id === 'vila' ? vila('dia') : ZONES[id]()) : camp === 'ines' ? comInes(id, ZONES[id]()) : ZONES[id](); // a Isaura passa pelos mesmos sítios, dois dias antes
