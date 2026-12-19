// Add your projects here / Tutaj wpisujesz swoje projekty.
// Copy the example below into the [ ... ] brackets and fill in your details:
// Skopiuj poniższy przykład do środka nawiasów [ ... ] i uzupełnij dane:
//
// {
//   name: { pl: 'Kalkulator', en: 'Calculator' },
//   description: { pl: 'Prosty kalkulator w JavaScript.', en: 'A simple calculator in JavaScript.' },
//   link: './calculator/index.html',
//   color: 'teal',
//   icon: 'gamepad',
//   date: '2026-12-18',
//   festive: false
// }
//
// Available icons / Dostępne ikony: 'blocks', 'snowman', 'plane', 'flag', 'gamepad'
//
// Available colors / Dostępne kolory: 'teal', 'sky', 'emerald', 'blue', 'cyan'

window.PROJECTS = [
  {
    name: { pl: 'Wieża', en: 'Tower Stack' },
    description: {
      pl: 'Zatrzymuj ślizgające się klocki, tnij wystające krawędzie i buduj jak najwyższą wieżę. Zdobądź combo idealnych trafień!',
      en: 'Stop sliding blocks, slice off overhanging edges and build the tallest tower. Chain perfect drops for combos!'
    },
    link: './sky-stacker/index.html',
    color: 'cyan',
    icon: 'blocks',
    date: '2026-12-29'
  },
  {
    name: { pl: 'Bitwa na śnieżki', en: 'Snowball Fight' },
    description: {
      pl: 'Rzucaj śnieżkami z pierwszej osoby w bałwanka, chłopca, dziewczynę lub Mikołaja. Zbieraj śnieg i nabijaj punkty!',
      en: 'Throw snowballs in first person at a snowman, boy, girl or Santa. Gather snow and score hits!'
    },
    link: './snowball-fight/index.html',
    color: 'sky',
    icon: 'snowman',
    date: '2026-12-18',
    festive: true
  },
  {
    name: { pl: 'Papierowy samolocik', en: 'Paper Plane' },
    description: {
      pl: 'Wystrzel papierowego samolocika z procy, szybuj na prądach powietrza, zbieraj gwiazdki i pobij rekord dystansu!',
      en: 'Launch a paper plane from a slingshot, ride air currents, collect stars and beat your distance record!'
    },
    link: './paper-plane/index.html',
    color: 'teal',
    icon: 'plane',
    date: '2026-12-06'
  },
  {
    name: { pl: 'Mini Drift', en: 'Mini Drift' },
    description: {
      pl: '10 torów z przeszkodami, driftem i duchem Twojego najlepszego okrążenia. Wybierz trasę i ścigaj się palcami lub klawiaturą!',
      en: '10 tracks with obstacles, drifting and a ghost of your best lap. Pick a circuit and race with touch or keyboard!'
    },
    link: './mini-drift/index.html',
    color: 'emerald',
    icon: 'flag',
    date: '2026-11-28'
  }
];
