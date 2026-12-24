// 传统英语教学的 48 音：12 个单元音、8 个双元音、28 个辅音。
// 中文近似读法只帮助入门，准确发音应以口型、舌位和声带状态为准。
export const PHONEMES = [
  { symbol: 'iː', category: '单元音·前元音', approx: '近似拉长的“衣”，声音要紧而清晰；仅作辅助，不能替代标准发音。', mouth: '双唇向两侧展开，嘴角略咧；舌前部抬高并靠前，舌位紧，保持较长发音，不要滑向其他元音。', word: 'see', wordPhonetic: '/siː/', meaning: '看见；明白', syllables: ['see'], similar: ['ɪ'] },
  { symbol: 'ɪ', category: '单元音·前元音', approx: '近似短促、放松的“衣”，不要读成拉长的“衣”；仅作辅助，不能替代标准发音。', mouth: '双唇微微展开并放松，舌前部抬高但比 /iː/ 稍低、稍后；发音短促，下巴和舌肌不要紧张。', word: 'sit', wordPhonetic: '/sɪt/', meaning: '坐', syllables: ['sit'], similar: ['iː', 'e'] },
  { symbol: 'e', category: '单元音·前元音', approx: '近似短促的“诶”起始音，不要拖长或滑动；仅作辅助，不能替代标准发音。', mouth: '双唇稍展开，下巴半开；舌前部位于中部偏高的位置，发音短，保持单一口型，不要读成 /eɪ/。', word: 'bed', wordPhonetic: '/bed/', meaning: '床', syllables: ['bed'], similar: ['ɪ', 'æ', 'eɪ'] },
  { symbol: 'æ', category: '单元音·前元音', approx: '介于“哎”和“啊”之间的短音，嘴巴要张大；仅作辅助，不能替代标准发音。', mouth: '双唇向两侧展开，下巴明显下落，口腔大开；舌前部压低并稍向前，发音短，不要读成 /e/ 或拉长的 /ɑː/。', word: 'bag', wordPhonetic: '/bæɡ/', meaning: '包；书包', syllables: ['bag'], similar: ['e', 'ʌ', 'ɑː'] },
  { symbol: 'ɜː', category: '单元音·中元音', approx: '近似拉长的“饿”韵母，保持放松，不带卷舌；仅作辅助，不能替代标准发音。', mouth: '双唇自然放松、不圆唇，口半开；舌位在中央、高度适中，保持较长而稳定的发音，英式发音中不要额外加 /r/。', word: 'bird', wordPhonetic: '/bɜːd/', meaning: '鸟', syllables: ['bird'], similar: ['ə', 'ɔː'] },
  { symbol: 'ə', category: '单元音·中元音', approx: '近似很轻的“呃”，短促放松，不要重读；仅作辅助，不能替代标准发音。', mouth: '双唇、下巴和舌头都保持自然放松，舌位居中；发音短而弱，常用于非重读音节，不要刻意张大嘴或拉长。', word: 'about', wordPhonetic: '/əˈbaʊt/', meaning: '关于；大约', syllables: ['a', 'bout'], similar: ['ɜː', 'ʌ'] },
  { symbol: 'ʌ', category: '单元音·中元音', approx: '近似短促的“啊”，但开口较小，声音不要拉长；仅作辅助，不能替代标准发音。', mouth: '下巴中等下落，开口比 /æ/ 和 /ɑː/ 小；舌位居中偏后、较低，双唇自然，发音短促放松。', word: 'cup', wordPhonetic: '/kʌp/', meaning: '杯子', syllables: ['cup'], similar: ['ə', 'æ', 'ɑː'] },
  { symbol: 'uː', category: '单元音·后元音', approx: '近似拉长的“乌”，双唇要收圆；仅作辅助，不能替代标准发音。', mouth: '双唇收圆并稍向前突出，舌后部抬得很高，舌头较紧；保持长而稳定的元音，不要加入 /w/ 的滑动。', word: 'too', wordPhonetic: '/tuː/', meaning: '也；太', syllables: ['too'], similar: ['ʊ'] },
  { symbol: 'ʊ', category: '单元音·后元音', approx: '近似短促、放松的“乌”，不要拖成长音；仅作辅助，不能替代标准发音。', mouth: '双唇略圆但不必前突，舌后部抬高但比 /uː/ 稍低、稍前；舌肌放松，发音短，不要读成“乌”的完整汉字音。', word: 'book', wordPhonetic: '/bʊk/', meaning: '书', syllables: ['book'], similar: ['uː', 'əʊ'] },
  { symbol: 'ɔː', category: '单元音·后元音', approx: '近似拉长的“哦”，保持圆唇，不要滑成“欧”；仅作辅助，不能替代标准发音。', mouth: '双唇明显收圆，下巴中等下落；舌后部处于中低位置，保持较长而稳定的发音，不要滑向 /ʊ/。', word: 'door', wordPhonetic: '/dɔː/', meaning: '门', syllables: ['door'], similar: ['ɒ', 'əʊ'] },
  { symbol: 'ɒ', category: '单元音·后元音', approx: '近似短促的“哦”，嘴张得比“哦”更大一些；仅作辅助，不能替代标准发音。', mouth: '采用英式发音：双唇略圆，下巴充分下落，口腔较开；舌后部放低，发音短，不要读成拉长的 /ɔː/。', word: 'hot', wordPhonetic: '/hɒt/', meaning: '热的；辣的', syllables: ['hot'], similar: ['ɔː', 'ʌ'] },
  { symbol: 'ɑː', category: '单元音·后元音', approx: '近似拉长的“啊”，口腔打开，声音饱满；仅作辅助，不能替代标准发音。', mouth: '下巴明显下落，嘴巴张大，双唇自然不圆；舌后部放低，舌位靠后，保持长音，英式发音中不要额外加 /r/。', word: 'car', wordPhonetic: '/kɑː/', meaning: '汽车', syllables: ['car'], similar: ['ʌ', 'æ'] },

  { symbol: 'eɪ', category: '双元音·合口双元音', approx: '近似“诶”，由起始口型自然滑向短“衣”；仅作辅助，不能替代标准发音。', mouth: '先摆好 /e/ 的口型，再把舌前部抬高、双唇稍展开，滑向 /ɪ/；前段清楚、后段轻短，中间不要停顿。', word: 'day', wordPhonetic: '/deɪ/', meaning: '天；白天', syllables: ['day'], similar: ['e', 'aɪ'] },
  { symbol: 'aɪ', category: '双元音·合口双元音', approx: '近似“爱”，从张大嘴自然滑向短“衣”；仅作辅助，不能替代标准发音。', mouth: '从开口较大、舌位较低的位置开始，随后下巴稍抬、舌前部升高，滑向 /ɪ/；滑动连贯，不要分成两个音节。', word: 'my', wordPhonetic: '/maɪ/', meaning: '我的', syllables: ['my'], similar: ['eɪ', 'ɔɪ'] },
  { symbol: 'ɔɪ', category: '双元音·合口双元音', approx: '近似“哦—衣”快速连读，从圆唇滑向展开唇；仅作辅助，不能替代标准发音。', mouth: '先以接近 /ɔː/ 的圆唇、后舌位开始，再抬起舌前部并展开双唇，滑向 /ɪ/；中间不停顿，结尾轻短。', word: 'boy', wordPhonetic: '/bɔɪ/', meaning: '男孩', syllables: ['boy'], similar: ['aɪ', 'ɔː'] },
  { symbol: 'əʊ', category: '双元音·合口双元音', approx: '近似“欧”，从放松的“呃”滑向圆唇“乌”；仅作辅助，不能替代标准发音。', mouth: '采用英式发音：从 /ə/ 的放松中央舌位开始，舌后部逐渐抬高，双唇由自然变为收圆，滑向 /ʊ/，动作连贯。', word: 'go', wordPhonetic: '/ɡəʊ/', meaning: '去；走', syllables: ['go'], similar: ['aʊ', 'ɔː'] },
  { symbol: 'aʊ', category: '双元音·合口双元音', approx: '近似“奥”，从张大嘴自然滑向圆唇“乌”；仅作辅助，不能替代标准发音。', mouth: '从开口较大、舌位较低的位置开始，随后抬起舌后部、收圆双唇，滑向 /ʊ/；口型变化大，但不要拆成两个音节。', word: 'now', wordPhonetic: '/naʊ/', meaning: '现在', syllables: ['now'], similar: ['əʊ', 'ɑː'] },
  { symbol: 'ɪə', category: '双元音·集中双元音', approx: '近似短“衣”向轻“呃”的滑音，不要读成两个分开的音节；仅作辅助，不能替代标准发音。', mouth: '从 /ɪ/ 的较高前舌位开始，舌头逐渐放松并向中央移动，双唇也由微展变为自然，最后落到轻短的 /ə/。', word: 'here', wordPhonetic: '/hɪə/', meaning: '这里', syllables: ['here'], similar: ['eə', 'ɪ'] },
  { symbol: 'eə', category: '双元音·集中双元音', approx: '近似“诶”的起始口型向轻“呃”滑动，不要读成两个音节；仅作辅助，不能替代标准发音。', mouth: '从 /e/ 的前舌位和半开口型开始，舌位逐渐向中央放松，最后滑到 /ə/；保持连贯，英式发音中不要额外加 /r/。', word: 'hair', wordPhonetic: '/heə/', meaning: '头发', syllables: ['hair'], similar: ['ɪə', 'ʊə', 'eɪ'] },
  { symbol: 'ʊə', category: '双元音·集中双元音', approx: '近似短“乌”向轻“呃”的滑音，不要读成两个音节；仅作辅助，不能替代标准发音。', mouth: '从 /ʊ/ 的略圆唇和较高后舌位开始，双唇逐渐放松，舌头移向中央并滑到 /ə/；采用传统英式读法，不要额外加 /r/。', word: 'tour', wordPhonetic: '/tʊə/', meaning: '旅行；参观', syllables: ['tour'], similar: ['eə', 'ʊ'] },

  { symbol: 'p', category: '清辅音·爆破音', approx: '近似“坡”的声母，去掉韵母，只保留爆破和送气；仅作辅助，不能替代标准发音。', mouth: '双唇完全闭合挡住气流，再突然打开释放；送气明显，声带不振动，词末也要轻爆破，不能在后面添加元音。', word: 'pen', wordPhonetic: '/pen/', meaning: '钢笔', syllables: ['pen'], similar: ['b', 'f'] },
  { symbol: 'b', category: '浊辅音·爆破音', approx: '可借“播”的声母找唇位，但英语发音要振动声带；仅作辅助，不能替代标准发音。', mouth: '双唇闭合挡住气流后放开，形成爆破；发音时声带振动，送气比 /p/ 弱，末尾不要在后面加“哦”等元音。', word: 'bag', wordPhonetic: '/bæɡ/', meaning: '包；书包', syllables: ['bag'], similar: ['p', 'v'] },
  { symbol: 't', category: '清辅音·爆破音', approx: '近似“特”的声母，去掉韵母，只保留爆破和送气；仅作辅助，不能替代标准发音。', mouth: '舌尖抵住上齿龈，挡住气流后迅速放开；送气清楚，声带不振动，不要咬舌，也不要在后面加元音。', word: 'ten', wordPhonetic: '/ten/', meaning: '十', syllables: ['ten'], similar: ['d', 'θ'] },
  { symbol: 'd', category: '浊辅音·爆破音', approx: '可借“得”的声母找舌位，但英语发音要振动声带；仅作辅助，不能替代标准发音。', mouth: '舌尖抵住上齿龈形成阻塞，再放开气流；声带同时振动，送气较弱，词末保持短促，不要添加元音。', word: 'dog', wordPhonetic: '/dɒɡ/', meaning: '狗', syllables: ['dog'], similar: ['t', 'ð'] },
  { symbol: 'k', category: '清辅音·爆破音', approx: '近似“科”的声母，去掉韵母，只保留爆破和送气；仅作辅助，不能替代标准发音。', mouth: '舌后部抵住软腭挡住气流，再突然释放；声带不振动，送气明显，舌尖保持低位，不要在后面加元音。', word: 'cat', wordPhonetic: '/kæt/', meaning: '猫', syllables: ['cat'], similar: ['ɡ', 'h'] },
  { symbol: 'ɡ', category: '浊辅音·爆破音', approx: '可借“哥”的声母找舌位，但英语发音要振动声带；仅作辅助，不能替代标准发音。', mouth: '舌后部抵住软腭形成阻塞，再放开气流；发音时声带振动，送气较弱，不要在末尾追加“哥”的韵母。', word: 'go', wordPhonetic: '/ɡəʊ/', meaning: '去；走', syllables: ['go'], similar: ['k', 'ŋ'] },
  { symbol: 'f', category: '清辅音·摩擦音', approx: '近似“夫”的声母，去掉韵母，只保留摩擦气流；仅作辅助，不能替代标准发音。', mouth: '上齿轻触下唇内侧，让气流从唇齿间的窄缝持续通过；声带不振动，不要双唇收圆读成 /w/。', word: 'fish', wordPhonetic: '/fɪʃ/', meaning: '鱼', syllables: ['fish'], similar: ['v', 'h'] },
  { symbol: 'v', category: '浊辅音·摩擦音', approx: '可借“夫”的咬唇动作辅助，但发音要振动声带；仅作辅助，不能替代标准发音。', mouth: '上齿轻触下唇内侧，保持窄缝并送出气流，同时振动声带；可持续发音，不要变成双唇音 /w/ 或爆破音 /b/。', word: 'van', wordPhonetic: '/væn/', meaning: '厢式货车；面包车', syllables: ['van'], similar: ['f', 'w'] },
  { symbol: 'θ', category: '清辅音·摩擦音', approx: '可借“思”的气流感辅助，但舌尖须置于齿间；仅作辅助，不能替代标准发音。', mouth: '舌尖轻放在上下齿之间或轻触上齿背，不要咬紧；气流从舌尖与牙齿间的窄缝通过，声带不振动。', word: 'three', wordPhonetic: '/θriː/', meaning: '三', syllables: ['three'], similar: ['s', 'ð', 'f'] },
  { symbol: 'ð', category: '浊辅音·摩擦音', approx: '近似振动声带的“咝”，同时让舌尖轻触齿间；仅作辅助，不能替代标准发音。', mouth: '舌尖位置与 /θ/ 相同，轻置于上下齿之间或上齿背；让气流持续摩擦并振动声带，不要读成爆破音 /d/。', word: 'this', wordPhonetic: '/ðɪs/', meaning: '这；这个', syllables: ['this'], similar: ['z', 'θ', 'd'] },
  { symbol: 's', category: '清辅音·摩擦音', approx: '近似“思”的声母，去掉韵母，只保留细长气流；仅作辅助，不能替代标准发音。', mouth: '舌尖靠近上齿龈但不抵紧，舌面形成细缝，气流从中央持续通过；声带不振动，舌尖不要伸到齿间。', word: 'sun', wordPhonetic: '/sʌn/', meaning: '太阳', syllables: ['sun'], similar: ['z', 'θ', 'ʃ'] },
  { symbol: 'z', category: '浊辅音·摩擦音', approx: '近似把“咝”拉长并振动声带；仅作辅助，不能替代标准发音。', mouth: '舌位与 /s/ 相同，舌尖靠近上齿龈，气流从细缝持续通过；同时振动声带，不要读成 /dz/ 的破擦音。', word: 'zoo', wordPhonetic: '/zuː/', meaning: '动物园', syllables: ['zoo'], similar: ['s', 'ð', 'dz'] },
  { symbol: 'ʃ', category: '清辅音·摩擦音', approx: '近似“诗”的声母，但舌位稍前、双唇略圆，并去掉韵母；仅作辅助，不能替代标准发音。', mouth: '舌尖抬向齿龈后部但不要抵住，舌面形成较宽的气流通道，双唇略圆；持续送气，声带不振动。', word: 'she', wordPhonetic: '/ʃiː/', meaning: '她', syllables: ['she'], similar: ['ʒ', 'tʃ', 's'] },
  { symbol: 'ʒ', category: '浊辅音·摩擦音', approx: '近似“日”的声母，但舌位稍前并保持持续摩擦；仅作辅助，不能替代标准发音。', mouth: '舌位和唇形接近 /ʃ/，舌尖位于齿龈后附近而不接触，双唇略圆；持续摩擦并振动声带，不要加入前面的阻塞。', word: 'beige', wordPhonetic: '/beɪʒ/', meaning: '米色；米黄色的', syllables: ['beige'], similar: ['ʃ', 'dʒ'] },
  { symbol: 'r', category: '浊辅音·近音', approx: '可借“若”的声母辅助，但舌尖不要碰上腭，双唇略圆；仅作辅助，不能替代标准发音。', mouth: '舌尖抬向上齿龈后部但保持空隙，不接触上腭，舌两侧轻贴上臼齿附近；双唇略圆，声带振动，气流持续通过。', word: 'red', wordPhonetic: '/red/', meaning: '红色；红色的', syllables: ['red'], similar: ['l', 'w'] },
  { symbol: 'h', category: '清辅音·摩擦音', approx: '近似“喝”的声母，但气流更轻，并去掉韵母；仅作辅助，不能替代标准发音。', mouth: '声门打开，让气流从喉部自然流出并产生轻摩擦；舌头提前准备随后元音的舌位，声带不振动，不要用力咳出喉音。', word: 'hat', wordPhonetic: '/hæt/', meaning: '帽子', syllables: ['hat'], similar: ['f', 'k'] },
  { symbol: 'tʃ', category: '清辅音·破擦音', approx: '近似“吃”的声母，但舌位稍前、双唇略圆，并去掉韵母；仅作辅助，不能替代标准发音。', mouth: '舌尖先抵住齿龈后部形成短暂阻塞，再迅速放开为 /ʃ/ 的摩擦；整个过程一次完成，送气明显，声带不振动。', word: 'chair', wordPhonetic: '/tʃeə/', meaning: '椅子', syllables: ['chair'], similar: ['ʃ', 'dʒ', 'tr'] },
  { symbol: 'dʒ', category: '浊辅音·破擦音', approx: '可借“知”的声母找舌位，但舌位稍前且要振动声带；仅作辅助，不能替代标准发音。', mouth: '先在齿龈后部形成与 /tʃ/ 类似的阻塞，再释放到 /ʒ/ 的摩擦位置；全程保持声带振动，不要在末尾加元音。', word: 'job', wordPhonetic: '/dʒɒb/', meaning: '工作', syllables: ['job'], similar: ['tʃ', 'ʒ', 'dr'] },
  { symbol: 'tr', category: '清辅音·破擦音', approx: '近似“特—若”快速连读，合成一次送气破擦；仅作辅助，不能替代标准发音。', mouth: '舌尖先在齿龈后部形成阻塞，再释放到 /r/ 的舌位，释放时带有明显摩擦和送气；声带不振动，不要拆成两个独立音节。', word: 'tree', wordPhonetic: '/triː/', meaning: '树', syllables: ['tree'], similar: ['tʃ', 'dr'] },
  { symbol: 'dr', category: '浊辅音·破擦音', approx: '近似“得—若”快速连读，并保持声带振动；仅作辅助，不能替代标准发音。', mouth: '舌位变化与 /tr/ 类似，先阻塞再释放到 /r/ 的位置，但发音时声带振动、送气较弱；不要分成“得”和“若”两个音节。', word: 'dress', wordPhonetic: '/dres/', meaning: '连衣裙；穿衣', syllables: ['dress'], similar: ['tr', 'dʒ'] },
  { symbol: 'ts', category: '清辅音·破擦音', approx: '近似“次”的声母，去掉韵母，只保留破擦和送气；仅作辅助，不能替代标准发音。', mouth: '舌尖先抵住上齿龈形成阻塞，再放开成 /s/ 的细缝摩擦；两个动作紧密完成，声带不振动，常见于词尾复数或第三人称形式。', word: 'cats', wordPhonetic: '/kæts/', meaning: '猫（复数）', syllables: ['cats'], similar: ['dz', 's'] },
  { symbol: 'dz', category: '浊辅音·破擦音', approx: '可借“资”的声母找舌位，但英语发音要振动声带；仅作辅助，不能替代标准发音。', mouth: '舌尖先抵住上齿龈，再释放到 /z/ 的摩擦位置；动作连贯且声带振动，不要读成单独的 /z/，也不要在后面加元音。', word: 'beds', wordPhonetic: '/bedz/', meaning: '床（复数）', syllables: ['beds'], similar: ['ts', 'z', 'dʒ'] },
  { symbol: 'm', category: '浊辅音·鼻音', approx: '近似“姆”的开头，只保留闭唇鼻音，不读出韵母；仅作辅助，不能替代标准发音。', mouth: '双唇闭合，软腭下降，让气流从鼻腔通过，同时振动声带；可以持续发音，不要张开嘴加入元音。', word: 'map', wordPhonetic: '/mæp/', meaning: '地图', syllables: ['map'], similar: ['n', 'ŋ'] },
  { symbol: 'n', category: '浊辅音·鼻音', approx: '近似“呢”的声母，只保留舌尖鼻音，不读出韵母；仅作辅助，不能替代标准发音。', mouth: '舌尖抵住上齿龈，封闭口腔中央通道；软腭下降，气流从鼻腔通过并振动声带，双唇不要闭合。', word: 'nose', wordPhonetic: '/nəʊz/', meaning: '鼻子', syllables: ['nose'], similar: ['m', 'ŋ', 'l'] },
  { symbol: 'ŋ', category: '浊辅音·鼻音', approx: '近似“昂”的尾音，只保留后鼻音，不在前面加元音；仅作辅助，不能替代标准发音。', mouth: '舌后部抵住软腭，口腔前部保持打开但气流从鼻腔通过，声带振动；在 sing 等词末尾不要额外释放一个 /ɡ/。', word: 'sing', wordPhonetic: '/sɪŋ/', meaning: '唱歌', syllables: ['sing'], similar: ['n', 'ɡ'] },
  { symbol: 'l', category: '浊辅音·舌侧音', approx: '近似“了”的声母，但舌尖要清楚抵住齿龈，不读出韵母；仅作辅助，不能替代标准发音。', mouth: '舌尖抵住上齿龈，舌头中央受阻，气流从舌头一侧或两侧通过；声带振动，保持舌尖接触，不要读成 /r/。', word: 'leg', wordPhonetic: '/leɡ/', meaning: '腿', syllables: ['leg'], similar: ['r', 'n'] },
  { symbol: 'j', category: '浊辅音·半元音', approx: '近似短促的“衣”，迅速滑向后面的元音；仅作辅助，不能替代标准发音。', mouth: '舌前部抬近硬腭但留出足够空间，避免产生摩擦；双唇展开，声带振动，迅速滑向后面的元音，不要独立读成完整的“衣”。', word: 'yes', wordPhonetic: '/jes/', meaning: '是；对', syllables: ['yes'], similar: ['w', 'iː'] },
  { symbol: 'w', category: '浊辅音·半元音', approx: '近似短促的“乌”，迅速滑向后面的元音；仅作辅助，不能替代标准发音。', mouth: '双唇收圆并稍向前突，舌后部抬近软腭，声带振动，再迅速滑向后续元音；上齿不要接触下唇，以免读成 /v/。', word: 'we', wordPhonetic: '/wiː/', meaning: '我们', syllables: ['we'], similar: ['v', 'j', 'uː'] },
]

