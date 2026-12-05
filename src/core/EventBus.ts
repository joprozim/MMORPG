export type GameEvent =
  | { type: "PLAYER_DAMAGED"; amount: number }
  | { type: "PLAYER_HEALED"; amount: number }
  | { type: "ENEMY_DAMAGED"; enemyId: string; amount: number; isCrit?: boolean }
  | { type: "ENEMY_DIED"; enemyId: string; drops?: string[] }
  | { type: "LOOT_PICKED"; itemId: string }
  | { type: "TELEMETRY"; message: string };

type Listener<T extends GameEvent["type"]> = (event: Extract<GameEvent, { type: T }>) => void;

export class EventBus {
  private listeners = new Map<GameEvent["type"], Set<(event: GameEvent) => void>>();

  on<T extends GameEvent["type"]>(type: T, callback: Listener<T>) {
    const listeners = this.listeners.get(type) ?? new Set<(event: GameEvent) => void>();
    const wrapped = (event: GameEvent) => callback(event as Extract<GameEvent, { type: T }>);
    listeners.add(wrapped);
    this.listeners.set(type, listeners);
    return () => listeners.delete(wrapped);
  }

  emit(event: GameEvent) {
    this.listeners.get(event.type)?.forEach(listener => listener(event));
  }
}