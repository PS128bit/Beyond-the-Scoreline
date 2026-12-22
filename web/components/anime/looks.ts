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
  // UCL finals 2016 and 2018
  "Gareth Frank Bale": L("fair", "slick", MID, "full"),
  "Raphaël Varane": L("brown", "buzz", BLACK),
  "Antoine Griezmann": L("light", "short", BLOND, "stubble"),
  "Diego Roberto Godín Leal": L("light", "short", DARK, "stubble"),
  "Gabriel Fernández Arenas": L("light", "buzz", DARK, "stubble"),
  "Juan Francisco Torres Belén": L("light", "short", DARK, "stubble"),
  "Yannick Ferreira Carrasco": L("tan", "short", DARK),
  "Jan Oblak": L("fair", "short", MID),
  "Sadio Mané": L("deep", "buzz", BLACK, "stubble"),
  "Dejan Lovren": L("fair", "short", DARK, "full"),
  "James Philip Milner": L("fair", "short", MID),
  "Loris Karius": L("fair", "slick", MID),
  // Euro 2020
  "Diogo José Teixeira da Silva": L("olive", "short", DARK, "stubble"),
  "João Filipe Iria Santos Moutinho": L("light", "buzz", DARK, "stubble"),
  "Joshua Kimmich": L("fair", "short", BLOND),
  "Kai Havertz": L("fair", "messy", MID),
  "Robin Gosens": L("fair", "slick", MID, "stubble"),
  "Mats Hummels": L("fair", "slick", MID, "stubble"),
  "Matthias Ginter": L("fair", "short", MID),
  "Thomas Müller": L("fair", "short", MID),
  "İlkay Gündoğan": L("olive", "slick", DARK, "full"),
  "Manuel Neuer": L("fair", "short", BLOND),
  "Paul Pogba": L("deep", "buzz", BLOND),
  "Corentin Tolisso": L("brown", "buzz", BLACK),
  "Jules Koundé": L("deep", "afro", BLACK),
  "Hugo Lloris": L("fair", "short", MID),
  "Thorgan Hazard": L("fair", "short", MID),
  "Thomas Meunier": L("fair", "short", MID, "full"),
  "Jan Vertonghen": L("fair", "slick", MID, "stubble"),
  "Youri Tielemans": L("fair", "short", MID),
  "Kevin De Bruyne": L("fair", "short", "#c46b2a"),
  "Romelu Lukaku Menama": L("deep", "buzz", BLACK, "stubble"),
  "Thibaut Courtois": L("fair", "short", MID),
  // World Cup 2018: Portugal 1–0 Morocco
  "José Miguel da Rocha Fonte": L("fair", "short", DARK, "full"),
  "João Mário Naval da Costa Eduardo": L("olive", "short", DARK, "stubble"),
  "Adrien Sebastian Perruchet Silva": L("light", "short", DARK, "stubble"),
  "Munir Mohand Mohamedi": L("tan", "buzz", BLACK, "full"),
  "Medhi Amine El Mouttaqi Benatia": L("tan", "bald", BLACK, "full"),
  "Romain Saïss": L("olive", "slick", DARK, "full"),
  "Manuel Marouan da Costa Trinidade": L("tan", "buzz", BLACK, "stubble"),
  "Hamza Mendyl": L("brown", "short", BLACK),
  "Nordin Amrabat": L("tan", "buzz", BLACK, "full"),
  "Karim El Ahmadi Al Aroos": L("brown", "buzz", BLACK, "full"),
  "Mbark Boussoufa": L("tan", "buzz", BLACK, "full"),
  "Hakim Ziyech": L("tan", "slick", DARK, "stubble"),
  "Younès Belhanda": L("tan", "short", BLACK, "full"),
  "Khalid Boutaïb": L("brown", "buzz", BLACK, "full"),
  "Achraf Hakimi Mouh": L("tan", "short", BLACK),
  // Clásico, October 2012
  "Xabier Alonso Olano": L("light", "short", BROWN, "full"),
  "Francesc Fàbregas i Soler": L("light", "short", DARK, "stubble"),
  "Xavier Hernández Creus": L("light", "short", DARK, "stubble"),
  "Pedro Eliezer Rodríguez Ledesma": L("olive", "short", DARK, "stubble"),
  // UCL final 2009
  "Samuel Eto'o Fils": L("deep", "crop", BLACK),
  "Edwin van der Sar": L("fair", "buzz", BLOND),
  "Carles Puyol i Saforcada": L("light", "long", BROWN),
  // UCL final 2014
  "Álvaro Borja Morata Martín": L("light", "short", BROWN),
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
