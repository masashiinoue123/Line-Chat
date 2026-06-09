import { demoMessages, demoRooms, demoUser } from './mock-data.js';
import {
  bootFirebase,
  watchAuth,
  watchRooms,
  watchMessages,
  sendMessage
} from './firebase.js';

const state = {
  mode: 'loading',
  currentUser: { ...demoUser },
  rooms: structuredClone(demoRooms),
  messagesByRoom: structuredClone(demoMessages),
  activeRoomId: demoRooms[0]?.id ?? null,
  activeFilter: 'all',
  searchKeyword: '',
  firebaseUnsubRooms: null,
  firebaseUnsubMessages: null
};

const dom = {
  roomList: document.getElementById('roomList'),
  messageBoard: document.getElementById('messageBoard'),
  chatTitle: document.getElementById('chatTitle'),
  chatSubtitle: document.getElementById('chatSubtitle'),
  detailTitle: document.getElementById('detailTitle'),
  detailDescription: document.getElementById('detailDescription'),
  detailAvatar: document.getElementById('detailAvatar'),
  memberList: document.getElementById('memberList'),
  statusBar: document.getElementById('statusBar'),
  roomSearch: document.getElementById('roomSearch'),
  composerForm: document.getElementById('composerForm'),
  messageInput: document.getElementById('messageInput'),
  leftSidebar: document.getElementById('leftSidebar'),
  detailSidebar: document.getElementById('detailSidebar'),
  openSidebarBtn: document.getElementById('openSidebarBtn'),
  closeSidebarBtn: document.getElementById('closeSidebarBtn'),
  openDetailsBtn: document.getElementById('openDetailsBtn'),
  roomAvatarButton: document.getElementById('roomAvatarButton')
};

const roomTemplate = document.getElementById('roomItemTemplate');
const messageTemplate = document.getElementById('messageTemplate');

function toast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

function setStatus(text) {
  dom.statusBar.textContent = text;
}

function getActiveRoom() {
  return state.rooms.find((room) => room.id === state.activeRoomId) || state.rooms[0] || null;
}

