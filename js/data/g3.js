/* 三年级 · 海洋星球 · A1（正确选项统一写在下标 0，运行时打乱） */
EP.grade({ id: 3, name: { zh: "三年级", en: "Grade 3" }, stage: "base", planet: { zh: "海洋星球", en: "Ocean Planet" }, c1: "#2fa8ff", c2: "#6ff0e0", ring: "#d9f3ff", deco: "🐳",
  focus: { zh: "辅音连缀与魔法 e · 核心句型 · 开始读小短文", en: "Blends and magic e, key sentence patterns, first stories" } }, [
  { t: "My Classroom", z: "我的教室", w: "classroom|教室|🏫;desk|课桌|x-desk;board|黑板|x-board;window|窗户|🪟;door|门|🚪;light|电灯|💡;computer|电脑|💻;fan|风扇|🪭;picture|图画|🖼️;clock|钟|🕰️",
    s: [["What's in the classroom?", "教室里有什么？"], ["One board, one clock and many desks.", "一块黑板、一个钟和很多课桌。"], ["Let's clean the classroom.", "我们来打扫教室吧。"], ["Open the window, please.", "请打开窗户。"]],
    d: ["oliver", [["A", "Hi! We have a new classroom.", "嗨！我们有一间新教室。"], ["B", "Really? What's in the classroom?", "真的吗？教室里有什么？"], ["A", "A big board, two fans and a computer.", "一块大黑板、两台风扇和一台电脑。"], ["B", "Where is your desk?", "你的课桌在哪里？"], ["A", "It's near the window.", "在窗户旁边。"], ["B", "Cool! Let's clean it together.", "酷！我们一起打扫吧。"]]],
    g: ["What's in …? / near, next to", "句型：描述教室", ["问有什么：What's in the classroom?", "回答可以直接列举：A board, two fans and a computer.", "位置：near 在……附近，next to 紧挨着", "礼貌请求：…, please. 如 Open the door, please."],
      [["My desk is ___ the window. (在窗边)", ["near", "in", "under"], 0, "附近 near"], ["What's ___ the classroom?", ["in", "at", "of"], 0, "What's in…?"], ["Open the door, ___.", ["please", "thanks", "sorry"], 0, "礼貌请求加 please"], ["two ___", ["computers", "computer", "computeres"], 0, "复数加 s"]]],
    r: ["Our Classroom", "This is our classroom. It is big and clean. There are forty desks in it. The board is in the front. A clock is on the wall. We have two fans. We like our classroom very much.", [["Where is the clock?", ["on the wall", "on the desk", "near the door"], 0], ["How many desks are there?", ["forty", "fourteen", "four"], 0], ["The classroom is ___.", ["big and clean", "small and dirty", "old"], 0]]],
    x: ["写 2–3 句介绍你的教室", "This is my classroom.|It's ___.|My desk is near the ___.", "This is my classroom. It's big and clean. My desk is near the window."] },

  { t: "Numbers 11–20", z: "数字 11–20", w: "eleven|十一|x-n11;twelve|十二|x-n12;thirteen|十三|x-n13;fourteen|十四|x-n14;fifteen|十五|x-n15;sixteen|十六|x-n16;seventeen|十七|x-n17;eighteen|十八|x-n18;nineteen|十九|x-n19;twenty|二十|x-n20",
    s: [["How many books are there?", "有多少本书？"], ["There are fifteen.", "有十五本。"], ["Let's count from eleven to twenty.", "我们从十一数到二十吧。"], ["Twelve and eight is twenty.", "十二加八等于二十。"]],
    d: ["mia", [["A", "Let's play a number game!", "我们来玩数字游戏吧！"], ["B", "OK! What's ten and five?", "好！十加五是多少？"], ["A", "It's fifteen! What's twelve and eight?", "十五！十二加八是多少？"], ["B", "It's twenty!", "二十！"], ["A", "You're good at maths!", "你数学真好！"], ["B", "Thanks! Your turn!", "谢谢！轮到你了！"]]],
    g: ["How many … are there? There are …", "句型：有多少", ["问数量：How many + 复数名词 + are there?", "回答：There are + 数字。", "teen 结尾的数字重音在后：fifTEEN", "加法：A and B is C. 如 Ten and five is fifteen."],
      [["How many cats ___ there?", ["are", "is", "am"], 0, "How many…are there?"], ["There ___ twelve pencils.", ["are", "is", "be"], 0, "复数用 are"], ["Ten and ten is ___.", ["twenty", "twelve", "two"], 0, "10+10=20"], ["eleven, ___, thirteen", ["twelve", "twenty", "two"], 0, "11、12、13"]]],
    r: ["Birthday Candles", "Today is my sister's birthday. She is twelve years old. Mum puts twelve candles on the cake. My brother is seventeen. Next month he has eighteen candles! We sing and eat the big cake.", [["How old is the sister?", ["twelve", "seventeen", "eighteen"], 0], ["How many candles will the brother have next month?", ["eighteen", "seventeen", "twelve"], 0]]],
    x: ["写一写你身边的数字", "I have ___ ___.|There are ___ ___ in my class.", "I have twelve crayons. There are twenty boys in my class."] },

  { t: "At the Zoo", z: "动物园", w: "tiger|老虎|🐯;lion|狮子|🦁;monkey|猴子|🐵;elephant|大象|🐘;giraffe|长颈鹿|🦒;zebra|斑马|🦓;bear|熊|🐻;kangaroo|袋鼠|🦘;snake|蛇|🐍;hippo|河马|🦛",
    s: [["The elephant is big.", "大象很大。"], ["It has a long nose.", "它有一个长鼻子。"], ["The giraffe is tall.", "长颈鹿很高。"], ["Look at the monkey!", "看那只猴子！"]],
    d: ["kai", [["A", "Welcome to Sydney Zoo!", "欢迎来到悉尼动物园！"], ["B", "Wow! What's that?", "哇！那是什么？"], ["A", "It's a kangaroo. It has a big tail.", "那是袋鼠，它有一条大尾巴。"], ["B", "It can jump far!", "它能跳得很远！"], ["A", "Do you have kangaroos in China?", "中国有袋鼠吗？"], ["B", "No, but we have pandas!", "没有，但我们有熊猫！"]]],
    g: ["It has … / It's + 形容词", "句型：描述动物", ["描述特征：It has + a/an + 形容词 + 名词。", "has 用于 it / he / she；have 用于 I / you / they", "描述样子：It's big / small / tall / short / fat / thin.", "指远处：What's that? It's a …"],
      [["It ___ a long nose.", ["has", "have", "is"], 0, "it 用 has"], ["I ___ a small dog.", ["have", "has", "am"], 0, "I 用 have"], ["What's ___? (远处的)", ["that", "this", "it"], 0, "远处用 that"], ["The giraffe is ___. It has a long neck.", ["tall", "short", "small"], 0, "长颈鹿很高"]]],
    r: ["I Love the Zoo", "Welcome to the zoo! Look at the elephant. It's big. It has a long nose and big ears. The monkey is small. It likes bananas. The giraffe is tall. It has a long neck. I love the zoo!", [["What does the monkey like?", ["bananas", "apples", "fish"], 0], ["Which animal has a long neck?", ["the giraffe", "the elephant", "the monkey"], 0], ["The elephant has ___.", ["big ears", "a long neck", "a short nose"], 0]]],
    x: ["描写一种你喜欢的动物", "I like ___.|It's ___.|It has ___.", "I like elephants. It's big. It has a long nose."] },

  { t: "Jobs", z: "职业", w: "doctor|医生|🧑‍⚕️;nurse|护士|💉;farmer|农民|🧑‍🌾;cook|厨师|🧑‍🍳;driver|司机|🚕;police officer|警察|👮;firefighter|消防员|🧑‍🚒;pilot|飞行员|🧑‍✈️;singer|歌手|🎤;scientist|科学家|🧑‍🔬",
    s: [["What does your father do?", "你爸爸是做什么的？"], ["He's a doctor.", "他是一名医生。"], ["What do you want to be?", "你想成为什么？"], ["I want to be a pilot.", "我想成为一名飞行员。"]],
    d: ["max", [["A", "My mom is a nurse. What does your mother do?", "我妈妈是护士。你妈妈是做什么的？"], ["B", "She's a teacher.", "她是一名老师。"], ["A", "Cool! What do you want to be?", "酷！你想成为什么？"], ["B", "I want to be a scientist.", "我想成为一名科学家。"], ["A", "I want to be a firefighter!", "我想当消防员！"], ["B", "That's great!", "太棒了！"]]],
    g: ["What does he / she do? He's / She's a …", "句型：询问职业", ["问职业：What does he / she do?", "回答：He's / She's a + 职业。", "元音开头的职业用 an：an artist, an engineer", "表达理想：I want to be a / an + 职业。"],
      [["What ___ your father do?", ["does", "do", "is"], 0, "第三人称用 does"], ["She's ___ nurse.", ["a", "an", "/"], 0, "nurse 辅音开头用 a"], ["I want to ___ a cook.", ["be", "is", "am"], 0, "want to be"], ["He's ___ artist.", ["an", "a", "/"], 0, "artist 元音开头用 an"]]],
    r: ["My Family's Jobs", "My father is a doctor. He works in a hospital. He helps sick people. My mother is a cook. She makes yummy food. My uncle is a pilot. He can fly big planes. I want to be a firefighter. It's cool!", [["Where does the father work?", ["in a hospital", "in a school", "on a farm"], 0], ["Who can fly big planes?", ["the uncle", "the mother", "the father"], 0], ["What does the child want to be?", ["a firefighter", "a pilot", "a doctor"], 0]]],
    x: ["介绍一位家人的职业和你的理想", "My ___ is a ___.|I want to be a ___.", "My father is a driver. I want to be a scientist."] },

  { t: "My Day", z: "我的一天", w: "get up|起床|⏰;breakfast|早餐|🥞;lunch|午餐|🍱;dinner|晚餐|🍲;o'clock|……点钟|🕗;homework|家庭作业|📝;go to school|去上学|🎒;go home|回家|🏡;go to bed|上床睡觉|🛌;time|时间|⌚",
    s: [["What time is it?", "现在几点了？"], ["It's seven o'clock.", "七点了。"], ["It's time for lunch.", "该吃午饭了。"], ["It's time to go to bed.", "该上床睡觉了。"]],
    d: ["emma", [["A", "Hurry up! What time is it?", "快点！现在几点了？"], ["B", "It's eight o'clock.", "八点了。"], ["A", "Oh no! It's time for school.", "哎呀！该上学了。"], ["B", "Don't forget your schoolbag!", "别忘了你的书包！"], ["A", "Thanks! See you at lunch.", "谢谢！午饭时见。"], ["B", "See you!", "再见！"]]],
    g: ["What time is it? It's time for … / to …", "句型：时间", ["问时间：What time is it?", "整点：It's + 数字 + o'clock.", "It's time for + 名词：It's time for dinner.", "It's time to + 动词：It's time to go to bed."],
      [["It's time ___ breakfast.", ["for", "to", "at"], 0, "time for + 名词"], ["It's time ___ get up.", ["to", "for", "of"], 0, "time to + 动词"], ["What ___ is it?", ["time", "color", "day"], 0, "问时间"], ["It's nine ___.", ["o'clock", "clock", "time"], 0, "整点 o'clock"]]],
    r: ["My Busy Day", "I get up at seven o'clock. I have breakfast at seven twenty. I go to school at seven forty. After school, I do my homework. I have dinner at six o'clock. I go to bed at nine o'clock.", [["What time does the writer get up?", ["seven o'clock", "six o'clock", "nine o'clock"], 0], ["What does the writer do after school?", ["do homework", "go to bed", "have breakfast"], 0], ["When is dinner?", ["six o'clock", "seven o'clock", "nine o'clock"], 0]]],
    x: ["写一写你的一天", "I get up at ___.|I go to school at ___.|I go to bed at ___.", "I get up at seven o'clock. I go to school at eight o'clock. I go to bed at nine o'clock."] },

  { t: "Sports", z: "运动", w: "football|足球|⚽;basketball|篮球|🏀;ping-pong|乒乓球|🏓;tennis|网球|🎾;badminton|羽毛球|🏸;baseball|棒球|⚾;swimming|游泳|🏊;running|跑步|🏃‍♀️;skating|滑冰|⛸️;skiing|滑雪|⛷️",
    s: [["Do you like basketball?", "你喜欢篮球吗？"], ["Yes, I do. It's fun.", "是的，很有趣。"], ["Let's play ping-pong.", "我们去打乒乓球吧。"], ["I like swimming.", "我喜欢游泳。"]],
    d: ["mia", [["A", "Do you like skating?", "你喜欢滑冰吗？"], ["B", "Yes, I do. Do you like ping-pong?", "喜欢。你喜欢乒乓球吗？"], ["A", "I don't know. Is it fun?", "我不知道，好玩吗？"], ["B", "Yes! It's very popular in China.", "好玩！它在中国很流行。"], ["A", "Let's play ping-pong after school!", "放学后我们去打乒乓球吧！"], ["B", "Good idea!", "好主意！"]]],
    g: ["play + 球类 / I like + 运动", "句型：谈论运动", ["play + 球类（不加 the）：play football, play tennis", "表达喜欢：I like + 运动名词。", "问喜欢：Do you like …? Yes, I do. / No, I don't.", "-ing 形式的运动：swimming, running, skating"],
      [["Let's ___ basketball.", ["play", "plays", "do"], 0, "play + 球类"], ["I like ___.", ["swimming", "swim", "swiming"], 0, "swim 双写 m 加 ing"], ["Do you like tennis? —No, I ___.", ["don't", "do", "am"], 0, "否定回答"], ["We play ___ football.", ["/", "the", "a"], 0, "球类前不加冠词"]]],
    r: ["Sports Day", "Today is Sports Day at our school. Tom is good at running. He is very fast. Lily likes ping-pong. She wins a game. I play basketball with my friends. We are tired but happy.", [["What is Tom good at?", ["running", "ping-pong", "basketball"], 0], ["Who wins a game of ping-pong?", ["Lily", "Tom", "the writer"], 0], ["How do they feel?", ["tired but happy", "sad", "angry"], 0]]],
    x: ["写一写你喜欢的运动", "I like ___.|I play ___ with ___.|It's ___.", "I like football. I play football with my dad. It's fun."] },

  { t: "Yummy Food", z: "好吃的", w: "hamburger|汉堡|🍔;pizza|披萨|🍕;sandwich|三明治|🥪;salad|沙拉|🥗;ice cream|冰淇淋|🍦;hot dog|热狗|🌭;chips|薯条|🍟;cookie|饼干|🍪;candy|糖果|🍬;chocolate|巧克力|🍫",
    s: [["What would you like?", "你想要点什么？"], ["I'd like a hamburger.", "我想要一个汉堡。"], ["How much is it?", "多少钱？"], ["It's ten yuan.", "十元。"]],
    d: ["lily", [["A", "Welcome! What would you like?", "欢迎！你想要点什么？"], ["B", "I'd like a sandwich, please.", "我想要一个三明治。"], ["A", "Anything to drink?", "要喝点什么吗？"], ["B", "Some orange juice. How much is it?", "一些橙汁。多少钱？"], ["A", "Twelve dollars, please.", "一共十二美元。"], ["B", "Here you are.", "给你。"]]],
    g: ["What would you like? I'd like …", "句型：点餐", ["礼貌询问：What would you like?", "回答：I'd like + 食物。（I'd = I would）", "问价格：How much is it?", "回答：It's + 价格。"],
      [["What ___ you like?", ["would", "do", "are"], 0, "What would you like?"], ["I'd ___ some chips.", ["like", "likes", "to like"], 0, "I'd like"], ["How ___ is it?", ["much", "many", "old"], 0, "问价格 How much"], ["I'd like ___ ice cream.", ["an", "a", "/"], 0, "ice 元音开头用 an"]]],
    r: ["Healthy or Not?", "Hamburgers, chips and hot dogs are yummy, but they are not healthy. Candy and chocolate are sweet, but don't eat too much. Salad and fruit are healthy. Eat well and be strong!", [["Which food is healthy?", ["salad", "chips", "candy"], 0], ["What should we not eat too much of?", ["chocolate", "fruit", "salad"], 0]]],
    x: ["写一段点餐对话", "What would you like?|I'd like ___.|How much is it?", "What would you like? I'd like a pizza and some juice. How much is it?"] },

  { t: "Transport", z: "交通出行", w: "bus|公交车|🚌;car|小汽车|🚗;bike|自行车|🚲;train|火车|🚆;plane|飞机|✈️;ship|轮船|🚢;subway|地铁|🚇;taxi|出租车|🚕;motorbike|摩托车|🏍️;on foot|步行|🚶",
    s: [["How do you go to school?", "你怎么去上学？"], ["I go to school by bus.", "我坐公交车去上学。"], ["I walk to school.", "我走路去上学。"], ["It's fast.", "它很快。"]],
    d: ["oliver", [["A", "How do you go to school?", "你怎么去上学？"], ["B", "I go to school by subway.", "我坐地铁去上学。"], ["A", "Is it fast?", "快吗？"], ["B", "Yes, it is. How about you?", "是的。你呢？"], ["A", "I go by bike. It's good exercise.", "我骑自行车。这是很好的锻炼。"], ["B", "That's cool!", "真酷！"]]],
    g: ["How do you go to …? By …", "句型：交通方式", ["问方式：How do you go to school?", "by + 交通工具（不加 a / the）：by bus, by train", "步行：on foot 或 walk to school", "回答完整句：I go to school by bike."],
      [["I go to school ___ bus.", ["by", "on", "in"], 0, "by + 交通工具"], ["I go to school ___ foot.", ["on", "by", "in"], 0, "步行 on foot"], ["How ___ you go to the park?", ["do", "are", "is"], 0, "How do you go…?"], ["We go to Beijing by ___.", ["plane", "a plane", "the plane"], 0, "by 后不加冠词"]]],
    r: ["Going to School", "In my city, many students go to school by bus or by subway. I live near my school, so I go on foot. My cousin lives in the countryside. She goes to school by bike. In some places, children go to school by boat!", [["How does the writer go to school?", ["on foot", "by bus", "by bike"], 0], ["How does the cousin go to school?", ["by bike", "by subway", "by boat"], 0], ["Why does the writer walk to school?", ["He lives near the school.", "He likes walking.", "He has no bike."], 0]]],
    x: ["写一写你和家人怎么出行", "I go to school by ___.|My dad goes to work by ___.", "I go to school by bus. My dad goes to work by car."] }
]);

