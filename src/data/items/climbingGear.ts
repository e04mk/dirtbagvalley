// Climbing gear from the Mountain Shop (M2). Values are trade value in cents; the shop's
// 1994 prices are in stores.ts. Weights in pounds.

import type { Item } from '../schema';

function gear(id: string, name: string, value: number, weight: number): Item {
  return { id, name, kind: 'gear', value, icon: `icon_${id}`, weight };
}

export const climbingGearItems: Item[] = [
  gear('rope', '50 m rope', 7000, 9),                      // 10.5 mm, the 1994 standard
  gear('harness', 'Harness', 2500, 1),                     // swamis are passé
  gear('belay_device', 'Figure-eight', 700, 0.3),          // the ATC is new and suspicious
  gear('small_rack', 'Small rack', 6000, 5),               // stoppers, hexes, slings, biners
  gear('cams', 'Set of Friends', 11000, 3),                // four cams, spring-loaded magic
  gear('backpack', 'Backpack', 1500, 3),                   // keeps your snacks off the ground
];
