// Boss nói chuyện ở kênh Thế giới.
// - Khoảng 30 phút một lần (ngẫu nhiên 26–38 phút), một boss lên kênh Thế giới nói một câu hợp hoàn cảnh: sắp xuất hiện, đang ở đâu,
//   vừa bị ai hạ, trêu boss khác, nhắc tới người đang online, chuyện sáng / trưa / tối…
// - Người chơi gọi tên boss (hoặc nói tiếp với boss vừa lên tiếng trong 3 phút) thì boss đáp lại sau vài giây như đang gõ phím.
//   Đối đáp không giới hạn thời gian, chỉ chống spam: mỗi người 1 lần / 10 giây.
// - KHÔNG BAO GIỜ lặp lại câu đã nói: câu sinh từ nhiều mảnh ghép, mọi câu đã nói được lưu (db.data.bossChat.used) và bị loại.
// - Tuỳ chọn AI (Claude): quản trị viên nhập khoá API ở trang quản trị → boss trả lời tự nhiên hơn; lỗi / hết hạn thì tự dùng câu ghép.
const U = require('./util');
const { BOSSES } = require('../data/monsters');
const { MAPS } = require('../data/maps');

const EVERY = [26, 38];           // phút giữa hai lần boss tự lên tiếng
const FOLLOW_MS = 3 * 60000;      // sau khi boss nói 3 phút: người chơi nói gì có "boss" / trả lời trống không thì boss vừa nói đáp lại
const PLAYER_CD = 10000;          // mỗi người chơi 1 lần được boss đáp / 10 giây
const USED_MAX = 100000;          // nhớ tối đa chừng này câu đã nói (lưu dạng mã băm ngắn)
const AI_MODEL = 'claude-opus-5-5';