EP.ph(3, [
  ["Blends: bl cl fl", "两个辅音连在一起，各发各的音再快速连读：b+l → bl", "/bl/ /kl/ /fl/", "black|黑色|⚫;block|积木|🧱;clock|钟|⏰;cloud|云|☁️;flag|旗子|🚩;flower|花|🌷", "bl:black block blue|cl:clock cloud clap|fl:flag flower fly"],
  ["Blends: br cr dr gr tr", "辅音 + r：嘴巴先发前一个音，再卷舌发 r", "/br/ /kr/ /dr/ /gr/ /tr/", "bread|面包|🍞;crab|螃蟹|🦀;drum|鼓|🥁;grapes|葡萄|🍇;tree|树|🌳;train|火车|🚆", "br:bread brown|cr:crab crown|dr:drum dress|gr:grapes green|tr:tree train"],
  ["Blends: st sp sn sw", "s + 辅音：先轻轻嘶一声再接后面的音", "/st/ /sp/ /sn/ /sw/", "star|星星|⭐;stop|停止|🛑;spoon|勺子|🥄;snake|蛇|🐍;snow|雪|❄️;swim|游泳|🏊", "st:star stop|sp:spoon spider|sn:snake snow|sw:swim swing"],
  ["Magic e: a_e", "单词结尾有不发音的 e，前面的 a 读它的名字 /eɪ/：cap → cape", "/eɪ/", "cake|蛋糕|🎂;game|游戏|🎮;snake|蛇|🐍;plane|飞机|✈️;gate|大门|🚪;whale|鲸鱼|🐋", "短音 a /æ/:cap can hat|魔法 e /eɪ/:cape cane hate"],
  ["Magic e: i_e", "结尾不发音的 e 让 i 读字母名 /aɪ/：kit → kite", "/aɪ/", "kite|风筝|🪁;bike|自行车|🚲;five|五|5️⃣;nine|九|9️⃣;rice|米饭|🍚;smile|微笑|😊", "短音 i /ɪ/:kit pin bit|魔法 e /aɪ/:kite pine bite"],
  ["Magic e: o_e u_e", "o_e 读 /əʊ/：home；u_e 读 /juː/ 或 /uː/：cute, June", "/əʊ/ /juː/", "rose|玫瑰|🌹;home|家|🏠;nose|鼻子|👃;bone|骨头|🦴;cube|方块|🧊;flute|长笛|🪈", "o_e /əʊ/:rose home nose bone|u_e /juː/:cube cute mule"],
  ["ee & ea", "ee 和 ea 通常都读长音 /iː/，像笑着说“衣”", "/iː/", "bee|蜜蜂|🐝;tree|树|🌳;sheep|绵羊|🐑;sea|大海|🌊;tea|茶|🍵;leaf|叶子|🍃", "ee:bee tree sheep feet|ea:sea tea leaf eat"],
  ["ai & ay", "ai（在词中）和 ay（在词尾）都读 /eɪ/", "/eɪ/", "rain|雨|🌧️;snail|蜗牛|🐌;train|火车|🚆;play|玩|🎮;day|白天|🌞;tray|托盘|🍽️", "ai 在中间:rain snail train|ay 在结尾:play day tray"]
]);
