/* =========================================================
   data.js — 音乐人 / 地图区域 / 道具 / 成就 / 事件文本
   内容全部取自《地图探索编辑部》企划案
   ========================================================= */
(function () {
  'use strict';
  var Z = window.Z;
  var D = (Z.DATA = {});

  /* ---------- 企划标语 ---------- */
  D.TITLE_CN = '人生地图探索';
  D.TITLE_EN = 'LIFE MAP EXPLORATION';
  D.SUB = 'ONLINE';
  D.TAGLINES = [
    '人生是一场游戏，我们只是在目前的进度中迷了路……',
    '这一关，没有攻略。',
    '没有标准路线，也没有唯一答案。',
    '地图还在加载，信号还在搜索。'
  ];
  D.ATTITUDE = [
    '不提供标准答案',
    '不催促你一定要找到方向',
    '不把「迷茫」定义成失败',
    '允许暂时不知道',
    '允许走慢一点',
    '允许成为不一样的玩家'
  ];

  /* ---------- 拟邀音乐人（PPT 拟邀名单） ---------- */
  // perk: 被动能力 id；每位音乐人对应一种"玩法"
  D.musicians = [
    {
      id: 'm01', name: '沙一汀EL', year: 1998, ref: '《脱离》《毕业》',
      genre: 'HIP-HOP', avatar: 'p01.webp',
      perk: 'window', perkName: '判定宽容', perkDesc: '判定窗口 +18ms。走慢一点也算数。',
      word: '「毕业那天，我以为是开始，后来发现是加载中。」',
      q: '你记得自己迷茫的时候吗？'
    },
    {
      id: 'm02', name: '吕彦良', year: 2002, ref: '《走走走！》',
      genre: 'POP', avatar: 'p02.webp',
      perk: 'combo', perkName: '连击回响', perkDesc: '连击分数 +25%。往前走就有回声。',
      word: '「走走走，走到哪算哪，反正地图会自己展开。」',
      q: '你现在还迷茫吗？'
    },
    {
      id: 'm03', name: '汉堡黄', year: 2001, ref: '《麦子》',
      genre: 'FOLK', avatar: 'p03.webp',
      perk: 'shield', perkName: '麦田护盾', perkDesc: '前 3 次 MISS 不掉信号。',
      word: '「麦子不着急，它只是在等一个季节。」',
      q: '那时候，你在听什么？'
    },
    {
      id: 'm04', name: 'Jocelyn 9.4.0', year: 2000, ref: '《25岁该知道的事》',
      genre: 'R&B', avatar: 'p04.webp',
      perk: 'slow', perkName: '慢速视野', perkDesc: '音符下落速度 -12%，看得更清楚。',
      word: '「25 岁该知道的事？我 25 岁那年只知道自己不知道。」',
      q: '那时候，你想讲什么？'
    },
    {
      id: 'm05', name: '焦迈奇', year: 1996, ref: '《我的名字》',
      genre: 'POP', avatar: 'p05.webp',
      perk: 'hp', perkName: '姓名之力', perkDesc: '初始信号 +25。名字是你自己的存档点。',
      word: '「我的名字，不需要别人来通关。」',
      q: '你记得自己迷茫的时候吗？'
    },
    {
      id: 'm06', name: '张钰琪', year: 2002, ref: '《陪你度过漫长岁月》',
      genre: 'ROCK', avatar: 'p06.webp',
      perk: 'revive', perkName: '漫长岁月', perkDesc: '信号归零时自动复活一次（50%）。',
      word: '「漫长的不是岁月，是你以为只有自己在走的那段路。」',
      q: '你现在还迷茫吗？'
    },
    {
      id: 'm07', name: '肖俊', year: 1999, ref: '《最初的记忆》',
      genre: 'ELECTRONIC', avatar: 'p07.webp',
      perk: 'clear', perkName: '最初的记忆', perkDesc: '弱信号段落不再淡出，音符始终可见。',
      word: '「最初的记忆里，我还不知道什么叫做来不及。」',
      q: '那时候，你在听什么？'
    },
    {
      id: 'm08', name: '邓泽西', year: null, ref: '《成为"我"的凭证》',
      genre: 'EXPERIMENTAL', avatar: 'p08.webp',
      perk: 'star', perkName: '存在凭证', perkDesc: '★ 音符得分 ×2，且必定 PERFECT。',
      word: '「成为我，不需要凭证。但我还是想留一个。」',
      q: '那时候，你想讲什么？'
    },
    {
      id: 'm09', name: '石玺彤', year: 2000, ref: '《长大协议书》',
      genre: 'R&B', avatar: 'p09.webp',
      perk: 'energy', perkName: '协议豁免', perkDesc: '每关额外恢复 20 体力。',
      word: '「长大协议书上，我没签字。」',
      q: '你记得自己迷茫的时候吗？'
    },
    {
      id: 'm10', name: '李浩玮', year: 1999, ref: '《无垢》',
      genre: 'ROCK', avatar: 'p10.webp',
      perk: 'perfect', perkName: '无垢判定', perkDesc: 'GREAT 判定全部提升为 PERFECT 分数。',
      word: '「无垢不是干净，是还没被定义。」',
      q: '你现在还迷茫吗？'
    },
    {
      id: 'm11', name: '秦凡淇', year: 1997, ref: '《在云上》',
      genre: 'POP', avatar: 'p04.webp', silhouette: true,
      perk: 'float', perkName: '在云上', perkDesc: '掉落速度随连击自动微调，越稳越舒服。',
      word: '「在云上看下面，每条路都一样小。」',
      q: '那时候，你在听什么？'
    },
    {
      id: 'm12', name: '张醒婵', year: null, ref: '《再不空白》',
      genre: 'EXPERIMENTAL', avatar: 'p03.webp', silhouette: true,
      perk: 'fill', perkName: '再不空白', perkDesc: 'MISS 时仍保留 40% 连击数。',
      word: '「空白也是一种记录方式。」',
      q: '那时候，你想讲什么？'
    },
    {
      id: 'm13', name: '张子墨', year: 2008, ref: '（创作中）',
      genre: 'FOLK', avatar: 'p09.webp', silhouette: true,
      perk: 'newbie', perkName: '刚进游戏', perkDesc: '全难度分数 +10%，因为你才刚开始。',
      word: '「我才刚进这张地图，你们的攻略我都还没看。」',
      q: '你记得自己迷茫的时候吗？'
    }
  ];
  D.musicianById = {};
  D.musicians.forEach(function (m) { D.musicianById[m.id] = m; });

  /* ---------- 地图区域（PPT「选择你的下一步」） ---------- */
  D.regions = [
    {
      id: 'start', name: '出发点', en: 'START', song: 'tutorial',
      tx: 20, ty: 27, icon: 'camp', color: '#F2C96B',
      unlock: 0,
      intro: '这里是你现在站的位置。信号还可以，地图刚刚加载完。',
      clearText: '你学会了怎么按下按键。但按键从来不是最难的部分。'
    },
    {
      id: 'bigtech', name: '大厂', en: 'BIG TECH', song: 'bigtech',
      tx: 7, ty: 8, icon: 'city', color: '#8FE3D8',
      unlock: 1,
      intro: '玻璃幕墙很高，进去之前先要通过五轮。\n1222 万人和你在同一张地图上。',
      clearText: '你通过了这一关。但没有人告诉你，通关之后是什么。'
    },
    {
      id: 'exam', name: '考公考编', en: 'THE EXAM', song: 'exam',
      tx: 32, ty: 7, icon: 'gov', color: '#B9D47A',
      unlock: 1,
      intro: '371.8 万人在同一间教室里。平均竞争比 98:1。\n「稳定」是这张地图上最贵的道具。',
      clearText: '你把答题卡交了上去。结果要等很久，但你已经答完了。'
    },
    {
      id: 'freelance', name: '自由职业', en: 'FREELANCE', song: 'freelance',
      tx: 33, ty: 22, icon: 'tent', color: '#E99BA8',
      unlock: 2,
      intro: '没有工位，也没有下班。\n自由是一种需要自己给自己发工资的东西。',
      clearText: '你给自己发了这个月的工资。数字不大，但署名是你。'
    },
    {
      id: 'overseas', name: '继续留学', en: 'OVERSEAS', song: 'overseas',
      tx: 8, ty: 22, icon: 'port', color: '#A8B7FF',
      unlock: 2,
      intro: '把时间买下来一点。\n飞机落地那一刻，问题还在行李箱里。',
      clearText: '你换了一张地图。发现雾也跟着一起来了，但你不怕雾了。'
    },
    {
      id: 'startup', name: '创业', en: 'STARTUP', song: 'startup',
      tx: 21, ty: 6, icon: 'tower', color: '#E8965A',
      unlock: 3,
      intro: '把自己押上去。\n赢了是故事，输了也是故事。',
      clearText: '你没有赢，也没有输。你只是知道了自己能扛多少。'
    },
    {
      id: 'pause', name: '暂停一下', en: 'PAUSE', song: 'pause',
      tx: 14, ty: 31, icon: 'lake', color: '#EEE9DF',
      unlock: 0,
      intro: '不是放弃。\n只是把速度调回自己能呼吸的那一档。',
      clearText: '你停了一会儿。世界没有因此关机。'
    },
    {
      id: 'unknown', name: '未知路线', en: 'UNKNOWN ROUTE', song: 'unknown',
      tx: 27, ty: 31, icon: 'cloud', color: '#C89BE9',
      unlock: 4,
      intro: '地图上那块黑色的云。\n???  没有人写过这里的攻略。',
      clearText: '你走进了没有攻略的地方，然后发现——那里也有别人的脚印。'
    },
    {
      id: 'finale', name: '信号塔', en: 'SIGNAL TOWER', song: 'stillplaying',
      tx: 20, ty: 15, icon: 'signal', color: '#F2C96B',
      unlock: 6,
      intro: '走到这里，你已经探索了大半张地图。\n信号塔在闪。它不会告诉你答案，它只会告诉你：你还在线。',
      clearText: 'THIS GAME HAS NO WALKTHROUGH.\n但你可以写下自己的故事。'
    }
  ];
  D.regionById = {};
  D.regions.forEach(function (r) { D.regionById[r.id] = r; });

  /* ---------- 道具（ITEM） ---------- */
  D.items = [
    {
      id: 'coffee', name: '续命咖啡', en: 'COFFEE', icon: 'cup',
      desc: '开局体力 +30。醒着，才有资格迷路。',
      effect: { energy: 30 }, price: 60
    },
    {
      id: 'headphone', name: '降噪耳机', en: 'HEADPHONE', icon: 'hp',
      desc: '本局判定窗口 +20ms。听清楚一点。',
      effect: { window: 20 }, price: 120
    },
    {
      id: 'battery', name: '备用电池', en: 'BATTERY', icon: 'bat',
      desc: '开局信号 +30。撑得久一点。',
      effect: { hp: 30 }, price: 100
    },
    {
      id: 'antenna', name: '信号增幅器', en: 'ANTENNA', icon: 'ant',
      desc: '弱信号段落不再淡出。',
      effect: { clear: 1 }, price: 150
    },
    {
      id: 'guide', name: '攻略书（空白）', en: 'BLANK GUIDE', icon: 'book',
      desc: '翻开是空的。但拿着它，分数 +15%。\n有些安全感确实是假的，但它有用。',
      effect: { score: 0.15 }, price: 200
    },
    {
      id: 'ticket', name: '重来一次', en: 'CONTINUE', icon: 'tk',
      desc: '信号归零时自动复活一次。',
      effect: { revive: 1 }, price: 260
    },
    {
      id: 'metronome', name: '节拍器', en: 'METRONOME', icon: 'mt',
      desc: '音符下落速度 -10%，更稳。',
      effect: { slow: 0.10 }, price: 140
    },
    {
      id: 'map', name: '手绘地图', en: 'HAND MAP', icon: 'mp',
      desc: '地图探索度 +5%。别人的地图不一定准，自己画的才算。',
      effect: { mapPct: 5 }, price: 90
    }
  ];
  D.itemById = {};
  D.items.forEach(function (i) { D.itemById[i.id] = i; });

  /* ---------- 成就 / 图鉴 ---------- */
  D.achievements = [
    { id: 'boot', name: '开机', desc: '第一次启动这台掌机。' },
    { id: 'firstclear', name: '第一次通关', desc: '完成任意一首曲目。' },
    { id: 'combo50', name: '连击 50', desc: '单局达成 50 连击。' },
    { id: 'combo150', name: '连击 150', desc: '单局达成 150 连击。' },
    { id: 'fullcombo', name: 'FULL COMBO', desc: '一首曲目零 MISS 通关。' },
    { id: 'allperfect', name: 'ALL PERFECT', desc: '一首曲目全 PERFECT。' },
    { id: 'rankS', name: 'S 级信号', desc: '取得 S 或以上评价。' },
    { id: 'lost', name: '走进未知', desc: '通关「未知路线」。' },
    { id: 'lostdiff', name: '迷茫难度', desc: '在「迷茫 LOST」难度通关任意曲目。' },
    { id: 'all7', name: '七条路', desc: '通关全部 7 个区域。' },
    { id: 'finale', name: 'STILL PLAYING', desc: '抵达信号塔并完成终曲。' },
    { id: 'jam', name: '即兴演奏者', desc: '在 JAM 模式录制一段自己的旋律。' },
    { id: 'card', name: '留下信号', desc: '生成一张属于自己的 SIGNAL CARD。' },
    { id: 'allmusician', name: '全员集结', desc: '解锁全部 13 位音乐人。' },
    { id: 'pause10', name: '允许走慢一点', desc: '累计游玩「暂停一下」3 次。' },
    { id: 'story', name: '写下自己的故事', desc: '在结局中留下你自己的一句话。' }
  ];

  /* ---------- 迷路模拟器：分岔事件（PPT「选择你的下一步」） ---------- */
  D.choices = [
    {
      q: '当前关卡：「不知道下一步去哪」',
      opts: [
        { t: '考公考编', hp: 6, en: -10, sig: 1, s: '你把书翻开，桌子上多了一摞。稳定这两个字，重得像行李。' },
        { t: '大厂', hp: -4, en: -14, sig: 2, s: '你投出了第 59 份简历。系统提示：已读。' },
        { t: '自由职业', hp: 2, en: -6, sig: 1, s: '你把自己的时间拆开卖。买家还没来，但摊子已经支起来了。' },
        { t: '继续留学', hp: 4, en: -18, sig: 1, s: '你买了一段延期。行李箱里装的还是同一个问题。' },
        { t: '创业', hp: -8, en: -20, sig: 3, s: '你把自己押上去。心跳变成了 BPM。' },
        { t: '暂停一下', hp: 14, en: 24, sig: 0, s: '你什么都没做。世界没有因此关机。' },
        { t: '未知路线', hp: -2, en: -8, sig: 4, s: '你走进那片黑色的云。没有攻略，但脚印是你自己的。' }
      ]
    },
    {
      q: '系统提示：你已经连续在线 14 小时',
      opts: [
        { t: '继续', hp: -12, en: -20, sig: 2, s: '你按下了继续。进度条走了一点，你的电量掉了一格。' },
        { t: '睡一觉', hp: 20, en: 35, sig: -1, s: '你退出了游戏一晚上。醒来时地图还在。' },
        { t: '出门走走', hp: 10, en: 12, sig: 1, s: '你走到了地图之外。原来外面也有信号。' },
        { t: '给朋友发消息', hp: 8, en: 4, sig: 3, s: '「你现在还迷茫吗？」\n对面回：「我也是。」' }
      ]
    },
    {
      q: '你看到同龄人发布了自己的进度',
      opts: [
        { t: '和自己比较', hp: -14, en: -8, sig: -2, s: '你用别人的进度条，量了自己的人生。数值下降了。' },
        { t: '点个赞', hp: 4, en: 0, sig: 1, s: '你点了赞，然后关掉了页面。这已经很好了。' },
        { t: '关掉手机', hp: 12, en: 8, sig: 0, s: '屏幕黑了。你听见了自己房间的声音。' },
        { t: '也发一条', hp: 2, en: -4, sig: 3, s: '你发了一条：「还在加载中。」\n有 3 个人回复：我也是。' }
      ]
    },
    {
      q: '有人给你发来一份《XX岁必看攻略》',
      opts: [
        { t: '认真看完', hp: -6, en: -10, sig: 1, s: '你看完了。上面写的都对，但没有一条是关于你的。' },
        { t: '存起来不看', hp: 2, en: 0, sig: 0, s: '收藏夹 +1。这是你今天唯一完成的事。' },
        { t: '直接删掉', hp: 8, en: 4, sig: 2, s: '你删了它。这一关，你决定自己打。' },
        { t: '写一份自己的', hp: 6, en: -12, sig: 5, s: '你写了一份，第一行是：「以下内容仅对我有效。」' }
      ]
    }
  ];

  /* ---------- 系统提示语 ---------- */
  D.systemTips = [
    '你没有走错。你只是还没有探索完这张地图。',
    '信号弱，定位中……',
    '这一关，没有攻略。',
    '迷茫不是 GAME OVER。',
    '允许暂时不知道。',
    '别人分享的经验，只是一条曾经走过的路。',
    '你不是结束了游戏，你只是暂时迷路了。',
    '地图还在继续展开。',
    '慢下来，发现在这个旅程中也有别人在。',
    'STILL PLAYING…'
  ];

  D.loadingLines = [
    'BOOTING LIFE MAP ...',
    'LOADING MAP DATA ...',
    'SEARCHING SIGNAL ...',
    'SIGNAL WEAK.',
    'NO WALKTHROUGH FOUND.',
    'STILL PLAYING.'
  ];

  /* ---------- 掌机外壳配色（PPT 游戏机 × 多色版本） ---------- */
  D.shells = [
    { id: 'cream', name: '屏幕米白', body: '#EEE9DF', dark: '#C9C2B4', accent: '#7A6FB0' },
    { id: 'purple', name: '信号紫蓝', body: '#B9B4E8', dark: '#8F89C4', accent: '#3D3670' },
    { id: 'green', name: '地图绿', body: '#B9D47A', dark: '#93AC58', accent: '#4A5B2A' },
    { id: 'pink', name: '玩家粉', body: '#E99BA8', dark: '#C47B88', accent: '#6E3540' },
    { id: 'night', name: '深夜黑', body: '#2A2E42', dark: '#171A29', accent: '#A8B7FF' }
  ];

  /* ---------- 曲目 → 区域 ---------- */
  D.songRegion = {};
  D.regions.forEach(function (r) { if (r.song) D.songRegion[r.song] = r.id; });
})();
