/* 一年级 · 糖果星球 · Pre-A1 */
EP.grade({ id: 1, name: { zh: "一年级", en: "Grade 1" }, stage: "start", planet: { zh: "糖果星球", en: "Candy Planet" }, c1: "#ff6fae", c2: "#ffc46b", ring: "#ffe3f0", deco: "🍭",
  focus: { zh: "26 个字母的发音 · 打招呼 · 颜色数字动物等基础词", en: "Letter sounds, greetings and first words" } }, [
  { t: "Hello!", z: "你好呀", w: "hello|你好|👋;goodbye|再见|🙋;boy|男孩|👦;girl|女孩|👧;friend|朋友|🧑‍🤝‍🧑;teacher|老师|🧑‍🏫;name|名字|📛;happy|开心的|😊;morning|早晨|🌅;night|夜晚|🌙",
    s: [["Hello! I'm Lily.", "你好！我是莉莉。"], ["What's your name?", "你叫什么名字？"], ["My name is Tom.", "我的名字叫汤姆。"], ["Good morning!", "早上好！"]],
    d: ["lily", [["A", "Hello! I'm Lily.", "你好！我是莉莉。"], ["B", "Hello, Lily!", "你好，莉莉！"], ["A", "What's your name?", "你叫什么名字？"], ["B", "My name is Tom.", "我叫汤姆。"], ["A", "Nice to meet you!", "很高兴认识你！"], ["B", "Nice to meet you, too!", "我也很高兴认识你！"]]],
    g: ["I'm … / What's your name?", "句型：自我介绍", ["介绍自己：I'm + 名字。（I'm = I am）", "问别人名字：What's your name?", "回答：My name is + 名字。", "见面问好：Hello! / Hi! / Good morning!"],
      [["___ name is Tom.", ["My", "I", "Me"], 0, "“我的名字”用 My name"], ["What's your ___?", ["name", "hello", "boy"], 0, "问名字：What's your name?"], ["___ Lily.", ["I'm", "My", "You"], 0, "介绍自己用 I'm"], ["Good ___! (早上好)", ["morning", "night", "bye"], 0, "早上好 Good morning"]]],
    r: ["My New Friend", "Hello! I'm Tom. I'm a boy. This is Lily. She is a girl. She is my friend. We are happy!", [["Is Tom a boy?", ["Yes.", "No."], 0], ["Who is Tom's friend?", ["Lily", "Max", "Emma"], 0]]],
    x: ["描红本单元单词，再写一写自我介绍", "Hello! I'm ___.|My name is ___.", "Hello! I'm Tom."] },

  { t: "Colors", z: "缤纷颜色", w: "red|红色|🔴;blue|蓝色|🔵;yellow|黄色|🟡;green|绿色|🟢;orange|橙色|🟠;purple|紫色|🟣;pink|粉色|🌸;black|黑色|⚫;white|白色|⚪;brown|棕色|🟤",
    s: [["What color is it?", "它是什么颜色？"], ["It's red.", "它是红色的。"], ["I like blue.", "我喜欢蓝色。"], ["Look! A rainbow!", "看！一道彩虹！"]],
    d: ["max", [["A", "Look! What color is it?", "看！它是什么颜色？"], ["B", "It's green.", "它是绿色的。"], ["A", "Cool! I like green.", "酷！我喜欢绿色。"], ["B", "I like pink.", "我喜欢粉色。"], ["A", "Pink is nice!", "粉色很好看！"], ["B", "Thank you!", "谢谢！"]]],
    g: ["What color is it? It's …", "句型：询问颜色", ["问颜色：What color is it?", "回答：It's + 颜色。（It's = It is）", "表达喜欢：I like + 颜色。", "颜色词前面不用加 a"],
      [["What ___ is it?", ["color", "name", "red"], 0, "问颜色用 What color"], ["It's ___.", ["yellow", "a yellow", "the"], 0, "颜色前不加 a"], ["I ___ blue.", ["like", "am", "is"], 0, "我喜欢 I like"], ["___ red.", ["It's", "I'm", "What"], 0, "它是 It's"]]],
    r: ["My Rainbow", "Look at my picture. It's a rainbow. It's red, orange, yellow, green, blue and purple. I like my rainbow!", [["What is in the picture?", ["a rainbow", "a cat", "a car"], 0], ["Is there pink in the rainbow?", ["No.", "Yes."], 0]]],
    x: ["描红颜色单词，写出你最喜欢的颜色", "I like ___.|It's ___.", "I like blue."] },

  { t: "Numbers", z: "数字 1–10", w: "one|一|1️⃣;two|二|2️⃣;three|三|3️⃣;four|四|4️⃣;five|五|5️⃣;six|六|6️⃣;seven|七|7️⃣;eight|八|8️⃣;nine|九|9️⃣;ten|十|🔟",
    s: [["How many apples?", "有几个苹果？"], ["Three apples.", "三个苹果。"], ["How old are you?", "你几岁了？"], ["I'm seven.", "我七岁。"]],
    d: ["emma", [["A", "Hi! How old are you?", "嗨！你几岁了？"], ["B", "I'm seven.", "我七岁。"], ["A", "Me too! How many balls?", "我也是！有几个球？"], ["B", "Five balls.", "五个球。"], ["A", "Let's count! One, two, three!", "我们来数！一、二、三！"], ["B", "Four, five!", "四、五！"]]],
    g: ["How many …? / How old …?", "句型：问数量和年龄", ["问数量：How many + 名词复数?", "回答：数字 + 名词复数，如 Three apples.", "问年龄：How old are you?", "回答：I'm + 数字。"],
      [["How ___ cats?", ["many", "old", "color"], 0, "问数量 How many"], ["How ___ are you?", ["old", "many", "name"], 0, "问年龄 How old"], ["I'm ___.", ["eight", "eights", "a eight"], 0, "年龄直接说数字"], ["Two ___.", ["apples", "apple", "an apple"], 0, "两个以上名词加 s"]]],
    r: ["Count with Me", "I have one cat. I have two dogs. I have three fish. How many pets do I have? Six pets!", [["How many dogs?", ["two", "one", "three"], 0], ["How many pets?", ["six", "five", "three"], 0]]],
    x: ["描红数字单词，写出你的年龄", "I'm ___.|I have ___ ___.", "I'm seven. I have two cats."] },

  { t: "My Body", z: "我的身体", w: "head|头|🙂;eye|眼睛|👁️;ear|耳朵|👂;nose|鼻子|👃;mouth|嘴巴|👄;hand|手|✋;arm|手臂|💪;leg|腿|🦵;foot|脚|🦶;hair|头发|💇",
    s: [["Touch your nose.", "摸摸你的鼻子。"], ["Clap your hands.", "拍拍你的手。"], ["I have two eyes.", "我有两只眼睛。"], ["Stamp your feet.", "跺跺你的脚。"]],
    d: ["kai", [["A", "Let's play a game! Touch your head.", "我们玩个游戏！摸摸头。"], ["B", "OK! This is my head.", "好的！这是我的头。"], ["A", "Great! Clap your hands.", "很棒！拍拍手。"], ["B", "Clap, clap!", "拍拍！"], ["A", "How many eyes do you have?", "你有几只眼睛？"], ["B", "I have two eyes.", "我有两只眼睛。"]]],
    g: ["Touch your … / I have …", "句型：指令和“我有”", ["指令句动词开头：Touch your nose. / Clap your hands.", "我有：I have + 数字 + 名词。", "身体有两个的部位用复数：two eyes, two hands", "foot 的复数很特别：feet"],
      [["___ your nose.", ["Touch", "Touches", "Touching"], 0, "指令句用动词原形开头"], ["I ___ two ears.", ["have", "has", "am"], 0, "我有 I have"], ["two ___", ["hands", "hand", "handes"], 0, "复数加 s"], ["one foot, two ___", ["feet", "foots", "footes"], 0, "foot → feet"]]],
    r: ["Funny Monster", "Look at the monster! It has three eyes and one big nose. It has four arms and two long legs. It is funny!", [["How many eyes?", ["three", "two", "four"], 0], ["The monster is ___.", ["funny", "sad", "small"], 0]]],
    x: ["描红身体部位单词，写一写你有什么", "I have two ___.|I have one ___.", "I have two eyes. I have one nose."] },

  { t: "Animals", z: "可爱动物", w: "cat|猫|🐱;dog|狗|🐶;bird|鸟|🐦;fish|鱼|🐟;duck|鸭子|🦆;pig|猪|🐷;rabbit|兔子|🐰;panda|熊猫|🐼;cow|奶牛|🐮;horse|马|🐴",
    s: [["What's this?", "这是什么？"], ["It's a cat.", "它是一只猫。"], ["I like pandas.", "我喜欢熊猫。"], ["It's cute.", "它很可爱。"]],
    d: ["lily", [["A", "Look! What's this?", "看！这是什么？"], ["B", "It's a panda.", "它是一只熊猫。"], ["A", "It's so cute! Do you like pandas?", "太可爱了！你喜欢熊猫吗？"], ["B", "Yes, I do.", "是的，我喜欢。"], ["A", "I like cats. Meow!", "我喜欢猫。喵！"], ["B", "Meow! Ha ha!", "喵！哈哈！"]]],
    g: ["What's this? It's a …", "句型：这是什么", ["问近处的东西：What's this?", "回答：It's a + 名词。", "a 用在辅音开头的词前：a cat, a dog", "表达喜欢一类动物用复数：I like dogs."],
      [["What's ___?", ["this", "it's", "a"], 0, "这是什么 What's this"], ["It's ___ duck.", ["a", "an", "/"], 0, "duck 辅音开头用 a"], ["I like ___.", ["rabbits", "rabbit", "a rabbit"], 0, "喜欢一类用复数"], ["Do you like cats? —Yes, I ___.", ["do", "am", "like"], 0, "Do 问 do 答"]]],
    r: ["On the Farm", "This is a farm. I see a pig. It is pink. I see a cow. It is black and white. I see three ducks. Quack, quack!", [["What color is the pig?", ["pink", "black", "white"], 0], ["How many ducks?", ["three", "two", "one"], 0]]],
    x: ["描红动物单词，写一句你喜欢的动物", "I like ___.|It's ___.", "I like pandas. It's cute."] },

  { t: "Fruits", z: "美味水果", w: "apple|苹果|🍎;banana|香蕉|🍌;orange|橙子|🍊;pear|梨|🍐;grape|葡萄|🍇;peach|桃子|🍑;watermelon|西瓜|🍉;strawberry|草莓|🍓;lemon|柠檬|🍋;cherry|樱桃|🍒",
    s: [["I like apples.", "我喜欢苹果。"], ["Have some grapes.", "吃点葡萄吧。"], ["Thank you!", "谢谢你！"], ["Do you like bananas?", "你喜欢香蕉吗？"]],
    d: ["mia", [["A", "Hi! Have some strawberries.", "嗨！吃点草莓吧。"], ["B", "Thank you!", "谢谢！"], ["A", "Do you like bananas?", "你喜欢香蕉吗？"], ["B", "No, I don't. I like peaches.", "不，我不喜欢。我喜欢桃子。"], ["A", "Here you are. A big peach!", "给你，一个大桃子！"], ["B", "Yummy! Thank you!", "好吃！谢谢！"]]],
    g: ["Do you like …? Yes, I do. / No, I don't.", "句型：喜欢吗", ["问喜欢：Do you like + 名词复数?", "肯定回答：Yes, I do.", "否定回答：No, I don't.", "给别人东西：Here you are. / Have some …"],
      [["Do you like pears? —No, I ___.", ["don't", "do", "not"], 0, "否定回答 No, I don't"], ["___ you like grapes?", ["Do", "Are", "Is"], 0, "Do you like…?"], ["Have some ___.", ["cherries", "cherry", "a cherries"], 0, "some + 复数"], ["Here you ___.", ["are", "is", "am"], 0, "给你：Here you are."]]],
    r: ["Fruit Party", "It's a fruit party! Tom has an apple. Lily has a big watermelon. Max has some grapes. I have a banana. Yummy!", [["Who has a watermelon?", ["Lily", "Tom", "Max"], 0], ["What does Max have?", ["grapes", "an apple", "a banana"], 0]]],
    x: ["描红水果单词，写你喜欢的水果", "I like ___.|I don't like ___.", "I like peaches. I don't like lemons."] },

  { t: "Toys", z: "好玩玩具", w: "ball|球|⚽;doll|娃娃|🪆;kite|风筝|🪁;car|小汽车|🚗;robot|机器人|🤖;teddy bear|泰迪熊|🧸;balloon|气球|🎈;train|火车|🚂;boat|小船|⛵;plane|飞机|✈️",
    s: [["Where is my ball?", "我的球在哪里？"], ["It's in the box.", "它在盒子里。"], ["Let's play!", "我们来玩吧！"], ["I have a robot.", "我有一个机器人。"]],
    d: ["oliver", [["A", "Where is my robot?", "我的机器人在哪里？"], ["B", "It's in the box.", "它在盒子里。"], ["A", "Thanks! Do you have a kite?", "谢谢！你有风筝吗？"], ["B", "Yes. I have a red kite.", "有，我有一只红色的风筝。"], ["A", "Let's fly the kite!", "我们去放风筝吧！"], ["B", "Great! Let's go!", "太好了！走吧！"]]],
    g: ["Where is …? It's in / on / under …", "句型：东西在哪里", ["问位置：Where is my + 物品?", "in 在……里面，on 在……上面，under 在……下面", "回答：It's in / on / under the + 地点。", "邀请：Let's + 动词！"],
      [["Where ___ my car?", ["is", "are", "am"], 0, "单个物品用 is"], ["The ball is ___ the box. (在盒子里)", ["in", "on", "under"], 0, "里面 in"], ["The doll is ___ the bed. (在床下)", ["under", "in", "on"], 0, "下面 under"], ["___ play!", ["Let's", "Let", "Lets"], 0, "让我们 Let's"]]],
    r: ["My Toy Box", "This is my toy box. A car is in the box. A teddy bear is on the box. A ball is under the box. I love my toys!", [["Where is the teddy bear?", ["on the box", "in the box", "under the box"], 0], ["Where is the ball?", ["under the box", "in the box", "on the box"], 0]]],
    x: ["描红玩具单词，写一写玩具在哪里", "I have a ___.|It's in the ___.", "I have a robot. It's in the box."] },

  { t: "My Family", z: "我的家人", w: "mother|妈妈|👩;father|爸爸|👨;sister|姐姐/妹妹|👧🏻;brother|哥哥/弟弟|👦🏻;grandma|奶奶/外婆|👵;grandpa|爷爷/外公|👴;baby|婴儿|👶;family|家庭|👨‍👩‍👧;love|爱|❤️;home|家|🏠",
    s: [["This is my mother.", "这是我的妈妈。"], ["Who's he?", "他是谁？"], ["He's my father.", "他是我的爸爸。"], ["I love my family.", "我爱我的家人。"]],
    d: ["emma", [["A", "Who's she?", "她是谁？"], ["B", "She's my mother.", "她是我的妈妈。"], ["A", "Who's he?", "他是谁？"], ["B", "He's my grandpa.", "他是我的爷爷。"], ["A", "Your family is so nice!", "你的家人真好！"], ["B", "I love my family.", "我爱我的家人。"]]],
    g: ["Who's he / she? He's / She's my …", "句型：介绍家人", ["介绍：This is my + 家人。", "问男性：Who's he? 答：He's my …", "问女性：Who's she? 答：She's my …", "he 指男生，she 指女生"],
      [["Who's ___? —He's my father.", ["he", "she", "it"], 0, "father 是男性用 he"], ["___ my mother.", ["She's", "He's", "I'm"], 0, "mother 用 she"], ["This ___ my brother.", ["is", "are", "am"], 0, "This is"], ["I ___ my family.", ["love", "loves", "am"], 0, "I love"]]],
    r: ["My Family Photo", "This is my family photo. This is my father. He is tall. This is my mother. She is nice. This is my baby sister. She is so small. I love my family!", [["Who is tall?", ["father", "mother", "sister"], 0], ["The baby sister is ___.", ["small", "tall", "big"], 0]]],
    x: ["描红家人单词，介绍一位家人", "This is my ___.|He's / She's ___.", "This is my mother. She's nice."] }
]);

