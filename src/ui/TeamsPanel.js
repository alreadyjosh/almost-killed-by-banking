import { CHARACTERS } from '../data/characters.js';
import { AIService } from '../game/AIService.js';
import { escapeHTML } from './apps/common.js';
import { reputationToStars, reputationLabel } from '../game/ChatStore.js';

export class TeamsPanel {
  constructor(chatStore) {
    this.chatStore = chatStore;
    this.container = null;
    this.activeContactId = null;
    this.onQuestComplete = null;
    this.onVibeScore = null; // fn(contactId, {vibeScore, vibeReason})
    this.currentContext = null;
    this.unread = new Set();
    this.pendingScrollBottom = false;
    this.isSending = false;
    this.quickReplies = null;
    this.conversationsEnded = new Set();
    this.contactDirectory = []; // charIds visible in "Team" section
    this.chatContext = null; // { deptId, deptName } for context building
    this.build();
  }

  setContactDirectory(charIds, chatContext) {
    this.contactDirectory = Array.isArray(charIds) ? charIds.slice() : [];
    if (chatContext) this.chatContext = chatContext;
    this.refreshSidebar();
  }

  build() {
    this.container = document.createElement('div');
    this.container.className = 'teams-app';
    this.container.innerHTML = `
      <div class="teams-shell">
        <div class="teams-titlebar">
          <span class="teams-logo">💬 Microsoft Teams — AKB</span>
        </div>
        <div class="teams-body">
          <div class="teams-sidebar" id="teams-sidebar"></div>
          <div class="teams-chat">
            <div class="teams-chat-header" id="teams-chat-header">
              Wähle einen Kontakt links, um zu chatten.
            </div>
            <div class="teams-messages" id="teams-messages"></div>
            <div class="teams-typing" id="teams-typing" style="display:none">
              <span></span><span></span><span></span> tippt...
            </div>
            <div class="teams-quick-replies" id="teams-quick-replies" style="display:none"></div>
            <div class="teams-input-bar" id="teams-input-bar" style="display:none">
              <textarea
                class="teams-input"
                id="teams-input"
                placeholder="Nachricht schreiben..."
                rows="1"
              ></textarea>
              <button class="teams-send" id="teams-send">Senden</button>
            </div>
          </div>
        </div>
      </div>`;
    this.hide();
    this.attachEvents();
  }

