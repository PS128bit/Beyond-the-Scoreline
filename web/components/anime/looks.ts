/**
 * How each player in the replays looks, drawn as an anime character: skin tone, hair style
 * and colour, facial hair. Based on how they looked in that era. Anyone not listed (crowd
 * players from the freeze frames) gets a team-neutral default.
 */
export type Hair = "quiff" | "short" | "crop" | "buzz" | "bald" | "long" | "afro" | "slick" | "spiky" | "messy";
export type Beard = "none" | "stubble" | "full";
export type Look = { skin: string; hair: Hair; hairColour: string; beard: Beard; band?: string };

const SKIN = {
  fair: "#f3d3b3",
  light: "#ecc39c",
  olive: "#e0ad82",
  tan: "#c98f62",
  brown: "#9a6440",
  deep: "#6e4429",
};
const DARK = "#1d140e", BROWN = "#3b2617", MID = "#6b4a2a", BLOND = "#b58a4c", BLACK = "#0f0c0a";

const L = (skin: keyof typeof SKIN, hair: Hair, hairColour: string, beard: Beard = "none", band?: string): Look => ({
  skin: SKIN[skin], hair, hairColour, beard, band,
});

export const LOOKS: Record<string, Look> = {
  "Cristiano Ronaldo dos Santos Aveiro": L("olive", "quiff", BROWN),
  // Spain 2018
  "Diego da Silva Costa": L("tan", "crop", DARK, "stubble"),
  "José Ignacio Fernández Iglesias": L("light", "short", BROWN, "stubble"),
  "Francisco Román Alarcón Suárez": L("olive", "short", DARK, "full"),
  "David Josué Jiménez Silva": L("light", "buzz", DARK, "stubble"),
  "Sergio Busquets i Burgos": L("light", "short", DARK, "stubble"),
  "Gerard Piqué Bernabéu": L("fair", "short", MID, "full"),
  "Jordi Alba Ramos": L("olive", "slick", DARK),
  "Jorge Resurrección Merodio": L("light", "short", MID, "full"),
  "David de Gea Quintana": L("light", "messy", DARK, "stubble"),
  // Portugal
  "Gonçalo Manuel Ganchinho Guedes": L("olive", "slick", DARK),
  "Kléper Laveran Lima Ferreira": L("tan", "buzz", DARK, "stubble"),
  "William Silva de Carvalho": L("brown", "buzz", BLACK, "full"),
  "Cédric Ricardo Alves Soares": L("olive", "short", DARK, "stubble"),
  "Bernardo Mota Veiga de Carvalho e Silva": L("light", "messy", DARK),
  "Bruno Miguel Borges Fernandes": L("olive", "short", DARK, "full"),
  "Nélson Cabral Semedo": L("brown", "buzz", BLACK),
  "Rafael Alexandre Fernandes Ferreira da Silva": L("olive", "short", DARK, "stubble"),
  "Raphaël Adelino José Guerreiro": L("olive", "short", DARK),
  "Renato Júnior Luz Sanches": L("deep", "afro", BLACK),
  "Rui Pedro dos Santos Patrício": L("light", "short", DARK, "stubble"),
  // Hungary
  "Péter Gulácsi": L("fair", "short", MID),
  // Juventus 2017
  "Alex Sandro Lobo Silva": L("brown", "buzz", BLACK, "full"),
  "Gonzalo Gerardo Higuaín": L("light", "short", DARK, "stubble"),
  "Leonardo Bonucci": L("light", "slick", DARK, "stubble"),
  "Miralem Pjanić": L("fair", "buzz", MID, "stubble"),
  "Mario Mandžukić": L("fair", "long", BROWN, "stubble"),
  "Sami Khedira": L("olive", "short", DARK, "stubble"),
  "Gianluigi Buffon": L("olive", "short", DARK, "stubble"),
  // Real Madrid
  "Carlos Henrique Casimiro": L("tan", "buzz", DARK, "stubble"),
  "Daniel Carvajal Ramos": L("light", "short", DARK, "full"),
  "Karim Benzema": L("olive", "buzz", DARK, "full"),
  "Luka Modrić": L("fair", "long", BLOND, "none", "#f5f5f4"),
  "Marcelo Vieira da Silva Júnior": L("brown", "afro", BLACK),
  "Marco Asensio Willemsen": L("light", "short", MID),
  "Sergio Ramos García": L("tan", "slick", DARK, "full"),
  "Toni Kroos": L("fair", "short", MID),
  "Keylor Navas Gamboa": L("tan", "short", DARK, "full"),
  "Mesut Özil": L("olive", "slick", DARK),
  "Ángel Fabián Di María Hernández": L("olive", "messy", DARK),
  "Álvaro Arbeloa Coca": L("light", "short", DARK, "stubble"),
  "Iker Casillas Fernández": L("light", "short", DARK, "stubble"),
  // Barcelona 2012
  "Adriano Correia Claro": L("brown", "buzz", BLACK),
  "Alexis Alejandro Sánchez Sánchez": L("tan", "spiky", BLACK),
  "Andrés Iniesta Luján": L("fair", "bald", MID),
  "Cristian Tello Herrera": L("tan", "short", BLACK),
  "Lionel Andrés Messi Cuccittini": L("light", "short", MID),
  "Víctor Valdés Arribas": L("light", "buzz", DARK, "stubble"),
};

const CROWD_HAIR: Hair[] = ["short", "crop", "buzz", "messy", "slick", "short"];
const CROWD_SKIN = [SKIN.light, SKIN.olive, SKIN.tan, SKIN.fair, SKIN.brown, SKIN.olive];

export function lookFor(name: string | undefined, id: string): Look {
  if (name && LOOKS[name]) return LOOKS[name];
  const h = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11);
  return {
    skin: CROWD_SKIN[h % CROWD_SKIN.length],
    hair: CROWD_HAIR[(h >> 3) % CROWD_HAIR.length],
    hairColour: [DARK, BROWN, MID, BLACK][(h >> 5) % 4],
    beard: (["none", "stubble", "none", "full"] as Beard[])[(h >> 7) % 4],
  };
}
