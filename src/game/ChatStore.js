export class ChatStore {
  constructor() {
    this.chats = new Map(); // contactId -> { messages, lastAt, reputation }
    this.reputationChangeListeners = new Set();
  }

  reset() {
    this.chats.clear();
  }

  addMessage(contactId, message) {
    if (!this.chats.has(contactId)) {
      this.chats.set(contactId, { messages: [], lastAt: Date.now(), reputation: 0 });
    }
    const chat = this.chats.get(contactId);
    chat.messages.push(message);
    chat.lastAt = Date.now();
  }

  addReputation(contactId, delta) {
    if (!delta) return 0;
    this.ensureContact(contactId);
    const chat = this.chats.get(contactId);
    chat.reputation = clamp((chat.reputation || 0) + delta, -100, 100);
    this.reputationChangeListeners.forEach(fn => fn(contactId, chat.reputation, delta));
    return chat.reputation;
  }

  getReputation(contactId) {
    return this.chats.get(contactId)?.reputation ?? 0;
  }

  getReputationStars(contactId) {
    return reputationToStars(this.getReputation(contactId));
  }

  onReputationChange(fn) {
    this.reputationChangeListeners.add(fn);
    return () => this.reputationChangeListeners.delete(fn);
  }

  getMessages(contactId) {
    return this.chats.get(contactId)?.messages || [];
  }

  getContactList() {
    return Array.from(this.chats.entries())
      .sort((a, b) => b[1].lastAt - a[1].lastAt)
      .map(([id, data]) => {
        const last = data.messages[data.messages.length - 1];
        return {
          id,
          lastMessage: last?.content || '',
          lastAt: data.lastAt,
        };
      });
  }

  ensureContact(contactId) {
    if (!this.chats.has(contactId)) {
      this.chats.set(contactId, { messages: [], lastAt: Date.now(), reputation: 0 });
    }
  }

  hasContact(contactId) {
    return this.chats.has(contactId);
  }
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function reputationToStars(rep) {
  if (rep >= 40) return 5;
  if (rep >= 15) return 4;
  if (rep > -15) return 3;
  if (rep > -40) return 2;
  return 1;
}

export function reputationLabel(stars) {
  return ['', 'Verachtet', 'Kühl', 'Neutral', 'Geschätzt', 'Vertraut'][stars] || '';
}