// 示例优先选择常见词或最小对立词，便于听辨和跟读。
export const CONFUSION_PAIRS = [
  {
    key: 'iː-ɪ', symbols: ['iː', 'ɪ'],
    words: [
      { word: 'sheep', phonetic: '/ʃiːp/', meaning: '绵羊', syllables: ['sheep'] },
      { word: 'ship', phonetic: '/ʃɪp/', meaning: '船', syllables: ['ship'] },
    ],
    tip: 'sheep 的元音长而紧，ship 的元音短而松；不要只靠长短，也要调整舌位。',
  },
  {
    key: 'e-æ', symbols: ['e', 'æ'],
    words: [
      { word: 'bed', phonetic: '/bed/', meaning: '床', syllables: ['bed'] },
      { word: 'bad', phonetic: '/bæd/', meaning: '坏的；糟糕的', syllables: ['bad'] },
    ],
    tip: 'bed 开口较小、舌位较高；bad 下巴明显下落，嘴巴张得更大。',
  },
  {
    key: 'æ-ʌ', symbols: ['æ', 'ʌ'],
    words: [
      { word: 'bag', phonetic: '/bæɡ/', meaning: '包；书包', syllables: ['bag'] },
      { word: 'cup', phonetic: '/kʌp/', meaning: '杯子', syllables: ['cup'] },
    ],
    tip: 'bag 的 /æ/ 要张大嘴、舌前部压低；cup 的 /ʌ/ 开口较小、舌位靠中，发音短促放松。',
  },
  {
    key: 'ɜː-ə', symbols: ['ɜː', 'ə'],
    words: [
      { word: 'bird', phonetic: '/bɜːd/', meaning: '鸟', syllables: ['bird'] },
      { word: 'about', phonetic: '/əˈbaʊt/', meaning: '关于；大约', syllables: ['a', 'bout'] },
    ],
    tip: 'bird 的 /ɜː/ 长且重读；about 首音 /ə/ 短而轻，不要读成重读的“阿”。',
  },
  {
    key: 'ɑː-ʌ', symbols: ['ɑː', 'ʌ'],
    words: [
      { word: 'cart', phonetic: '/kɑːt/', meaning: '手推车；购物车', syllables: ['cart'] },
      { word: 'cut', phonetic: '/kʌt/', meaning: '切；割', syllables: ['cut'] },
    ],
    tip: 'cart 的 /ɑː/ 嘴张得更大、声音拉长；cut 的 /ʌ/ 短促，开口较小。',
  },
  {
    key: 'uː-ʊ', symbols: ['uː', 'ʊ'],
    words: [
      { word: 'pool', phonetic: '/puːl/', meaning: '游泳池；水塘', syllables: ['pool'] },
      { word: 'pull', phonetic: '/pʊl/', meaning: '拉；拖', syllables: ['pull'] },
    ],
    tip: 'pool 双唇更圆更紧、元音较长；pull 双唇略松、舌位稍低，发音短。',
  },
  {
    key: 'ɔː-ɒ', symbols: ['ɔː', 'ɒ'],
    words: [
      { word: 'short', phonetic: '/ʃɔːt/', meaning: '短的；矮的', syllables: ['short'] },
      { word: 'shot', phonetic: '/ʃɒt/', meaning: '射击；投篮', syllables: ['shot'] },
    ],
    tip: 'short 的 /ɔː/ 长而圆唇；shot 的 /ɒ/ 短，英式发音开口更大。',
  },
  {
    key: 'eɪ-aɪ', symbols: ['eɪ', 'aɪ'],
    words: [
      { word: 'late', phonetic: '/leɪt/', meaning: '晚的；迟到的', syllables: ['late'] },
      { word: 'light', phonetic: '/laɪt/', meaning: '灯；轻的', syllables: ['light'] },
    ],
    tip: 'late 从 /e/ 滑向 /ɪ/；light 从开口大的位置滑向 /ɪ/，注意不同的起点。',
  },
  {
    key: 'aɪ-ɔɪ', symbols: ['aɪ', 'ɔɪ'],
    words: [
      { word: 'buy', phonetic: '/baɪ/', meaning: '买', syllables: ['buy'] },
      { word: 'boy', phonetic: '/bɔɪ/', meaning: '男孩', syllables: ['boy'] },
    ],
    tip: 'buy 从开口位置开始；boy 先圆唇发接近 /ɔː/ 的音，再滑向 /ɪ/。',
  },
  {
    key: 'əʊ-aʊ', symbols: ['əʊ', 'aʊ'],
    words: [
      { word: 'no', phonetic: '/nəʊ/', meaning: '不；没有', syllables: ['no'] },
      { word: 'now', phonetic: '/naʊ/', meaning: '现在', syllables: ['now'] },
    ],
    tip: 'no 从放松的 /ə/ 滑向圆唇；now 从大开口迅速滑向圆唇，口型变化更大。',
  },
  {
    key: 'ɪə-eə', symbols: ['ɪə', 'eə'],
    words: [
      { word: 'here', phonetic: '/hɪə/', meaning: '这里', syllables: ['here'] },
      { word: 'hair', phonetic: '/heə/', meaning: '头发', syllables: ['hair'] },
    ],
    tip: 'here 从较高的 /ɪ/ 滑向 /ə/；hair 从较低的 /e/ 开始，起始开口更大。',
  },
  {
    key: 'eə-ʊə', symbols: ['eə', 'ʊə'],
    words: [
      { word: 'hair', phonetic: '/heə/', meaning: '头发', syllables: ['hair'] },
      { word: 'tour', phonetic: '/tʊə/', meaning: '旅行；参观', syllables: ['tour'] },
    ],
    tip: 'hair 起始唇形展开；tour 起始双唇略圆，随后都向放松的 /ə/ 滑动。',
  },
  {
    key: 'p-b', symbols: ['p', 'b'],
    words: [
      { word: 'pat', phonetic: '/pæt/', meaning: '轻拍', syllables: ['pat'] },
      { word: 'bat', phonetic: '/bæt/', meaning: '蝙蝠；球拍', syllables: ['bat'] },
    ],
    tip: 'pat 的 /p/ 不振动声带、送气明显；bat 的 /b/ 振动声带，注意清浊差异。',
  },
  {
    key: 't-d', symbols: ['t', 'd'],
    words: [
      { word: 'ten', phonetic: '/ten/', meaning: '十', syllables: ['ten'] },
      { word: 'den', phonetic: '/den/', meaning: '兽穴；小房间', syllables: ['den'] },
    ],
    tip: 'ten 的 /t/ 清而送气；den 的 /d/ 浊而振动声带，舌尖位置基本相同。',
  },
  {
    key: 'k-ɡ', symbols: ['k', 'ɡ'],
    words: [
      { word: 'coat', phonetic: '/kəʊt/', meaning: '外套；大衣', syllables: ['coat'] },
      { word: 'goat', phonetic: '/ɡəʊt/', meaning: '山羊', syllables: ['goat'] },
    ],
    tip: 'coat 的 /k/ 送气且不振动声带；goat 的 /ɡ/ 振动声带，舌后部都抵软腭。',
  },
  {
    key: 'f-v', symbols: ['f', 'v'],
    words: [
      { word: 'fan', phonetic: '/fæn/', meaning: '风扇；扇子', syllables: ['fan'] },
      { word: 'van', phonetic: '/væn/', meaning: '厢式货车；面包车', syllables: ['van'] },
    ],
    tip: 'fan 只有唇齿摩擦气流；van 保持同一唇位并振动声带，不要读成 /w/。',
  },
  {
    key: 'θ-s', symbols: ['θ', 's'],
    words: [
      { word: 'think', phonetic: '/θɪŋk/', meaning: '思考；认为', syllables: ['think'] },
      { word: 'sink', phonetic: '/sɪŋk/', meaning: '下沉；水槽', syllables: ['sink'] },
    ],
    tip: 'think 舌尖轻置齿间；sink 舌尖在齿龈附近，不能伸到齿间。两者都不振动声带。',
  },
  {
    key: 'ð-z', symbols: ['ð', 'z'],
    words: [
      { word: 'breathe', phonetic: '/briːð/', meaning: '呼吸', syllables: ['breathe'] },
      { word: 'breeze', phonetic: '/briːz/', meaning: '微风', syllables: ['breeze'] },
    ],
    tip: '两者都振动声带，但 breathe 末尾 /ð/ 舌尖轻置齿间，breeze 末尾 /z/ 舌尖在齿龈附近。',
  },
  {
    key: 'ʃ-tʃ', symbols: ['ʃ', 'tʃ'],
    words: [
      { word: 'ship', phonetic: '/ʃɪp/', meaning: '船', syllables: ['ship'] },
      { word: 'chip', phonetic: '/tʃɪp/', meaning: '薯片；芯片', syllables: ['chip'] },
    ],
    tip: 'ship 的 /ʃ/ 是持续摩擦；chip 的 /tʃ/ 先阻塞再放开，开头有短暂的闭塞阶段。',
  },
  {
    key: 'ʒ-dʒ', symbols: ['ʒ', 'dʒ'],
    words: [
      { word: 'beige', phonetic: '/beɪʒ/', meaning: '米色；米黄色的', syllables: ['beige'] },
      { word: 'page', phonetic: '/peɪdʒ/', meaning: '页；页面', syllables: ['page'] },
    ],
    tip: 'beige 末尾 /ʒ/ 是可持续的摩擦音；page 末尾 /dʒ/ 要先闭塞再释放，不能省略阻塞阶段。',
  },
  {
    key: 'h-f', symbols: ['h', 'f'],
    words: [
      { word: 'hill', phonetic: '/hɪl/', meaning: '小山', syllables: ['hill'] },
      { word: 'fill', phonetic: '/fɪl/', meaning: '填满；填写', syllables: ['fill'] },
    ],
    tip: 'hill 的 /h/ 来自喉部气流，牙齿不碰嘴唇；fill 的 /f/ 必须上齿轻触下唇。',
  },
  {
    key: 'r-l', symbols: ['r', 'l'],
    words: [
      { word: 'right', phonetic: '/raɪt/', meaning: '正确的；右边', syllables: ['right'] },
      { word: 'light', phonetic: '/laɪt/', meaning: '灯；轻的', syllables: ['light'] },
    ],
    tip: 'right 的 /r/ 舌尖悬空不碰上腭；light 的 /l/ 舌尖清楚抵住齿龈。',
  },
  {
    key: 'n-ŋ', symbols: ['n', 'ŋ'],
    words: [
      { word: 'thin', phonetic: '/θɪn/', meaning: '薄的；瘦的', syllables: ['thin'] },
      { word: 'thing', phonetic: '/θɪŋ/', meaning: '东西；事情', syllables: ['thing'] },
    ],
    tip: 'thin 末尾舌尖抵齿龈发 /n/；thing 末尾舌后部抵软腭发 /ŋ/，不要再加 /ɡ/。',
  },
  {
    key: 'm-n', symbols: ['m', 'n'],
    words: [
      { word: 'map', phonetic: '/mæp/', meaning: '地图', syllables: ['map'] },
      { word: 'nap', phonetic: '/næp/', meaning: '小睡；打盹', syllables: ['nap'] },
    ],
    tip: 'map 开头双唇闭合发 /m/；nap 开头舌尖抵齿龈发 /n/，两者都用鼻腔共鸣。',
  },
  {
    key: 'v-w', symbols: ['v', 'w'],
    words: [
      { word: 'vest', phonetic: '/vest/', meaning: '背心；马甲', syllables: ['vest'] },
      { word: 'west', phonetic: '/west/', meaning: '西；西方', syllables: ['west'] },
    ],
    tip: 'vest 上齿轻触下唇并发浊音；west 双唇收圆，上下齿不接触嘴唇。',
  },
  {
    key: 'j-w', symbols: ['j', 'w'],
    words: [
      { word: 'yell', phonetic: '/jel/', meaning: '叫喊；大喊', syllables: ['yell'] },
      { word: 'well', phonetic: '/wel/', meaning: '好；井', syllables: ['well'] },
    ],
    tip: 'yell 起始舌前部靠近硬腭、唇形展开；well 起始双唇收圆，再迅速滑向元音。',
  },
  {
    key: 'tr-tʃ', symbols: ['tr', 'tʃ'],
    words: [
      { word: 'train', phonetic: '/treɪn/', meaning: '火车；训练', syllables: ['train'] },
      { word: 'chain', phonetic: '/tʃeɪn/', meaning: '链子；链条', syllables: ['chain'] },
    ],
    tip: 'train 开头释放后迅速进入 /r/ 的舌位；chain 开头释放后进入 /ʃ/ 的宽缝摩擦。',
  },
  {
    key: 'dr-dʒ', symbols: ['dr', 'dʒ'],
    words: [
      { word: 'draw', phonetic: '/drɔː/', meaning: '画；拉', syllables: ['draw'] },
      { word: 'jaw', phonetic: '/dʒɔː/', meaning: '下巴；颌', syllables: ['jaw'] },
    ],
    tip: 'draw 开头释放后滑向 /r/，舌尖不接触上腭；jaw 开头释放后形成 /ʒ/ 的摩擦。',
  },
  {
    key: 'ts-dz', symbols: ['ts', 'dz'],
    words: [
      { word: 'cats', phonetic: '/kæts/', meaning: '猫（复数）', syllables: ['cats'] },
      { word: 'beds', phonetic: '/bedz/', meaning: '床（复数）', syllables: ['beds'] },
    ],
    tip: 'cats 末尾 /ts/ 不振动声带；beds 末尾 /dz/ 振动声带，二者都要一次完成破擦。',
  },
]

