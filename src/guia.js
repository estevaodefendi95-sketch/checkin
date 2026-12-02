// Guia visual de medidas: figura do corpo com o ponto ou a faixa de cada medida.
const FRONT = `
<g class="body">
<ellipse cx="100" cy="36" rx="20" ry="24"/>
<rect x="90" y="56" width="20" height="20" rx="6"/>
<path d="M58 82 Q100 70 142 82 L150 98 Q146 150 128 200 Q134 228 138 262 L62 262 Q66 228 72 200 Q54 150 50 98 Z"/>
<path d="M52 92 L40 170 L34 240" class="limb" stroke-width="20"/>
<path d="M148 92 L160 170 L166 240" class="limb" stroke-width="20"/>
<path d="M82 256 L78 340 L78 420" class="limb" stroke-width="32"/>
<path d="M118 256 L122 340 L122 420" class="limb" stroke-width="32"/>
</g>
<g class="marks"><circle cx="78" cy="118" r="3"/><circle cx="122" cy="118" r="3"/><circle cx="100" cy="212" r="2.5"/><path d="M60 178 Q100 186 140 178" /><path d="M66 222 Q72 206 82 200 M134 222 Q128 206 118 200"/></g>`;
const BACK = `
<g class="body">
<ellipse cx="100" cy="36" rx="20" ry="24"/>
<rect x="90" y="56" width="20" height="20" rx="6"/>
<path d="M58 82 Q100 70 142 82 L150 98 Q146 150 128 200 Q134 228 138 262 L62 262 Q66 228 72 200 Q54 150 50 98 Z"/>
<path d="M52 92 L40 170 L34 240" class="limb" stroke-width="20"/>
<path d="M148 92 L160 170 L166 240" class="limb" stroke-width="20"/>
<path d="M82 256 L78 340 L78 420" class="limb" stroke-width="32"/>
<path d="M118 256 L122 340 L122 420" class="limb" stroke-width="32"/>
</g>
<g class="marks"><path d="M100 80 V250"/><path d="M70 92 L86 98 L84 128 Z M130 92 L114 98 L116 128 Z"/><path d="M100 250 Q92 262 84 268 M100 250 Q108 262 116 268"/></g>`;

// faixa de circunferência
const band = (cx, cy, rx, rot = 0) =>
  `<g transform="rotate(${rot} ${cx} ${cy})"><ellipse class="hl-band" cx="${cx}" cy="${cy}" rx="${rx}" ry="${Math.max(4, rx * 0.18)}"/></g>`;
// ponto de dobra: marca + traço indicando a direção (v = vertical, d = diagonal)
const fold = (x, y, dir) => {
  const r = dir === "v" ? 0 : dir === "d" ? -45 : 45;
  return `<g transform="rotate(${r} ${x} ${y})"><line class="hl-fold" x1="${x}" y1="${y - 13}" x2="${x}" y2="${y + 13}"/></g><circle class="hl-dot" cx="${x}" cy="${y}" r="5"/><circle class="hl-ring" cx="${x}" cy="${y}" r="13"/>`;
};
const arrowH = `<line class="hl-fold" x1="182" y1="12" x2="182" y2="420"/><path class="hl-fill" d="M176 22 L182 10 L188 22 Z M176 410 L182 422 L188 410 Z"/>`;

