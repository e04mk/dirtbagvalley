// What the open list shows (menu, map, store, pack or dialogue choices), for the debug hook:
// tests can press ArrowDown until the label they want is selected, instead of counting rows.

export type ListView = { title: string; items: string[]; selected: number };

let shown: ListView | null = null;

export function setListView(list: ListView | null): void {
  shown = list;
}

export function currentListView(): ListView | null {
  return shown ? { ...shown, items: [...shown.items] } : null;
}
