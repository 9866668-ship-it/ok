/* 二年级 · 森林星球 · Pre-A1（选项在运行时会打乱顺序，数据里正确答案统一写在下标 0） */
EP.grade({ id: 2, name: { zh: "二年级", en: "Grade 2" }, stage: "start", planet: { zh: "森林星球", en: "Forest Planet" }, c1: "#36c98e", c2: "#b4f06a", ring: "#dcffe9", deco: "🍄",
  focus: { zh: "短元音拼读 · 学校食物天气等主题 · 简单问答", en: "Short vowels, everyday topics, simple Q&A" } }, [
  { t: "School Things", z: "学习用品", w: "pen|钢笔|🖊️;pencil|铅笔|✏️;ruler|尺子|📏;book|书|📖;schoolbag|书包|🎒;eraser|橡皮|🧽;crayon|蜡笔|🖍️;scissors|剪刀|✂️;notebook|笔记本|📓;glue|胶水|🧴",
    s: [["I have a ruler.", "我有一把尺子。"], ["Is this your pencil?", "这是你的铅笔吗？"], ["Yes, it is.", "是的，它是。"], ["Open your book.", "打开你的书。"]],
    d: ["max", [["A", "Is this your pencil?", "这是你的铅笔吗？"], ["B", "No, it isn't.", "不，不是。"], ["A", "Is this your pencil?", "这是你的铅笔吗？"], ["B", "Yes, it is. Thank you!", "是的，谢谢你！"], ["A", "You're welcome.", "不客气。"], ["B", "Do you have an eraser?", "你有橡皮吗？"]]],
    g: ["Is this your …? Yes, it is. / No, it isn't.", "句型：这是你的……吗", ["问物品主人：Is this your + 物品?", "肯定：Yes, it is.", "否定：No, it isn't.（isn't = is not）", "元音音素开头用 an：an eraser"],
      [["Is this ___ ruler?", ["your", "you", "I"], 0, "你的 your"], ["—Is this your pen? —Yes, it ___.", ["is", "isn't", "are"], 0, "肯定回答 Yes, it is"], ["I have ___ eraser.", ["an", "a", "two"], 0, "eraser 元音开头用 an"], ["—Is it your book? —No, it ___.", ["isn't", "is", "not"], 0, "否定回答 No, it isn't"]]],
    r: ["My Schoolbag", "Hello! I'm Amy. Look at my schoolbag. It's pink. I have a book, two pencils and a ruler in it. I like my schoolbag!", [["What color is Amy's schoolbag?", ["pink", "blue", "green"], 0], ["How many pencils does Amy have?", ["two", "one", "three"], 0]]],
    x: ["写一写你的书包里有什么", "I have a ___.|I have two ___.", "I have a ruler. I have two pencils."] },

  { t: "Food & Drinks", z: "食物饮料", w: "rice|米饭|🍚;noodles|面条|🍜;bread|面包|🍞;egg|鸡蛋|🥚;milk|牛奶|🥛;cake|蛋糕|🍰;juice|果汁|🧃;water|水|💧;chicken|鸡肉|🍗;soup|汤|🍲",
    s: [["I'm hungry.", "我饿了。"], ["Can I have some milk?", "我可以喝点牛奶吗？"], ["Here you are.", "给你。"], ["Would you like some noodles?", "你想吃面条吗？"]],
    d: ["mia", [["A", "Are you hungry?", "你饿了吗？"], ["B", "Yes, I'm hungry.", "是的，我饿了。"], ["A", "Would you like some noodles?", "你想吃面条吗？"], ["B", "Yes, please.", "好的，谢谢。"], ["A", "And some juice?", "再来点果汁吗？"], ["B", "No, thanks. Can I have some water?", "不用了，谢谢。我可以喝点水吗？"]]],
    g: ["Would you like some …? / Can I have some …?", "句型：点餐与请求", ["询问想要：Would you like some + 食物?", "回答：Yes, please. / No, thanks.", "请求：Can I have some + 食物?", "some 后面可以跟不可数名词：some milk, some rice"],
      [["Would you like some soup? —Yes, ___.", ["please", "thanks", "no"], 0, "接受用 Yes, please"], ["Can I ___ some bread?", ["have", "has", "am"], 0, "Can I have…?"], ["I'm ___. I want some rice.", ["hungry", "happy", "cold"], 0, "饿了 hungry"], ["___ you like some milk?", ["Would", "Do", "Are"], 0, "Would you like…?"]]],
    r: ["Breakfast Time", "It's seven o'clock. It's time for breakfast. I have an egg, some bread and some milk. My dad has noodles. We are full and happy.", [["What does the writer drink?", ["milk", "juice", "water"], 0], ["What does dad have?", ["noodles", "rice", "cake"], 0]]],
    x: ["写一写你的早餐", "I have ___ for breakfast.|I like ___.", "I have an egg and some milk for breakfast. I like bread."] },

  { t: "Clothes", z: "衣服", w: "shirt|衬衫|👕;dress|连衣裙|👗;hat|帽子|👒;cap|鸭舌帽|🧢;shoes|鞋子|👟;socks|袜子|🧦;coat|外套|🧥;skirt|短裙|x-skirt;pants|裤子|👖;scarf|围巾|🧣",
    s: [["Put on your coat.", "穿上你的外套。"], ["I like your dress.", "我喜欢你的连衣裙。"], ["These are my shoes.", "这些是我的鞋子。"], ["Take off your hat.", "摘下你的帽子。"]],
    d: ["emma", [["A", "It's cold. Put on your coat.", "天冷了，穿上外套。"], ["B", "OK. Where is my scarf?", "好的。我的围巾在哪里？"], ["A", "It's on the chair.", "在椅子上。"], ["B", "Thank you. I like your hat!", "谢谢。我喜欢你的帽子！"], ["A", "Thanks! It's new.", "谢谢！是新的。"], ["B", "It's very nice.", "非常好看。"]]],
    g: ["This is my … / These are my …", "句型：单数和复数", ["一件：This is my shirt.", "成双或多件：These are my shoes.", "穿上 put on，脱下 take off", "shoes, socks, pants 通常用复数"],
      [["___ are my socks.", ["These", "This", "It"], 0, "复数用 These are"], ["This ___ my dress.", ["is", "are", "am"], 0, "单数用 is"], ["___ on your coat.", ["Put", "Puts", "Take"], 0, "穿上 put on"], ["These are my ___.", ["shoes", "shoe", "a shoe"], 0, "鞋子用复数"]]],
    r: ["Cool Mike", "It's cold today. Mike puts on his coat and his cap. His socks are red. His shoes are white. He looks cool!", [["What color are Mike's socks?", ["red", "white", "black"], 0], ["Is it hot today?", ["No, it's cold.", "Yes, it's hot."], 0]]],
    x: ["写一写你今天穿了什么", "This is my ___.|These are my ___.", "This is my coat. These are my shoes."] },

  { t: "Weather", z: "天气", w: "sunny|晴朗的|☀️;rainy|下雨的|🌧️;cloudy|多云的|☁️;windy|有风的|🌬️;snowy|下雪的|❄️;hot|热的|🥵;cold|冷的|🥶;warm|温暖的|🌤️;cool|凉爽的|🍃;rainbow|彩虹|🌈",
    s: [["How's the weather today?", "今天天气怎么样？"], ["It's sunny and warm.", "晴朗又温暖。"], ["Let's play outside.", "我们去外面玩吧。"], ["Take your umbrella.", "带上你的伞。"]],
    d: ["oliver", [["A", "How's the weather in China today?", "今天中国的天气怎么样？"], ["B", "It's sunny and hot.", "晴朗又炎热。"], ["A", "It's rainy here in Manchester.", "曼彻斯特这里在下雨。"], ["B", "Take your umbrella!", "带上你的伞！"], ["A", "I will. Is it windy there?", "我会的。你那里有风吗？"], ["B", "No, it isn't.", "不，没有。"]]],
    g: ["How's the weather? It's …", "句型：谈论天气", ["问天气：How's the weather (today)?", "回答：It's + 天气形容词。", "两个特点用 and 连接：It's cold and windy.", "rain → rainy, sun → sunny（双写 n 加 y）"],
      [["How's the ___?", ["weather", "color", "name"], 0, "问天气"], ["It's ___ today.", ["rainy", "rain", "a rain"], 0, "形容词 rainy"], ["It's cold ___ snowy.", ["and", "or", "but"], 0, "并列用 and"], ["sun → ___", ["sunny", "suny", "sunney"], 0, "双写 n 加 y"]]],
    r: ["A Sunny Day", "It's sunny today. It's warm. Tom and Lily go to the park. They fly a kite. After the rain, they see a rainbow. They are very happy.", [["How is the weather?", ["sunny", "snowy", "windy"], 0], ["What do they see after the rain?", ["a rainbow", "a kite", "a cat"], 0]]],
    x: ["写一写今天的天气", "It's ___ today.|Let's ___.", "It's sunny today. Let's play outside."] },

  { t: "My Home", z: "我的家", w: "house|房子|🏠;bedroom|卧室|🛏️;kitchen|厨房|🍳;bathroom|浴室|🛁;living room|客厅|🛋️;door|门|🚪;window|窗户|🪟;table|桌子|🍽️;chair|椅子|🪑;lamp|台灯|💡",
    s: [["Where is Mum?", "妈妈在哪里？"], ["She's in the kitchen.", "她在厨房里。"], ["Is he in the bedroom?", "他在卧室里吗？"], ["My home is nice.", "我的家很漂亮。"]],
    d: ["kai", [["A", "Welcome to my home!", "欢迎来我家！"], ["B", "Wow, it's big! Where is your dad?", "哇，好大！你爸爸在哪里？"], ["A", "He's in the kitchen.", "他在厨房里。"], ["B", "Is your cat in the living room?", "你的猫在客厅吗？"], ["A", "No. It's under my bed!", "不，它在我的床底下！"], ["B", "Ha ha! So funny!", "哈哈！真好笑！"]]],
    g: ["Where is …? He's / She's in the …", "句型：人在哪里", ["问人在哪：Where is + 人?", "回答：He's / She's in the + 房间。", "问是否在：Is he / she in the …?", "回答：Yes, he is. / No, she isn't."],
      [["Where is Dad? —___ in the bathroom.", ["He's", "She's", "It's"], 0, "Dad 用 he"], ["She's ___ the bedroom.", ["in", "on", "at"], 0, "在房间里用 in"], ["Is Mum in the kitchen? —Yes, she ___.", ["is", "isn't", "does"], 0, "肯定回答 Yes, she is"], ["___ is my book?", ["Where", "What", "Who"], 0, "问地点 Where"]]],
    r: ["My Sweet Home", "My home is small but nice. There is a living room, a kitchen, a bathroom and two bedrooms. My favorite room is my bedroom. There is a lamp near my bed.", [["How many bedrooms are there?", ["two", "one", "three"], 0], ["What is near the bed?", ["a lamp", "a door", "a table"], 0]]],
    x: ["写一写家人在哪个房间", "My ___ is in the ___.|I like my ___.", "My mum is in the kitchen. I like my bedroom."] },

  { t: "Feelings", z: "我的心情", w: "happy|开心的|😄;sad|难过的|😢;angry|生气的|😠;tired|累的|🥱;hungry|饿的|🤤;thirsty|渴的|🥤;scared|害怕的|😨;sleepy|困的|😴;excited|兴奋的|🤩;surprised|惊讶的|😲",
    s: [["How are you?", "你好吗？"], ["I'm happy.", "我很开心。"], ["Are you tired?", "你累了吗？"], ["Don't be sad.", "别难过。"]],
    d: ["lily", [["A", "Hi! How are you today?", "嗨！你今天好吗？"], ["B", "I'm tired.", "我累了。"], ["A", "Oh no! Are you sleepy?", "哎呀！你困了吗？"], ["B", "Yes, I am.", "是的。"], ["A", "Go to bed early! Sweet dreams!", "早点睡吧！做个好梦！"], ["B", "Thank you, Lily. Good night!", "谢谢你，莉莉。晚安！"]]],
    g: ["How are you? I'm … / Are you …?", "句型：表达感受", ["问感受：How are you? / How do you feel?", "回答：I'm + 感受形容词。", "问是否：Are you + 形容词? 答：Yes, I am. / No, I'm not.", "安慰别人：Don't be sad / scared."],
      [["I'm ___. I want some water.", ["thirsty", "sleepy", "angry"], 0, "想喝水是渴了"], ["Are you hungry? —No, I'm ___.", ["not", "no", "don't"], 0, "否定 I'm not"], ["Don't ___ scared.", ["be", "is", "are"], 0, "Don't be + 形容词"], ["How ___ you?", ["are", "is", "am"], 0, "How are you?"]]],
    r: ["Tom's Day", "In the morning Tom is happy. He plays with his friends. At noon he is hungry. He eats rice and chicken. At night he is sleepy. He goes to bed.", [["How does Tom feel at noon?", ["hungry", "sad", "angry"], 0], ["What does Tom do at night?", ["He goes to bed.", "He plays.", "He eats."], 0]]],
    x: ["写一写你现在的心情", "I'm ___.|I want to ___.", "I'm happy. I want to play."] },

  { t: "Actions", z: "动起来", w: "run|跑|🏃;jump|跳|🦘;swim|游泳|🏊;sing|唱歌|🎤;dance|跳舞|💃;fly|飞|🦅;walk|走路|🚶;read|阅读|📖;draw|画画|🎨;sleep|睡觉|😴",
    s: [["I can run.", "我会跑。"], ["Can you swim?", "你会游泳吗？"], ["Yes, I can.", "是的，我会。"], ["No, I can't.", "不，我不会。"]],
    d: ["max", [["A", "I can jump high! Can you jump?", "我能跳得很高！你会跳吗？"], ["B", "Yes, I can.", "是的，我会。"], ["A", "Can you swim?", "你会游泳吗？"], ["B", "No, I can't. Can you dance?", "不，我不会。你会跳舞吗？"], ["A", "Yes! Let's dance together!", "会！我们一起跳舞吧！"], ["B", "OK! One, two, three!", "好！一、二、三！"]]],
    g: ["I can … / Can you …?", "句型：能力 can", ["can 后面接动词原形：I can swim.", "问能力：Can you + 动词?", "回答：Yes, I can. / No, I can't.", "鸟会飞：Birds can fly. 鱼不会走：Fish can't walk."],
      [["I can ___.", ["sing", "sings", "singing"], 0, "can + 动词原形"], ["Can you draw? —Yes, I ___.", ["can", "can't", "do"], 0, "肯定回答 Yes, I can"], ["Fish ___ walk.", ["can't", "can", "is"], 0, "鱼不会走路"], ["___ you dance?", ["Can", "Are", "Is"], 0, "Can you…?"]]],
    r: ["Animal Show", "Welcome to the animal show! The bird can fly. The fish can swim. The rabbit can jump. The monkey can dance. Can you sing? Let's sing together!", [["What can the rabbit do?", ["jump", "fly", "swim"], 0], ["Who can dance?", ["the monkey", "the fish", "the bird"], 0]]],
    x: ["写一写你会做什么、不会做什么", "I can ___.|I can't ___.", "I can run. I can't swim."] },

  { t: "Nature", z: "大自然", w: "tree|树|🌳;flower|花|🌷;grass|草|🌱;sun|太阳|☀️;moon|月亮|🌙;star|星星|⭐;sky|天空|🌌;cloud|云|☁️;river|河流|🏞️;mountain|山|⛰️",
    s: [["Look at the sky!", "看天空！"], ["The flowers are beautiful.", "花儿真美。"], ["I see a big tree.", "我看见一棵大树。"], ["The stars are bright.", "星星很亮。"]],
    d: ["kai", [["A", "Let's go to the park!", "我们去公园吧！"], ["B", "Great! What can you see?", "好啊！你能看到什么？"], ["A", "I see a big tree and many flowers.", "我看到一棵大树和很多花。"], ["B", "I see a river!", "我看到一条河！"], ["A", "Look at the sky. It's so blue!", "看天空，好蓝啊！"], ["B", "It's a beautiful day!", "真是美好的一天！"]]],
    g: ["I see … / Look at …", "句型：描述看到的东西", ["我看见：I see + a/an + 名词 / 名词复数。", "提醒别人看：Look at + 名词。", "形容词放在名词前：a big tree, blue sky", "many + 复数：many flowers"],
      [["I ___ a river.", ["see", "sees", "look"], 0, "我看见 I see"], ["Look ___ the moon.", ["at", "in", "on"], 0, "Look at"], ["many ___", ["stars", "star", "a star"], 0, "many + 复数"], ["a ___ tree", ["big", "bigs", "many"], 0, "形容词放名词前"]]],
    r: ["Day and Night", "In the day, the sun is in the sky. The sky is blue. The flowers are red and yellow. At night, the moon and the stars come out. The sky is dark.", [["What is in the sky in the day?", ["the sun", "the moon", "stars"], 0], ["What color is the sky at night?", ["dark", "blue", "green"], 0]]],
    x: ["写一写你在公园里看到了什么", "I see ___.|Look at the ___.", "I see a big tree. Look at the flowers."] }
]);

