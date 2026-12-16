const projects = [
  {
    "id": "zhiyin",
    "name": "职引",
    "title": "同一专业两届课表不同，选课先匹配入学年",
    "group": 0,
    "role": "独立开发与交付",
    "images": [
      "zhiyin-2.jpg",
      "zhiyin-1.jpg",
      "zhiyin-3.jpg",
      "zhiyin-4.jpg"
    ],
    "chart": "",
    "links": [
      [
        "在线演示 ↗",
        "https://juice-butterfly.github.io/career-planner/"
      ],
      [
        "GitHub ↗",
        "https://github.com/juice-butterfly/career-planner"
      ]
    ],
    "lead": "学生问某门课是否必修，直接给最新培养方案，可能恰好给错了版本。我独立开发职引时，先处理了同一专业跨年级的差异。",
    "result": "覆盖 19 个学院、89 条培养方案 · 在线演示采用示例数据"
  },
  {
    "id": "rainproof",
    "name": "雨证",
    "title": "骑手不用举证，赔付依据仍能逐笔复查",
    "group": 1,
    "role": "双人团队队长 · 合约与定价",
    "images": [
      "rainproof-1.webp"
    ],
    "chart": "",
    "links": [
      [
        "在线演示 ↗",
        "https://juice-butterfly.github.io/rainproof/"
      ],
      [
        "GitHub ↗",
        "https://github.com/juice-butterfly/rainproof"
      ]
    ],
    "lead": "雨天跑单时，停下来拍照举证会耽误配送。我带队做了一款降雨险原型，用约定时段的降雨读数触发赔付。难点随之变成了气象数据互相矛盾时该信谁。",
    "result": "团队获 ETH WUHAN 主赛道并列季军、BOT Chain Build Beyond 第三名"
  },
  {
    "id": "manju",
    "name": "未映先知",
    "title": "预测误差比取中位数还高，我建议暂停播放量预测",
    "group": 2,
    "role": "产品诊断与后端开发",
    "images": [
      "weprophet-diagnosis.jpg",
      "weprophet.jpg"
    ],
    "chart": "",
    "links": [
      [
        "在线演示 ↗",
        "https://weprophet.cn/"
      ]
    ],
    "lead": "制片团队想在开拍前估算播放量。我逐部核对 118 部作品，只找到 27 部有播放侧数据，里面还混着抖音半年播放增量和红果峰值热度。",
    "result": "246 项自动化测试通过 · 测试覆盖系统功能，未验证播放量预测能力"
  },
  {
    "id": "warm",
    "name": "暖阳公益",
    "title": "让志愿者在出发前就知道该拍什么",
    "group": 0,
    "role": "产品与需求负责人",
    "images": [
      "warm-card.jpg"
    ],
    "chart": "",
    "links": [
      [
        "在线演示 ↗",
        "https://juice-butterfly.github.io/g06-yangfan-showcase/"
      ],
      [
        "GitHub ↗",
        "https://github.com/juice-butterfly/g06-yangfan-showcase"
      ]
    ],
    "lead": "最初想帮剪辑师自动剪片。访谈后我发现，最难补救的情况发生在拍摄当天。志愿者离开现场，少拍的镜头就很难补回来。",
    "result": "北京扬帆公益基金会试用 · 脚本满分 14 分，至少 11 分且无报错才交机构审核"
  },
  {
    "id": "zhengxin",
    "name": "正信杯",
    "title": "不改交易信号，组合最大回撤收窄了 3.22 个百分点",
    "group": 1,
    "role": "双人团队 · 复赛仓位优化与回测",
    "images": [],
    "chart": "<div class=\"chart\"><strong>组合最大回撤收窄 3.22 个百分点</strong><p>固定手数<em>15.40%</em></p><div class=\"track\"><div style=\"width:77.0%\"></div></div><p>ATR 动态仓位<em>12.18%</em></p><div class=\"track\"><div style=\"width:60.9%\"></div></div></div>",
    "links": [],
    "lead": "队友提出了交易信号。复赛中我接手仓位和风控，想验证一件事：同样的买卖时点，行情剧烈波动时减少手数，能否降低组合回撤？",
    "result": "团队初赛赛道第一 · 复赛组合历史回测夏普比率 1.43"
  },
  {
    "id": "khb",
    "name": "康衡保",
    "title": "把一年随访压进一次现场演示",
    "group": 1,
    "role": "AI 随访原型设计与路演主讲",
    "images": [
      "khb-4.jpg",
      "khb-3.jpg",
      "khb-2.jpg"
    ],
    "chart": "",
    "links": [
      [
        "在线演示 ↗",
        "https://juice-butterfly.github.io/metabolic-guardian/"
      ],
      [
        "GitHub ↗",
        "https://github.com/juice-butterfly/metabolic-guardian"
      ]
    ],
    "lead": "评委能在路演里看到首次评估，却没法等一年才看到随访结果。我负责康衡保的 AI 随访原型和路演，需要把这一年的过程展示出来。",
    "result": "分子实验室大学生保险模拟创业大赛 · 团队获逐月奖"
  },
  {
    "id": "jinyuan",
    "name": "金融学院就业服务",
    "title": "把一份招聘公告拆开，学生才能按岗位找工作",
    "group": 0,
    "role": "平台对接与数据整理",
    "images": [
      "jinyuan-1.jpg"
    ],
    "chart": "",
    "links": [],
    "lead": "一篇校招公告常有多个岗位。学生按岗位名搜索，可能根本搜不到那篇只写了企业名称的公告。金融学院接入职引后，我把检索单位改成了岗位。",
    "result": "8 项端到端测试通过 · 已交接运维"
  },
  {
    "id": "zhuowei",
    "name": "卓蔚宝贝",
    "title": "七个平台同时出稿，缺英文稿的三栏先停下",
    "group": 0,
    "role": "团队成员 · 负责发布工作台",
    "images": [
      "zhuowei-1.jpg"
    ],
    "chart": "",
    "links": [],
    "lead": "公益机构用同一份活动回顾发七个平台。运营人员要逐条核对字数、配图和免责声明，最容易漏掉某个平台独有的要求。我负责团队的发布工作台。",
    "result": "13 项交互断言通过 · 团队提案获采纳并获最佳落地奖"
  },
  {
    "id": "financefilm",
    "name": "长小牛",
    "title": "一句“年息五分”，为什么还要在画面上标 5%？",
    "group": 1,
    "role": "双人团队队长 · 内容审校与验收",
    "images": [
      "changxiaoniu.jpg"
    ],
    "chart": "",
    "links": [],
    "lead": "我带队把借款和储蓄写进两条修仙故事线。台词里一句“五分利”，有人可能按月息理解。一个时间单位听错，整段复利演算就变了。",
    "result": "长江证券「长小牛·投资启蒙季」团队三等奖"
  },
  {
    "id": "xuanji",
    "name": "天机阁",
    "title": "模型说错了，先查盘面还是查解读？",
    "group": 2,
    "role": "独立开发",
    "images": [
      "xuanji-1.jpg"
    ],
    "chart": "",
    "links": [
      [
        "GitHub ↗",
        "https://github.com/juice-butterfly/xuanjige"
      ]
    ],
    "lead": "早期版本里，模型有时连“土生金”的顺序都会说反。如果把计算和解读一起交给模型，出错后很难确定该改哪一步。",
    "result": "200 条回归用例全部通过 · 仅验证排盘计算的一致性"
  },
  {
    "id": "film",
    "name": "《五公里的糯米球》",
    "title": "到最后才知道，陪他认路的人是谁",
    "group": 2,
    "role": "独立创作 · 编剧、生成与后期",
    "images": [
      "film-1.jpg"
    ],
    "chart": "",
    "links": [
      [
        "抖音看完整短片 ↗",
        "https://v.douyin.com/hRqqDMsqwdI/"
      ]
    ],
    "lead": "无旁白的第一版粗剪里，两个人一路同行，镜头连得上，却看不出这五公里为什么重要。我决定让同一段路由两个人接力讲完。",
    "result": "独立完成两版 4K 成片 · 净投入约 16 小时"
  },
  {
    "id": "shoudeng",
    "name": "《守灯须知》",
    "title": "让玩家亲手试出守灯的规矩",
    "group": 2,
    "role": "独立完成 · AI 辅助开发",
    "images": [
      "shoudeng-1.jpg"
    ],
    "chart": "",
    "links": [],
    "lead": "玩家回到外婆的老宅，只拿到一张守灯须知。我想让玩家在院子里自己发现，纸上的每一条规矩和外婆有什么关系。",
    "result": "个人独立完成 · 造世界平台审核通过并上线"
  }
]