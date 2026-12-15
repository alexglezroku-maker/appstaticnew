export interface Sport {
  id: string;
  nombre: string;
  emoji: string;
  host: string;
  envKey: string;
  path: string;
}

export const SPORTS: Sport[] = [
  {
    id: "football",
    nombre: "Fútbol",
    emoji: "⚽",
    host: "https://v3.football.api-sports.io",
    envKey: "API_SPORTS_FOOTBALL_KEY",
    path: "",
  },
  {
    id: "basketball",
    nombre: "Baloncesto",
    emoji: "🏀",
    host: "https://v1.basketball.api-sports.io",
    envKey: "API_SPORTS_BASKETBALL_KEY",
    path: "",
  },
  {
    id: "baseball",
    nombre: "Béisbol",
    emoji: "⚾",
    host: "https://v1.baseball.api-sports.io",
    envKey: "API_SPORTS_BASEBALL_KEY",
    path: "",
  },
  {
    id: "hockey",
    nombre: "Hockey hielo",
    emoji: "🏒",
    host: "https://v1.hockey.api-sports.io",
    envKey: "API_SPORTS_HOCKEY_KEY",
    path: "",
  },
  {
    id: "volleyball",
    nombre: "Voleibol",
    emoji: "🏐",
    host: "https://v1.volleyball.api-sports.io",
    envKey: "API_SPORTS_VOLLEY_KEY",
    path: "",
  },
  {
    id: "handball",
    nombre: "Balonmano",
    emoji: "🤾",
    host: "https://v1.handball.api-sports.io",
    envKey: "API_SPORTS_HANDBALL_KEY",
    path: "",
  },
  {
    id: "mma",
    nombre: "MMA",
    emoji: "🥊",
    host: "https://v1.mma.api-sports.io",
    envKey: "API_SPORTS_MMA_KEY",
    path: "",
  },
];

export function getSport(id: string | null | undefined): Sport | null {
  return SPORTS.find((s) => s.id === id) ?? null;
}

export function sportEnabled(s: Sport): boolean {
  return !!process.env[s.envKey];
}

export function enabledSports(): Sport[] {
  return SPORTS.filter(sportEnabled);
}
