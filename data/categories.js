/*!
 * Wonderpedia · 知识分类数据
 * 新增分类时，只需在此数组追加对象，并在 assets/svg/ 提供同名图标。
 */
window.WP_DATA = window.WP_DATA || {};

WP_DATA.categories = [
  {
    id: 'space',
    name: '宇宙与科学',
    en: 'Space & Science',
    icon: 'icon-science',
    color: 'space',
    tagline: '从一粒原子，到一整个宇宙',
    description:
      '太阳为什么会发光？彩虹是怎么被“拆开”的？机器真的会思考吗？我们把天文、物理、化学、数学和计算机这些听起来很“大”的学问，拆成一个个看得懂、想得通的小故事。',
    topics: ['宇宙', '太阳系', '星球', '天文学', '物理', '化学', '数学', '人工智能']
  },
  {
    id: 'nature',
    name: '自然与生命',
    en: 'Nature & Life',
    icon: 'icon-nature',
    color: 'nature',
    tagline: '每一个生命，都是一场精密的奇迹',
    description:
      '蝴蝶怎样从一条毛毛虫变成会飞的翅膀？心脏为什么从不休息？草原上谁吃谁、谁又养活了谁？从身边的蚂蚁到深海里的发光生物，一起看看生命世界的规矩与惊喜。',
    topics: ['动物', '植物', '人体', '海洋', '昆虫', '微生物', '生态系统']
  },
  {
    id: 'earth',
    name: '地球与地理',
    en: 'Earth & Geography',
    icon: 'icon-geography',
    color: 'earth',
    tagline: '我们脚下，藏着一颗滚烫的星球',
    description:
      '地球里面是什么样子？火山为什么会喷发？一滴水从大海出发，要走过多少路才回到海里？地理不只是背地名，它是理解风、雨、山川和我们生活方式的钥匙。',
    topics: ['地球结构', '地震', '火山', '天气', '气候', '山脉', '河流', '国家']
  },
  {
    id: 'history',
    name: '历史与文明',
    en: 'History & Civilization',
    icon: 'icon-history',
    color: 'history',
    tagline: '今天的世界，是很多个昨天叠起来的',
    description:
      '长城不是一天建成的，丝绸之路也不只运送丝绸。历史里藏着普通人的一日三餐、工匠的手艺和商队的脚印。读懂过去，才能看懂今天的城市、语言和习俗。',
    topics: ['中国历史', '世界历史', '古代文明', '历史人物', '文化遗产']
  },
  {
    id: 'tech',
    name: '科技与发明',
    en: 'Technology & Invention',
    icon: 'icon-technology',
    color: 'tech',
    tagline: '人类把想象力，变成了能用的东西',
    description:
      '一根小小的磁针，怎样改变了整个航海时代？火箭为什么必须“脱掉外套”才能飞远？机器人眼中的世界和我们一样吗？每一个发明背后，都是一次聪明的“换个办法”。',
    topics: ['交通工具', '机器人', '互联网', '计算机', '航天科技', '伟大发明']
  },
  {
    id: 'art',
    name: '人文与艺术',
    en: 'Arts & Culture',
    icon: 'icon-art',
    color: 'art',
    tagline: '声音、颜色和木头，都能讲故事',
    description:
      '为什么do re mi听起来那么顺耳？颜料混在一起会变黑，光混在一起却会变白？不用一根钉子，古人怎样盖起几十米高的木塔？艺术是另一种认识世界的方式。',
    topics: ['文学', '音乐', '绘画', '建筑', '传统文化', '世界艺术']
  },
  {
    id: 'life',
    name: '生活与社会',
    en: 'Life & Society',
    icon: 'icon-life',
    color: 'life',
    tagline: '把科学用在自己的身体和日子里',
    description:
      '早餐到底重不重要？睡着以后大脑在忙什么？为什么洗手要用肥皂搓够时间？这些每天都在发生的小事，背后都有可以验证的道理。懂了原理，习惯才更容易坚持。',
    topics: ['饮食', '人体健康常识', '生活科学', '公共安全', '社会知识']
  },
  {
    id: 'fun',
    name: '趣味知识',
    en: 'Curious Facts',
    icon: 'icon-fun',
    color: 'fun',
    tagline: '世界比你以为的更奇怪一点',
    description:
      '蜂蜜为什么能放几千年不坏？你的眼睛会骗你吗？世界最高、最深、最快的地方分别在哪里？这里收集那些让人“哇”一声的事实，以及事实背后真正的科学解释。',
    topics: ['世界之最', '冷知识', '自然奇观', '奇妙现象', '每日发现']
  }
];

WP_DATA.categoryMap = WP_DATA.categories.reduce(function (map, category) {
  map[category.id] = category;
  return map;
}, {});