function formatAnyTime(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (value?.toDate) {
    return new Intl.DateTimeFormat('ja-JP', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(value.toDate());
  }
  if (value instanceof Date) {
    return new Intl.DateTimeFormat('ja-JP', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(value);
  }
  return '';
}

function normalizeRoom(room) {
  return {
    id: room.id,
    title: room.title || room.name || 'Untitled Room',
    avatar: room.avatar || (room.title || room.name || 'R').slice(0, 1),
    subtitle: room.subtitle || (room.online ? 'オンライン' : 'メンバー情報を表示'),
    preview: room.lastMessage || room.preview || 'メッセージはまだありません',
    lastMessageAt: formatAnyTime(room.lastMessageAt),
    unreadCount: Number(room.unreadCount || 0),
    type: room.type || 'direct',
    online: Boolean(room.online),
    members: Array.isArray(room.members) ? room.members : []
  };
}

function normalizeMessage(message) {
  return {
    id: message.id,
    senderId: message.senderId || 'unknown',
    senderName: message.senderName || 'Unknown User',
    senderAvatar: message.senderAvatar || (message.senderName || 'U').slice(0, 1),
    text: message.text || '',
    createdAt: formatAnyTime(message.createdAt),
    dateLabel: message.dateLabel || ''
  };
}

function filterRooms() {
  const keyword = state.searchKeyword.trim().toLowerCase();

  return state.rooms.filter((room) => {
    const matchesSearch =
      !keyword ||
      room.title.toLowerCase().includes(keyword) ||
      room.preview.toLowerCase().includes(keyword);

    const matchesFilter =
      state.activeFilter === 'all' ||
      (state.activeFilter === 'unread' && room.unreadCount > 0) ||
      (state.activeFilter === 'group' && room.type === 'group');

    return matchesSearch && matchesFilter;
  });
}

function renderRoomList() {
  const filteredRooms = filterRooms();
  dom.roomList.innerHTML = '';

  filteredRooms.forEach((room) => {
    const node = roomTemplate.content.firstElementChild.cloneNode(true);
    node.classList.toggle('active', room.id === state.activeRoomId);
    node.dataset.roomId = room.id;
    node.querySelector('.avatar').textContent = room.avatar;

    const dot = node.querySelector('.presence-dot');
    dot.classList.toggle('online', room.online);

    node.querySelector('.room-name').textContent = room.title;
    node.querySelector('.room-time').textContent = room.lastMessageAt || '';
    node.querySelector('.room-preview').textContent = room.preview || '';
    node.querySelector('.unread-badge').textContent = room.unreadCount > 0 ? room.unreadCount : '';

    node.addEventListener('click', () => {
      state.activeRoomId = room.id;
      renderAll();
      syncMessages();
      dom.leftSidebar.classList.remove('open');
    });

    dom.roomList.appendChild(node);
  });

  if (!filteredRooms.length) {
    const empty = document.createElement('div');
    empty.className = 'detail-section';
    empty.innerHTML = '<strong>該当するトークがありません</strong><p style="margin-top:8px;color:var(--muted)">検索語またはフィルタを変更してください。</p>';
    dom.roomList.appendChild(empty);
  }
}

function renderMessageBoard() {
  const room = getActiveRoom();
  const messages = state.messagesByRoom[room?.id] || [];

  dom.messageBoard.innerHTML = '';

  let lastDateLabel = null;
  messages.forEach((message) => {
    if (message.dateLabel && message.dateLabel !== lastDateLabel) {
      lastDateLabel = message.dateLabel;
      const divider = document.createElement('div');
      divider.className = 'date-divider';
      divider.textContent = message.dateLabel;
      dom.messageBoard.appendChild(divider);
    }

    const node = messageTemplate.content.firstElementChild.cloneNode(true);
    const isMe = message.senderId === state.currentUser.id;
    node.classList.toggle('me', isMe);
    node.querySelector('.message-avatar').textContent = message.senderAvatar;
    node.querySelector('.message-author').textContent = isMe ? 'あなた' : message.senderName;
    node.querySelector('.message-time').textContent = message.createdAt || '';
    node.querySelector('.message-bubble').textContent = message.text;
    dom.messageBoard.appendChild(node);
  });

  requestAnimationFrame(() => {
    dom.messageBoard.scrollTop = dom.messageBoard.scrollHeight;
  });
}

function renderDetail() {
  const room = getActiveRoom();
  if (!room) return;

  dom.chatTitle.textContent = room.title;
  dom.chatSubtitle.textContent = room.subtitle;
  dom.detailTitle.textContent = room.title;
  dom.detailDescription.textContent = room.type === 'group'
    ? 'グループチャットの参加メンバー・通知設定・UXの補助情報を表示'
    : '1対1チャットの状態、通知、メンバー情報を表示';
  dom.detailAvatar.textContent = room.avatar;
  dom.roomAvatarButton.textContent = room.avatar;

  dom.memberList.innerHTML = '';
  const members = room.members || [];
  members.forEach((member) => {
    const item = document.createElement('div');
    item.className = 'member-item';
    item.innerHTML = `
      <div class="member-main">
        <div class="avatar small">${member.avatar || member.name.slice(0, 1)}</div>
        <div>
          <strong>${member.name}</strong>
          <small>${member.role || 'Member'}</small>
        </div>
      </div>
      <span class="badge" style="background:${member.online ? 'var(--brand)' : '#c2cbc7'}">${member.online ? 'online' : 'offline'}</span>
    `;
    dom.memberList.appendChild(item);
  });
}

function renderAll() {
  renderRoomList();
  renderMessageBoard();
  renderDetail();
}

function updateRoomPreview(roomId, text) {
  const room = state.rooms.find((item) => item.id === roomId);
  if (!room) return;
  room.preview = text;
  room.lastMessageAt = new Intl.DateTimeFormat('ja-JP', {
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date());
}

function appendDemoMessage(roomId, text) {
  const newMessage = {
    id: crypto.randomUUID(),
    senderId: state.currentUser.id,
    senderName: state.currentUser.name,
    senderAvatar: state.currentUser.avatar,
    text,
    createdAt: new Intl.DateTimeFormat('ja-JP', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date())
  };

  if (!state.messagesByRoom[roomId]) state.messagesByRoom[roomId] = [];
  state.messagesByRoom[roomId].push(newMessage);
  updateRoomPreview(roomId, text);
}

function syncMessages() {
  if (state.firebaseUnsubMessages) {
    state.firebaseUnsubMessages();
    state.firebaseUnsubMessages = null;
  }

  if (state.mode !== 'firebase') {
    renderMessageBoard();
    renderDetail();
    return;
  }

  const room = getActiveRoom();
  if (!room) return;

  state.firebaseUnsubMessages = watchMessages(
    room.id,
    (messages) => {
      state.messagesByRoom[room.id] = messages.map(normalizeMessage);
      renderMessageBoard();
    },
    (error) => {
      console.warn('watchMessages error', error);
      setStatus('Firebase接続中ですが、messagesの読み込みに失敗しました。demoデータを表示します。');
      state.mode = 'demo';
      renderAll();
    }
  );
}

async function setupFirebaseMode() {
  const boot = await bootFirebase();

  if (!boot.ok) {
    state.mode = 'demo';
    setStatus('Firebase匿名認証に失敗したため、demoモードで表示中です。Auth設定を確認してください。');
    renderAll();
    return;
  }

  setStatus('Firebaseに接続しました。chatRooms / messages を監視します。');
  state.mode = 'firebase';

  watchAuth((user) => {
    if (!user) return;
    state.currentUser = {
      id: user.uid,
      name: 'Guest User',
      avatar: 'G'
    };
  });

  state.firebaseUnsubRooms = watchRooms(
    (rooms) => {
      if (!rooms.length) {
        state.mode = 'demo';
        setStatus('Firebase接続済みですが chatRooms が空です。demo UIを表示しています。');
        renderAll();
        return;
      }

      state.mode = 'firebase';
      state.rooms = rooms.map(normalizeRoom);
      if (!state.rooms.some((room) => room.id === state.activeRoomId)) {
        state.activeRoomId = state.rooms[0]?.id || null;
      }
      renderAll();
      syncMessages();
    },
    (error) => {
      console.warn('watchRooms error', error);
      state.mode = 'demo';
      setStatus('Firestore読み込みに失敗したため demo モードで表示しています。Rules/Index を確認してください。');
      renderAll();
    }
  );
}

function autoResizeTextarea() {
  dom.messageInput.style.height = 'auto';
  dom.messageInput.style.height = `${Math.min(dom.messageInput.scrollHeight, 120)}px`;
}

function bindEvents() {
  dom.roomSearch.addEventListener('input', (event) => {
    state.searchKeyword = event.target.value;
    renderRoomList();
  });

  document.querySelectorAll('[data-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-filter]').forEach((item) => item.classList.remove('active'));
      button.classList.add('active');
      state.activeFilter = button.dataset.filter;
      renderRoomList();
    });
  });

  dom.openSidebarBtn.addEventListener('click', () => {
    dom.leftSidebar.classList.add('open');
  });

  dom.closeSidebarBtn.addEventListener('click', () => {
    dom.leftSidebar.classList.remove('open');
  });

  const toggleDetails = () => dom.detailSidebar.classList.toggle('open');
  dom.openDetailsBtn.addEventListener('click', toggleDetails);
  dom.roomAvatarButton.addEventListener('click', toggleDetails);

  dom.messageInput.addEventListener('input', autoResizeTextarea);

  dom.composerForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const text = dom.messageInput.value.trim();
    if (!text) return;

    const room = getActiveRoom();
    if (!room) return;

    if (state.mode === 'firebase') {
      try {
        appendDemoMessage(room.id, text);
        renderAll();
        await sendMessage(room.id, {
          text,
          senderName: state.currentUser.name,
          senderAvatar: state.currentUser.avatar
        });
        setStatus('Firebaseに送信しました。Cloud Functionsで未読数更新を追加すると実運用に近づきます。');
      } catch (error) {
        console.warn('sendMessage error', error);
        toast('送信に失敗しました。demoメッセージとして表示します。');
        state.mode = 'demo';
        appendDemoMessage(room.id, text);
        setStatus('送信エラーのため demo モードへ切り替えました。');
      }
    } else {
      appendDemoMessage(room.id, text);
      setStatus('demoモードでローカル送信しました。Firebaseデータを入れると実チャットに切り替えられます。');
    }

    dom.messageInput.value = '';
    autoResizeTextarea();
    renderAll();
  });

  document.getElementById('newChatBtn').addEventListener('click', () => {
    toast('新規チャット導線のUIを用意済みです。次にモーダルと作成フローを追加できます。');
  });
}

function init() {
  bindEvents();
  renderAll();
  autoResizeTextarea();
  setupFirebaseMode();
}

init();