// ---------- tính cách từng boss ----------
// x: cách xưng; g: cách gọi người chơi; tone: giọng; alias: tên gọi tắt người chơi hay gõ
const P = {
  boss_soi: { x: 'bổn vương', g: ['lũ nhóc', 'mấy đứa', 'tụi bây'], tone: 'rough', alias: ['lang vương', 'sói', 'boss sói', 'vua sói'],
    self: ['Cả bầy sói ngoài Ngoại Ô nghe lệnh bổn vương', 'Răng nanh này cắn gãy không biết bao nhiêu thanh kiếm gỗ', 'Bổn vương chỉ là con sói già giữ cửa giang hồ'],
    want: ['thịt nướng', 'một giấc ngủ yên', 'trăng tròn'] },
  boss_truc: { x: 'ta', g: ['tiểu đệ', 'mấy cưng', 'các vị'], tone: 'sly', alias: ['thanh xà', 'rắn', 'xà tinh', 'thanh xà tinh'],
    self: ['Rừng trúc này là nhà của ta', 'Nọc của ta ngọt lắm, thử chưa', 'Ta tu luyện năm trăm năm mới hoá được hình người'],
    want: ['một chén rượu hùng hoàng… à không, ghét lắm', 'người đẹp trai ghé thăm', 'mưa rừng'] },
  boss_hoason: { x: 'lão phu', g: ['hậu bối', 'các ngươi', 'chư vị'], tone: 'lonely', alias: ['độc cô', 'cầu bại', 'độc cô cầu bại', 'đccb'],
    self: ['Lão phu cả đời chỉ mong một lần bại', 'Kiếm của lão phu không có chiêu, chỉ có ý', 'Đỉnh Hoa Sơn gió lạnh, nhưng lòng lão phu còn lạnh hơn'],
    want: ['một đối thủ xứng tầm', 'một trận thua ra trò', 'một bình trà nóng'] },
  boss_samac: { x: 'bổn hoàng', g: ['lũ kiến', 'đám lữ khách', 'các ngươi'], tone: 'proud', alias: ['hạt hoàng', 'bọ cạp', 'sa mạc', 'sa mạc hạt hoàng'],
    self: ['Cát vàng nghìn dặm đều là lãnh thổ của bổn hoàng', 'Đuôi độc của bổn hoàng chưa từng trượt', 'Dưới cồn cát kia là mộ của kẻ coi thường bổn hoàng'],
    want: ['một cơn mưa', 'bóng râm', 'lạc đà béo'] },
  boss_bang: { x: 'bổn cung', g: ['các ngươi', 'đám phàm phu', 'mấy kẻ lạ mặt'], tone: 'cold', alias: ['băng cung', 'cung chủ', 'băng cung cung chủ'],
    self: ['Băng Cung không có mùa xuân', 'Bổn cung không thích ồn ào', 'Một ánh nhìn của bổn cung đủ làm đông máu kẻ khác'],
    want: ['yên tĩnh', 'tuyết rơi', 'một người hiểu chuyện'] },
  boss_ma: { x: 'bổn tọa', g: ['lũ chính phái', 'đám ngụy quân tử', 'các ngươi'], tone: 'evil', alias: ['thiên ma', 'giáo chủ', 'ma giáo', 'thiên ma giáo chủ'],
    self: ['Thiên Ma Giáo vạn năm bất diệt', 'Chính hay tà, chẳng qua là ai thắng thì người đó nói', 'Bổn tọa thu nhận đệ tử, ai muốn đổi phe cứ nhắn'],
    want: ['thống nhất giang hồ', 'thêm vài đệ tử trung thành', 'nhìn chính phái cãi nhau'] },
  boss_conlon: { x: 'lão phu', g: ['các vị', 'hậu sinh', 'tiểu tử'], tone: 'stern', alias: ['côn lôn', 'chưởng môn', 'côn lôn chưởng môn'],
    self: ['Côn Lôn kiếm pháp truyền mười tám đời', 'Lão phu ghét nhất bọn vô lễ', 'Núi Côn Lôn cao, đạo lý còn cao hơn'],
    want: ['đệ tử chăm chỉ', 'thiên hạ thái bình', 'người biết trên biết dưới'] },
  boss_huyet: { x: 'lão tổ', g: ['lũ tiểu bối', 'đám máu tươi', 'các ngươi'], tone: 'evil', alias: ['huyết ma', 'lão tổ', 'huyết ma lão tổ'],
    self: ['Huyết Ma Công đã luyện tới tầng chín', 'Lão tổ ngửi được mùi máu từ ba dặm', 'Hồ máu dưới chân lão tổ chưa bao giờ cạn'],
    want: ['máu tươi', 'một cao thủ cấp chín mươi béo tốt', 'trăng máu'] },
  boss_cuuu: { x: 'bổn tôn', g: ['phàm nhân', 'lũ sâu kiến', 'các ngươi'], tone: 'dark', alias: ['cửu u', 'ma tôn', 'cửu u ma tôn'],
    self: ['Cửu U là nơi ánh sáng không chạm tới', 'Bổn tôn đã chết một lần, chẳng sợ chết thêm lần nữa', 'Dưới Cửu U có chín tầng, các ngươi mới thấy tầng một'],
    want: ['bóng tối vĩnh hằng', 'linh hồn cấp 120', 'kẻ dám đi hết chín tầng'] },
  boss_thienngoai: { x: 'ta', g: ['kiếm khách', 'các vị', 'hậu bối'], tone: 'calm', alias: ['kiếm thánh', 'thiên ngoại', 'thiên ngoại kiếm thánh'],
    self: ['Kiếm ở ngoài trời, người ở trong kiếm', 'Ta đã quên chiêu thức từ lâu', 'Một kiếm của ta, mây cũng phải tách đôi'],
    want: ['một thanh kiếm tốt', 'người hiểu kiếm', 'bầu trời không mây'] },
  boss_kimluan: { x: 'bổn pháp vương', g: ['thí chủ', 'các ngươi', 'chư vị'], tone: 'proud', alias: ['kim luân', 'pháp vương', 'kim luân pháp vương'],
    self: ['Ngũ luân của bổn pháp vương bay đâu đầu rơi đó', 'Long Tượng Bàn Nhã Công đã tới tầng mười', 'Hắc Phong Cốc gió to, luân bay càng xa'],
    want: ['ngôi Minh Chủ Võ Lâm', 'một đệ tử thông minh', 'năm cái luân mới'] },
  boss_vumuc: { x: 'ta', g: ['các huynh đệ', 'nghĩa sĩ', 'các vị'], tone: 'hero', alias: ['nhạc vũ mục', 'anh linh', 'vũ mục', 'nhạc phi'],
    self: ['Tinh trung báo quốc, bốn chữ khắc sau lưng ta', 'Ta chỉ thử sức người đời, không phải kẻ thù', 'Giang sơn này cần người dũng cảm'],
    want: ['người đủ dũng khí', 'non sông yên ổn', 'thấy các vị đồng lòng'] }
};
const TONE = { rough: 'thô lỗ, hoang dã, nói cộc', sly: 'lả lơi, ranh mãnh, thích trêu ghẹo', lonely: 'cô độc, trầm tư, cao ngạo kiểu cao nhân', proud: 'kiêu ngạo, tự cao', cold: 'lạnh lùng, kiệm lời, sắc sảo', evil: 'tà ác, ngạo mạn, thích dụ dỗ', stern: 'nghiêm khắc, cổ hủ, hay dạy đời', dark: 'u ám, rùng rợn, chậm rãi', calm: 'điềm tĩnh, thâm sâu, ít nói', hero: 'hào sảng, chính trực, khích lệ' };
const IDS = Object.keys(P).filter(id => BOSSES[id]);

