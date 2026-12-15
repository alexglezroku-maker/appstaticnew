export interface SportModelConfig {
  id: string;
  unidad: string;
  maxScore: number;
  homeAdvantage: number;
  rho: number;
  allowsDraw: boolean;
  lowScoring: boolean;

  weights: {
    attack: number;
    defense: number;
    form: number;
    position: number;
    h2h: number;
  };

  extras: {
    rest?: number;
    pitcher?: number;
    powerPlay?: number;
    pace?: number;
    homeSplit?: number;
  };
}

export const SPORT_MODELS: Record<string, SportModelConfig> = {
  football: {
    id: "football",
    unidad: "goles",
    maxScore: 10,
    homeAdvantage: 0.45,
    rho: -0.13,
    allowsDraw: true,
    lowScoring: true,
    weights: { attack: 0.35, defense: 0.25, form: 0.2, position: 0.1, h2h: 0.1 },
    extras: { homeSplit: 0.5 },
  },
  basketball: {
    id: "basketball",
    unidad: "puntos",
    maxScore: 130,
    homeAdvantage: 0.25,
    rho: 0,
    allowsDraw: false,
    lowScoring: false,
    weights: { attack: 0.3, defense: 0.3, form: 0.2, position: 0.1, h2h: 0.1 },
    extras: { pace: 0.3, rest: 0.15 },
  },
  baseball: {
    id: "baseball",
    unidad: "carreras",
    maxScore: 15,
    homeAdvantage: 0.15,
    rho: -0.05,
    allowsDraw: false,
    lowScoring: true,
    weights: { attack: 0.3, defense: 0.2, form: 0.15, position: 0.1, h2h: 0.05 },
    extras: { pitcher: 0.4, rest: 0.1 },
  },
  hockey: {
    id: "hockey",
    unidad: "goles",
    maxScore: 12,
    homeAdvantage: 0.3,
    rho: -0.1,
    allowsDraw: true,
    lowScoring: true,
    weights: { attack: 0.25, defense: 0.2, form: 0.2, position: 0.1, h2h: 0.1 },
    extras: { powerPlay: 0.3, rest: 0.15 },
  },
  volleyball: {
    id: "volleyball",
    unidad: "sets",
    maxScore: 5,
    homeAdvantage: 0.2,
    rho: 0,
    allowsDraw: false,
    lowScoring: false,
    weights: { attack: 0.35, defense: 0.25, form: 0.2, position: 0.15, h2h: 0.05 },
    extras: {},
  },
  handball: {
    id: "handball",
    unidad: "goles",
    maxScore: 40,
    homeAdvantage: 0.35,
    rho: -0.08,
    allowsDraw: true,
    lowScoring: false,
    weights: { attack: 0.3, defense: 0.25, form: 0.2, position: 0.15, h2h: 0.1 },
    extras: {},
  },
  mma: {
    id: "mma",
    unidad: "rounds",
    maxScore: 5,
    homeAdvantage: 0.05,
    rho: 0,
    allowsDraw: false,
    lowScoring: false,
    weights: { attack: 0.3, defense: 0.25, form: 0.3, position: 0.05, h2h: 0.1 },
    extras: {},
  },
};

export function getSportModel(id: string): SportModelConfig {
  return SPORT_MODELS[id] ?? SPORT_MODELS.football;
}
