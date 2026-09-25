// Adds the partner, borrowing and trading choices to an NPC's chatter, so every random chat
// ends with the same small menu (contracts 16). Each choice has a reply node from the NPC.

import type { Dialogue, DialogueChoice, DialogueNode } from '../schema';

// One menu entry: the choice the player picks and the NPC's answer.
export interface MenuEntry {
  key: string; // reply node id, e.g. 'hired'
  choice: Omit<DialogueChoice, 'next'>;
  reply: string;
}

// Returns a copy of each chat with the menu added to its start node, plus a way out.
export function withMenu(chats: Dialogue[], speaker: string, entries: MenuEntry[]): Dialogue[] {
  return chats.map((chat) => {
    const start = chat.nodes.start;
    const choices: DialogueChoice[] = entries.map((entry) => ({ ...entry.choice, next: entry.key }));
    choices.push({ text: 'See you around.', next: 'end' });
    const nodes: Record<string, DialogueNode> = { start: { ...start, choices } };
    for (const entry of entries) nodes[entry.key] = { speaker, text: entry.reply };
    return { id: chat.id, nodes };
  });
}