  attachEvents() {
    const input = this.container.querySelector('#teams-input');
    const send = this.container.querySelector('#teams-send');
    send.addEventListener('click', () => this.sendCurrent());
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendCurrent();
      }
    });
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(120, input.scrollHeight) + 'px';
    });
  }

  mount(parent) {
    parent.appendChild(this.container);
  }

  show() {
    this.container.style.display = 'flex';
    this.refreshSidebar();
    if (this.activeContactId) this.refreshMessages();
    if (this.pendingScrollBottom) this.scrollToBottom();
  }

  hide() {
    this.container.style.display = 'none';
  }

  get isVisible() {
    return this.container.style.display !== 'none';
  }

  refreshSidebar() {
    const sidebar = this.container.querySelector('#teams-sidebar');
    const contacts = this.chatStore.getContactList();
    const contactIdsWithChats = new Set(contacts.map(c => c.id));
    const directoryOnly = this.contactDirectory.filter(id => !contactIdsWithChats.has(id) && CHARACTERS[id]);

    let html = '';

    if (contacts.length) {
      html += `<div class="teams-section-title">Chats</div>`;
      html += contacts.map(c => this.renderContactRow(c.id, c.lastMessage)).join('');
    }

    if (directoryOnly.length) {
      html += `<div class="teams-section-title">Team</div>`;
      html += directoryOnly.map(id => this.renderContactRow(id, null)).join('');
    }

    if (!contacts.length && !directoryOnly.length) {
      html = '<div class="teams-empty-sidebar">Noch keine Chats.<br>Du wirst Nachrichten von deinem Team bekommen.</div>';
    }

    sidebar.innerHTML = html;
    sidebar.querySelectorAll('.teams-contact').forEach(el => {
      el.addEventListener('click', () => this.openContact(el.dataset.cid));
    });
  }

  renderContactRow(cid, lastMessage) {
    const ch = CHARACTERS[cid];
    const name = ch?.name || cid;
    const preview = lastMessage
      ? escapeHTML(lastMessage).slice(0, 60)
      : `<span class="teams-dir-hint">Chat starten...</span>`;
    const unread = this.unread.has(cid);
    const active = this.activeContactId === cid ? ' active' : '';
    const rep = this.chatStore.getReputation(cid);
    const stars = reputationToStars(rep);
    const starHTML = renderStars(stars);
    return `<div class="teams-contact${active}${unread ? ' unread' : ''}" data-cid="${cid}">
      <div class="teams-avatar" style="background:${ch?.color || '#888'}">${(name[0] || '?').toUpperCase()}</div>
      <div class="teams-contact-info">
        <div class="teams-contact-name">${name}${unread ? ' <span class="teams-unread-dot">●</span>' : ''}</div>
        <div class="teams-contact-preview">${preview}</div>
      </div>
      <div class="teams-rep-mini" title="${reputationLabel(stars)} (${rep >= 0 ? '+' : ''}${rep})">${starHTML}</div>
    </div>`;
  }

  refreshChatHeader() {
    if (!this.activeContactId) return;
    const ch = CHARACTERS[this.activeContactId];
    if (!ch) return;
    const header = this.container.querySelector('#teams-chat-header');
    if (!header) return;
    const rep = this.chatStore.getReputation(this.activeContactId);
    const stars = reputationToStars(rep);
    header.innerHTML = `
      <div class="teams-avatar" style="background:${ch.color || '#888'}">${(ch.name[0] || '?').toUpperCase()}</div>
      <div class="teams-header-main">
        <div class="teams-header-name">${ch.name || this.activeContactId}</div>
        <div class="teams-header-role">${ch.role || ''}</div>
      </div>
      <div class="teams-rep-badge" title="Reputation bei ${ch.name}: ${reputationLabel(stars)} (${rep >= 0 ? '+' : ''}${rep})">
        <div class="teams-rep-stars">${renderStars(stars)}</div>
        <div class="teams-rep-label">${reputationLabel(stars)}</div>
      </div>`;
  }

  openContact(contactId) {
    if (!CHARACTERS[contactId]) return;
    this.activeContactId = contactId;
    this.unread.delete(contactId);
    // Ensure this contact has a chat entry (may be empty from directory)
    this.chatStore.ensureContact(contactId);

    // If no explicit context is set (i.e. player initiated a freeform chat), use casual context
    if (!this.currentContext || this.currentContext._contactId !== contactId) {
      this.currentContext = {
        _contactId: contactId,
        deptId: this.chatContext?.deptId,
        playerName: this.chatContext?.playerName,
        currentQuest: '', // empty = casual chat
      };
    }

    this.refreshChatHeader();
    this.container.querySelector('#teams-input-bar').style.display = 'flex';
    this.refreshMessages();
    this.refreshSidebar();
    this.refreshQuickReplies();
    this.scrollToBottom();
    setTimeout(() => this.container.querySelector('#teams-input').focus(), 60);
  }

  setQuickReplies(contactId, choices, onPick) {
    this.quickReplies = { contactId, choices, onPick };
    this.refreshQuickReplies();
  }

  clearQuickReplies() {
    this.quickReplies = null;
    this.refreshQuickReplies();
  }

  refreshQuickReplies() {
    const el = this.container.querySelector('#teams-quick-replies');
    if (!el) return;
    if (!this.quickReplies || this.quickReplies.contactId !== this.activeContactId) {
      el.style.display = 'none';
      el.innerHTML = '';
      return;
    }
    el.style.display = 'flex';
    el.innerHTML = this.quickReplies.choices.map((c, i) => {
      const cls = c.score > 0 ? 'good' : c.score < 0 ? 'bad' : 'neutral';
      return `<button class="teams-chip teams-chip-${cls}" data-idx="${i}">${escapeHTML(c.text)}</button>`;
    }).join('');
    el.querySelectorAll('.teams-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx);
        const choice = this.quickReplies.choices[idx];
        const cb = this.quickReplies.onPick;
        this.clearQuickReplies();
        this.pickQuickReply(choice, cb);
      });
    });
  }

  async pickQuickReply(choice, onPick) {
    if (!this.activeContactId) return;
    this.chatStore.addMessage(this.activeContactId, { role: 'user', content: choice.text, time: timeStr() });
    this.refreshMessages();
    this.refreshSidebar();
    this.scrollToBottom();

    this.showTyping(true);
    try {
      const history = this.chatStore.getMessages(this.activeContactId)
        .slice(-20)
        .map(m => ({ role: m.role, content: m.content }));

      const res = await AIService.chat({
        characterId: this.activeContactId,
        history: history.slice(0, -1),
        playerMessage: choice.text,
        context: this.currentContext || {},
      });

      const replyText = (res.text && res.text.trim()) || '';
      // Mark the player's chip pick as "seen" (read receipt parity with free-text sends).
      const msgs = this.chatStore.getMessages(this.activeContactId);
      const lastPlayerMsg = [...msgs].reverse().find(m => m.role === 'user');
      if (lastPlayerMsg) lastPlayerMsg.seen = true;
      if (replyText) {
        this.chatStore.addMessage(this.activeContactId, { role: 'assistant', content: replyText, time: timeStr() });
      }
      this.refreshMessages();
      this.refreshSidebar();
      this.scrollToBottom();
    } catch {
      // ignore — quick reply score still applies below
    } finally {
      this.showTyping(false);
    }

    if (onPick) setTimeout(() => onPick(choice), 900);
  }

  refreshMessages() {
    const msgsEl = this.container.querySelector('#teams-messages');
    const messages = this.chatStore.getMessages(this.activeContactId);
    if (!messages.length) {
      msgsEl.innerHTML = '<div class="teams-empty-chat">Noch keine Nachrichten. Sag hallo!</div>';
      return;
    }
    // Find the last user message that has been marked seen (Teams-style single "Gesehen" indicator)
    let lastSeenUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'user' && messages[i].seen) { lastSeenUserIdx = i; break; }
    }
    msgsEl.innerHTML = messages.map((m, i) => {
      const cls = m.role === 'assistant' ? 'from-npc' : 'from-me';
      const seenBadge = (i === lastSeenUserIdx)
        ? `<div class="teams-seen">👁 Gesehen</div>`
        : '';
      return `<div class="teams-msg ${cls}">
        <div class="teams-bubble">${escapeHTML(m.content).replace(/\n/g, '<br>')}</div>
        <div class="teams-time">${m.time || ''}</div>
        ${seenBadge}
      </div>`;
    }).join('');
  }

  scrollToBottom() {
    const msgsEl = this.container.querySelector('#teams-messages');
    if (msgsEl) msgsEl.scrollTop = msgsEl.scrollHeight;
    this.pendingScrollBottom = false;
  }

  async sendCurrent() {
    if (!this.activeContactId || this.isSending) return;
    // When a scripted quick-reply decision is pending for this contact, the player must
    // pick a chip — block free-text so they can't rack up extra vibe score or fire a late
    // pick against an already-consumed quest.
    if (this.quickReplies && this.quickReplies.contactId === this.activeContactId) {
      const input = this.container.querySelector('#teams-input');
      if (input) { input.value = ''; input.placeholder = 'Bitte wähle eine der Antworten oben...'; }
      return;
    }
    const input = this.container.querySelector('#teams-input');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    input.style.height = 'auto';

    this.isSending = true;
    this.chatStore.addMessage(this.activeContactId, { role: 'user', content: text, time: timeStr() });
    this.refreshMessages();
    this.refreshSidebar();
    this.scrollToBottom();

    this.showTyping(true);

    try {
      const history = this.chatStore.getMessages(this.activeContactId)
        .slice(-20)
        .map(m => ({ role: m.role, content: m.content }));

      const res = await AIService.chat({
        characterId: this.activeContactId,
        history: history.slice(0, -1),
        playerMessage: text,
        context: this.currentContext || {},
      });

      // Emit vibe score before rendering the reply so notifications land in order
      if (typeof res.vibeScore === 'number' && res.vibeScore !== 0 && this.onVibeScore) {
        this.onVibeScore(this.activeContactId, { vibeScore: res.vibeScore, vibeReason: res.vibeReason });
      }

      const replyText = (res.text && res.text.trim()) || '';

      // Mark the player's last message as "seen" by the NPC (Teams-style read receipt)
      const msgs = this.chatStore.getMessages(this.activeContactId);
      const lastPlayerMsg = [...msgs].reverse().find(m => m.role === 'user');
      if (lastPlayerMsg) lastPlayerMsg.seen = true;

      if (replyText) {
        this.chatStore.addMessage(this.activeContactId, {
          role: 'assistant',
          content: replyText,
          time: timeStr(),
        });
      }
      this.refreshMessages();
      this.refreshSidebar();
      this.scrollToBottom();

      if (res.conversationDone) {
        this.conversationsEnded.add(this.activeContactId);
      } else if (replyText) {
        // NPC is talking again — clear any prior ghosting state
        this.conversationsEnded.delete(this.activeContactId);
      }

      if (res.conversationDone && this.onQuestComplete) {
        const cb = this.onQuestComplete;
        this.onQuestComplete = null;
        setTimeout(() => cb(this.activeContactId), 900);
      }
    } catch (err) {
      console.error('[TeamsPanel] send error:', err);
    } finally {
      this.showTyping(false);
      this.isSending = false;
    }
  }

  showTyping(on) {
    this.container.querySelector('#teams-typing').style.display = on ? 'flex' : 'none';
  }

  // Called by QuestSystem to push a scripted NPC message and set the storyline goal.
  async pushNPCMessage({ contactId, message, context, onComplete }) {
    this.chatStore.addMessage(contactId, {
      role: 'assistant',
      content: message,
      time: timeStr(),
    });
    this.unread.add(contactId);
    // Stamp the context with its contact id so openContact's `_contactId !== contactId`
    // guard preserves this storyline context (storylineGoal/storylineComplete) when the
    // player clicks the contact to reply, instead of overwriting it with a casual context.
    this.currentContext = context ? { ...context, _contactId: contactId } : null;
    this.onQuestComplete = onComplete || null;

    if (this.isVisible) {
      this.refreshSidebar();
      if (this.activeContactId === contactId) {
        this.unread.delete(contactId);
        this.refreshMessages();
        this.scrollToBottom();
      }
      this.refreshQuickReplies();
    } else {
      this.pendingScrollBottom = true;
    }

    return contactId;
  }

  hasUnread() {
    return this.unread.size > 0;
  }

  getUnreadCount() {
    return this.unread.size;
  }

  reset() {
    this.activeContactId = null;
    this.onQuestComplete = null;
    this.currentContext = null;
    this.unread.clear();
    this.pendingScrollBottom = false;
    this.isSending = false;
    this.quickReplies = null;
    this.conversationsEnded.clear();
    // Clear DOM
    const header = this.container.querySelector('#teams-chat-header');
    if (header) header.textContent = 'Wähle einen Kontakt links, um zu chatten.';
    const msgsEl = this.container.querySelector('#teams-messages');
    if (msgsEl) msgsEl.innerHTML = '';
    const inputBar = this.container.querySelector('#teams-input-bar');
    if (inputBar) inputBar.style.display = 'none';
    this.refreshSidebar();
    this.refreshQuickReplies();
  }
}

function timeStr() {
  const d = new Date();
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

function renderStars(count) {
  const filled = Math.max(0, Math.min(5, count | 0));
  let html = '';
  for (let i = 0; i < 5; i++) {
    html += i < filled ? '<span class="teams-star filled">★</span>' : '<span class="teams-star empty">☆</span>';
  }
  return html;
}