// ---------- câu ghép ----------
// {a|b|c}: chọn ngẫu nhiên (lồng nhau được). [x]: cách xưng, [g]: cách gọi người chơi, [map], [phut], [ten], [killer], [boss2], [buoi], [self], [want]
const OPEN = ['', '', '', '', 'Hừ, ', 'Này, ', 'Ê, ', 'Haizz, ', 'Chậc, ', 'Ha ha, ', 'Nói thật nhé, ', 'Nghe đây, ', 'Ừm… ', 'Thôi được, ', 'À mà, ', 'Hehe, ', 'Ờ, ', 'Khụ khụ, '];
const TAIL = ['', '', '', '', '', '.', '!', '…', ' =))', ' :v', ', hừ.', ', nhớ đấy.', '. Đừng nói không ai báo trước.', ' ha ha.', ' chứ sao.', ' thật đấy.', ', hiểu chưa?', ' 😏', ' 🔥', ' 😤'];
const BUOI = h => h < 5 ? 'khuya' : h < 11 ? 'sáng' : h < 13 ? 'trưa' : h < 18 ? 'chiều' : h < 22 ? 'tối' : 'đêm';

const T = {
  soon: [
    '{Còn|Tầm|Khoảng} [phut] phút nữa [x] {ra|xuất hiện|tỉnh dậy} ở [map], {ai gan thì tới|đứa nào muốn chết thì xếp hàng|chuẩn bị bình máu cho đủ vào}',
    '[phut] phút nữa thôi, [map] sẽ {rung chuyển|náo loạn|ngập mùi máu}. {[g] tới sớm mà giữ chỗ|Ai tới trước chết trước}',
    '{Đang|Vừa} {mài vũ khí|khởi động gân cốt|luyện lại công phu}, [phut] phút nữa gặp [g] ở [map]',
    '{Nhắc lần cuối|Báo trước cho mà biết}: [phut] phút nữa [x] có mặt ở [map]. {Đừng tới trễ|Đừng để [x] chờ|Tới trễ thì đừng trách}',
    '{Còn|Chưa tới} [phut] phút là [x] {quay lại|trở lại|ra mặt}, lần này {đừng hòng hạ nổi [x]|[x] không nương tay nữa|[x] đã luyện thêm một chiêu mới}'
  ],
  alive: [
    '[x] đang {đứng|ngồi chờ|đi dạo} ở [map] đây, {chẳng thấy ma nào tới|vắng tanh|buồn muốn ngủ}. {[g] sợ rồi à|Giang hồ hết người rồi sao|Gan để đâu hết rồi}',
    '{Ai còn đủ máu|Đứa nào rảnh|Ai muốn đồ ngon} thì lên [map] {gặp|đấu với|nộp mạng cho} [x] {đi|nhanh lên|liền}',
    '[map] {gió to|đông vui|lạnh tanh} quá, [x] chờ [g] {nãy giờ|cả buổi|mỏi cả chân} rồi đấy',
    '{Máu|Sinh lực} của [x] còn {đầy|nguyên|chưa mẻ miếng nào}, [g] {tới hết chưa|định để [x] đứng đó tới sáng à|đâu cả rồi}',
    '{Đang ở|Ngay tại} [map], {ai tới trước|kẻ nào dám tới} [x] {tặng một chiêu|cho nếm mùi|dạy cho một bài}'
  ],
  killed: [
    '[killer] {vừa rồi|lúc nãy|mới đây} {gặp may thôi|ăn may thôi|được đồng đội gánh}, lần sau [x] {ghi tên ngươi đầu tiên|không để yên đâu|xử ngươi trước}',
    '{Vẫn nhớ mặt|Nhớ kỹ tên} [killer] {đấy|rồi nhé}. {Lần tới|Lần sau gặp lại} đừng mong [x] {nhẹ tay|nương tình|bỏ qua}',
    '{Thua|Ngã} một lần thì {sao|đã sao}, [x] {còn sống lại được|sắp quay lại rồi}. [killer] {cứ chờ đấy|đừng vội vui|tận hưởng nốt đi}',
    '{Đau|Ê ẩm} hết cả người vì [killer]{,|} {nhưng|mà} {cái tên đó [x] khắc vào xương rồi|thù này phải trả|[x] không quên đâu}'
  ],
  rival: [
    '[boss2] {dạo này|mấy hôm nay} {yếu|lười|chậm} quá, {bị đánh suốt|ai cũng hạ được|đúng là làm mất mặt giới boss}',
    '{Nghe nói|Hình như} [boss2] {khoe|bảo|tuyên bố} mạnh nhất giang hồ? {Buồn cười|Nằm mơ à|Để [x] gặp đã}',
    '{Nhắn|Gửi lời} tới [boss2]: {đừng có giành người chơi với [x]|lo giữ cái mạng mình đi|hôm nào ra đấu một trận cho biết}',
    '{So với|Đặt cạnh} [boss2] thì [x] {đỡ đòn tốt hơn nhiều|rơi đồ xịn hơn|đẹp trai hơn} {chứ|là cái chắc|ai cũng biết}'
  ],
  player: [
    '[ten] {dạo này|mấy hôm nay} {luyện chăm|cày ghê|lên cấp nhanh} {đấy|nhỉ|quá}, {nhưng|mà} {gặp [x] thì vẫn non|chưa đủ tuổi đấu với [x] đâu|cứ thử tới [map] xem}',
    '{Thấy|Để ý thấy} [ten] {online|đang treo máy|lượn lờ} {kìa|nãy giờ}. {Rảnh thì|Có gan thì} {ghé [map] chơi|qua đánh [x] một trận}',
    '{Ai quen|Có ai quen} [ten] {không|thì} {nhắn giùm|bảo giùm} [x] {chờ ở [map]|muốn so chiêu|đang để ý đấy}',
    '[ten] {ơi|à}, {đừng trốn|đừng tưởng [x] không thấy|cấp cao rồi thì} {nữa|đấy|thì tới đấu đi}'
  ],
  time: [
    '{Trời|Giờ} [buoi] rồi mà [g] {vẫn còn cày|còn treo máy|chưa đi ngủ} à? {Chăm thế|Giang hồ không ngủ thật|[x] cũng phải nể}',
    '[buoi] {nay|hôm nay} {đẹp trời|yên ả|hơi buồn} {nhỉ|quá}. {Hợp để|Rất hợp để} {đánh nhau|rơi đồ|[x] ra mặt}',
    '{Mới|Vừa} [buoi] {mà|đã} {đông người|ồn ào|nhộn nhịp} thế, [x] {thích|khoái|ưng} {cái không khí này|lắm}',
    '{Ăn|Ăn uống} [buoi] {chưa|xong chưa} [g]? {No rồi thì|Ăn xong thì} {tới gặp [x]|lên [map] vận động}'
  ],
  self: [
    '[self]. {[g] nhớ lấy|Ghi vào sổ đi|Đừng nói không ai kể}',
    '[self]{,|…} {vậy mà|thế mà} [g] {vẫn dám coi thường|cứ tưởng dễ ăn|còn đòi solo}',
    '{Nói cho mà biết|Nhắc lại|Kể nghe này}: [self]',
    '{Chỉ muốn|Bây giờ chỉ mong|Ước gì có} [want]{, thế thôi|…|. Khó vậy sao}',
    '{Hôm nay|Dạo này} [x] {hơi|khá} {buồn|chán|rảnh}, {thèm|muốn} [want] {quá|ghê}'
  ]
};

