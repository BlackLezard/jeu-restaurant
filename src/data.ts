// Données et règles du jeu : modifie ces chiffres pour changer l'équilibrage.

export interface StationDef {
  nom: string;
  emoji: string;
  couleur: number;
  prixDeblocage: number; // prix pour ouvrir la station (0 = ouverte au départ)
  gainBase: number;      // argent gagné par plat au niveau 1
  tempsBase: number;     // secondes pour préparer un plat
  coutBase: number;      // prix de la 1re amélioration
}

export const STATIONS: StationDef[] = [
  { nom: 'Soupe du jour', emoji: '🍲', couleur: 0xf4a261, prixDeblocage: 0, gainBase: 2, tempsBase: 2, coutBase: 5 },
  { nom: 'Crêpes', emoji: '🥞', couleur: 0xe9c46a, prixDeblocage: 60, gainBase: 8, tempsBase: 3, coutBase: 50 },
  { nom: 'Burgers', emoji: '🍔', couleur: 0x2a9d8f, prixDeblocage: 600, gainBase: 40, tempsBase: 4, coutBase: 500 },
  { nom: 'Pizzas', emoji: '🍕', couleur: 0xe76f51, prixDeblocage: 6000, gainBase: 200, tempsBase: 5, coutBase: 5000 },
];

export interface Sauvegarde {
  argent: number;
  niveaux: number[]; // 0 = station fermée
  derniereVisite: number;
}

const CLE = 'toques-pressees-v1';

export function charger(): Sauvegarde {
  const vide: Sauvegarde = { argent: 0, niveaux: STATIONS.map((s) => (s.prixDeblocage === 0 ? 1 : 0)), derniereVisite: Date.now() };
  try {
    const brut = localStorage.getItem(CLE);
    return brut ? { ...vide, ...JSON.parse(brut) } : vide;
  } catch {
    return vide;
  }
}

export function sauver(s: Sauvegarde): void {
  s.derniereVisite = Date.now();
  localStorage.setItem(CLE, JSON.stringify(s));
}

// Tous les 10 niveaux, le gain par plat double (un "palier").
export function gainParPlat(def: StationDef, niveau: number): number {
  return def.gainBase * niveau * 2 ** Math.floor(niveau / 10);
}

export function coutAmelioration(def: StationDef, niveau: number): number {
  return Math.ceil(def.coutBase * 1.15 ** (niveau - 1));
}

export function formater(n: number): string {
  if (n < 1000) return Math.floor(n).toString();
  const unites = ['K', 'M', 'B', 'T'];
  let i = -1;
  while (n >= 1000 && i < unites.length - 1) { n /= 1000; i++; }
  return parseFloat(n.toFixed(n < 10 ? 2 : 1)) + unites[i];
}
