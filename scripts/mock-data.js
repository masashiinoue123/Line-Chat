export const demoUser = {
  id: 'me',
  name: 'あなた',
  avatar: 'あ'
};

export const demoRooms = [
  {
    id: 'room-1',
    title: 'プロダクト開発チーム',
    avatar: '開',
    subtitle: '3人がオンライン',
    preview: '本日のスプリントレビュー資料を更新しました。',
    lastMessageAt: '09:41',
    unreadCount: 4,
    type: 'group',
    online: true,
    members: [
      { id: 'u-1', name: '山田 彩', role: 'PM', avatar: '彩', online: true },
      { id: 'u-2', name: '佐藤 海斗', role: 'UI Designer', avatar: '海', online: true },
      { id: 'me', name: 'あなた', role: 'Frontend', avatar: 'あ', online: true },
      { id: 'u-3', name: '高橋 玲奈', role: 'Firebase', avatar: '玲', online: false }
    ]
  },
  {
    id: 'room-2',
    title: '高橋 玲奈',
    avatar: '玲',
    subtitle: '最終ログイン 7分前',
    preview: 'Firebaseのルール草案、あとで見てください。',
    lastMessageAt: '08:17',
    unreadCount: 1,
    type: 'direct',
    online: false,
    members: [
      { id: 'u-3', name: '高橋 玲奈', role: 'Backend', avatar: '玲', online: false },
      { id: 'me', name: 'あなた', role: 'Frontend', avatar: 'あ', online: true }
    ]
  },
  {
    id: 'room-3',
    title: 'デザインレビュー',
    avatar: '設',
    subtitle: '5人がオンライン',
    preview: 'トーク一覧の余白バランスを再調整します。',
    lastMessageAt: '昨日',
    unreadCount: 0,
    type: 'group',
    online: true,
    members: [
      { id: 'u-5', name: '永井 美咲', role: 'Lead Designer', avatar: '美', online: true },
      { id: 'u-6', name: '木村 拓真', role: 'Research', avatar: '拓', online: true },
      { id: 'me', name: 'あなた', role: 'Frontend', avatar: 'あ', online: true }
    ]
  }
];

export const demoMessages = {
  'room-1': [
    { id: 'm-1', senderId: 'u-1', senderName: '山田 彩', senderAvatar: '彩', text: 'おはようございます。今日のリリース候補、最終確認お願いします。', createdAt: '09:18', dateLabel: '今日' },
    { id: 'm-2', senderId: 'me', senderName: 'あなた', senderAvatar: 'あ', text: '了解です。UIの余白と通知導線を調整した版を上げます。', createdAt: '09:22' },
    { id: 'm-3', senderId: 'u-2', senderName: '佐藤 海斗', senderAvatar: '海', text: 'チャット画面は、入力欄を少し高めにして親指で押しやすくしました。', createdAt: '09:28' },
    { id: 'm-4', senderId: 'u-3', senderName: '高橋 玲奈', senderAvatar: '玲', text: 'Firebase接続は用意済みです。次は既読管理を入れましょう。', createdAt: '09:33' },
    { id: 'm-5', senderId: 'me', senderName: 'あなた', senderAvatar: 'あ', text: 'このプロトタイプをベースに、Firestoreコレクション設計も続けられます。', createdAt: '09:41' }
  ],
  'room-2': [
    { id: 'm-6', senderId: 'u-3', senderName: '高橋 玲奈', senderAvatar: '玲', text: 'Firebaseのルール草案、あとで見てください。', createdAt: '08:17', dateLabel: '今日' },
    { id: 'm-7', senderId: 'me', senderName: 'あなた', senderAvatar: 'あ', text: 'はい、UI実装が終わったら確認します。', createdAt: '08:20' }
  ],
  'room-3': [
    { id: 'm-8', senderId: 'u-5', senderName: '永井 美咲', senderAvatar: '美', text: 'ホーム一覧は、未読のある会話が先頭に来る体験がよさそうです。', createdAt: '昨日 18:08', dateLabel: '昨日' },
    { id: 'm-9', senderId: 'me', senderName: 'あなた', senderAvatar: 'あ', text: 'その仕様でUIを組んであります。', createdAt: '昨日 18:15' }
  ]
};