// ---------- đối đáp ----------
const R = {
  greet: [
    '{Chào|Ờ chào} [ten]. {Tới gặp [x] có chuyện gì|Nói nhanh, [x] bận|Lâu rồi mới thấy mặt}',
    '{Ừ|Ờ}, [ten] {đó à|hả}. {Hôm nay|[buoi] nay} {khoẻ không|có định tới [map] không|rảnh lắm sao}',
    '{Chào gì mà chào|Bớt khách sáo}, [ten]{,|} {muốn gì nói thẳng|định đánh hay định chơi}'
  ],
  insult: [
    '[ten] {nói hay lắm|mạnh miệng ghê|gõ phím thì giỏi}, {ra [map] mà nói trước mặt [x]|gặp ngoài đời xem còn dám không|để [x] xem tay chân có bằng miệng không}',
    '{Ồ|Ờ}, [ten] {chửi [x] à|gan đấy}. {Ghi tên vào sổ đen rồi nhé|Lần sau [x] nhắm ngươi trước|Xong rồi, ngươi xong rồi}',
    '{Gõ nhanh thế|Bình tĩnh nào} [ten], {hơi đâu mà giận|nóng thế dễ chết sớm|để dành hơi mà đánh boss}'
  ],
  challenge: [
    '{Được|Ok luôn|Chơi luôn}, [ten]. {Ra [map] đi|Hẹn ở [map]|[map], [x] chờ}{, đừng có rủ cả bang tới|. Một mình thôi nhé|, mang theo bình máu}',
    '[ten] {đòi solo [x] à|muốn đấu à}? {Cấp mấy rồi mà đòi|Về luyện thêm đi đã|Gan thì tốt, mạng thì chưa chắc}',
    '{Thách [x] á|Đánh [x] hả}? {Hay|Ha ha}, [ten] {là đứa thứ mấy hôm nay rồi|nhớ để lại tên cho [x] khắc bia|tới thì tới}'
  ],
  when: [], // điền theo dữ liệu thật (thời gian xuất hiện)
  praise: [
    '{Biết điều đấy|Nói chuẩn rồi}, [ten]. {[x] thích người thật thà|Lần sau [x] nương tay một chút|Cho ngươi đi trước một chiêu}',
    '{Khen thì khen|Nịnh cũng vô ích}, [ten]{,|} {gặp nhau [x] vẫn đánh đấy|đồ vẫn không rơi thêm đâu|nhưng nghe cũng sướng tai}',
    '{Hehe|Hừm}, [ten] {mắt nhìn người cũng được|có tương lai đấy|nói câu này [x] nhớ}'
  ],
  drop: [
    '{Đồ hả|Rơi gì á}? {Hạ được [x] rồi biết|Ai đánh nhiều nhất thì được nhiều nhất|Toàn đồ ngon cả}, [ten] {lo đánh trước đi|đừng hỏi nhiều|tới thử là biết}',
    '[ten] {chỉ mê đồ thôi|hỏi đồ trước cả hỏi mạng}{,|} {[x] mang theo cả bao đấy|đánh thắng thì nhặt|cẩn thận kẻo chết trước khi nhặt}'
  ],
  laugh: [
    '{Cười gì|Cười cái gì} [ten]? {[x] nói thật đấy|Có gì vui kể [x] nghe với|Lát nữa hết cười}',
    '{Hehe|Ha ha}, [ten] {vui ghê|cười to thế|hôm nay tâm trạng tốt nhỉ}'
  ],
  thanks: [
    '{Không cần cảm ơn|Cảm ơn gì}, [ten]. {[x] chỉ nói sự thật|Nhớ là được|Lần sau gặp vẫn đánh như thường}'
  ],
  sad: [
    '{Chết|Thua} vài lần {có sao|là chuyện thường}, [ten]. {Đứng dậy luyện tiếp|Cao thủ nào chả từng ngã|[x] cũng từng bị hạ đấy thôi}',
    '{Buồn làm gì|Đừng nản}, [ten]{,|} {mai lại tới [map] mà phục thù|luyện thêm vài cấp là ổn|[x] chờ ngươi quay lại}'
  ],
  other: [
    '{Hả|Gì cơ}? [ten] {nói gì [x] nghe không rõ|gõ lại xem|nói tiếp đi}',
    '{Ừm|Ờ}, [ten] {nói cũng có lý|nói vậy thì [x] nghe vậy|nói gì cũng được, miễn tới [map]}',
    '[ten] {nhắc [x] làm gì đấy|gọi [x] có việc gì|lại nói xấu [x] à}? {[x] nghe hết đấy|Cẩn thận cái miệng|Nói to lên}',
    '{Lắm chuyện ghê|Rảnh thế}, [ten]{,|} {có thời gian thì đi luyện công|tới [map] mà nói chuyện|[x] đang bận mài vũ khí}'
  ]
};
const INTENT = [
  ['when', /bao giờ|khi nào|mấy giờ|lúc nào|bao lâu|ra chưa|xuất hiện chưa|còn mấy phút|ở đâu|đâu rồi/],
  ['challenge', /solo|đấu|đánh|chiến|ra đây|kèo|pk|thách|hạ (mày|ông|bà|ngươi)|giết/],
  ['insult', /\b(ngu|gà|non|óc|đần|yếu|dở|phế|rác|cùi|lol|vcl|vl|dm|đm|cc|cl)\b|yếu (sinh lý|xìu)|ăn hại/],
  ['drop', /rơi|drop|đồ gì|ra đồ|nổ đồ|loot|phần thưởng/],
  ['praise', /mạnh|pro|giỏi|idol|đỉnh|bá|ngầu|đẹp|thần tượng|nể/],
  ['thanks', /cảm ơn|cám ơn|thank|thanks|tks|thks/],
  ['sad', /chết|thua|buồn|nản|chán|mất đồ|bị hạ/],
  ['greet', /^(chào|hi|hello|alo|hế lô|xin chào|yo)\b|chào (boss|lão|ông|bà|chị|anh)/],
  ['laugh', /haha|hihi|hehe|kkk|=\)\)|:v|lol|cười/]
];