export const GUIA = {
  peso: { t: "Peso", v: "f", hl: band(100, 170, 56, 0).replace("hl-band", "hl-band soft"), x: "De manhã, em jejum, depois de ir ao banheiro, com o mínimo de roupa e sempre na mesma balança, em piso firme." },
  altura: { t: "Altura", v: "f", hl: arrowH, x: "Descalço, calcanhares, glúteos, costas e cabeça encostados na parede, olhando para a frente. Inspire e segure no momento da leitura." },
  cintura: { t: "Cintura", v: "f", hl: band(100, 190, 30), x: "Na lateral do corpo, marque o ponto médio entre a última costela e a crista ilíaca (o osso do quadril). Fita paralela ao chão, no fim de uma expiração normal, sem encolher a barriga." },
  quadril: { t: "Quadril", v: "f", hl: band(100, 252, 40), x: "Maior circunferência dos glúteos (confira de lado). Pés juntos, glúteos relaxados, fita paralela ao chão." },
  abdomen: { t: "Abdômen (umbigo)", v: "f", hl: band(100, 212, 32), x: "Na altura do umbigo, abdômen relaxado, no fim de uma expiração normal." },
  pescoco: { t: "Pescoço", v: "f", hl: band(100, 68, 13, -8), x: "Logo abaixo do pomo de adão, com a fita levemente inclinada para baixo na frente. Cabeça reta, olhando para a frente, ombros relaxados." },
  braco: { t: "Braço (relaxado)", v: "f", hl: band(46, 132, 14, -8), x: "Braço direito relaxado ao lado do corpo. Marque o ponto médio entre a ponta do ombro (acrômio) e a ponta do cotovelo (olécrano) e meça ali. É a medida usada na CMB." },
  peitoral: { t: "Peitoral", v: "f", hl: band(100, 118, 50), x: "Na linha dos mamilos, braços relaxados, no fim de uma expiração normal. Fita passando logo abaixo das axilas nas costas." },
  coxa: { t: "Coxa (medial)", v: "f", hl: band(80, 300, 19, -3), x: "Em pé, peso nas duas pernas. Ponto médio entre a virilha (prega inguinal) e a borda de cima da patela, coxa direita." },
  panturrilha: { t: "Panturrilha", v: "f", hl: band(78, 370, 16), x: "Em pé, peso nas duas pernas. Maior volume da panturrilha direita." },
  gord: { t: "Bioimpedância / balança", v: "f", hl: band(100, 170, 56).replace("hl-band", "hl-band soft"), x: "Mesmo aparelho e mesmo horário. Jejum de 4 h, bexiga vazia, sem treino nem álcool nas 12 h anteriores. A hidratação muda o resultado." },
  d_peitoral: { t: "Dobra peitoral / torácica", v: "f", hl: fold(70, 104, "d"), x: "Dobra diagonal, na metade da distância entre a axila e o mamilo, lado direito." },
  d_abdominal: { t: "Dobra abdominal", v: "f", hl: fold(88, 212, "v"), x: "Dobra vertical, 2 cm à direita do umbigo." },
  d_coxa: { t: "Dobra da coxa", v: "f", hl: fold(80, 300, "v"), x: "Dobra vertical na frente da coxa direita, no ponto médio entre a virilha e a patela. Peso apoiado na perna esquerda." },
  d_tricipital: { t: "Dobra tricipital", v: "b", hl: fold(156, 132, "v"), x: "Atrás do braço direito, dobra vertical no ponto médio entre ombro e cotovelo, braço relaxado." },
  d_subescapular: { t: "Dobra subescapular", v: "b", hl: fold(124, 140, "d2"), x: "Dobra diagonal (cerca de 45°, para baixo e para fora), 2 cm abaixo da ponta inferior da escápula direita." },
  d_axilar: { t: "Dobra axilar média", v: "f", hl: fold(53, 150, "v"), x: "Dobra vertical na linha do meio da axila, na altura da ponta do esterno (apêndice xifoide)." },
  d_suprailiaca: { t: "Dobra suprailíaca", v: "f", hl: fold(66, 208, "d"), x: "Dobra diagonal logo acima da crista ilíaca, na linha da frente da axila (linha axilar anterior)." },
};

const PE = "Lado direito do corpo. Pinça a pele com polegar e indicador, adipômetro 1 cm ao lado, leitura em 2 s. Meça 2 a 3 vezes e use a média.";
const PC = "Fita flexível e inextensível, justa na pele sem apertar, paralela ao chão. Meça 2 vezes e use a média.";

export function guiaSVG(k) {
  const g = GUIA[k];
  return `<svg viewBox="0 0 200 430" role="img" aria-label="Local da medida: ${g.t}">${g.v === "b" ? BACK : FRONT}${g.hl}</svg>`;
}
export function guiaRodape(k) {
  return k.startsWith("d_") ? PE : ["peso", "altura", "gord"].includes(k) ? "" : PC;
}
