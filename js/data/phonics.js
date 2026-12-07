/* =========================================================
 * 自然拼读课 Phonics（独立课程，8 级 · 41 课）
 * 顺序参照国际通行的系统拼读教学（英国 Letters and Sounds / Jolly Phonics 的 s a t p i n 起步顺序）：
 *   字母音 → 短元音拼读 CVC → 双字母辅音 → 辅音连缀 → 魔法 e → 元音组合 → r 控制元音与双元音 → 进阶规则
 * 每课只用已经学过的字母组合（可解码词 decodable words）；不符合规则的高频词单独作为“认读词 tricky words”。
 * 课内流程：认识新音（关键词 + 口型提示）→ 听音找词 → 看字母、拉长音拼读 → 听音拼词（拆音）→ 朗读可解码句子（发音评分）
 * 音标使用美式（与标准发音库一致），英式差异在提示里注明。
 * 格式：g: [[字母组合, 音标, 关键词, 中文口型提示, English tip], ...]
 *       w: 本课练习词（空格分隔，"." 手动切分字母组合，如 "n.igh.t"）
 *       s: 可解码句子 [[英文, 中文], ...]   tr: 本课认读词
 * ========================================================= */
window.PHONICS = {
  levels: [
    { id: 1, e: "🔤", t: "Letter Sounds", z: "字母音", d: { zh: "先学字母“发什么音”，而不是字母名", en: "Learn what each letter says, not its name" }, lessons: [
      { id: "1a", t: "s a t p", g: [["s", "s", "sun", "像小蛇“嘶嘶”，牙齿轻轻合上，只出气不出声", "A snake hiss: sss"], ["a", "æ", "ant", "嘴巴张大，介于“诶”和“啊”之间", "Open wide: a-a-ant"], ["t", "t", "tap", "舌尖轻轻弹一下上牙后面，不要带“特”的尾音", "Tongue taps behind your teeth"], ["p", "p", "pig", "双唇合拢再“噗”地吹开，声带不振动", "Lips pop: p-p-p"]],
        w: "at sat pat tap sap", s: [["Pat sat.", "帕特坐下了。"], ["Sat at a tap.", "坐在水龙头边。"]], tr: "a" },
      { id: "1b", t: "i n m d", g: [["i", "ɪ", "insect", "短促的“一”，嘴巴放松，比中文“衣”短", "Short and quick: i-i-insect"], ["n", "n", "net", "舌尖抵住上牙龈，鼻子出声“嗯”", "Hum through your nose: nnn"], ["m", "m", "map", "闭上嘴巴哼“嗯”，像吃到好吃的", "Close your lips and hum: mmm"], ["d", "d", "dad", "舌尖抵上牙龈，声带振动，轻快地放开", "Like t, but use your voice"]],
        w: "in it sit pin tin nap man map dip dad mad sad", s: [["Dad and Sam sat.", "爸爸和山姆坐下了。"], ["Tim sat in a pit.", "蒂姆坐在坑里。"]], tr: "and" },
      { id: "1c", t: "g o c k ck", g: [["g", "ɡ", "goat", "舌根抵住上颚，声带振动“格”，要短", "From the back of your throat, with voice"], ["o", "ɑ", "octopus", "嘴巴张圆张大，美式像“阿”，英式更圆 /ɒ/", "Open and round: o-o-octopus"], ["c", "k", "cat", "舌根抵上颚，送气，声带不振动", "A quiet click from the back"], ["k", "k", "kid", "和 c 发同一个音 /k/", "Same sound as c"], ["ck", "k", "duck", "ck 两个字母一起发 /k/，在短元音后面", "Two letters, one sound: /k/"]],
        w: "dog got pot top cat can cap kid kit kick sock pick dig", s: [["A cat and a dog.", "一只猫和一只狗。"], ["Kim got a pot.", "金拿到一个罐子。"]], tr: "the" },
      { id: "1d", t: "e u r h", g: [["e", "ɛ", "egg", "嘴巴半张，像“诶”但更短", "Short e: e-e-egg"], ["u", "ʌ", "up", "嘴巴放松微张，短促的“阿”", "Short u: u-u-up"], ["r", "ɹ", "red", "嘴唇微圆，舌尖向后卷但不碰上颚", "Round lips, curl your tongue back"], ["h", "h", "hat", "像对着镜子哈气，没有声音", "A puff of breath: h-h-h"]],
        w: "red hen pen net ten get hut nut sun run rug mud cup hat hot hug up", s: [["A red hen ran.", "一只红色的母鸡跑了。"], ["The sun is hot.", "太阳很热。"]], tr: "is" },
      { id: "1e", t: "b f l ff ll ss", g: [["b", "b", "bus", "双唇合拢再放开，声带振动", "Lips pop with voice: b-b-bus"], ["f", "f", "fan", "上牙轻咬下唇吹气，声带不振动", "Top teeth on lip and blow: fff"], ["l", "l", "leg", "舌尖抵住上牙龈，声音从两边出来", "Tongue up behind your teeth: lll"], ["ff ll ss", "f l s", "bell", "短元音后面常双写，还是发一个音", "Double letters, one sound"]],
        w: "bed bus bag bib big fan fig fun leg lip log bell doll hill puff off kiss mess", s: [["Bob had a big red bus.", "鲍勃有一辆大红巴士。"], ["The doll is on the bed.", "娃娃在床上。"]], tr: "on" },
      { id: "1f", t: "j v w x y z qu", g: [["j", "dʒ", "jam", "嘴唇微微向前，声带振动“只”", "Lips forward: j-j-jam"], ["v", "v", "van", "像 f，但声带要振动", "Like f, but buzz: vvv"], ["w", "w", "web", "嘴唇圆圆向前，快速放开", "Round lips, then open"], ["x", "ks", "box", "x 在词尾读 /ks/，两个音连起来", "x says /ks/"], ["y", "j", "yes", "舌头抬高贴近上颚，像“耶”的开头", "Smile and slide: y-y-yes"], ["z", "z", "zip", "像 s，但要振动，像蜜蜂嗡嗡", "Buzzing bee: zzz"], ["qu", "kw", "queen", "q 后面总跟 u，读 /kw/", "q and u say /kw/"]],
        w: "jam jet jug van vet web wet win box fox six yes yum zip quiz", s: [["Six fox cubs in a box.", "六只小狐狸在盒子里。"], ["Yes, get the red jam.", "好的，拿那瓶红果酱。"]], tr: "I" }
    ] },
    { id: 2, e: "🧩", t: "Blend CVC Words", z: "短元音拼读", d: { zh: "辅音 + 短元音 + 辅音，把三个音连起来就会读", en: "Push three sounds together to read a word" }, lessons: [
      { id: "2a", t: "Short a /æ/", g: [["a", "æ", "cat", "c-a-t 三个音连起来 → cat", "c-a-t → cat"]], w: "cat bag man hat map fan jam van", s: [["The cat has a hat.", "猫有一顶帽子。"], ["A man ran to the van.", "一个男人跑向面包车。"]], tr: "has to" },
      { id: "2b", t: "Short e /ɛ/", g: [["e", "ɛ", "bed", "b-e-d → bed", "b-e-d → bed"]], w: "bed hen pen ten net leg jet web", s: [["Ten hens in a pen.", "十只母鸡在围栏里。"], ["Get in bed, Ted!", "泰德，上床睡觉！"]], tr: "" },
      { id: "2c", t: "Short i /ɪ/", g: [["i", "ɪ", "pig", "p-i-g → pig", "p-i-g → pig"]], w: "pig pin six lip zip bib kid fig", s: [["The pig is big.", "这头猪很大。"], ["Six kids sit.", "六个孩子坐下。"]], tr: "" },
      { id: "2d", t: "Short o /ɑ/", g: [["o", "ɑ", "dog", "d-o-g → dog（英式 /ɒ/）", "d-o-g → dog"]], w: "dog box pot log mop fox sock cot", s: [["A fox on a log.", "一只狐狸在木头上。"], ["The dog got the sock.", "狗叼到了袜子。"]], tr: "" },
      { id: "2e", t: "Short u /ʌ/", g: [["u", "ʌ", "bus", "b-u-s → bus", "b-u-s → bus"]], w: "bus sun cup bug nut rug duck mud", s: [["A bug in the mud.", "泥巴里有只小虫。"], ["The duck can run.", "鸭子会跑。"]], tr: "can" },
      { id: "2f", t: "Short vowels review", g: [["a e i o u", "æ ɛ ɪ ɑ ʌ", "cat bed pig dog bus", "五个短元音：cat bed pig dog bus", "Five short vowels"]], w: "cat bed pig dog bus hat pen zip box cup", s: [["A pig, a dog and a cat.", "一头猪、一只狗和一只猫。"], ["Mum got a red hat.", "妈妈买了一顶红帽子。"]], tr: "" }
    ] },
    { id: 3, e: "🤝", t: "Digraphs", z: "双字母辅音", d: { zh: "两个字母合起来只发一个新音", en: "Two letters that make one sound" }, lessons: [
      { id: "3a", t: "sh", g: [["sh", "ʃ", "ship", "嘴唇向前嘟起，像让人安静“嘘”", "Lips forward: shhh, be quiet"]], w: "sh.i.p sh.o.p f.i.sh d.i.sh sh.e.ll sh.e.d c.a.sh", s: [["A fish in a dish.", "盘子里有一条鱼。"], ["The ship is big.", "那艘船很大。"]], tr: "" },
      { id: "3b", t: "ch", g: [["ch", "tʃ", "chin", "嘴唇向前，舌头先抵后放，“吃”的短音", "Like a sneeze: ch-ch-chin"]], w: "ch.i.n ch.i.p ch.i.ck ch.o.p r.i.ch m.u.ch b.e.n.ch", s: [["A chick on a bench.", "长椅上有一只小鸡。"], ["Chop, chop, chop!", "切，切，切！"]], tr: "" },
      { id: "3c", t: "th", g: [["th", "θ", "thin", "舌尖轻放在上下牙之间吹气（不出声）", "Tongue between teeth, blow: thin"], ["th", "ð", "this", "同样的口型，但声带振动", "Same, but use your voice: this"]], w: "th.i.n th.i.ck b.a.th m.o.th th.i.s th.a.t th.e.n th.e.m", s: [["This is a thick log.", "这是一根粗木头。"], ["A moth in the bath.", "浴缸里有只飞蛾。"]], tr: "this" },
      { id: "3d", t: "ng nk", g: [["ng", "ŋ", "ring", "舌根抵住上颚，从鼻子出声，最后不要发“格”", "Back of the tongue, through the nose"], ["nk", "ŋk", "pink", "ng 的音再加一个 /k/", "ng + k"]], w: "r.i.ng k.i.ng s.i.ng l.o.ng s.o.ng p.i.nk s.i.nk b.a.nk", s: [["The king can sing.", "国王会唱歌。"], ["A pink ring in the sink.", "水槽里有一枚粉色戒指。"]], tr: "" },
      { id: "3e", t: "wh ph", g: [["wh", "w", "whale", "wh 通常读 /w/（问句词 when, which）", "wh says /w/"], ["ph", "f", "phone", "ph 读 /f/，常见于外来词", "ph says /f/"]], w: "wh.e.n wh.i.ch wh.i.p d.o.l.ph.i.n g.r.a.ph", s: [["When can we chat?", "我们什么时候能聊天？"], ["The dolphin is fun.", "海豚真有趣。"]], tr: "we" }
    ] },
    { id: 4, e: "🧲", t: "Consonant Blends", z: "辅音连缀", d: { zh: "两三个辅音挨在一起，各发各的音，再快速连读", en: "Two or three consonants, each still says its sound" }, lessons: [
      { id: "4a", t: "bl cl fl gl pl sl", g: [["bl cl fl", "bl kl fl", "flag", "先发第一个音，马上滑到 l：f-l-ag", "Slide quickly: f-l-ag"]], w: "f.l.a.g c.l.a.p b.l.a.ck p.l.u.m s.l.e.d g.l.a.d c.l.o.ck f.l.i.p", s: [["A black flag.", "一面黑旗。"], ["Clap, clap, clap!", "拍拍手！"]], tr: "" },
      { id: "4b", t: "br cr dr fr gr pr tr", g: [["cr dr tr", "kɹ dɹ tɹ", "crab", "先发第一个音，舌头马上卷到 r", "Slide into r: c-r-ab"]], w: "c.r.a.b d.r.u.m f.r.o.g g.r.i.n t.r.i.p b.r.i.ck d.r.e.ss", s: [["A frog on a drum.", "一只青蛙在鼓上。"], ["The crab can grab.", "螃蟹会抓东西。"]], tr: "" },
      { id: "4c", t: "st sp sn sw sk sm", g: [["st sp sn", "st sp sn", "stop", "先轻轻“嘶”，再接后面的音，中间不要加“了”", "Start with a hiss: s-t-op"]], w: "s.t.o.p s.n.a.p s.p.o.t s.w.i.m s.k.i.p s.t.e.p s.m.e.ll s.n.a.ck", s: [["Stop and swim.", "停下来，游泳吧。"], ["A snack on a step.", "台阶上的小零食。"]], tr: "" },
      { id: "4d", t: "End blends", g: [["nd mp nt lk st", "nd mp nt lk st", "hand", "词尾两个辅音都要读出来，不要吞音", "Say both end sounds: ha-n-d"]], w: "h.a.n.d l.a.m.p t.e.n.t m.i.l.k b.e.s.t j.u.m.p d.e.s.k g.i.f.t", s: [["Jump in the tent.", "跳进帐篷里。"], ["A gift on the desk.", "桌上有一份礼物。"]], tr: "" }
    ] },
    { id: 5, e: "🪄", t: "Magic e", z: "魔法 e", d: { zh: "词尾不发音的 e 让前面的元音“读它的名字”", en: "Silent e makes the vowel say its name" }, lessons: [
      { id: "5a", t: "a_e", g: [["a_e", "eɪ", "cake", "a 读字母名 /eɪ/：cap → cape", "a says its name: cap → cape"]], w: "c.a.k.e g.a.t.e g.a.m.e l.a.k.e n.a.m.e t.a.p.e c.a.p.e", s: [["Make a cake.", "做一个蛋糕。"], ["A game at the gate.", "在大门口玩游戏。"]], tr: "" },
      { id: "5b", t: "i_e", g: [["i_e", "aɪ", "kite", "i 读字母名 /aɪ/：pin → pine", "i says its name: pin → pine"]], w: "k.i.t.e b.i.k.e f.i.v.e t.i.m.e p.i.n.e r.i.d.e", s: [["Ride a bike.", "骑自行车。"], ["Five kites at the lake.", "湖边有五只风筝。"]], tr: "" },
      { id: "5c", t: "o_e", g: [["o_e", "oʊ", "rose", "o 读字母名 /oʊ/：hop → hope", "o says its name: hop → hope"]], w: "r.o.s.e b.o.n.e h.o.m.e h.o.p.e n.o.s.e r.o.p.e", s: [["The dog has a bone.", "狗有一根骨头。"], ["A rose at home.", "家里的一朵玫瑰。"]], tr: "" },
      { id: "5d", t: "u_e e_e", g: [["u_e", "juː", "cube", "u 读字母名 /juː/（也常读 /uː/：June）", "u says its name: cub → cube"], ["e_e", "iː", "these", "e 读字母名 /iː/", "e says its name"]], w: "c.u.b.e t.u.b.e c.u.t.e J.u.n.e th.e.s.e P.e.t.e", s: [["A cute cube.", "一个可爱的方块。"], ["These are for Pete.", "这些是给皮特的。"]], tr: "are for" }
    ] },
    { id: 6, e: "🌈", t: "Vowel Teams", z: "元音组合", d: { zh: "两个元音字母组队，常读前一个字母的名字", en: "Two vowels team up to make one sound" }, lessons: [
      { id: "6a", t: "ee ea", g: [["ee", "iː", "bee", "长音“衣——”，嘴角向两边拉开微笑", "Smile and stretch: eee"], ["ea", "iː", "sea", "ea 也常读 /iː/", "ea often says /iː/ too"]], w: "b.ee t.r.ee f.ee.t s.ee sh.ee.p s.ea l.ea.f t.ea r.ea.d", s: [["A bee in a tree.", "树上有一只蜜蜂。"], ["Read by the sea.", "在海边读书。"]], tr: "by" },
      { id: "6b", t: "ai ay", g: [["ai", "eɪ", "rain", "ai 在词中读 /eɪ/", "ai in the middle: rain"], ["ay", "eɪ", "day", "ay 在词尾读 /eɪ/", "ay at the end: day"]], w: "r.ai.n s.n.ai.l t.ai.l t.r.ai.n d.ay p.l.ay t.r.ay s.ay", s: [["Play in the rain.", "在雨中玩。"], ["A snail on a train.", "火车上有一只蜗牛。"]], tr: "" },
      { id: "6c", t: "oa ow", g: [["oa", "oʊ", "boat", "oa 读 /oʊ/，嘴巴从圆到更圆", "oa says /oʊ/"], ["ow", "oʊ", "snow", "ow 在词尾常读 /oʊ/", "ow at the end: snow"]], w: "b.oa.t g.oa.t c.oa.t r.oa.d s.n.ow b.ow.l s.l.ow sh.ow", s: [["A goat in a coat.", "穿外套的山羊。"], ["Snow on the road.", "路上有雪。"]], tr: "" },
      { id: "6d", t: "igh y ie", g: [["igh", "aɪ", "night", "igh 三个字母读 /aɪ/，gh 不发音", "igh says /aɪ/"], ["y", "aɪ", "fly", "单音节词尾的 y 读 /aɪ/", "y at the end of short words: fly"], ["ie", "aɪ", "pie", "ie 在词尾读 /aɪ/", "ie says /aɪ/"]], w: "n.igh.t l.igh.t h.igh f.l.y c.r.y s.k.y m.y p.ie t.ie", s: [["A light in the night.", "夜里的一盏灯。"], ["My kite is high in the sky.", "我的风筝高高地飞在天上。"]], tr: "my" },
      { id: "6e", t: "oo (long & short)", g: [["oo", "uː", "moon", "长 oo：嘴巴圆圆向前“呜——”", "Long oo: moon"], ["oo", "ʊ", "book", "短 oo：短促放松", "Short oo: book"]], w: "m.oo.n f.oo.d z.oo s.p.oo.n b.oo.k l.oo.k c.oo.k f.oo.t", s: [["Look at the moon.", "看那月亮。"], ["A good book.", "一本好书。"]], tr: "look" },
      { id: "6f", t: "ue ew", g: [["ue", "uː", "blue", "ue 读 /uː/", "ue says /uː/"], ["ew", "uː", "new", "ew 读 /uː/ 或 /juː/", "ew says /uː/"]], w: "b.l.ue g.l.ue t.r.ue n.ew f.ew g.r.ew", s: [["A new blue hat.", "一顶新的蓝帽子。"], ["The tree grew.", "树长高了。"]], tr: "" }
    ] },
    { id: 7, e: "🎡", t: "R-Vowels & Diphthongs", z: "r 控制与双元音", d: { zh: "元音后面跟 r 会变音；还有从一个音滑到另一个音的双元音", en: "Bossy r, and vowels that glide" }, lessons: [
      { id: "7a", t: "ar", g: [["ar", "ɑːɹ", "car", "张大嘴“啊”再卷舌（英式不卷舌 /ɑː/）", "Open wide, then curl: car"]], w: "c.ar s.t.ar p.ar.k f.ar.m sh.ar.k ar.m", s: [["A star in the dark.", "黑暗中的一颗星。"], ["Park the car at the farm.", "把车停在农场。"]], tr: "" },
      { id: "7b", t: "or ore", g: [["or", "ɔːɹ", "fork", "嘴巴圆圆“哦”再卷舌", "Round lips, then curl: fork"], ["ore", "ɔːɹ", "more", "ore 也读 /ɔːɹ/", "ore says /ɔːr/"]], w: "f.or.k c.or.n h.or.se m.ore s.t.ore", s: [["A horse eats corn.", "马吃玉米。"], ["More forks, please.", "请再来些叉子。"]], tr: "please" },
      { id: "7c", t: "er ir ur", g: [["er ir ur", "ɝ", "bird", "三种拼写一个音：舌头卷起，嘴巴放松（英式 /ɜː/）", "Three spellings, one sound: bird"]], w: "h.er s.i.s.t.er b.ir.d g.ir.l sh.ir.t n.ur.se t.ur.n", s: [["The girl has a bird.", "女孩有一只鸟。"], ["Turn left, sister.", "姐姐，向左转。"]], tr: "" },
      { id: "7d", t: "ou ow", g: [["ou", "aʊ", "house", "从“啊”滑到“呜”，像被踩到脚“嗷”", "Ow! that hurts: house"], ["ow", "aʊ", "cow", "ow 也可以读 /aʊ/", "ow can say /aʊ/ too"]], w: "h.ou.se m.ou.se c.l.ou.d c.ow ow.l t.ow.n d.ow.n", s: [["A mouse in the house.", "房子里有一只老鼠。"], ["The cow is down in the town.", "那头牛在镇子里。"]], tr: "" },
      { id: "7e", t: "oi oy", g: [["oi", "ɔɪ", "coin", "从“哦”滑到“衣”，oi 在词中", "oi in the middle: coin"], ["oy", "ɔɪ", "boy", "oy 在词尾", "oy at the end: boy"]], w: "c.oi.n oi.l s.oi.l b.oy t.oy j.oy", s: [["A boy with a toy.", "拿着玩具的男孩。"], ["A coin in the soil.", "土里有一枚硬币。"]], tr: "with" },
      { id: "7f", t: "air ear", g: [["air", "ɛɹ", "chair", "像“诶”再卷舌", "air: chair"], ["ear", "ɪɹ", "ear", "像“衣”再卷舌", "ear: hear"]], w: "ch.air h.air f.air ear h.ear n.ear", s: [["Sit on the chair.", "坐在椅子上。"], ["I can hear you.", "我能听见你。"]], tr: "you" }
    ] },
    { id: 8, e: "🎓", t: "Advanced Patterns", z: "进阶拼读规则", d: { zh: "软音 c/g、-le 结尾、不发音字母、加 -ed / -ing", en: "Soft c/g, -le, silent letters, -ed and -ing" }, lessons: [
      { id: "8a", t: "Soft c & g", g: [["c (e i y)", "s", "ice", "c 在 e、i、y 前读 /s/", "c before e, i, y says /s/"], ["g (e i y)", "dʒ", "giant", "g 在 e、i、y 前常读 /dʒ/", "g before e, i, y often says /j/"]], w: "i.ce f.a.ce c.i.t.y p.a.ge g.i.a.n.t g.e.m", s: [["Ice on my face.", "我脸上有冰。"], ["A giant in the city.", "城市里的巨人。"]], tr: "" },
      { id: "8b", t: "-le & y /i/", g: [["-le", "əl", "apple", "-le 读轻轻的 /əl/", "-le says /əl/: apple"], ["y", "i", "happy", "多音节词尾的 y 读 /i/", "y at the end of longer words: happy"]], w: "a.pp.le b.o.tt.le l.i.tt.le h.a.pp.y b.a.b.y f.u.nn.y", s: [["A little apple.", "一个小苹果。"], ["The baby is happy.", "宝宝很开心。"]], tr: "" },
      { id: "8c", t: "Silent letters", g: [["kn", "n", "knee", "kn 的 k 不发音", "k is silent in kn"], ["wr", "ɹ", "write", "wr 的 w 不发音", "w is silent in wr"], ["mb", "m", "lamb", "词尾 mb 的 b 不发音", "b is silent in mb"]], w: "kn.ee kn.o.t wr.i.t.e wr.o.ng l.a.mb th.u.mb", s: [["Tie a knot.", "打一个结。"], ["The lamb hurt its knee.", "小羊伤了膝盖。"]], tr: "" },
      { id: "8d", t: "-ed & -ing", g: [["-ed", "t d ɪd", "jumped", "-ed 有三种读音：jumped /t/、played /d/、wanted /ɪd/", "-ed: /t/ /d/ /ɪd/"], ["-ing", "ɪŋ", "running", "短元音 + 一个辅音，加 -ing 要双写：run → running", "Double the last letter: run → running"]], w: "j.u.m.p.ed p.l.ay.ed w.a.n.t.ed r.u.nn.ing h.o.pp.ing s.i.tt.ing", s: [["I jumped and played.", "我跳呀玩呀。"], ["The dog is running.", "小狗在跑。"]], tr: "" }
    ] }
  ],
  /* 课程里出现但不在单元词库中的词：中文 + 图片 */
  dict: {
    at: "在", cap: "帽子|🧢", get: "得到", sat: "坐", pat: "轻拍", tap: "水龙头", sap: "树液", it: "它", sit: "坐", tin: "罐头", nap: "小睡", dip: "蘸", dad: "爸爸|👨", mad: "生气的", got: "得到", top: "顶部", cot: "婴儿床", can: "能 / 罐子|🥫",
    kit: "工具包", kick: "踢|🦵", pick: "挑选", dig: "挖", hut: "小屋|🛖", run: "跑|🏃", hug: "拥抱|🤗", up: "向上|⬆️", fig: "无花果", fun: "有趣", lip: "嘴唇|👄", log: "木头|🪵", bell: "铃|🔔", doll: "娃娃|🪆", hill: "小山|⛰️",
    puff: "喷", off: "关", kiss: "亲|😘", mess: "乱", jam: "果酱|🍓", jet: "喷气机|✈️", jug: "水壶", vet: "兽医|🩺", web: "网|🕸️", wet: "湿的|💧", win: "赢|🏆", yes: "是的|👍", yum: "好吃|😋", zip: "拉链", quiz: "小测验|📝",
    man: "男人|👨", bag: "包|👜", hat: "帽子|🎩", map: "地图|🗺️", bed: "床|🛏️", hen: "母鸡|🐔", pen: "笔|🖊️", ten: "十|🔟", net: "网|🥅", leg: "腿|🦵", pin: "别针|📌", six: "六|6️⃣", bib: "围嘴", kid: "孩子|🧒",
    mop: "拖把|🧹", sock: "袜子|🧦", nut: "坚果|🥜", rug: "地毯", mud: "泥|🟫", ship: "船|🚢", shop: "商店|🏪", dish: "盘子|🍽️", shell: "贝壳|🐚", shed: "棚子", cash: "现金|💵", chin: "下巴", chip: "薯片|🍟", chick: "小鸡|🐤",
    chop: "砍|🪓", rich: "富有的|💰", much: "很多", bench: "长椅", thin: "瘦的", thick: "厚的", bath: "洗澡|🛁", moth: "飞蛾|🦋", this: "这个", that: "那个", then: "然后", them: "他们", ring: "戒指|💍", king: "国王|🤴",
    sing: "唱歌|🎤", long: "长的", song: "歌|🎵", pink: "粉色|🩷", sink: "水槽", bank: "银行|🏦", when: "什么时候|🕐", which: "哪一个", whip: "鞭子", dolphin: "海豚|🐬", graph: "图表|📊", flag: "旗子|🚩", clap: "拍手|👏",
    black: "黑色|⬛", plum: "李子", sled: "雪橇|🛷", glad: "高兴的|😊", clock: "钟|⏰", flip: "翻", crab: "螃蟹|🦀", drum: "鼓|🥁", frog: "青蛙|🐸", grin: "咧嘴笑|😁", trip: "旅行", brick: "砖|🧱", dress: "连衣裙|👗",
    stop: "停|🛑", snap: "啪", spot: "斑点", swim: "游泳|🏊", skip: "跳绳", step: "台阶", smell: "闻|👃", snack: "零食|🍿", hand: "手|✋", lamp: "台灯|💡", tent: "帐篷|⛺", milk: "牛奶|🥛", best: "最好的|🥇", jump: "跳|🤸",
    desk: "书桌", gift: "礼物|🎁", cake: "蛋糕|🎂", gate: "大门", game: "游戏|🎮", lake: "湖|🏞️", name: "名字", tape: "胶带", cape: "披风", kite: "风筝|🪁", bike: "自行车|🚲", five: "五|5️⃣", time: "时间|⏰", pine: "松树|🌲",
    ride: "骑", rose: "玫瑰|🌹", bone: "骨头|🦴", home: "家|🏠", hope: "希望", nose: "鼻子|👃", rope: "绳子|🪢", cube: "方块|🧊", tube: "管子", cute: "可爱的|🥰", June: "六月", these: "这些", Pete: "皮特",
    bee: "蜜蜂|🐝", tree: "树|🌳", feet: "脚|🦶", see: "看见|👀", sheep: "绵羊|🐑", sea: "大海|🌊", leaf: "叶子|🍃", tea: "茶|🍵", read: "读|📖", rain: "雨|🌧️", snail: "蜗牛|🐌", tail: "尾巴", train: "火车|🚆", day: "白天|☀️",
    play: "玩|🛝", tray: "托盘", say: "说|💬", boat: "小船|⛵", goat: "山羊|🐐", coat: "外套|🧥", road: "路|🛣️", snow: "雪|❄️", bowl: "碗|🥣", slow: "慢的|🐢", show: "展示", night: "夜晚|🌙", light: "灯|💡", high: "高的",
    fly: "飞|🪰", cry: "哭|😢", sky: "天空|🌤️", my: "我的", pie: "派|🥧", tie: "领带|👔", moon: "月亮|🌕", food: "食物|🍲", zoo: "动物园|🦁", spoon: "勺子|🥄", book: "书|📕", look: "看|👀", cook: "做饭|🧑‍🍳", foot: "脚|🦶",
    good: "好的|👍", blue: "蓝色|🔵", glue: "胶水", true: "真的|✅", new: "新的|🆕", few: "很少", grew: "长大", car: "汽车|🚗", star: "星星|⭐", park: "公园|🏞️", farm: "农场|🚜", shark: "鲨鱼|🦈", arm: "手臂|💪", fork: "叉子|🍴", corn: "玉米|🌽",
    horse: "马|🐴", more: "更多", store: "商店|🏬", her: "她的", sister: "姐妹|👧", bird: "鸟|🐦", girl: "女孩|👧", shirt: "衬衫|👕", nurse: "护士|🧑‍⚕️", turn: "转", house: "房子|🏠", mouse: "老鼠|🐭", cloud: "云|☁️", cow: "奶牛|🐄",
    owl: "猫头鹰|🦉", town: "小镇|🏘️", down: "向下|⬇️", coin: "硬币|🪙", oil: "油|🛢️", soil: "土壤", boy: "男孩|👦", toy: "玩具|🧸", joy: "快乐|😄", chair: "椅子|🪑", hair: "头发|💇", fair: "公平的", ear: "耳朵|👂", hear: "听见|👂",
    near: "近的", ice: "冰|🧊", face: "脸|😊", city: "城市|🏙️", page: "页|📄", giant: "巨人", gem: "宝石|💎", apple: "苹果|🍎", bottle: "瓶子|🍼", little: "小的", happy: "开心的|😄", baby: "宝宝|👶", funny: "好笑的|🤣",
    knee: "膝盖", knot: "结", write: "写|✍️", wrong: "错的|❌", lamb: "小羊|🐑", thumb: "拇指|👍", jumped: "跳了", played: "玩了", wanted: "想要", running: "跑步|🏃", hopping: "单脚跳", sitting: "坐着",
    cat: "猫|🐱", dog: "狗|🐶", pig: "猪|🐷", bus: "公交车|🚌", sun: "太阳|☀️", cup: "杯子|🥤", bug: "虫子|🐛", duck: "鸭子|🦆", fox: "狐狸|🦊", box: "盒子|📦", pot: "锅|🍲", van: "面包车|🚐", fan: "风扇|🪭", fish: "鱼|🐟",
    red: "红色|🔴", sad: "伤心的|😢", big: "大的", hot: "热的|🔥", in: "在…里", ant: "蚂蚁|🐜", insect: "昆虫|🐞", egg: "鸡蛋|🥚", octopus: "章鱼|🐙", queen: "女王|👸", whale: "鲸|🐳", phone: "电话|📱"
  }
};
