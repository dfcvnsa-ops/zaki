import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const publicDir = path.resolve('public');
const svgPath = path.join(publicDir, 'icon.svg');
const svgBuffer = fs.readFileSync(svgPath);

async function generate() {
  await sharp(svgBuffer).resize(192, 192).png().toFile(path.join(publicDir, 'pwa-192x192.png'));
  await sharp(svgBuffer).resize(512, 512).png().toFile(path.join(publicDir, 'pwa-512x512.png'));
  await sharp(svgBuffer).resize(512, 512).png().toFile(path.join(publicDir, 'pwa-maskable-512x512.png'));
  await sharp(svgBuffer).resize(180, 180).png().toFile(path.join(publicDir, 'apple-touch-icon.png'));
  await sharp(svgBuffer).resize(64, 64).png().toFile(path.join(publicDir, 'favicon.ico'));

  // Mobile screenshot (720x1280)
  const mobileSvg = `
    <svg width="720" height="1280" viewBox="0 0 720 1280" xmlns="http://www.w3.org/2000/svg">
      <rect width="720" height="1280" fill="#020617"/>
      <!-- Header -->
      <rect x="0" y="0" width="720" height="120" fill="#0f172a"/>
      <rect x="30" y="30" width="60" height="60" rx="16" fill="#006233"/>
      <text x="50" y="70" font-family="sans-serif" font-weight="900" font-size="26" fill="#ffffff">DZ</text>
      <text x="110" y="65" font-family="sans-serif" font-weight="bold" font-size="32" fill="#ffffff">DzPrêt</text>
      <text x="110" y="95" font-family="sans-serif" font-size="18" fill="#94a3b8">Gestionnaire de prêt bancaire en Algérie (DZD)</text>
      
      <!-- Card 1 -->
      <rect x="30" y="160" width="660" height="280" rx="28" fill="#0f172a" stroke="#006233" stroke-width="2"/>
      <text x="60" y="210" font-family="sans-serif" font-weight="bold" font-size="20" fill="#34d399">1. ÉCHÉANCIER FIXE DU PRÊT</text>
      <text x="60" y="270" font-family="sans-serif" font-weight="900" font-size="52" fill="#ffffff">35 000,00 DZD</text>
      <text x="60" y="310" font-family="sans-serif" font-size="20" fill="#94a3b8">Prélèvement le 26 de chaque mois (CCP Baridimob)</text>
      <rect x="60" y="340" width="600" height="12" rx="6" fill="#1e293b"/>
      <rect x="60" y="340" width="270" height="12" rx="6" fill="#10b981"/>

      <!-- Card 2 -->
      <rect x="30" y="470" width="320" height="220" rx="24" fill="#0f172a" stroke="#047857" stroke-width="2"/>
      <text x="50" y="520" font-family="sans-serif" font-weight="bold" font-size="18" fill="#34d399">MONTANTS PAYÉS</text>
      <text x="50" y="580" font-family="sans-serif" font-weight="bold" font-size="36" fill="#6ee7b7">3 780 000 DZD</text>
      <text x="50" y="620" font-family="sans-serif" font-size="18" fill="#94a3b8">108 mois payés (9 ans)</text>

      <!-- Card 3 -->
      <rect x="370" y="470" width="320" height="220" rx="24" fill="#0f172a" stroke="#d97706" stroke-width="2"/>
      <text x="390" y="520" font-family="sans-serif" font-weight="bold" font-size="18" fill="#fbbf24">MONTANTS RESTANTS</text>
      <text x="390" y="580" font-family="sans-serif" font-weight="bold" font-size="36" fill="#fcd34d">4 620 000 DZD</text>
      <text x="390" y="620" font-family="sans-serif" font-size="18" fill="#94a3b8">132 mois restants (11 ans)</text>

      <!-- Card 4 Schedule -->
      <rect x="30" y="720" width="660" height="420" rx="28" fill="#0f172a" stroke="#1e293b" stroke-width="2"/>
      <text x="60" y="770" font-family="sans-serif" font-weight="bold" font-size="24" fill="#ffffff">Échéancier détaillé (CNEP-Banque)</text>
      <rect x="60" y="800" width="600" height="60" rx="16" fill="#1e293b"/>
      <text x="90" y="838" font-family="sans-serif" font-weight="bold" font-size="20" fill="#34d399">✓ Traite n°108 - 26/10/2026 : 35 000,00 DZD (Payée)</text>
      <rect x="60" y="880" width="600" height="60" rx="16" fill="#1e293b"/>
      <text x="90" y="918" font-family="sans-serif" font-weight="bold" font-size="20" fill="#fbbf24">⏳ Traite n°109 - 26/11/2026 : 35 000,00 DZD (À venir)</text>
    </svg>
  `;
  await sharp(Buffer.from(mobileSvg)).png().toFile(path.join(publicDir, 'screenshot-mobile.png'));

  // Desktop screenshot (1280x720)
  const desktopSvg = `
    <svg width="1280" height="720" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#020617"/>
      <rect x="0" y="0" width="1280" height="80" fill="#0f172a"/>
      <rect x="40" y="15" width="50" height="50" rx="14" fill="#006233"/>
      <text x="57" y="48" font-family="sans-serif" font-weight="900" font-size="22" fill="#ffffff">DZ</text>
      <text x="110" y="48" font-family="sans-serif" font-weight="bold" font-size="26" fill="#ffffff">DzPrêt - Suivi &amp; Gestion Prêt Bancaire Algérie</text>
      
      <!-- Content grid -->
      <rect x="40" y="110" width="580" height="260" rx="24" fill="#0f172a" stroke="#006233" stroke-width="2"/>
      <text x="70" y="160" font-family="sans-serif" font-weight="bold" font-size="20" fill="#34d399">ÉCHÉANCIER FIXE MENSUEL</text>
      <text x="70" y="220" font-family="sans-serif" font-weight="900" font-size="44" fill="#ffffff">35 000,00 DZD / mois</text>
      <text x="70" y="260" font-family="sans-serif" font-size="16" fill="#94a3b8">Durée : 20 ans (240 mois) • Banque : CNEP-Banque</text>

      <rect x="660" y="110" width="580" height="260" rx="24" fill="#0f172a" stroke="#1e293b" stroke-width="2"/>
      <text x="690" y="160" font-family="sans-serif" font-weight="bold" font-size="20" fill="#38bdf8">RÉPARTITION DU REMBOURSEMENT</text>
      <text x="690" y="210" font-family="sans-serif" font-weight="bold" font-size="24" fill="#34d399">Payé : 3 780 000,00 DZD (45%)</text>
      <text x="690" y="250" font-family="sans-serif" font-weight="bold" font-size="24" fill="#fbbf24">Reste : 4 620 000,00 DZD (55%)</text>
      <text x="690" y="300" font-family="sans-serif" font-size="16" fill="#94a3b8">Total global : 8 400 000,00 DZD</text>
    </svg>
  `;
  await sharp(Buffer.from(desktopSvg)).png().toFile(path.join(publicDir, 'screenshot-desktop.png'));

  console.log('PWA Icons and Screenshots generated successfully!');
}

generate().catch(err => {
  console.error(err);
  process.exit(1);
});
