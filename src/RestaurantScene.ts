import Phaser from 'phaser';
import { STATIONS, charger, sauver, gainParPlat, coutAmelioration, formater, Sauvegarde } from './data';

const LARGEUR = 720;
const NB_PLACES = 6;      // nombre de clients au comptoir en même temps
const Y_COMPTOIR = 470;
const POLICE = { fontFamily: 'Arial, Helvetica, sans-serif' };

interface Client {
  corps: Phaser.GameObjects.Container;
  station: number;
  place: number;
  arrive: boolean;
}

interface Carte {
  fond: Phaser.GameObjects.Rectangle;
  titre: Phaser.GameObjects.Text;
  infos: Phaser.GameObjects.Text;
  barre: Phaser.GameObjects.Rectangle;
  bouton: Phaser.GameObjects.Rectangle;
  texteBouton: Phaser.GameObjects.Text;
  voile: Phaser.GameObjects.Rectangle;
}

export class RestaurantScene extends Phaser.Scene {
  private save!: Sauvegarde;
  private texteArgent!: Phaser.GameObjects.Text;
  private cartes: Carte[] = [];
  private progression: number[] = STATIONS.map(() => 0);
  private files: Client[][] = STATIONS.map(() => []);
  private placesLibres: boolean[] = Array(NB_PLACES).fill(true);
  private minuteurClient = 0;
  private minuteurSauvegarde = 0;

  constructor() {
    super('restaurant');
  }