EP.ph(2, [
  ["Short o: CVC words", "o 在两个辅音之间发短音 /ɒ/：d-o-g → dog", "/ɒ/", "dog|狗|🐶;box|盒子|📦;fox|狐狸|🦊;pot|锅|🍲;log|木头|🪵;mop|拖把|🧹", "-og:dog log frog|-ox:box fox|-op:mop top hop"],
  ["Short u: CVC words", "u 在两个辅音之间发短音 /ʌ/：b-u-s → bus", "/ʌ/", "bus|公交车|🚌;sun|太阳|☀️;cup|杯子|🥤;bug|小虫|🐛;nut|坚果|🥜;rug|地毯|🟫", "-un:sun run fun|-ug:bug rug hug|-up:cup pup up"],
  ["Short e: CVC words", "e 在两个辅音之间发短音 /e/：b-e-d → bed", "/e/", "bed|床|🛏️;hen|母鸡|🐔;pen|钢笔|🖊️;net|网|🥅;leg|腿|🦵;jet|喷气机|🛩️", "-ed:bed red|-en:hen pen ten|-et:net jet wet"],
  ["Short vowels review", "五个短元音 a e i o u：cat / bed / pig / dog / bus", "/æ/ /e/ /ɪ/ /ɒ/ /ʌ/", "cat|猫|🐱;bed|床|🛏️;pig|猪|🐷;dog|狗|🐶;bus|公交车|🚌;fan|风扇|🪭", "a:cat fan|e:bed ten|i:pig six|o:dog box|u:bus cup"],
  ["sh", "s 和 h 合在一起发 /ʃ/，像让别人安静“嘘”", "/ʃ/", "ship|船|🚢;fish|鱼|🐟;shell|贝壳|🐚;shoe|鞋|👟;sheep|绵羊|🐑;brush|刷子|🪥", "sh 在开头:ship shell sheep|sh 在结尾:fish brush dish"],
  ["ch", "c 和 h 合在一起发 /tʃ/，像火车“嚓嚓”", "/tʃ/", "chair|椅子|🪑;cheese|奶酪|🧀;chick|小鸡|🐥;chin|下巴|🙂;lunch|午饭|🍱;peach|桃子|🍑", "ch 在开头:chair cheese chick|ch 在结尾:lunch peach bench"],
  ["th", "t 和 h 合在一起，舌尖轻咬发 /θ/ 或 /ð/", "/θ/ /ð/", "three|三|3️⃣;thumb|拇指|👍;bath|洗澡|🛁;mother|妈妈|👩;this|这个|👉;teeth|牙齿|🦷", "/θ/ 不振动:three thumb bath|/ð/ 振动:this mother that"],
  ["ck & ng", "ck 在短元音后发 /k/；ng 在词尾发 /ŋ/（鼻音）", "/k/ /ŋ/", "duck|鸭子|🦆;clock|钟|⏰;sock|袜子|🧦;ring|戒指|💍;king|国王|🤴;swing|秋千|🎠", "-ck /k/:duck clock sock|-ng /ŋ/:ring king swing"]
]);
