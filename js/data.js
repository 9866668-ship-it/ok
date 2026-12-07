/* =========================================================
 * MoMo 英语星球 · 课程数据 (Grade 1 – Grade 9)
 * 词汇格式："english|中文|emoji"，用 ; 分隔
 * dialog: [角色, 英文, 中文]  A = Momo 说，B = 孩子说
 * reading.qs: [题目, [选项...], 正确选项下标]
 * grammar.quiz: [题目, [选项...], 正确选项下标, 解析]
 * ========================================================= */
window.CURRICULUM = [
  /* ---------------- 一年级 ---------------- */
  {
    id: 1, name: "一年级", en: "Grade 1", stage: "小学", planet: "糖果星球", planetEn: "Candy Planet",
    c1: "#ff6fae", c2: "#ffc46b", ring: "#ffe3f0", deco: "🍭",
    focus: "认读字母与基础词汇，敢开口说 Hello",
    units: [
      {
        title: "Colors", zh: "缤纷颜色",
        words: "red|红色|🔴;blue|蓝色|🔵;yellow|黄色|🟡;green|绿色|🟢;orange|橙色|🟠;purple|紫色|🟣;black|黑色|⚫;white|白色|⚪",
        sents: [["Hello! I'm Momo.", "你好！我是Momo。"], ["What color is it?", "它是什么颜色？"], ["It's red.", "它是红色的。"]],
        dialog: [["A", "Hello! I'm Momo.", "你好！我是Momo。"], ["B", "Hello, Momo!", "你好，Momo！"], ["A", "What color is it?", "它是什么颜色？"], ["B", "It's blue.", "它是蓝色的。"]]
      },
      {
        title: "Numbers", zh: "数字 1–10",
        words: "one|一|1️⃣;two|二|2️⃣;three|三|3️⃣;four|四|4️⃣;five|五|5️⃣;six|六|6️⃣;seven|七|7️⃣;eight|八|8️⃣;nine|九|9️⃣;ten|十|🔟",
        sents: [["How many?", "有多少个？"], ["One, two, three!", "一、二、三！"], ["I'm six.", "我六岁。"]],
        dialog: [["A", "How old are you?", "你几岁了？"], ["B", "I'm six.", "我六岁。"], ["A", "How many apples?", "有几个苹果？"], ["B", "Three apples.", "三个苹果。"]]
      },
      {
        title: "Animals", zh: "可爱动物",
        words: "cat|猫|🐱;dog|狗|🐶;bird|鸟|🐦;fish|鱼|🐟;duck|鸭子|🦆;pig|猪|🐷;rabbit|兔子|🐰;panda|熊猫|🐼",
        sents: [["I see a cat.", "我看见一只猫。"], ["Look at the panda!", "看那只熊猫！"], ["It's cute.", "它很可爱。"]],
        dialog: [["A", "Look! What's this?", "看！这是什么？"], ["B", "It's a panda.", "它是一只熊猫。"], ["A", "Do you like pandas?", "你喜欢熊猫吗？"], ["B", "Yes, I do!", "是的，我喜欢！"]]
      },
      {
        title: "Fruits", zh: "美味水果",
        words: "apple|苹果|🍎;banana|香蕉|🍌;orange|橙子|🍊;pear|梨|🍐;grape|葡萄|🍇;peach|桃子|🍑;watermelon|西瓜|🍉;strawberry|草莓|🍓",
        sents: [["I like apples.", "我喜欢苹果。"], ["Have some grapes.", "吃点葡萄吧。"], ["Thank you!", "谢谢你！"]],
        dialog: [["A", "Have some bananas.", "吃点香蕉吧。"], ["B", "Thank you!", "谢谢！"], ["A", "What do you like?", "你喜欢什么？"], ["B", "I like strawberries.", "我喜欢草莓。"]]
      }
    ]
  },
  /* ---------------- 二年级 ---------------- */
  {
    id: 2, name: "二年级", en: "Grade 2", stage: "小学", planet: "森林星球", planetEn: "Forest Planet",
    c1: "#36c98e", c2: "#b4f06a", ring: "#dcffe9", deco: "🍄",
    focus: "家庭、身体、玩具与食物，学会简单问答",
    units: [
      {
        title: "My Family", zh: "我的家人",
        words: "mother|妈妈|👩;father|爸爸|👨;sister|姐姐/妹妹|👧;brother|哥哥/弟弟|👦;grandma|奶奶/外婆|👵;grandpa|爷爷/外公|👴;baby|婴儿|👶;family|家庭|🏡",
        sents: [["This is my mother.", "这是我的妈妈。"], ["I love my family.", "我爱我的家人。"], ["Who's he?", "他是谁？"]],
        dialog: [["A", "Who's she?", "她是谁？"], ["B", "She's my mother.", "她是我的妈妈。"], ["A", "Who's he?", "他是谁？"], ["B", "He's my father.", "他是我的爸爸。"]]
      },
      {
        title: "My Body", zh: "我的身体",
        words: "eye|眼睛|👁️;ear|耳朵|👂;nose|鼻子|👃;mouth|嘴巴|👄;hand|手|✋;foot|脚|🦶;leg|腿|🦵;arm|手臂|💪",
        sents: [["Touch your nose.", "摸摸你的鼻子。"], ["Clap your hands.", "拍拍你的手。"], ["I have two eyes.", "我有两只眼睛。"]],
        dialog: [["A", "Touch your ear.", "摸摸你的耳朵。"], ["B", "OK! This is my ear.", "好的！这是我的耳朵。"], ["A", "How many hands do you have?", "你有几只手？"], ["B", "I have two hands.", "我有两只手。"]]
      },
      {
        title: "Toys", zh: "好玩玩具",
        words: "ball|球|⚽;doll|娃娃|🪆;kite|风筝|🪁;car|小汽车|🚗;robot|机器人|🤖;teddy bear|泰迪熊|🧸;balloon|气球|🎈;yo-yo|悠悠球|🪀",
        sents: [["I have a robot.", "我有一个机器人。"], ["Let's fly a kite.", "我们去放风筝吧。"], ["Where is my ball?", "我的球在哪里？"]],
        dialog: [["A", "What's in the box?", "盒子里有什么？"], ["B", "A teddy bear!", "一只泰迪熊！"], ["A", "Let's play together.", "我们一起玩吧。"], ["B", "Great!", "太棒了！"]]
      },
      {
        title: "Food & Drinks", zh: "食物饮料",
        words: "rice|米饭|🍚;noodles|面条|🍜;bread|面包|🍞;milk|牛奶|🥛;egg|鸡蛋|🥚;cake|蛋糕|🎂;juice|果汁|🧃;water|水|💧",
        sents: [["I'm hungry.", "我饿了。"], ["Can I have some milk?", "我可以喝点牛奶吗？"], ["Here you are.", "给你。"]],
        dialog: [["A", "Are you hungry?", "你饿了吗？"], ["B", "Yes, I'm hungry.", "是的，我饿了。"], ["A", "Would you like some noodles?", "你想吃面条吗？"], ["B", "Yes, please.", "好的，谢谢。"]]
      }
    ]
  },
  /* ---------------- 三年级 ---------------- */
  {
    id: 3, name: "三年级", en: "Grade 3", stage: "小学", planet: "海洋星球", planetEn: "Ocean Planet",
    c1: "#2fa8ff", c2: "#6ff0e0", ring: "#d9f3ff", deco: "🐳",
    focus: "学习用品、天气、衣服与动物园，开始短文阅读",
    units: [
      {
        title: "School Things", zh: "学习用品",
        words: "pen|钢笔|🖊️;pencil|铅笔|✏️;ruler|尺子|📏;book|书|📖;schoolbag|书包|🎒;crayon|蜡笔|🖍️;scissors|剪刀|✂️;notebook|笔记本|📓",
        sents: [["I have a ruler.", "我有一把尺子。"], ["Open your book.", "打开你的书。"], ["Is this your pencil?", "这是你的铅笔吗？"]],
        dialog: [["A", "Is this your pencil?", "这是你的铅笔吗？"], ["B", "Yes, it is. Thank you!", "是的，谢谢你！"], ["A", "What's in your schoolbag?", "你书包里有什么？"], ["B", "A book and a ruler.", "一本书和一把尺子。"]],
        reading: { title: "My Schoolbag", text: "Hello! I'm Amy. Look at my schoolbag. It's pink. I have a book, two pencils and a ruler in it. I like my schoolbag!", qs: [["What color is Amy's schoolbag?", ["pink", "blue", "green"], 0], ["How many pencils does Amy have?", ["one", "two", "three"], 1]] }
      },
      {
        title: "Weather", zh: "天气",
        words: "sunny|晴朗的|☀️;rainy|下雨的|🌧️;cloudy|多云的|☁️;windy|有风的|🌬️;snowy|下雪的|❄️;hot|热的|🥵;cold|冷的|🥶;warm|温暖的|🌤️",
        sents: [["How's the weather today?", "今天天气怎么样？"], ["It's sunny and warm.", "晴朗又温暖。"], ["Let's play outside.", "我们去外面玩吧。"]],
        dialog: [["A", "How's the weather today?", "今天天气怎么样？"], ["B", "It's sunny.", "天气晴朗。"], ["A", "Is it cold?", "冷吗？"], ["B", "No, it's warm.", "不，很暖和。"]],
        reading: { title: "A Sunny Day", text: "It's sunny today. It's warm. Tom and Lily go to the park. They fly a kite. They are very happy.", qs: [["How is the weather?", ["sunny", "rainy", "snowy"], 0], ["What do they do in the park?", ["swim", "fly a kite", "sing"], 1]] }
      },
      {
        title: "Clothes", zh: "衣服",
        words: "shirt|衬衫|👕;dress|连衣裙|👗;hat|帽子|👒;cap|鸭舌帽|🧢;shoes|鞋子|👟;socks|袜子|🧦;jacket|夹克|🧥;shorts|短裤|🩳",
        sents: [["Put on your jacket.", "穿上你的夹克。"], ["I like your dress.", "我喜欢你的连衣裙。"], ["These are my shoes.", "这些是我的鞋子。"]],
        dialog: [["A", "It's cold. Put on your jacket.", "天冷了，穿上夹克吧。"], ["B", "OK, Mum.", "好的，妈妈。"], ["A", "Where are your socks?", "你的袜子在哪里？"], ["B", "They're on the bed.", "它们在床上。"]],
        reading: { title: "Cool Mike", text: "It's cold today. Mike puts on his jacket and his cap. His socks are red. His shoes are white. He looks cool!", qs: [["What color are Mike's socks?", ["white", "black", "red"], 2], ["Is it hot today?", ["Yes, it's hot.", "No, it's cold."], 1]] }
      },
      {
        title: "At the Zoo", zh: "动物园",
        words: "tiger|老虎|🐯;lion|狮子|🦁;monkey|猴子|🐵;elephant|大象|🐘;giraffe|长颈鹿|🦒;zebra|斑马|🦓;bear|熊|🐻;kangaroo|袋鼠|🦘",
        sents: [["The elephant is big.", "大象很大。"], ["The giraffe is tall.", "长颈鹿很高。"], ["It has a long nose.", "它有一个长鼻子。"]],
        dialog: [["A", "Welcome to the zoo!", "欢迎来到动物园！"], ["B", "Wow! Look at the monkey.", "哇！看那只猴子。"], ["A", "It's small and funny.", "它又小又好笑。"], ["B", "I like monkeys!", "我喜欢猴子！"]],
        reading: { title: "I Love the Zoo", text: "Welcome to the zoo! Look at the elephant. It's big. It has a long nose. The monkey is small. It likes bananas. The giraffe is tall. I love the zoo!", qs: [["What does the monkey like?", ["apples", "bananas", "fish"], 1], ["The giraffe is ___.", ["tall", "small", "short"], 0]] }
      }
    ]
  },
  /* ---------------- 四年级 ---------------- */
  {
    id: 4, name: "四年级", en: "Grade 4", stage: "小学", planet: "城堡星球", planetEn: "Castle Planet",
    c1: "#ff8a3d", c2: "#ffd84d", ring: "#fff0d6", deco: "🏰",
    focus: "校园、家居、职业与时间，能读懂小短文",
    units: [
      {
        title: "My School", zh: "我的学校",
        words: "classroom|教室|🏫;library|图书馆|📚;playground|操场|🤸;computer|电脑|💻;teacher|老师|🧑‍🏫;student|学生|🧑‍🎓;music room|音乐教室|🎵;art room|美术教室|🎨",
        sents: [["Where is the library?", "图书馆在哪里？"], ["It's on the first floor.", "它在一楼。"], ["Let's go to the playground.", "我们去操场吧。"]],
        dialog: [["A", "Where is the music room?", "音乐教室在哪里？"], ["B", "It's on the second floor.", "它在二楼。"], ["A", "Do you like music class?", "你喜欢音乐课吗？"], ["B", "Yes, I love singing.", "是的，我爱唱歌。"]],
        reading: { title: "Our School", text: "Welcome to our school! Our classroom is on the second floor. The library is on the first floor. There are many books in it. We play football on the playground after class. I love my school.", qs: [["Where is the library?", ["on the first floor", "on the second floor", "on the third floor"], 0], ["What do they play on the playground?", ["basketball", "football", "ping-pong"], 1]] }
      },
      {
        title: "My Home", zh: "我的家",
        words: "bedroom|卧室|🛏️;kitchen|厨房|🍳;bathroom|浴室|🛁;living room|客厅|🛋️;door|门|🚪;window|窗户|🪟;lamp|台灯|💡;mirror|镜子|🪞",
        sents: [["Where are the keys?", "钥匙在哪里？"], ["They're in the kitchen.", "它们在厨房里。"], ["Is she in the bedroom?", "她在卧室里吗？"]],
        dialog: [["A", "Where is Dad?", "爸爸在哪里？"], ["B", "He's in the kitchen.", "他在厨房里。"], ["A", "Is the cat in the living room?", "猫在客厅里吗？"], ["B", "No, it's under the bed.", "不，它在床底下。"]],
        reading: { title: "My Sweet Home", text: "My home is small but nice. There is a living room, a kitchen, a bathroom and two bedrooms. My favorite room is my bedroom. There is a lamp near my bed. I read books there every night.", qs: [["How many bedrooms are there?", ["one", "two", "three"], 1], ["What is near the bed?", ["a mirror", "a door", "a lamp"], 2]] }
      },
      {
        title: "Jobs", zh: "职业",
        words: "doctor|医生|🧑‍⚕️;nurse|护士|💉;farmer|农民|🧑‍🌾;cook|厨师|🧑‍🍳;driver|司机|🚕;police officer|警察|👮;firefighter|消防员|🧑‍🚒;singer|歌手|🎤",
        sents: [["What's your father's job?", "你爸爸是做什么工作的？"], ["He's a doctor.", "他是一名医生。"], ["I want to be a singer.", "我想成为一名歌手。"]],
        dialog: [["A", "What's your mother's job?", "你妈妈是做什么的？"], ["B", "She's a nurse.", "她是一名护士。"], ["A", "What do you want to be?", "你想成为什么？"], ["B", "I want to be a firefighter.", "我想当一名消防员。"]],
        reading: { title: "My Family's Jobs", text: "My father is a doctor. He works in a hospital. He helps sick people. My mother is a cook. She makes yummy food. I want to be a firefighter. It's cool!", qs: [["What is the father's job?", ["cook", "doctor", "driver"], 1], ["What does the child want to be?", ["a singer", "a nurse", "a firefighter"], 2]] }
      },
      {
        title: "My Day", zh: "我的一天",
        words: "get up|起床|⏰;breakfast|早餐|🥞;lunch|午餐|🍱;dinner|晚餐|🍲;o'clock|……点钟|🕗;homework|家庭作业|📝;go to bed|上床睡觉|🛌;school|学校|🏫",
        sents: [["What time is it?", "现在几点了？"], ["It's seven o'clock.", "七点了。"], ["It's time for lunch.", "该吃午饭了。"]],
        dialog: [["A", "What time is it?", "现在几点了？"], ["B", "It's eight o'clock.", "八点了。"], ["A", "It's time for school!", "该上学了！"], ["B", "Let's go!", "我们走吧！"]],
        reading: { title: "My Busy Day", text: "I get up at seven o'clock. I have breakfast at seven twenty. I go to school at seven forty. After school, I do my homework. I have dinner at six o'clock. I go to bed at nine o'clock.", qs: [["What time do I get up?", ["seven o'clock", "six o'clock", "nine o'clock"], 0], ["What do I do after school?", ["have breakfast", "do homework", "go to bed"], 1]] }
      }
    ]
  },
  /* ---------------- 五年级 ---------------- */
  {
    id: 5, name: "五年级", en: "Grade 5", stage: "小学", planet: "丛林星球", planetEn: "Jungle Planet",
    c1: "#17b890", c2: "#ffd23f", ring: "#d8fff3", deco: "🦜",
    focus: "星期、能力、季节与自然，初识语法规则",
    units: [
      {
        title: "Days of the Week", zh: "一周七天",
        words: "Monday|星期一|🌙;Tuesday|星期二|🛡️;Wednesday|星期三|🧙;Thursday|星期四|⚡;Friday|星期五|💐;Saturday|星期六|🪐;Sunday|星期日|☀️;weekend|周末|🎉",
        tip: "趣味词源：Monday 来自 Moon（月亮），Sunday 来自 Sun（太阳），Saturday 来自 Saturn（土星），Thursday 来自雷神 Thor！",
        sents: [["What day is it today?", "今天星期几？"], ["It's Wednesday.", "今天星期三。"], ["What do you have on Mondays?", "你星期一有什么课？"]],
        dialog: [["A", "What day is it today?", "今天星期几？"], ["B", "It's Friday.", "今天星期五。"], ["A", "What do you often do on the weekend?", "你周末经常做什么？"], ["B", "I often play football.", "我经常踢足球。"]],
        reading: { title: "My Busy Week", text: "On Mondays I have English and maths. On Wednesdays I have art class. I love drawing! On Fridays we have a PE class. On the weekend I often play football with my dad. What about you?", qs: [["When does the writer have art class?", ["Monday", "Wednesday", "Friday"], 1], ["Who does the writer play football with?", ["dad", "mom", "teacher"], 0]] }
      },
      {
        title: "I Can Do It!", zh: "我能行",
        words: "swim|游泳|🏊;dance|跳舞|💃;draw|画画|🎨;play the piano|弹钢琴|🎹;ride a bike|骑自行车|🚲;fly a kite|放风筝|🪁;play ping-pong|打乒乓球|🏓;skate|滑冰|⛸️",
        sents: [["What can you do?", "你会做什么？"], ["I can swim.", "我会游泳。"], ["Can you dance? No, I can't.", "你会跳舞吗？不，我不会。"]],
        dialog: [["A", "What can you do for the party?", "你能为聚会做什么？"], ["B", "I can draw pictures.", "我会画画。"], ["A", "Can you play the piano?", "你会弹钢琴吗？"], ["B", "Yes, I can.", "是的，我会。"]],
        reading: { title: "Talent Show", text: "Our class has a talent show today. Sarah can sing English songs. John can play the piano. Chen Jie can dance very well. I can't sing, but I can do kung fu! Everyone claps for us.", qs: [["What can John do?", ["sing", "play the piano", "dance"], 1], ["Can the writer sing?", ["Yes, he can.", "No, he can't."], 1]] },
        grammar: {
          title: "情态动词 can", points: ["can 表示“能、会”，后面接动词原形：I can swim.", "否定句：can't = can not：She can't skate.", "一般疑问句把 can 提前：Can you dance? — Yes, I can. / No, I can't.", "can 没有人称变化：He can / They can 都一样！"],
          quiz: [["I can ___ a bike.", ["ride", "rides", "riding"], 0, "can 后面跟动词原形"], ["She can ___ very well.", ["dances", "dance", "dancing"], 1, "can + 动词原形，不管主语是谁"], ["—Can you swim? —No, I ___.", ["can", "can't", "don't"], 1, "否定回答用 can't"], ["___ he play the piano?", ["Can", "Do", "Is"], 0, "can 提前构成疑问句"]]
        }
      },
      {
        title: "Seasons", zh: "四季",
        words: "spring|春天|🌸;summer|夏天|🏖️;autumn|秋天|🍂;winter|冬天|⛄;season|季节|🔄;plant trees|种树|🌳;go swimming|去游泳|🏊‍♀️;make a snowman|堆雪人|☃️",
        sents: [["Which season do you like best?", "你最喜欢哪个季节？"], ["I like spring best.", "我最喜欢春天。"], ["Because it's warm and pretty.", "因为它温暖又漂亮。"]],
        dialog: [["A", "Which season do you like best?", "你最喜欢哪个季节？"], ["B", "Winter.", "冬天。"], ["A", "Why?", "为什么？"], ["B", "Because I can make a snowman.", "因为我可以堆雪人。"]],
        reading: { title: "Four Seasons", text: "There are four seasons in a year. In spring, flowers come out and we plant trees. Summer is hot, so I go swimming. In autumn the leaves turn yellow. Winter is cold, but I can make a snowman. My favorite season is winter.", qs: [["What does the writer do in summer?", ["plant trees", "go swimming", "make a snowman"], 1], ["Which season does the writer like best?", ["spring", "autumn", "winter"], 2]] }
      },
      {
        title: "Nature Park", zh: "自然公园",
        words: "mountain|高山|⛰️;forest|森林|🌲;river|河流|🏞️;lake|湖泊|🛶;flower|花|🌷;grass|草|🌱;bridge|桥|🌉;village|村庄|🏘️",
        sents: [["Is there a river in the park?", "公园里有河吗？"], ["Yes, there is.", "是的，有。"], ["There are many flowers.", "有很多花。"]],
        dialog: [["A", "Is there a lake in the park?", "公园里有湖吗？"], ["B", "Yes, there is.", "是的，有。"], ["A", "Are there any tall trees?", "有高大的树吗？"], ["B", "Yes, there are many trees.", "是的，有很多树。"]],
        reading: { title: "The Nature Park", text: "There is a beautiful nature park near my home. There is a big lake and a small bridge. There are many tall trees in the forest. Behind the forest there is a high mountain. I often take photos there with my grandpa.", qs: [["What is behind the forest?", ["a lake", "a mountain", "a village"], 1], ["Who does the writer take photos with?", ["grandpa", "grandma", "sister"], 0]] },
        grammar: {
          title: "There be 句型", points: ["表示“某地有某物”：There is + 单数 / 不可数名词", "There are + 复数名词：There are many flowers.", "疑问句：Is there…? / Are there…?", "就近原则：There is a pen and two books. (看最近的名词)"],
          quiz: [["There ___ a bridge over the river.", ["is", "are", "am"], 0, "a bridge 是单数，用 is"], ["There ___ many trees in the forest.", ["is", "are", "be"], 1, "many trees 是复数，用 are"], ["___ there a lake in the park?", ["Is", "Are", "Do"], 0, "a lake 单数，Is there…?"], ["There ___ some water in the bottle.", ["is", "are", "have"], 0, "water 不可数，用 is"]]
        }
      }
    ]
  },
  /* ---------------- 六年级 ---------------- */
  {
    id: 6, name: "六年级", en: "Grade 6", stage: "小学", planet: "太空星球", planetEn: "Space Planet",
    c1: "#5b6cff", c2: "#ff8de0", ring: "#e3e6ff", deco: "🚀",
    focus: "出行、情绪、过去时与将来计划，衔接初中",
    units: [
      {
        title: "How Do You Go?", zh: "出行方式",
        words: "by bus|乘公交车|🚌;by train|乘火车|🚆;by plane|乘飞机|✈️;by ship|乘轮船|🚢;by subway|乘地铁|🚇;on foot|步行|🚶;by bike|骑自行车|🚲;by taxi|乘出租车|🚕",
        sents: [["How do you go to school?", "你怎么去上学？"], ["I go to school on foot.", "我步行去上学。"], ["Slow down and stop at a red light.", "慢下来，红灯停。"]],
        dialog: [["A", "How do you go to school?", "你怎么去上学？"], ["B", "Usually I go by bus.", "我通常坐公交车。"], ["A", "How do you go to Beijing?", "你怎么去北京？"], ["B", "I go by train.", "我坐火车去。"]],
        reading: { title: "Going to School", text: "In my city, many students go to school by bus or by subway. I live near my school, so I go on foot. My cousin lives in the countryside. She goes to school by bike. In some places, children go to school by boat!", qs: [["How does the writer go to school?", ["by bus", "on foot", "by bike"], 1], ["How does the cousin go to school?", ["by subway", "by boat", "by bike"], 2]] }
      },
      {
        title: "Feelings", zh: "情绪表达",
        words: "happy|开心的|😊;sad|难过的|😢;angry|生气的|😠;afraid|害怕的|😨;worried|担心的|😟;excited|兴奋的|🤩;tired|累的|😴;surprised|惊讶的|😲",
        sents: [["How do you feel?", "你感觉怎么样？"], ["I feel excited.", "我感到很兴奋。"], ["Don't be afraid.", "别害怕。"]],
        dialog: [["A", "You look sad. What's wrong?", "你看起来很难过，怎么了？"], ["B", "I lost my pen.", "我丢了我的钢笔。"], ["A", "Don't worry. I can help you.", "别担心，我可以帮你。"], ["B", "Thank you. I feel happy now.", "谢谢你，我现在开心了。"]],
        reading: { title: "Tom and Max", text: "Yesterday Tom was worried. He lost his dog, Max. He felt sad and he cried. Then his friends helped him look for Max. At last they found Max in the park. Tom was so happy and excited!", qs: [["Why was Tom worried?", ["He was late.", "He lost his dog.", "He was ill."], 1], ["Where did they find Max?", ["in the park", "at school", "at home"], 0]] }
      },
      {
        title: "Last Weekend", zh: "上个周末",
        words: "watched|观看（过去式）|📺;played|玩（过去式）|🎮;visited|拜访（过去式）|🏛️;cleaned|打扫（过去式）|🧹;read|读（过去式）|📖;saw|看见（see 过去式）|👀;ate|吃（eat 过去式）|🍽️;went|去（go 过去式）|🏃",
        sents: [["What did you do last weekend?", "你上周末做了什么？"], ["I visited my grandparents.", "我拜访了我的祖父母。"], ["I went to the library.", "我去了图书馆。"]],
        dialog: [["A", "What did you do last weekend?", "你上周末做了什么？"], ["B", "I watched a film.", "我看了一部电影。"], ["A", "Did you clean your room?", "你打扫房间了吗？"], ["B", "Yes, I did.", "是的，我打扫了。"]],
        reading: { title: "A Great Weekend", text: "Last weekend was great. On Saturday morning I cleaned my room and did my homework. In the afternoon I visited my grandparents. We watched a film together. On Sunday I went to the library and read a book about space. I learned a lot!", qs: [["What did the writer do on Saturday afternoon?", ["went to the library", "visited grandparents", "cleaned the room"], 1], ["What was the book about?", ["space", "animals", "music"], 0]] },
        grammar: {
          title: "一般过去时", points: ["表示过去发生的事，常与 yesterday, last weekend, ago 连用", "规则动词加 -ed：play → played, clean → cleaned", "不规则动词要特别记：go → went, see → saw, eat → ate", "疑问句用 Did，后接动词原形：Did you play football?"],
          quiz: [["I ___ my room last Sunday.", ["clean", "cleaned", "cleans"], 1, "last Sunday 表示过去，用过去式"], ["We ___ a film yesterday.", ["see", "saw", "seeing"], 1, "see 的过去式是 saw"], ["Did you ___ football last week?", ["play", "played", "plays"], 0, "Did 后接动词原形"], ["He ___ to the park last weekend.", ["go", "goes", "went"], 2, "go 的过去式是 went"]]
        }
      },
      {
        title: "Space Dream", zh: "太空梦想",
        words: "planet|行星|🪐;astronaut|宇航员|🧑‍🚀;rocket|火箭|🚀;moon|月亮|🌙;star|星星|⭐;Earth|地球|🌍;sun|太阳|☀️;space|太空|🌌",
        sents: [["What are you going to do?", "你打算做什么？"], ["I'm going to visit the Space Museum.", "我打算去参观太空博物馆。"], ["I want to be an astronaut.", "我想成为一名宇航员。"]],
        dialog: [["A", "What are you going to do this summer?", "今年夏天你打算做什么？"], ["B", "I'm going to visit the Space Museum.", "我打算去参观太空博物馆。"], ["A", "What do you want to be?", "你想成为什么？"], ["B", "I want to be an astronaut.", "我想成为一名宇航员。"]],
        reading: { title: "My Space Dream", text: "Next summer I am going to visit the Space Museum in Beijing. I am going to learn about rockets and planets. I want to be an astronaut in the future. I am going to fly to the moon and look at the Earth. It must be amazing!", qs: [["Where is the writer going next summer?", ["the zoo", "the Space Museum", "the beach"], 1], ["What does the writer want to be?", ["an astronaut", "a doctor", "a teacher"], 0]] },
        grammar: {
          title: "be going to 将来计划", points: ["表示打算、计划做某事：be going to + 动词原形", "I am going to… / He is going to… / They are going to…", "疑问句：What are you going to do?", "常与 tomorrow, next week, this summer 连用"],
          quiz: [["I am going to ___ the museum.", ["visit", "visited", "visits"], 0, "be going to + 动词原形"], ["What ___ you going to do?", ["is", "are", "do"], 1, "主语 you 用 are"], ["She ___ going to fly a kite.", ["am", "are", "is"], 2, "主语 she 用 is"], ["They are going to ___ a rocket.", ["build", "built", "building"], 0, "be going to + 动词原形"]]
        }
      }
    ]
  },
  /* ---------------- 初一 ---------------- */
  {
    id: 7, name: "初一", en: "Grade 7", stage: "初中", planet: "梦想之城", planetEn: "Dream City",
    c1: "#00b4d8", c2: "#90e0ef", ring: "#d6f7ff", deco: "🎧",
    focus: "be 动词、一般现在时、情态动词、现在进行时",
    units: [
      {
        title: "Making Friends", zh: "结交朋友",
        words: "name|名字|🏷️;friend|朋友|🤝;meet|遇见|👋;nice|令人愉快的|😊;first name|名|🔤;last name|姓|📛;phone number|电话号码|📱;classmate|同学|🧑‍🤝‍🧑",
        sents: [["What's your name?", "你叫什么名字？"], ["Nice to meet you.", "很高兴认识你。"], ["What's your phone number?", "你的电话号码是多少？"]],
        dialog: [["A", "Hi! I'm Momo. What's your name?", "嗨！我是Momo，你叫什么名字？"], ["B", "My name is Lily. Nice to meet you.", "我叫Lily，很高兴认识你。"], ["A", "Nice to meet you, too! Are you in Class 3?", "我也很高兴认识你！你在三班吗？"], ["B", "Yes, I am.", "是的，我是。"]],
        reading: { title: "Hi, I'm Gina", text: "Hello! My name is Gina Smith. Gina is my first name and Smith is my last name. I am twelve years old. I'm in Class 3, Grade 7. My phone number is 535-2375. I like making friends. Nice to meet you!", qs: [["What is Gina's last name?", ["Gina", "Smith", "Green"], 1], ["How old is Gina?", ["12", "13", "7"], 0]] },
        grammar: {
          title: "be 动词 am / is / are", points: ["口诀：I 用 am，you 用 are，is 跟着 he / she / it", "复数主语（we / they / 名词复数）一律用 are", "否定句：be + not，如 I'm not / isn't / aren't", "一般疑问句：把 be 提到句首，Is he your brother?"],
          quiz: [["I ___ a student.", ["am", "is", "are"], 0, "I 搭配 am"], ["She ___ my sister.", ["am", "is", "are"], 1, "she 搭配 is"], ["They ___ good friends.", ["am", "is", "are"], 2, "复数 they 搭配 are"], ["___ he your brother? —Yes, he is.", ["Am", "Is", "Are"], 1, "he 搭配 is，提前构成疑问"], ["My name ___ Tom.", ["am", "is", "are"], 1, "my name 是单数，用 is"]]
        }
      },
      {
        title: "Daily Routine", zh: "日常作息",
        words: "usually|通常|🔁;always|总是|♾️;never|从不|🚫;exercise|锻炼|🏃‍♂️;shower|淋浴|🚿;brush teeth|刷牙|🪥;quickly|迅速地|⚡;early|早的|🌅",
        sents: [["What time do you usually get up?", "你通常几点起床？"], ["I always brush my teeth at 6:30.", "我总是在六点半刷牙。"], ["He never has a big breakfast.", "他从不吃丰盛的早餐。"]],
        dialog: [["A", "What time do you usually get up?", "你通常几点起床？"], ["B", "I usually get up at six thirty.", "我通常六点半起床。"], ["A", "Do you exercise every day?", "你每天锻炼吗？"], ["B", "Yes, I always exercise after school.", "是的，我总是放学后锻炼。"]],
        reading: { title: "Rick's Day", text: "Rick is a middle school student. He usually gets up at six thirty. He always brushes his teeth and takes a shower quickly. He never has a big breakfast. At night he does his homework and then exercises for half an hour. He goes to bed at nine thirty.", qs: [["When does Rick get up?", ["at 7:00", "at 6:30", "at 9:30"], 1], ["What does Rick do after homework?", ["He exercises.", "He takes a shower.", "He watches TV."], 0]] },
        grammar: {
          title: "一般现在时 & 第三人称单数", points: ["表示经常性、习惯性的动作：I get up at 6:30 every day.", "主语是 he / she / it / 单数名词时，动词加 -s 或 -es", "goes, does, watches, has（have 特殊变 has）", "否定和疑问借助 do / does，后面动词还原：Does she like…?"],
          quiz: [["He ___ up at six every day.", ["get", "gets", "getting"], 1, "he 是三单，动词加 s"], ["I usually ___ to school by bike.", ["go", "goes", "going"], 0, "主语 I，用动词原形"], ["___ she like bananas?", ["Do", "Does", "Is"], 1, "三单主语疑问用 Does"], ["My father ___ watch TV in the morning.", ["don't", "doesn't", "isn't"], 1, "三单否定用 doesn't + 原形"], ["Tom ___ his homework after dinner.", ["do", "does", "doing"], 1, "do 的三单形式是 does"]]
        }
      },
      {
        title: "Clubs & Talents", zh: "社团与才艺",
        words: "guitar|吉他|🎸;chess|国际象棋|♟️;drums|鼓|🥁;violin|小提琴|🎻;club|俱乐部|🏅;join|加入|➕;speak|说（语言）|🗣️;story|故事|📚",
        sents: [["Can you play the guitar?", "你会弹吉他吗？"], ["I want to join the chess club.", "我想加入国际象棋俱乐部。"], ["She can speak English well.", "她英语说得很好。"]],
        dialog: [["A", "What club do you want to join?", "你想加入什么俱乐部？"], ["B", "I want to join the music club.", "我想加入音乐俱乐部。"], ["A", "Can you play the drums?", "你会打鼓吗？"], ["B", "No, I can't. But I can play the violin.", "不，我不会。但我会拉小提琴。"]],
        reading: { title: "Join Our Music Club", text: "Do you like music? Can you sing or dance? Can you play the guitar, the drums or the violin? Come and join our music club! We meet every Saturday at three o'clock in Room 208. Please call Mr. Zhang at 555-8765.", qs: [["When does the club meet?", ["Friday", "Saturday", "Sunday"], 1], ["Where do they meet?", ["Room 208", "Room 802", "the library"], 0]] },
        grammar: {
          title: "情态动词 can 的用法", points: ["can + 动词原形，表示能力：I can play chess.", "否定：can't；疑问：Can you…?", "play + the + 乐器：play the guitar", "play + 球类/棋类（不加 the）：play chess, play football"],
          quiz: [["Can you ___ the guitar?", ["play", "plays", "playing"], 0, "can + 动词原形"], ["She can ___ English very well.", ["speaks", "speak", "speaking"], 1, "can + 动词原形"], ["—Can he swim? —No, he ___.", ["can", "can't", "doesn't"], 1, "否定回答用 can't"], ["I can play ___ chess.", ["the", "a", "/"], 2, "棋类前不加冠词"]]
        }
      },
      {
        title: "On Vacation", zh: "假期进行时",
        words: "vacation|假期|🏝️;take photos|拍照|📸;beach|海滩|🏖️;enjoy|享受|😄;relax|放松|🧘;museum|博物馆|🏛️;postcard|明信片|💌;sea|大海|🌊",
        sents: [["What are you doing?", "你正在做什么？"], ["I'm taking photos on the beach.", "我正在海滩上拍照。"], ["Everyone is enjoying the sea.", "每个人都在享受大海。"]],
        dialog: [["A", "Hi! What are you doing now?", "嗨！你现在在做什么？"], ["B", "I'm relaxing on the beach.", "我正在海滩上放松。"], ["A", "How's the weather there?", "那边天气怎么样？"], ["B", "It's sunny and hot.", "阳光明媚，很热。"]],
        reading: { title: "A Postcard from Hainan", text: "Dear Jenny, I'm having a great time on vacation in Hainan. It's sunny and hot here. Right now I'm sitting on the beach and my brother is taking photos. My parents are relaxing under a tree. Everyone is enjoying the sea! See you soon. Love, Su Lin", qs: [["Where is Su Lin?", ["in Beijing", "in Hainan", "at school"], 1], ["What is her brother doing?", ["swimming", "relaxing", "taking photos"], 2]] },
        grammar: {
          title: "现在进行时", points: ["表示此刻正在进行的动作：be (am/is/are) + 动词-ing", "常见标志词：now, right now, look!, listen!", "变化规则：take → taking（去 e），swim → swimming（双写）", "疑问：What are you doing? 否定：I'm not sleeping."],
          quiz: [["Look! The kids ___ in the park.", ["play", "are playing", "plays"], 1, "Look! 提示正在进行"], ["What ___ you doing?", ["is", "are", "do"], 1, "you 搭配 are"], ["She is ___ a book now.", ["read", "reads", "reading"], 2, "be + 动词-ing"], ["They ___ swimming. They are running.", ["are", "aren't", "isn't"], 1, "否定 aren't，主语 they"], ["My mom ___ cooking dinner now.", ["is", "are", "am"], 0, "my mom 单数，用 is"]]
        }
      }
    ]
  },
  /* ---------------- 初二 ---------------- */
  {
    id: 8, name: "初二", en: "Grade 8", stage: "初中", planet: "时空星球", planetEn: "Time Planet",
    c1: "#ef476f", c2: "#ffd166", ring: "#ffe0e8", deco: "⏳",
    focus: "一般过去时、比较级、will 将来时、过去进行时",
    units: [
      {
        title: "Where Did You Go?", zh: "假期去哪儿",
        words: "anyone|任何人|🙋;delicious|美味的|😋;bored|无聊的|🥱;diary|日记|📔;wonderful|精彩的|🌟;activity|活动|🎯;decide|决定|🤔;building|建筑|🏢",
        sents: [["Where did you go on vacation?", "你假期去了哪里？"], ["Did you buy anything special?", "你买了什么特别的东西吗？"], ["The food was delicious.", "食物很美味。"]],
        dialog: [["A", "Where did you go on vacation?", "你假期去了哪里？"], ["B", "I went to the mountains.", "我去了山里。"], ["A", "How was the weather?", "天气怎么样？"], ["B", "It was sunny and cool.", "晴朗又凉爽。"]],
        reading: { title: "Jane's Diary", text: "Today my family and I arrived in Penang, Malaysia. It was sunny and hot, so we decided to go to the beach. In the afternoon we rode bicycles to a small town. The food there was delicious! I really enjoyed walking around. It was a wonderful day.", qs: [["How was the weather?", ["rainy", "sunny and hot", "cold"], 1], ["How did they go to the town?", ["by bicycle", "by bus", "on foot"], 0]] },
        grammar: {
          title: "一般过去时（进阶）", points: ["be 动词过去式：was（I/he/she/it），were（you/we/they）", "否定和疑问用 did，后接动词原形：Did you go…? I didn't go…", "不规则动词：take → took, ride → rode, buy → bought", "标志词：yesterday, last…, …ago, in 2020"],
          quiz: [["I ___ to the beach last summer.", ["go", "went", "goes"], 1, "last summer 用过去式"], ["___ you visit the museum yesterday?", ["Do", "Did", "Are"], 1, "过去时疑问用 Did"], ["She didn't ___ anything special.", ["do", "did", "does"], 0, "didn't 后接动词原形"], ["We ___ very happy that day.", ["are", "were", "was"], 1, "we 的过去式 be 动词是 were"], ["He ___ a photo of the sea.", ["take", "took", "takes"], 1, "take 的过去式是 took"]]
        }
      },
      {
        title: "Me & My Friend", zh: "我和我的朋友",
        words: "outgoing|外向的|🗣️;quiet|安静的|🤫;serious|严肃的|🧐;careful|仔细的|⚠️;funny|有趣的|🤡;similar|相似的|👯;different|不同的|🔀;hard-working|勤奋的|💪",
        sents: [["Tom is taller than Sam.", "汤姆比山姆高。"], ["She is more outgoing than me.", "她比我更外向。"], ["We are similar in many ways.", "我们在很多方面相似。"]],
        dialog: [["A", "Who is your best friend?", "谁是你最好的朋友？"], ["B", "My best friend is Molly.", "我最好的朋友是Molly。"], ["A", "Are you similar?", "你们相似吗？"], ["B", "Not really. She is more outgoing than me.", "不太像。她比我更外向。"]],
        reading: { title: "My Best Friend", text: "My best friend is Molly. We are similar in many ways: we both like reading and music. But we are also different. Molly is taller and more outgoing than me. I'm quieter and more careful. She makes me laugh, and I help her with her homework.", qs: [["Who is more outgoing?", ["Molly", "the writer"], 0], ["What do they both like?", ["sports", "reading and music", "drawing"], 1]] },
        grammar: {
          title: "形容词比较级", points: ["两者比较：A + be + 比较级 + than + B", "一般加 -er：tall → taller；以 e 结尾加 -r：nice → nicer", "辅音+y 变 i 加 -er：funny → funnier；双写：big → bigger", "多音节词前加 more：more outgoing；特殊：good → better"],
          quiz: [["Tom is ___ than Sam.", ["tall", "taller", "tallest"], 1, "than 提示用比较级"], ["This book is ___ interesting than that one.", ["more", "most", "much"], 0, "多音节词用 more"], ["My sister is ___ than me.", ["funny", "funnier", "funniest"], 1, "辅音+y 变 i 加 er"], ["She sings ___ than her friend.", ["good", "well", "better"], 2, "well 的比较级是 better"], ["Lucy is as ___ as Lily.", ["tall", "taller", "tallest"], 0, "as…as 中间用原级"]]
        }
      },
      {
        title: "The Future", zh: "未来世界",
        words: "future|未来|🔮;robot|机器人|🤖;pollution|污染|🏭;environment|环境|🌍;plant|种植|🌱;peace|和平|🕊️;space station|空间站|🛰️;probably|大概|🎲",
        sents: [["Will people have robots in their homes?", "人们家里会有机器人吗？"], ["There will be less pollution.", "污染会更少。"], ["I think I will be a scientist.", "我想我会成为一名科学家。"]],
        dialog: [["A", "What will the world be like in 100 years?", "一百年后世界会是什么样？"], ["B", "People will live on a space station.", "人们会住在空间站上。"], ["A", "Will there be robots?", "会有机器人吗？"], ["B", "Yes, there will. They will help us.", "是的，会有。它们会帮助我们。"]],
        reading: { title: "Will Robots Help Us?", text: "In the future, robots will do many jobs for people. They will clean houses and help old people. Some scientists think robots will even think like humans. But there will be problems too. Will people lose their jobs? Nobody knows for sure. What do you think?", qs: [["What will robots do?", ["go to school", "clean houses and help old people", "eat food"], 1], ["Does everyone agree about the future of robots?", ["Yes, everyone agrees.", "No, nobody knows for sure."], 1]] },
        grammar: {
          title: "一般将来时 will", points: ["will + 动词原形，表示将来会发生的事或预测", "There will be… 表示“将会有…”", "否定：won't = will not", "less + 不可数名词，fewer + 可数名词复数"],
          quiz: [["People ___ live to be 200 years old.", ["will", "are", "do"], 0, "预测未来用 will"], ["There ___ be more trees in the future.", ["will", "is", "are"], 0, "There will be 结构"], ["—Will robots help us? —Yes, they ___.", ["do", "will", "are"], 1, "Will 提问用 will 回答"], ["There will be ___ pollution.", ["less", "fewer", "many"], 0, "pollution 不可数，用 less"], ["I think I ___ be a scientist.", ["will", "am", "was"], 0, "表达将来的打算/预测"]]
        }
      },
      {
        title: "The Storm", zh: "暴风雨之夜",
        words: "storm|暴风雨|⛈️;alarm|闹钟|⏰;suddenly|突然|💥;silence|沉默|🤐;strange|奇怪的|👽;wood|木头|🪵;flashlight|手电筒|🔦;match|火柴|🔥",
        sents: [["What were you doing at eight last night?", "昨晚八点你在做什么？"], ["I was reading when the storm came.", "暴风雨来时我正在看书。"], ["Suddenly the lights went out.", "突然灯灭了。"]],
        dialog: [["A", "What were you doing when the storm came?", "暴风雨来时你在做什么？"], ["B", "I was doing my homework.", "我正在写作业。"], ["A", "Were you afraid?", "你害怕吗？"], ["B", "A little. But my mom found a flashlight.", "有一点。但我妈妈找到了手电筒。"]],
        reading: { title: "The Storm", text: "Last night there was a terrible storm. I was reading in my room when the lights suddenly went out. My mom found a flashlight. We were sitting together and listening to the wind. It was very loud. The next morning, the sun was shining and our neighbors were cleaning the streets together.", qs: [["What was the writer doing when the lights went out?", ["sleeping", "reading", "cooking"], 1], ["What were the neighbors doing the next morning?", ["playing games", "singing", "cleaning the streets"], 2]] },
        grammar: {
          title: "过去进行时", points: ["表示过去某时刻正在进行的动作：was / were + 动词-ing", "when + 一般过去时（短动作打断），while + 过去进行时（长动作）", "I was reading when the phone rang.", "While I was walking, it began to rain."],
          quiz: [["I ___ reading when the storm came.", ["am", "was", "were"], 1, "I 的过去式 be 用 was"], ["What were you ___ at 8 last night?", ["do", "did", "doing"], 2, "过去进行时 were + doing"], ["While I was walking, it ___ to rain.", ["begins", "began", "beginning"], 1, "短动作用一般过去时"], ["They ___ playing games at that time.", ["was", "were", "are"], 1, "they 用 were"]]
        }
      }
    ]
  },
  /* ---------------- 初三 ---------------- */
  {
    id: 9, name: "初三", en: "Grade 9", stage: "初中", planet: "星际学院", planetEn: "Galaxy Academy",
    c1: "#7b2ff7", c2: "#00d4ff", ring: "#e6dcff", deco: "🎓",
    focus: "by doing、现在完成时、被动语态、定语从句，冲刺中考",
    units: [
      {
        title: "Learning How to Learn", zh: "学会学习",
        words: "textbook|教科书|📕;conversation|对话|💬;aloud|大声地|📢;pronunciation|发音|🗣️;grammar|语法|📐;patient|耐心的|🧘;discover|发现|🔍;memorize|记住|🧠",
        sents: [["How do you study for a test?", "你怎么准备考试？"], ["I study by working with a group.", "我通过小组合作来学习。"], ["Reading aloud helps my pronunciation.", "大声朗读对我的发音有帮助。"]],
        dialog: [["A", "How do you learn English?", "你怎么学英语？"], ["B", "I learn by watching English movies.", "我通过看英文电影来学习。"], ["A", "Is it helpful?", "有帮助吗？"], ["B", "Yes. It improves my listening a lot.", "是的，它大大提高了我的听力。"]],
        reading: { title: "How I Became a Better Learner", text: "Last year English was difficult for me. I couldn't understand the teacher because she spoke too quickly. Then I found a good way: I learned by watching English movies. I also improved my pronunciation by reading aloud every day. Now I'm not afraid of English. Being patient is the key!", qs: [["How did the writer improve pronunciation?", ["by watching TV", "by reading aloud", "by writing"], 1], ["What is the key to learning, according to the writer?", ["being patient", "being fast", "being quiet"], 0]] },
        grammar: {
          title: "by + doing 表方式", points: ["by + 动名词（v-ing）表示“通过……方式”", "How do you learn English? — By listening to tapes.", "介词后面的动词要用 -ing 形式", "It's + adj. + to do：It's helpful to take notes."],
          quiz: [["I learn English ___ listening to songs.", ["by", "with", "in"], 0, "by + doing 表方式"], ["How do you study? —By ___ flashcards.", ["make", "making", "made"], 1, "介词 by 后接 v-ing"], ["She improved her speaking by ___ with friends.", ["talk", "talking", "talked"], 1, "by + doing"], ["It's a good idea ___ notes in class.", ["take", "to take", "taking"], 1, "It's + adj./n. + to do"]]
        }
      },
      {
        title: "Experiences", zh: "人生经历",
        words: "already|已经|✅;yet|还；仍然|⏳;ever|曾经|🌈;since|自从|🕰️;experience|经历|🧳;recently|最近|🆕;abroad|在国外|🗺️;achieve|实现|🏆",
        sents: [["Have you ever been to Beijing?", "你去过北京吗？"], ["I have already finished my homework.", "我已经完成作业了。"], ["She has lived here since 2020.", "她从2020年起就住在这里了。"]],
        dialog: [["A", "Have you ever been abroad?", "你出过国吗？"], ["B", "No, I haven't. But I have been to Shanghai.", "没有，但我去过上海。"], ["A", "Have you finished your project yet?", "你的项目完成了吗？"], ["B", "Yes, I have already finished it.", "是的，我已经完成了。"]],
        reading: { title: "My Experiences", text: "I have been to many places. I have visited the Great Wall twice. I have never been to the USA, but I have already learned a lot about it. My cousin has lived in Canada for three years. She has made many friends since she moved there.", qs: [["How many times has the writer visited the Great Wall?", ["once", "twice", "never"], 1], ["How long has the cousin lived in Canada?", ["for three years", "for two years", "for five years"], 0]] },
        grammar: {
          title: "现在完成时", points: ["have / has + 过去分词：过去的动作对现在有影响或持续到现在", "already 用于肯定句，yet 用于否定句和疑问句句末", "for + 一段时间（for 3 years），since + 时间点（since 2020）", "have been to（去过已回） vs. have gone to（去了未回）"],
          quiz: [["I have ___ been to Beijing. It's my dream to go there.", ["ever", "never", "yet"], 1, "从没去过，用 never"], ["Have you finished your homework ___?", ["already", "yet", "ever"], 1, "疑问句句末用 yet"], ["She has lived here ___ 2020.", ["for", "since", "ago"], 1, "since + 时间点"], ["We have known each other ___ five years.", ["for", "since", "in"], 0, "for + 一段时间"], ["He ___ just finished his work.", ["has", "have", "is"], 0, "he 搭配 has + 过去分词"]]
        }
      },
      {
        title: "Chinese Culture", zh: "中华文化",
        words: "invent|发明|💡;produce|生产|🏭;silk|丝绸|🧣;paper-cutting|剪纸|✂️;tea|茶|🍵;famous|著名的|⭐;culture|文化|🏮;festival|节日|🧧",
        sents: [["Tea is grown in many parts of China.", "中国许多地方都种茶。"], ["Paper was invented in China.", "纸是在中国发明的。"], ["Paper-cuttings are put on windows.", "剪纸被贴在窗户上。"]],
        dialog: [["A", "What is this made of?", "这是用什么做的？"], ["B", "It's made of silk.", "它是丝绸做的。"], ["A", "Where was it made?", "它是在哪里制造的？"], ["B", "It was made in Hangzhou.", "它是在杭州制造的。"]],
        reading: { title: "Chinese Paper-cutting", text: "Paper-cutting is one of the most famous Chinese arts. It has been around for over 1,500 years. Paper is folded and then cut with scissors. Red paper is often used. These beautiful works are put on windows during the Spring Festival. They are given to friends as gifts too.", qs: [["What color of paper is often used?", ["white", "green", "red"], 2], ["When are paper-cuttings put on windows?", ["during the Spring Festival", "in summer", "on birthdays"], 0]] },
        grammar: {
          title: "被动语态", points: ["结构：be + 过去分词（主语是动作的承受者）", "一般现在时被动：am / is / are + done", "一般过去时被动：was / were + done", "be made of（看得出原材料）/ be made from（看不出原材料）/ be made in（产地）"],
          quiz: [["Tea ___ in many parts of China.", ["grows", "is grown", "grew"], 1, "茶被种植，用被动"], ["The telephone ___ by Bell.", ["invented", "was invented", "is invented"], 1, "过去被发明，was invented"], ["English ___ all over the world.", ["speaks", "is spoken", "spoke"], 1, "英语被说，用被动"], ["This shirt is made ___ cotton.", ["of", "in", "by"], 0, "看得出原材料用 of"], ["Paper ___ in China first.", ["was invented", "invented", "invents"], 0, "过去被发明"]]
        }
      },
      {
        title: "Save the Earth", zh: "保护地球",
        words: "recycle|回收利用|♻️;protect|保护|🛡️;energy|能源|🔋;waste|浪费|🗑️;nature|自然|🍃;plastic|塑料|🥤;cut down|砍倒|🪓;environment|环境|🌎",
        sents: [["We should recycle plastic bottles.", "我们应该回收塑料瓶。"], ["This is the river that we must protect.", "这是我们必须保护的河。"], ["Small actions make a big difference.", "小行动带来大改变。"]],
        dialog: [["A", "What can we do to save energy?", "我们能做什么来节约能源？"], ["B", "We can turn off the lights when we leave.", "我们离开时可以关灯。"], ["A", "Good idea! What else?", "好主意！还有呢？"], ["B", "We can recycle bottles that we have used.", "我们可以回收用过的瓶子。"]],
        reading: { title: "Save the Earth", text: "The Earth is the only home that we have. However, a lot of rubbish is thrown away every day, and many trees are cut down. We should recycle the plastic bottles that we have used. We can save energy by turning off lights. Small actions can make a big difference!", qs: [["How can we save energy?", ["by cutting down trees", "by turning off lights", "by using more plastic"], 1], ["What should we recycle?", ["plastic bottles", "trees", "energy"], 0]] },
        grammar: {
          title: "定语从句 that / which / who", points: ["定语从句修饰名词，放在名词后面", "先行词是人：用 who / that", "先行词是物：用 which / that", "This is the book that I bought yesterday."],
          quiz: [["I like music ___ I can dance to.", ["that", "who", "where"], 0, "先行词 music 是物"], ["The girl ___ is singing is my sister.", ["which", "who", "where"], 1, "先行词 girl 是人"], ["This is the book ___ I bought yesterday.", ["who", "which", "whom"], 1, "先行词 book 是物"], ["He is a man ___ loves nature.", ["which", "who", "he"], 1, "先行词 man 是人"]]
        }
      }
    ]
  }
];

