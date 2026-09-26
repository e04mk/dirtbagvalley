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

  // Big-wall gear (M3): what a route on El Cap, Half Dome or the Column asks for beyond the
  // free-climbing rack. 1994 mail-order prices from the Mountain Shop.
  gear('aiders', 'Pair of aiders', 5000, 2),                // webbing ladders, clipped to the piece
  gear('ascenders', 'Pair of ascenders', 14500, 1.5),       // jumars, for the second and the haul line
  gear('haul_bag', 'Haul bag', 14000, 8),                   // "the pig", empty weight
  gear('double_rack', 'Doubled aid rack', 18000, 6),        // stoppers and cams, two of everything
  gear('portaledge', 'Portaledge', 32000, 9),                // a cot that hangs off two bolts
  gear('hooks', 'Set of aid hooks', 2500, 1),                // talons, logans, grifters
  gear('copperheads', 'Set of copperheads', 3500, 0.5),      // soft-metal heads, hammered into seams
  gear('beaks', 'Set of birdbeaks', 4500, 1),                // thin pitons for blank seams
  gear('rivet_hangers', 'Rivet hangers', 1500, 0.2),          // for the rivet ladders on the blankest rock
  gear('storm_fly', 'Portaledge storm fly', 12000, 3),        // a rain fly, for when El Cap weeps
];