const norm = s => String(s || '').toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim();
const key = s => {   // mã băm ngắn của câu đã chuẩn hoá (bỏ dấu câu, biểu tượng, hoa thường)
  const t = norm(s).replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim();
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < t.length; i++) { const ch = t.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 16777619); h2 = Math.imul(h2 ^ ch, 2246822519); }
  return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
};
const pick = a => a[Math.floor(Math.random() * a.length)];
function expand(s) {
  let guard = 0;
  while (/\{[^{}]*\}/.test(s) && guard++ < 50) s = s.replace(/\{([^{}]*)\}/g, (m, body) => pick(body.split('|')));
  return s;
}
const NAMES = c => [c.ten, c.map, c.killer, c.boss2, ...IDS.map(i => BOSSES[i].name)];
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

class BossChat {
  constructor(world) {
    this.w = world; world.bossChat = this;
    const D = world.db.data;
    this.S = D.bossChat || (D.bossChat = { used: [], last: {} });
    this.used = new Set(this.S.used || []);
    this.nextAt = Date.now() + U.randInt(3, 8) * 60000;   // vừa khởi động: vài phút sau mới nói câu đầu
    this.lastBoss = null; this.lastAt = 0;
    this.cd = new Map();   // userId -> lần được đáp gần nhất
    this.recent = [];      // câu boss vừa nói (cho AI tránh lặp ý)
    this.aiBusy = 0;
  }
  get cfg() { const c = this.w.db.data.config; return c.bossChat || (c.bossChat = { on: true, ai: false }); }
  aiKey() { return this.cfg.key || process.env.ANTHROPIC_API_KEY || ''; }