/* 字母表（一二年级描红 / 认读） */
window.ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(function (L, i) {
  var ex = ["apple|🍎", "ball|⚽", "cat|🐱", "dog|🐶", "egg|🥚", "fish|🐟", "grape|🍇", "hat|👒", "ice cream|🍦", "juice|🧃", "kite|🪁", "lion|🦁", "monkey|🐵", "nose|👃", "orange|🍊", "pig|🐷", "queen|👸", "rabbit|🐰", "sun|☀️", "tiger|🐯", "umbrella|☂️", "violin|🎻", "watermelon|🍉", "fox|🦊", "yo-yo|🪀", "zebra|🦓"][i].split("|");
  return { L: L, l: L.toLowerCase(), word: ex[0], emoji: ex[1] };
});

/* Momo 的笑话 & 小故事 */
window.MOMO_FUN = {
  jokes: [
    ["Why did the student eat his homework?", "Because the teacher said it was a piece of cake!", "为什么学生把作业吃了？因为老师说这作业是“小菜一碟（a piece of cake，也指一块蛋糕）”！"],
    ["What do you call a bear with no teeth?", "A gummy bear!", "没有牙齿的熊叫什么？小熊软糖（gummy bear）！"],
    ["Why are fish so smart?", "Because they live in schools!", "为什么鱼很聪明？因为它们住在“学校”里（a school of fish 一群鱼）！"],
    ["What letter is a part of the head?", "The letter I (eye)!", "哪个字母是头的一部分？字母 I（和 eye 眼睛同音）！"],
    ["Why did the banana go to the doctor?", "Because it wasn't peeling well!", "香蕉为什么去看医生？因为它“剥”得不好（peeling 与 feeling 谐音）！"]
  ],
  stories: [
    { t: "The Lion and the Mouse", s: "A big lion was sleeping. A little mouse ran over his nose. The lion woke up and caught the mouse. \"Please let me go! I can help you one day,\" said the mouse. The lion laughed and let him go. One day, the lion was caught in a net. The little mouse came and bit the net. The lion was free! Little friends can be great friends.", zh: "狮子和老鼠：小小的朋友也能帮上大忙。" },
    { t: "The Thirsty Crow", s: "A crow was very thirsty. He found a bottle with a little water at the bottom. He could not reach it. Then he had an idea. He dropped small stones into the bottle, one by one. The water came up and up. At last, the crow drank the water. Where there is a will, there is a way.", zh: "口渴的乌鸦：有志者，事竟成。" }
  ]
};
