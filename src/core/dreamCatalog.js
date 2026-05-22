export const DREAMS = [
  {
    id: "dream-elevator",
    category: "追逐梦",
    timeLabel: "8 分钟前",
    title: "负三层电梯里亮着红灯",
    summary: "我一直按着开门键，但电梯却继续往地下走。广播里有人喊我的小学名字，声音像从水里传来。",
    tags: ["电梯", "医院", "迷路"],
    stats: { views: 128, likes: 24, comments: 9 },
    score: 74,
  },
  {
    id: "dream-exam-sea",
    category: "校园梦",
    timeLabel: "今天",
    title: "考试开始前，教室变成海边",
    summary: "桌面上全是潮水，试卷被泡得透明。老师说只要找到自己的座位，就算及格。",
    tags: ["考试", "潮水", "迟到"],
    stats: { views: 76, likes: 18, comments: 6 },
    score: 51,
  },
  {
    id: "dream-moon-kitchen",
    category: "亲人梦",
    timeLabel: "昨天",
    title: "外婆在旧厨房里煮月亮",
    summary: "锅里不是汤，是一轮很小的月亮。她说火候还不够，让我别急着醒。",
    tags: ["旧家", "月亮", "温柔"],
    stats: { views: 203, likes: 41, comments: 13 },
    score: 98,
  },
  {
    id: "dream-cloud-station",
    category: "奇幻梦",
    timeLabel: "本周",
    title: "云层上有一座倒着的车站",
    summary: "列车从天空深处开来，车票上写着我醒来的时间。检票员说错过这班车，就会回到同一个梦。",
    tags: ["云层", "车站", "循环"],
    stats: { views: 188, likes: 33, comments: 11 },
    score: 86,
  },
];

export function listDreams(tab = "推荐") {
  const dreams = [...DREAMS];
  if (tab === "最新") {
    return dreams;
  }
  if (tab === "热门") {
    return dreams.sort((a, b) => b.score - a.score);
  }
  return dreams;
}

export function filterDreamsByTag(tag) {
  if (!tag) return DREAMS;
  return DREAMS.filter((dream) => dream.tags.includes(tag));
}

export function getFeaturedDreams(limit = 3) {
  return DREAMS.slice(0, limit);
}