  // ----- dữ liệu thật để boss nói đúng -----
  status() { try { return this.w.features.bossStatus(); } catch (e) { return []; } }
  online() { return [...this.w.players.values()].filter(p => p.c && !(p.user && p.user.bot) && !this.w.gmOn(p, 'hide')); }
  ctx(id, toName) {
    const st = this.status().find(b => b.id === id) || {};
    const ps = this.online().filter(p => p.c.name !== toName);
    const other = IDS.filter(x => x !== id);
    const last = this.S.last[id] || {};
    return {
      x: P[id].x, g: pick(P[id].g), map: st.mapName || (MAPS[BOSSES[id].map] || {}).name || 'giang hồ', phut: st.next || 30,
      ten: toName || (ps.length ? pick(ps).c.name : 'ai đó'), killer: last.killer || 'kẻ nào đó', boss2: BOSSES[pick(other)].name,
      buoi: BUOI(new Date(Date.now() + 7 * 3600e3).getUTCHours()), self: pick(P[id].self), want: pick(P[id].want), alive: !!st.alive, next: st.next || 0,
      ps: ps.length, killedAgo: last.at ? Date.now() - last.at : Infinity
    };
  }
  fill(tpl, c) {
    let s = expand(tpl);
    for (const k of ['x', 'g', 'map', 'phut', 'ten', 'killer', 'boss2', 'buoi', 'self', 'want']) s = s.split('[' + k + ']').join(c[k]);
    return s.replace(/\s+([,.!?…])/g, '$1').replace(/\s{2,}/g, ' ').trim();
  }
  // ghép câu từ danh sách mẫu, thêm mở đầu / kết thúc, không trùng câu đã nói
  compose(id, list, c) {
    for (let i = 0; i < 120; i++) {
      const body = cap(this.fill(pick(list), c).replace(/([.!?…] )(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase()));
      if (this.used.has(key(body))) continue;   // không lặp lại cả phần thân câu (dù mở đầu / kết thúc khác)
      const first = body.split(' ')[0], proper = /\p{Lu}/u.test(first.slice(1)) || /\d/.test(first) || NAMES(c).some(n => n && body.startsWith(n)) || (body.startsWith(c.self) && /^\p{Lu}\S* \p{Lu}/u.test(c.self));   // bắt đầu bằng tên riêng: giữ hoa
      const op = pick(OPEN), tl = /[!?…]$/.test(body) ? '' : pick(TAIL);
      let s = (op && !proper ? op + body[0].toLowerCase() + body.slice(1) : op ? op + body : body) + tl;
      if (!proper && !op && Math.random() < 0.12) s = s[0].toLowerCase() + s.slice(1);   // gõ vội như người thật
      s = s.replace(/\.\.$/, '.').slice(0, 160);
      if (!this.used.has(key(s))) return { s, body };
    }
    return null;
  }
  remember(s) {
    const k = key(s);
    this.used.add(k); this.S.used.push(k);
    if (this.S.used.length > USED_MAX) { const old = this.S.used.splice(0, this.S.used.length - USED_MAX); for (const o of old) this.used.delete(o); }
    if (!this.recent.includes(s)) { this.recent.push(s); if (this.recent.length > 30) this.recent.shift(); }
    this.w.db.markDirty();
  }
  say(id, text) {
    let body = null;
    if (text && typeof text === 'object') { body = text.body; text = text.s; }
    if (!text || this.used.has(key(text))) return false;
    this.remember(text);
    if (body) this.remember(body);
    const msg = { ch: 'world', from: '👹 ' + BOSSES[id].name, text, t: Date.now(), boss: 1, lv: BOSSES[id].lv };
    this.w.io.emit('chat', msg);
    if (this.w.features.pushChatLog) this.w.features.pushChatLog(msg);
    this.lastBoss = id; this.lastAt = Date.now();
    (this.S.spoke || (this.S.spoke = {}))[id] = Date.now();
    return true;
  }

  // ----- tự lên tiếng ~30 phút / lần -----
  tick(now) {
    if (!this.cfg.on || now < this.nextAt) return;
    this.nextAt = now + U.randInt(EVERY[0], EVERY[1]) * 60000;
    if (!this.online().length) return;   // không ai online thì thôi
    const st = this.status();
    // ưu tiên boss có chuyện để nói: đang sống, sắp ra (≤ 30 phút), vừa bị hạ
    const score = id => { const b = st.find(x => x.id === id) || {}, l = this.S.last[id]; const sp = (this.S.spoke || {})[id] || 0; return Math.random() * 1.5 + (b.alive ? 1 : 0) + (b.next && b.next <= 30 ? 0.8 : 0) + (l && now - l.at < 40 * 60000 ? 0.8 : 0) - (now - sp < 3 * 3600e3 ? 2 : 0); };   // boss vừa nói trong 3 giờ: nhường boss khác
    const id = IDS.slice().sort((a, b) => score(b) - score(a))[0];
    const c = this.ctx(id);
    const topics = [];
    if (c.alive) topics.push('alive', 'alive');
    else if (c.next && c.next <= 40) topics.push('soon', 'soon');
    if (c.killedAgo < 40 * 60000) topics.push('killed', 'killed');
    if (c.ps > 1) topics.push('player');
    topics.push('rival', 'time', 'self', 'self');
    const topic = pick(topics);
    this.speak(id, topic, c, null);
  }
  async speak(id, topic, c, reply) {
    if (this.cfg.ai && this.aiKey() && this.aiBusy < 3) {
      const t = await this.aiLine(id, topic, c, reply).catch(e => { console.error('[bosschat ai]', e.message); return null; });
      if (t && this.say(id, t)) return;
    }
    const list = reply ? (topic === 'when' ? this.whenLines(c) : R[topic] || R.other) : T[topic] || T.self;
    this.say(id, this.compose(id, list, c) || this.compose(id, reply ? R.other : T.self, c));
  }
  whenLines(c) {
    if (c.alive) return ['[x] đang ở [map] {đây|ngay lúc này|chứ đâu}, [ten] {tới đi|lên mà gặp|còn hỏi gì nữa}', '{Đang sống sờ sờ|Đứng chình ình} ở [map] {đây này|kìa}, [ten] {mắt để đâu|qua mà xem}'];
    return ['{Còn|Tầm|Khoảng} [phut] phút nữa [x] {ra|xuất hiện} ở [map], [ten] {canh giờ mà tới|đừng tới trễ|chuẩn bị đi}', '[ten] {hỏi hoài|sốt ruột à}? [phut] phút nữa {gặp ở [map]|[x] có mặt ở [map]}', '{Đợi thêm|Chờ} [phut] phút, [x] {đang|còn} {ngủ trưa|mài vũ khí|ăn dở}, [ten] {ra [map] trước mà chờ|kiên nhẫn chút}'];
  }

  // ----- người chơi nói ở kênh Thế giới -----
  onChat(p, text) {
    if (!this.cfg.on || !p || !p.c || (p.user && p.user.bot)) return;
    const t = norm(text), now = Date.now();
    let id = null;
    for (const b of IDS) if (t.includes(norm(BOSSES[b].name)) || P[b].alias.some(a => new RegExp('(^|[^\\p{L}])' + a + '($|[^\\p{L}])', 'u').test(t))) { id = b; break; }
    if (!id && this.lastBoss && now - this.lastAt < FOLLOW_MS && /\bboss\b|\b(lão|mày|ông|bà|chị|ngươi|bổn|ta)\b/.test(t)) id = this.lastBoss;
    if (!id) return;
    if (now - (this.cd.get(p.userId) || 0) < PLAYER_CD) return;
    this.cd.set(p.userId, now);
    if (this.cd.size > 2000) this.cd.clear();
    const intent = (INTENT.find(([, re]) => re.test(t)) || ['other'])[0];
    const c = this.ctx(id, p.c.name);
    const delay = 2500 + Math.min(9000, 60 * text.length) + Math.random() * 3000;   // như đang đọc rồi gõ phím
    this.lastBoss = id; this.lastAt = now;
    setTimeout(() => this.speak(id, intent, c, { name: p.c.name, text }).catch(e => console.error('[bosschat]', e)), delay);
  }
  onBossKilled(mon, killerName) {
    if (!P[mon.tpl.id]) return;
    this.S.last[mon.tpl.id] = { killer: killerName || null, at: Date.now() };
    this.w.db.markDirty();
  }

  // ----- AI (Claude) -----
  client() {
    const k = this.aiKey();
    if (!this._cl || this._clKey !== k) {
      let Anthropic; try { Anthropic = require('@anthropic-ai/sdk'); } catch (e) { return null; }
      this._cl = new (Anthropic.default || Anthropic)({ apiKey: k, timeout: 20000, maxRetries: 1 }); this._clKey = k;
    }
    return this._cl;
  }
  async aiLine(id, topic, c, reply) {
    const cl = this.client(); if (!cl) return null;
    const b = BOSSES[id], per = P[id];
    const facts = [
      `Bạn là ${b.name} (cấp ${b.lv}), một boss trong game nhập vai kiếm hiệp Võ Lâm 2D. Tự xưng "${per.x}", gọi người chơi kiểu "${per.g.join('", "')}". Giọng: ${TONE[per.tone] || per.tone}.`,
      `Lý lịch: ${per.self.join('. ')}.`,
      c.alive ? `Hiện bạn đang xuất hiện ở ${c.map}.` : `Bạn sẽ xuất hiện ở ${c.map} sau khoảng ${c.next} phút nữa.`,
      this.S.last[id] && this.S.last[id].killer ? `Lần gần nhất bạn bị ${this.S.last[id].killer} hạ.` : '',
      `Bây giờ là buổi ${c.buoi} (giờ Việt Nam). Có ${c.ps} người đang online.`
    ].filter(Boolean).join('\n');
    const rules = 'Bạn đang gõ một tin ở kênh chat Thế giới của game, như người thật đang chat: tiếng Việt có dấu, tự nhiên, ngắn gọn (dưới 120 ký tự), một câu hoặc hai câu, đúng tính cách nhân vật, có thể đùa, cà khịa nhẹ, thỉnh thoảng dùng biểu cảm như =)) :v. Không chửi tục nặng, không xúc phạm ngoài đời, không nói về tiền thật, không hứa tặng đồ, không nói mình là AI hay máy, không nhắc tới quản trị viên. Không lặp lại ý hay câu chữ của các câu đã nói gần đây. Chỉ trả về đúng nội dung tin nhắn, không ngoặc kép, không tên người nói.';
    const recent = this.recent.slice(-15).map(s => '- ' + s).join('\n');
    const task = reply
      ? `Người chơi "${reply.name}" vừa nhắn ở kênh Thế giới: "${String(reply.text).slice(0, 140)}". Hãy đáp lại ${reply.name}.`
      : `Hãy tự lên tiếng một câu ở kênh Thế giới. Chủ đề gợi ý: ${{ soon: 'sắp xuất hiện', alive: 'đang chờ người tới đánh', killed: 'thù kẻ vừa hạ mình', rival: 'trêu boss ' + c.boss2, player: 'nhắc tới người chơi ' + c.ten, time: 'chuyện buổi ' + c.buoi, self: 'khoe bản thân hoặc tâm trạng' }[topic] || 'tuỳ ý'}.`;
    this.aiBusy++;
    try {
      const r = await cl.beta.messages.create({
        model: AI_MODEL, max_tokens: 2000, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
        output_config: { effort: 'low' },
        system: facts + '\n\n' + rules,
        messages: [{ role: 'user', content: (recent ? `Các câu boss đã nói gần đây (không được lặp lại):\n${recent}\n\n` : '') + task }]
      });
      if (r.stop_reason === 'refusal') return null;
      const txt = (r.content || []).filter(x => x.type === 'text').map(x => x.text).join(' ').replace(/^["'“”]+|["'“”]+$/g, '').replace(/\s+/g, ' ').trim();
      if (!txt || txt.length > 200) return null;
      return txt;
    } finally { this.aiBusy--; }
  }
  // trang quản trị
  adminView() { const c = this.cfg; return { on: !!c.on, ai: !!c.ai, hasKey: !!this.aiKey(), envKey: !!process.env.ANTHROPIC_API_KEY, used: this.used.size, nextIn: Math.max(0, Math.round((this.nextAt - Date.now()) / 60000)), sdk: (() => { try { require.resolve('@anthropic-ai/sdk'); return true; } catch (e) { return false; } })() }; }
  adminSet(b) {
    const c = this.cfg;
    if ('on' in b) c.on = !!b.on;
    if ('ai' in b) c.ai = !!b.ai;
    if (typeof b.key === 'string') c.key = b.key.trim().slice(0, 300);
    if (b.now) this.nextAt = Date.now();
    this.w.db.markDirty();
    return this.adminView();
  }
}
module.exports = { BossChat };