  create(): void {
    this.save = charger();
    this.dessinerSalle();
    this.dessinerHaut();
    STATIONS.forEach((_, i) => this.creerCarte(i));
    this.gainsHorsLigne();
    this.rafraichir();

    // Sauvegarde quand on quitte l'onglet / l'application.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) sauver(this.save);
    });
  }

  // ---------- Décor ----------

  private dessinerHaut(): void {
    this.add.rectangle(LARGEUR / 2, 50, LARGEUR, 100, 0x1b1226);
    this.add.text(24, 18, 'Les Toques Pressées', { ...POLICE, fontSize: '26px', color: '#f7d488', fontStyle: 'bold' });
    this.texteArgent = this.add.text(24, 54, '', { ...POLICE, fontSize: '30px', color: '#ffffff', fontStyle: 'bold' });
  }

  private dessinerSalle(): void {
    const g = this.add.graphics();
    // Carrelage en damier
    for (let ligne = 0; ligne < 8; ligne++) {
      for (let col = 0; col < 12; col++) {
        g.fillStyle((ligne + col) % 2 === 0 ? 0x3d2c52 : 0x4a3863);
        g.fillRect(col * 60, 100 + ligne * 60, 60, 60);
      }
    }
    // Comptoir
    g.fillStyle(0x8d5a3b);
    g.fillRect(0, Y_COMPTOIR + 40, LARGEUR, 40);
    g.fillStyle(0xa86d48);
    g.fillRect(0, Y_COMPTOIR + 40, LARGEUR, 8);
  }

  // ---------- Cartes des stations ----------

  private creerCarte(i: number): void {
    const def = STATIONS[i];
    const haut = 570 + i * 172;
    const fond = this.add.rectangle(LARGEUR / 2, haut + 78, 680, 156, 0x3a2a4f).setStrokeStyle(4, def.couleur);
    fond.setInteractive().on('pointerdown', () => this.accelerer(i));

    this.add.circle(80, haut + 78, 46, def.couleur);
    this.add.text(80, haut + 78, def.emoji, { ...POLICE, fontSize: '48px' }).setOrigin(0.5);
    const titre = this.add.text(140, haut + 18, def.nom, { ...POLICE, fontSize: '28px', color: '#ffffff', fontStyle: 'bold' });
    const infos = this.add.text(140, haut + 56, '', { ...POLICE, fontSize: '22px', color: '#d9cfe8' });

    this.add.rectangle(140, haut + 115, 330, 20, 0x1b1226).setOrigin(0, 0.5);
    const barre = this.add.rectangle(140, haut + 115, 0, 20, def.couleur).setOrigin(0, 0.5);

    const bouton = this.add.rectangle(590, haut + 78, 190, 110, 0x4caf50).setStrokeStyle(3, 0xffffff);
    const texteBouton = this.add.text(590, haut + 78, '', {
      ...POLICE, fontSize: '24px', color: '#ffffff', fontStyle: 'bold', align: 'center',
    }).setOrigin(0.5);
    bouton.setInteractive().on('pointerdown', () => this.acheter(i));

    // Voile sombre sur les stations encore fermées (le bouton reste au-dessus)
    const voile = this.add.rectangle(270, haut + 78, 460, 156, 0x000000, 0.55);
    bouton.setDepth(1);
    texteBouton.setDepth(2);

    this.cartes.push({ fond, titre, infos, barre, bouton, texteBouton, voile });
  }

  private acheter(i: number): void {
    const def = STATIONS[i];
    const niveau = this.save.niveaux[i];
    const prix = niveau === 0 ? def.prixDeblocage : coutAmelioration(def, niveau);
    if (this.save.argent < prix) {
      this.cameras.main.shake(120, 0.004);
      return;
    }
    this.save.argent -= prix;
    this.save.niveaux[i] = niveau + 1;
    const carte = this.cartes[i];
    this.tweens.add({ targets: [carte.bouton, carte.texteBouton], scale: 1.12, duration: 80, yoyo: true });
    this.rafraichir();
    sauver(this.save);
  }

  // Taper sur une station qui cuisine fait avancer la préparation.
  private accelerer(i: number): void {
    if (this.save.niveaux[i] > 0 && this.files[i].some((c) => c.arrive)) {
      this.progression[i] = Math.min(1, this.progression[i] + 0.2);
    }
  }

  private rafraichir(): void {
    this.texteArgent.setText(`💰 ${formater(this.save.argent)}`);
    STATIONS.forEach((def, i) => {
      const niveau = this.save.niveaux[i];
      const c = this.cartes[i];
      const ouverte = niveau > 0;
      c.voile.setVisible(!ouverte);
      if (ouverte) {
        const prochainPalier = (Math.floor(niveau / 10) + 1) * 10;
        c.infos.setText(`Niv. ${niveau}  ·  +${formater(gainParPlat(def, niveau))} 💰/plat\nGains x2 au niv. ${prochainPalier}`);
        const prix = coutAmelioration(def, niveau);
        c.texteBouton.setText(`Améliorer\n💰 ${formater(prix)}`);
        c.bouton.setFillStyle(this.save.argent >= prix ? 0x4caf50 : 0x6b6b6b);
      } else {
        c.infos.setText('Fermée');
        c.texteBouton.setText(`Ouvrir\n💰 ${formater(def.prixDeblocage)}`);
        c.bouton.setFillStyle(this.save.argent >= def.prixDeblocage ? 0xf4a261 : 0x6b6b6b);
      }
    });
  }

  // ---------- Clients ----------

  private stationsOuvertes(): number[] {
    return STATIONS.map((_, i) => i).filter((i) => this.save.niveaux[i] > 0);
  }

  private nouveauClient(): void {
    const place = this.placesLibres.indexOf(true);
    if (place === -1) return;
    const ouvertes = this.stationsOuvertes();
    const station = Phaser.Utils.Array.GetRandom(ouvertes) as number;
    this.placesLibres[place] = false;

    const couleurs = [0x8ecae6, 0xffb703, 0xfb8500, 0xb5e48c, 0xcdb4db, 0xff8fab];
    const corps = this.add.container(-60, 220 + Math.random() * 120, [
      this.add.ellipse(0, 30, 56, 70, Phaser.Utils.Array.GetRandom(couleurs) as number),
      this.add.circle(0, -18, 24, 0xffd9b3),
      this.add.circle(-8, -22, 3, 0x222222),
      this.add.circle(8, -22, 3, 0x222222),
      this.add.circle(30, -60, 26, 0xffffff),
      this.add.text(30, -60, STATIONS[station].emoji, { ...POLICE, fontSize: '28px' }).setOrigin(0.5),
    ]);
    const client: Client = { corps, station, place, arrive: false };
    this.files[station].push(client);

    this.tweens.add({
      targets: corps,
      x: 70 + place * 116,
      y: Y_COMPTOIR - 10,
      duration: 1400,
      ease: 'Sine.easeInOut',
      onComplete: () => { client.arrive = true; },
    });
  }

  private servir(i: number): void {
    const client = this.files[i].shift();
    if (!client) return;
    const gain = gainParPlat(STATIONS[i], this.save.niveaux[i]);
    this.save.argent += gain;
    this.placesLibres[client.place] = true;

    const bulle = this.add.text(client.corps.x, client.corps.y - 100, `+${formater(gain)}`, {
      ...POLICE, fontSize: '30px', color: '#f7d488', fontStyle: 'bold', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(0.5);
    this.tweens.add({ targets: bulle, y: bulle.y - 60, alpha: 0, duration: 900, onComplete: () => bulle.destroy() });
    this.tweens.add({
      targets: client.corps, x: LARGEUR + 80, y: 200, duration: 1500, ease: 'Sine.easeIn',
      onComplete: () => client.corps.destroy(),
    });
  }

  // ---------- Boucle de jeu ----------

  update(_temps: number, deltaMs: number): void {
    const dt = deltaMs / 1000;

    // Plus il y a de stations ouvertes, plus les clients arrivent vite.
    this.minuteurClient -= dt;
    if (this.minuteurClient <= 0) {
      this.nouveauClient();
      this.minuteurClient = 2.2 / Math.sqrt(this.stationsOuvertes().length);
    }

    STATIONS.forEach((def, i) => {
      const premier = this.files[i][0];
      if (this.save.niveaux[i] > 0 && premier?.arrive) {
        this.progression[i] += dt / def.tempsBase;
        if (this.progression[i] >= 1) {
          this.progression[i] = 0;
          this.servir(i);
        }
      }
      this.cartes[i].barre.width = 330 * this.progression[i];
    });

    this.rafraichir();

    this.minuteurSauvegarde += dt;
    if (this.minuteurSauvegarde > 5) {
      this.minuteurSauvegarde = 0;
      sauver(this.save);
    }
  }

  // Le restaurant continue de gagner (à moitié) pendant ton absence, 2 h max.
  private gainsHorsLigne(): void {
    const secondes = Math.min((Date.now() - this.save.derniereVisite) / 1000, 7200);
    if (secondes < 30) return;
    const parSeconde = this.stationsOuvertes()
      .reduce((total, i) => total + gainParPlat(STATIONS[i], this.save.niveaux[i]) / STATIONS[i].tempsBase, 0);
    const gain = Math.floor(secondes * parSeconde * 0.5);
    if (gain <= 0) return;
    this.save.argent += gain;

    const fond = this.add.rectangle(LARGEUR / 2, 320, 560, 200, 0x1b1226, 0.95).setStrokeStyle(4, 0xf7d488).setDepth(10);
    const texte = this.add.text(LARGEUR / 2, 320, `Pendant ton absence,\ntes chefs ont gagné\n💰 ${formater(gain)}`, {
      ...POLICE, fontSize: '30px', color: '#ffffff', align: 'center',
    }).setOrigin(0.5).setDepth(11);
    this.time.delayedCall(3500, () => { fond.destroy(); texte.destroy(); });
  }
}