/* 一年级拼读：字母发音（Jolly Phonics 顺序：s a t p i n m d …） */
EP.ph(1, [
  ["Letters s a t p", "字母 s 发 /s/（像蛇嘶嘶），a 发 /æ/（嘴巴张大），t 发 /t/，p 发 /p/（轻轻吹气）", "/s/ /æ/ /t/ /p/", "sun|太阳|☀️;ant|蚂蚁|🐜;tiger|老虎|🐯;pig|猪|🐷;sat|坐（过去式）|🪑;tap|水龙头|🚰", "s /s/:sun sat|a /æ/:ant apple|t /t/:tiger tap|p /p/:pig pen"],
  ["Letters i n m d", "i 发短音 /ɪ/，n 发 /n/（舌尖抵上牙），m 发 /m/（闭嘴哼），d 发 /d/", "/ɪ/ /n/ /m/ /d/", "insect|昆虫|🐞;nest|鸟巢|🪺;moon|月亮|🌙;dog|狗|🐶;milk|牛奶|🥛;duck|鸭子|🦆", "i /ɪ/:insect igloo|n /n/:nest nose|m /m/:moon milk|d /d/:dog duck"],
  ["Letters g o c k", "g 发 /g/，o 发短音 /ɒ/，c 和 k 都发 /k/", "/g/ /ɒ/ /k/", "goat|山羊|🐐;octopus|章鱼|🐙;cat|猫|🐱;kite|风筝|🪁;cake|蛋糕|🎂;king|国王|🤴", "g /g/:goat girl|o /ɒ/:octopus ox|c k /k/:cat kite"],
  ["Letters e u r h", "e 发短音 /e/，u 发短音 /ʌ/，r 发 /r/（嘴巴圆圆），h 发 /h/（哈气）", "/e/ /ʌ/ /r/ /h/", "egg|鸡蛋|🥚;umbrella|雨伞|☂️;rabbit|兔子|🐰;hat|帽子|👒;red|红色|🔴;horse|马|🐴", "e /e/:egg red|u /ʌ/:umbrella up|r /r/:rabbit rain|h /h/:hat horse"],
  ["Letters b f l j", "b 发 /b/，f 发 /f/（上牙碰下唇），l 发 /l/，j 发 /dʒ/", "/b/ /f/ /l/ /dʒ/", "ball|球|⚽;fish|鱼|🐟;lion|狮子|🦁;juice|果汁|🧃;bus|公交车|🚌;leaf|叶子|🍃", "b /b/:ball bus|f /f/:fish fox|l /l/:lion leaf|j /dʒ/:juice jam"],
  ["Letters v w x y z q", "v 发 /v/，w 发 /w/，x 在词尾发 /ks/，y 发 /j/，z 发 /z/，qu 发 /kw/", "/v/ /w/ /ks/ /j/ /z/ /kw/", "van|面包车|🚐;watch|手表|⌚;fox|狐狸|🦊;yo-yo|悠悠球|🪀;zebra|斑马|🦓;queen|女王|👸", "v /v/:van violin|w /w/:watch water|z /z/:zebra zoo|qu /kw/:queen quiet"],
  ["Short a: CVC words", "辅音+a+辅音，a 发 /æ/：c-a-t → cat。把三个音连起来就会读！", "/æ/", "cat|猫|🐱;hat|帽子|👒;bag|包|👜;map|地图|🗺️;fan|风扇|🪭;van|面包车|🚐", "-at:cat hat bat|-ag:bag rag tag|-an:fan van man"],
  ["Short i: CVC words", "辅音+i+辅音，i 发 /ɪ/：p-i-g → pig", "/ɪ/", "pig|猪|🐷;six|六|6️⃣;pin|别针|📌;lip|嘴唇|👄;bib|围兜|👶;kid|小孩|🧒", "-ig:pig big dig|-in:pin win fin|-ip:lip hip zip"]
]);