const phonemeMap = new Map(PHONEMES.map((item) => [item.symbol, item]))
const pairMap = new Map(CONFUSION_PAIRS.flatMap((pair) => [
  [`${pair.symbols[0]}|${pair.symbols[1]}`, pair],
  [`${pair.symbols[1]}|${pair.symbols[0]}`, pair],
]))
const pairKeyMap = new Map(CONFUSION_PAIRS.map((pair) => [pair.key, pair]))
const symbolsByLength = [...new Set(PHONEMES.map((item) => item.symbol))].sort((a, b) => b.length - a.length)

export function getPhoneme(symbol) {
  return phonemeMap.get(symbol)
}

export function getPhonemePair(a, b) {
  return pairMap.get(`${a}|${b}`)
}

export function getPhonemePairByKey(key) {
  return pairKeyMap.get(key)
}

// 按最长音标优先扫描；忽略斜杠、重音等标记，并保留首次出现顺序。
export function extractPhonemes(phonetic) {
  if (typeof phonetic !== 'string') return []

  const result = []
  const seen = new Set()
  let index = 0

  while (index < phonetic.length) {
    const symbol = symbolsByLength.find((item) => phonetic.startsWith(item, index))
    if (!symbol) {
      index += 1
      continue
    }

    if (!seen.has(symbol)) {
      seen.add(symbol)
      result.push(symbol)
    }
    index += symbol.length
  }

  return result
}
