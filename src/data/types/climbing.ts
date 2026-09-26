// Climbing: requirement checklists, crags, and big walls with their pitches.

import type { Phase, LocationId, ItemId } from './ids';

// One line on a wall or crag requirement checklist.
export interface Requirement {
  label: string;
  item?: ItemId;
  count?: number;
  partner?: boolean;
  anyOf?: Requirement[]; // met if any one of these is (a small rack OR a partner for the day)
  rack?: true;           // a rack line: a partner who brings a rack covers it
}

export interface Crag {
  id: string;
  name: string;
  locationId: LocationId; // where you stand to climb it
  grade: string;
  needs: Requirement[];
  minSkill?: number;   // refused below this skill (Astroman: 60)
  skillCap: number;
  bootyChance: number; // 0..1
  booty?: ItemId[];    // what a booty roll can find, one picked at random
  phaseCost: number;
  hours?: Phase[];     // when you can climb it (crags are daylight only)
  route?: { x: number; topY: number }; // climbing animation: base x (location-wide), top y
}

export interface Pitch {
  n: number;
  grade: string;
  crux: boolean;
  difficulty: number;
  ledge: 'none' | 'small' | 'bivy';
  note?: string;
  // The crux mini-game's numbers (contracts M3). Present only when crux is true.
  cruxParams?: { moves: number; pumpRate: number; gearSpacing: number };
}

export interface Wall {
  id: string;
  name: string;
  grade: string;
  days: number;
  minSkill: number;
  needs: Requirement[];
  multiplier: number;
  pitches: Pitch[];
  startLocation: LocationId;  // where you stand to start_wall (contracts M3)
  approachPhases: number;     // time spent walking in before the wall starts (Half Dome: 1)
  approachWater?: number;     // water jugs the approach itself eats, on top of wall supplies
  topPartnerOnly?: true;      // only a tier: 'top' partner can climb this wall (Sea of Dreams)
  summitText: string;         // strings key: shown when you top out this wall
  bailText: string;           // strings key: shown when you rappel off this wall
}
