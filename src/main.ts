import Phaser from 'phaser';
import { RestaurantScene } from './RestaurantScene';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'jeu',
  backgroundColor: '#2b1d3a',
  // Jeu en portrait : on dessine en 720x1280 et Phaser agrandit/réduit pour l'écran.
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: 720, height: 1280 },
  scene: [RestaurantScene],
});
