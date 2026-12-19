// Nội dung cập nhật hiện trên bảng "Phiên bản mới" (bản mới nhất đứng đầu).
// Mỗi lần máy chủ khởi động với mã nguồn mới, người chơi đang online sẽ thấy bảng này và phải tải lại trang.
const CHANGELOG = [
  {
    date: '19/12/2026',
    items: [
      '🎁 Đền bù sự cố máy chủ tối 18–19/12 (tiến trình từ khoảng 23:30 ngày 18/12 không được lưu): nhập code DENBU1912 ở mục Gift code nhận 100 💎 – dành cho nhân vật đã Trùng Sinh ít nhất 1 lần, hạn dùng 24 giờ. Xin lỗi các đại hiệp vì sự cố!',
      '🎓 Sư đồ: Nguyên Bảo xuất sư của sư phụ chỉ tính tối đa 3 đồ đệ / tuần; đồ đệ là tài khoản phụ (cùng mạng với sư phụ hoặc bị nghi nick phụ) xuất sư thì sư phụ không nhận Nguyên Bảo. Rương, đá và Sư Đức vẫn nhận đủ.'
    ]
  },
  {
    date: '18/12/2026',
    items: [
      '⚡ Đổi phái giữ nguyên Tuyệt Kỹ Giang Hồ và Long Ấn đã lĩnh ngộ, kể cả tầng đã luyện (chỉ hoàn điểm võ học của võ công môn phái cũ).',
      '🔄 Đổi phái (Chuyển Phái Lệnh) không còn mất chức vụ môn phái: giữ nguyên điểm cống hiến và cấp bậc (Hộ Pháp, Trưởng Lão…) sang phái mới, chỉ nhiệm vụ môn phái đang làm dở bị huỷ.'
    ]
  },
  {
    date: '17/12/2026',
    items: [
      '🎯 Bảng Nhân vật ghi "(tối đa)" khi Chí mạng chạm mốc 75% – giới hạn chung của mọi nhân vật, mặc thêm đồ chí mạng cũng không vượt.',
      '⚔️ Vũ khí Thần Khí Tứ Linh được vẽ lại trên tay nhân vật cả 9 phái: Thanh Long thân lam vảy rồng, núm chuôi đầu rồng; Chu Tước thân đỏ lửa viền lửa, chuôi lông phượng; Huyền Vũ màu ngọc bích. Cái Bang đeo găng móng vuốt theo bộ.',
      '✨ Mặc đồ Thần Khí Tứ Linh trông khác hẳn: áo đổi màu theo bộ; cầm vũ khí Thanh Long có rồng xanh bay quanh người, Chu Tước có đôi cánh phượng lửa sau lưng, Huyền Vũ có mai rùa ngọc dưới chân; mặc đủ 5 món cùng bộ thì linh thú to và rực hơn.',
      '🐉 Mở bộ Thần Khí THANH LONG (bộ công: tấn công, chí mạng, bạo kích) – 5 máy quay ở Long Môn Trấn.',
      '🔥 Mở bộ Thần Khí CHU TƯỚC (bộ cân bằng: máu cao, thiêu đốt, hồi máu) – 5 máy quay ở Thành Đô Phủ.',
      '🐢 Huyền Vũ thêm Áo (Quy Giáp Bào) và Quần (Trấn Hải Khố), 2 máy quay mới ở Tương Dương. Mỗi bộ mặc đủ 5 món (vũ khí + dây chuyền + nhẫn trái + áo + quần) mở thêm 1 dòng ẩn.',
      '🎰 Tất cả máy quay: 5 💎 / lượt, tỉ lệ 1%, mỗi máy quay đủ 100 lần chắc chắn trúng.',
      '💠 Bỏ Tinh Phách ở máy quay: quay không còn ra Tinh Phách, phần quà đó chuyển thành ngân lượng và Huyền Tinh Thạch. Tinh Phách đang có (túi, Tiền Trang, Hòm Đồ) tự đổi thành 2.000 lượng mỗi viên khi đăng nhập.'
    ]
  },
  {
    date: '12/12/2026',
    items: [
      '⛰️ Hoa Sơn Luận Kiếm: sửa lỗi bảng "chờ đối thủ xác nhận" che màn hình khi trận đã bắt đầu. Giờ cả hai bấm xác nhận là bảng đóng ngay, hiện đếm ngược 5 giây giữa màn hình; hết đếm ngược mới được đánh (đánh gần hay đánh xa đều như nhau, giống Tỷ Võ).'
    ]
  },
  {
    date: '09/12/2026',
    items: [
      '🔥 Trùng sinh: mỗi lần Chết Đi Sống Lại thưởng thêm +30 điểm tiềm năng VĨNH VIỄN (không bị chia đôi ở lần sau), ngoài phần giữ 1/2 điểm như cũ. Trước đây từ Trùng Sinh 7–8 trở đi gần như không tăng thêm điểm. Ai đã trùng sinh được bù ngay 30 điểm × số lần đã trùng sinh – mở bảng Nhân vật (phím C) để cộng.'
    ]
  },
  {
    date: '08/12/2026',
    items: [
      '📱 Có app cho iPhone / iPad (file IPA): trang chủ → Tải Game → iPhone / iPad → "Tải file IPA", cài bằng Sideloadly / AltStore / eSign. Chạy toàn màn hình, màn hình không tự tắt khi đang chơi.',
      '💎 Lỗ khảm đổi theo phẩm: Truyền Kỳ 3 lỗ, Thần Binh 5 lỗ, Hoàn Mỹ 6 lỗ (được khảm 2 viên cùng loại), các phẩm khác không có lỗ. Đá đang khảm ở lỗ bị bỏ được tự tháo trả vào túi khi đăng nhập (không mất đá, không tốn phí).',
      '🤖 Thêm TỰ ĐỘNG CÂU CÁ (5 💎 / 100 lượt thả câu): tích "🤖 Tự động câu" cạnh nút câu – đứng yên cạnh mép nước sẽ tự giật cần, tự kéo cá và tự thả câu lại (tỉ lệ giữ cá thấp hơn kéo tay, cần càng khoẻ giữ càng chắc; vẫn tốn mồi, thể lực câu và độ bền cần).',
      '🌈 Phẩm mới HOÀN MỸ (trên cả Thần Binh): chữ cầu vồng nhấp nháy, ô đồ viền cầu vồng.',
      '💍 Máy Quay Thiên Cơ (phía Nam Tương Dương, 10 💎 / lượt, tỉ lệ 1%, quay đủ 100 lần chắc chắn trúng) ra Nhẫn Phải phẩm Hoàn Mỹ: cấp 1 đã đeo được, Sinh lực và Phòng thủ mạnh hơn đồ Thần Khí. Chỉ đeo ở ô Nhẫn phải.',
      '💍 Quy Giáp Giới Huyền Vũ là Nhẫn Trái – chỉ đeo ở ô Nhẫn trái. Đồ Huyền Vũ có icon mới vẽ lại.',
      '👀 Có người xem thông tin nhân vật của bạn thì bạn nhận thông báo "… đang xem thông tin của bạn". Cài đặt → Chung có tuỳ chọn ẩn trang bị với người khác.',
      '🎄 Nút Giáng Sinh thu gọn thành nhãn "🎄 Giáng Sinh ▸" dưới tên bản đồ (bấm để mở bảng quà), không còn che màn hình.',
      '🐢 Huyền Vũ Bảo Hạp: săn bộ Thần Khí Huyền Vũ – vũ khí theo phái + Hộ Tâm Liên + Quy Giáp Giới, chủ yếu tăng Sinh lực và Phòng thủ.',
      '🎰 3 Máy Quay Huyền Vũ đặt ở 3 nơi trong Tương Dương: Thần Binh (cổng Tây), Hộ Tâm Liên (phía Bắc), Quy Giáp Giới (cổng Đông). Máy nào ra đúng món của máy đó.',
      '💎 Mỗi lượt quay 5 💎 (10 lượt 50 💎), tỉ lệ trúng Thần Khí 1%. Mỗi máy có bảo hiểm riêng: quay đủ 100 lần chưa trúng thì lần thứ 100 chắc chắn trúng.',
      '🔢 Bảng quay đếm số lần đã quay, số lần trúng và số lần còn lại tới bảo hiểm; mỗi lần quay có thông báo. Trúng Thần Khí thì cả server được báo, máy rực sáng cho mọi người thấy.',
      '🎄 Dời bớt đồ trang trí Noel ở thành cho quảng trường rộng rãi, đồ trang trí không còn đè lên NPC.',
      '✨ Đeo đủ 3 món Huyền Vũ mở KÍCH ẨN theo mốc cường hoá thấp nhất: +9 / +12 / +15 – tăng Sinh lực, Phòng thủ, Giảm sát thương, Phản đòn.',
      '🎅 Áo Giáng Sinh vẽ lại: mũ Noel quả bông trắng, áo choàng đỏ viền lông trắng, khăn quàng xanh – phái nào mặc cũng được.',
      '🎲 Tẩy Linh Phù giảm giá còn 20 💎.'
    ]
  },
  {
    date: '07/12/2026',
    items: [
      '🛠 Máy chủ ổn định hơn: mạng tới cơ sở dữ liệu chập chờn không còn làm sập game.',
      '🔨 Cường hoá: ngân lượng đập đồ (và phí kế thừa) giờ như nhau ở mọi cấp trang bị, tính theo mức đồ cấp 120. Đá cần dùng và tỉ lệ thành công giữ nguyên.'
    ]
  },
  {
    date: '05/12/2026',
    items: [
      '🔥 SỰ KIỆN NẠP X2 – chỉ đêm 05/12 (tới 23:59): tài khoản đã từng nạp nhận gấp đôi Nguyên Bảo mọi lần nạp. Lần nạp đầu vẫn có x2 nạp đầu riêng.',
      '🎄 LỄ HỘI GIÁNG SINH (mở theo thông báo): giang hồ khoác áo Noel – thành trấn trang trí cây thông, nhà gỗ, chợ Noel, đèn lồng, người tuyết, tuần lộc, xe trượt tuyết; bãi luyện phủ thông tuyết; giao diện tông đỏ – xanh viền tuyết.',
      '🎁 Mỗi 30 phút Hộp Quà Giáng Sinh (3 màu) và ⛄ Người Tuyết Tinh Nghịch xuất hiện ở các bãi luyện (khu 1): đánh vỡ Hộp Quà nhận quà (hiếm có Trứng Linh Thú), hạ Người Tuyết nhận 🧦 Tất Giáng Sinh + Kẹo.',
      '🍬 Quái mọi bãi rơi Kẹo Giáng Sinh; Quà Noel mỗi ngày (thêm Tất Giáng Sinh); đổi Kẹo lấy Hộp Quà, Rương Thủ Lĩnh, Linh Thú Thạch, Trứng Linh Thú, Áo Giáng Sinh… ở nút 🎄 Giáng Sinh trên màn hình hoặc bảng Sự kiện → 🎄 Giáng Sinh.',
      '🪦 Bảng 🎉 Sự kiện có thẻ "Cổ Mộ hôm nay": xem còn lượt hay đã mất lượt, đã luyện bao nhiêu phút / 60, chỗ đang đứng có được tính giờ không, lượt được tặng và lượt mua thêm.'
    ]
  },
  {
    date: '01/12/2026',
    items: [
      '🪦 Luật gặp Cổ Mộ: chỉ tính khi đang tự luyện công (hạ quái) ở bãi luyện khu thường – đủ 60 phút trong ngày là chắc chắn gặp. Ở Khu VIP, trong thành hay lúc đang dùng Vé Treo Máy thì không tính giờ nhưng cũng không mất lượt.',
      '🔌 Đang ở trong Cổ Mộ mà mất kết nối / thoát game: vào lại game được đưa thẳng về Cổ Mộ, giữ nguyên thời gian còn lại.',
      '⏰ Bảng mời Cổ Mộ hiện 3 phút: hết giờ mà chưa bấm Vào thì mất lượt hôm đó (như bấm Bỏ qua) – nhớ để ý khi đang luyện công.'
    ]
  },
  {
    date: '30/11/2026',
    items: [
      '🪦 Cổ Mộ: bảng mời hết giờ mà chưa bấm (đang treo, không ngồi máy) không còn mất lượt – luyện thêm 10 phút sẽ gặp lại; chỉ bấm "Bỏ qua" mới mất lượt hôm đó. Lưu ý: Khu VIP là khu treo máy, không tính giờ gặp Cổ Mộ – muốn gặp Cổ Mộ hãy luyện / treo ở khu thường đủ 60 phút.',
      '👑 Khu VIP (cần Vé Treo Máy, cấm đồ sát) được +20% kinh nghiệm so với khu thường; khu thường thôi cộng thêm 20% như trước.',
      '🔴 Quà Hạng 1 Top Nạp Tuần thêm THẦN KHÍ (vũ khí) của phái mình +15, khảm đủ 3 viên đá cấp 5 (Hồng Ngọc, Tử Tinh) – dùng 7 ngày, đồ khoá không giao dịch; đá đi kèm không tháo ra được.',
      '👘 NGOẠI TRANG MỚI – 6 bộ thiết kế riêng, phái nào mặc cũng được, thay cả kiểu tóc, mũ, phụ kiện: 🥷 Ám Dạ Sát Thủ, 🎓 Trạng Nguyên Hồng Bào, 💃 Tây Vực Vũ Cơ (150 💎) · 🛡️ Kim Giáp Tướng Quân, 😈 Ma Tôn Huyết Ảnh, ❄️ Hàn Băng Tiên Tử (200 💎) – bán ở Kỳ Trân Các, cộng chỉ số khi mặc.',
      '🖼 Vật phẩm ngoại trang mới có icon chân dung riêng.'
    ]
  },
  {
    date: '29/11/2026',
    items: [
      '🪦 Cổ Mộ Bí Cảnh: luyện công / treo máy đủ 60 phút trong ngày (có hạ quái, kể cả khi dùng Vé Treo Máy) là chắc chắn gặp lối vào. Treo máy lúc tắt game vẫn được tính giờ – vào game ra bãi luyện là gặp ngay. Bảng hỏi chờ 3 phút (trước 60 giây).',
      '↩ Tháo Mã Cụ: bảng Thú Cưỡi có nút Tháo ở từng ô Mã Cụ – món tháo ra về túi đồ GIỮ NGUYÊN cấp đã nâng (và V2 nếu có), lắp lại sang thú cưỡi khác cùng loại ô được. Món đã nâng / V2 sau khi tháo là đồ khoá.',
      '👘 Bảng nhân vật: nút "Tháo ngoại trang" để mặc lại áo môn phái.'
    ]
  },
  {
    date: '27/11/2026',
    items: [
      '👘 Ngoại trang giảm giá: Bạch Y Thư Sinh 100 💎 · Hắc Long Bào, Hồng Liên Tiên Y 150 💎 · Băng Tâm Ngọc Y, Xích Hỏa Chiến Bào 200 💎 (vẫn cộng chỉ số khi mặc).',
      '🏪 Kỳ Trân Các thôi bán trang bị Hiếm (vũ khí, áo, mũ, giày, nhẫn, dây chuyền) để danh sách gọn hơn.',
      '🎫 Kỳ Trân Các bán thêm Vé Treo Máy 2 giờ (5 💎), 4 giờ (10 💎), 6 giờ (15 💎) – cộng đúng số giờ, cộng dồn với vé đang có.',
      '🍀 Bùa Phúc Lộc (20 💎 ở Kỳ Trân Các): nhân đôi tỉ lệ rơi đồ khi bạn hạ quái thường / tinh anh trong 1 giờ, cộng dồn tối đa 6 giờ (không áp dụng Boss).',
      '🎲 Tẩy Linh Phù (50 💎): quay lại tư chất (chỉ số) của thú cưng ở bảng 🐾 Thú cưng.',
      '🍖 Quái rơi Thịt Tươi: cho thú cưng ăn để lên cấp (+60 kinh nghiệm mỗi miếng), có nút "Ăn hết thịt".',
      '🎫 Vé Treo Máy loại thường đổi thành Vé Treo Máy 8 giờ: treo đúng 8 giờ (trước 6–8 giờ), giá 20 💎.',
      '🍖 Sửa lỗi Tự động không nhặt Thịt Tươi (và các vật phẩm mới ra) khi đang chơi lúc máy chủ cập nhật: giờ game tự tải lại dữ liệu, không cần F5.',
      '🏪 Server Tô Châu: hàng hoá và giá bán ở các cửa hàng NPC (Kỳ Trân Các, tiệm thuốc, thợ rèn...) giống hệt server Tương Dương.',
      '⚡ Lò luyện đá (Thợ Rèn) có nút Ghép nhanh: luyện liên tục loại đá đang chọn tới khi hết đá, không phải bấm từng lần.',
      '🐎 Mã Cụ thú cưỡi: thú cưỡi mới không còn có sẵn 4 ô Mã Cụ. Mã Cụ (Yên Ngựa, Dây Cương, Bàn Đạp, Giáp Thú / Động Cơ, Bình Xăng Con, Phuộc, Ống Pô) rơi từ Boss với tỉ lệ 20%, nhặt về bấm Lắp ở bảng Thú Cưỡi để mở ô rồi nâng cấp. Ô đã nâng từ +1 trở lên hoặc đã lắp V2 được giữ nguyên.',
      '🔴 Đua Top Tuần: Hạng 1 Top Nạp Tuần nhận thêm bộ Thần Binh Xích Viêm (5 món: khôi, giáp, khố, ngoa, thủ) dùng 7 ngày – hết hạn tự biến mất, ngọc đang khảm được trả lại túi. Danh hiệu hạng 1 các bảng giữ đúng 7 ngày kể từ lúc nhận.',
      '📢 Mỗi 30 phút toàn máy chủ được nhắc: Đua Top Nạp Tuần còn bao lâu, ai đang dẫn đầu và phần thưởng hạng 1.'
    ]
  },
  {
    date: '26/11/2026',
    items: [
      '🛠 Trang chọn máy chủ: server đang bảo trì hiện rõ "Đang bảo trì".',
      '🔄 Cập nhật máy chủ không còn làm mất Boss đang đánh: Boss theo giờ, Boss thế giới, Boss triệu hồi, Boss bang giữ nguyên máu và bảng sát thương; Nhân Đôi Kinh Nghiệm, Đua Top Săn Quái (giữ điểm), Truy Tìm Bảo Rương, Lễ Hội Hoa Đăng tiếp tục chạy sau khi tải lại.',
      '❄️ Tuyết rơi dày hơn và đọng lại: tuyết rơi càng lâu, mặt cỏ càng phủ trắng (bão tuyết phủ nhanh gấp đôi); tạnh thì tuyết tan dần.',
      '🔄 Sửa cửa sổ Giao dịch trên điện thoại: túi đồ bị che khuất, không chọn được vật phẩm.',
      '⚔️ Boss triệu hồi (Thần Binh) giảm còn 200 triệu sinh lực (trước 500 triệu); tỉ lệ rơi 1 món Thần Binh tăng lên 5%.',
      '👑 Mốc VIP giảm mạnh: VIP 1 50.000đ · VIP 2 150.000đ · VIP 3 300.000đ · VIP 4 500.000đ · VIP 5 800.000đ · VIP 6 1,2 triệu · VIP 7 2 triệu · VIP 8 3,5 triệu · VIP 9 6 triệu · VIP 10 10 triệu (trước 100 triệu). Tính theo tổng đã nạp nên nhiều người lên VIP ngay.',
      '🍀 Tăng tỉ lệ rơi đồ hiếm: Mã Cụ V2 thú cưỡi x1,5 · Long Huyết Thạch x1,6 · bí kíp Tuyệt Kỹ Giang Hồ x1,5 · Truyền Kỳ ở quái thường và Đá Hồi Sinh (~1/12.500 con, trước 1/20.000) · Thiên Tinh Thạch +33% · Trứng Linh Thú từ boss dã ngoại 15%.',
    ]
  },
  {
    date: '25/11/2026',
    items: [
      '🤖 Bỏ hẳn mã xác nhận khi treo máy: bật Tự động không còn bị hỏi mã, không còn bị đưa ra khỏi game.',
      '♻️ Người đã trùng sinh: quái thường / tinh anh chỉ trâu hơn (máu), sát thương quái đánh vào người như bình thường – không còn đánh đau hơn theo số lần trùng sinh.',
      '📱 Điện thoại: bảng điểm Đại Hội, Phó Bản, Cổ Mộ, Hoa Sơn chuyển sang cột trái, không còn che nút đánh / kỹ năng.',
      '📉 Nguyên Bảo từ hoạt động hằng ngày (áp tiêu, rương tiêu, Dạ Minh Rương, Đua Top Săn Quái) tối đa 15 / ngày và chỉ nhận từ cấp 30 (người đã trùng sinh luôn được nhận).',
      '🎁 Đố Vui thưởng 3.000 lượng (thay Nguyên Bảo). Nhiệm vụ ngày, Vòng Quay, Điểm danh (trừ ngày 7) và các mốc điểm danh không còn Nguyên Bảo – thay bằng ngân lượng / rương.',
      '🏆 Thưởng top tuần giảm Nguyên Bảo, bù thêm Rương Thủ Lĩnh và ngân lượng: Đua Top Tuần 150 / 100 / 50 (top 4–10: 15), Hoa Sơn 100 / 60 / 30, Đại Hội 60 / 40 / 20 (top 4–10: 10), Đua Top Săn Quái 15 / 10 / 5.',
      '📅 Server Tương Dương: Đua Top Tuần của TUẦN NÀY (kết thúc 0:00 Thứ 6 27/11) vẫn trao thưởng như cũ (500 / 300 / 200 Nguyên Bảo, top 4–10: 50). Mức thưởng mới áp dụng từ tuần sau.',
      '📣 Mời bạn: mốc cấp không còn Nguyên Bảo (thêm ngân lượng); bù lại khi người được mời NẠP LẦN ĐẦU, người mời nhận 10% số Nguyên Bảo của lần nạp đó (tối thiểu 10).',
      '🎫 Đang treo máy bằng Vé Treo Máy mà bị quái hạ gục: tự về thành và tắt Tự động, vé tạm dừng nên không tốn giờ. Treo hộ khi tắt game cũng vậy – bị hạ là vé dừng lại ngay.',
      '👘 Kỳ Trân Các mở bán NGOẠI TRANG – đổi màu bộ áo và CỘNG CHỈ SỐ khi mặc: Bạch Y Thư Sinh 200 💎 (Sinh lực +4%), Hắc Long Bào 500 💎 (Công +5%, Phòng thủ +3%), Hồng Liên Tiên Y 500 💎 (Sinh lực +6%, Phòng thủ +3%), Băng Tâm Ngọc Y 1.000 💎 (Phòng thủ +7%, Sinh lực +6%), Xích Hỏa Chiến Bào 1.000 💎 (Công +7%, Sinh lực +5%). Mặc / cởi ở bảng Nhân vật.',
      '♻️ Kỳ Trân Các bán Đá Hồi Sinh (2.000 💎) để Chết Đi Sống Lại từ lần thứ 2.',
      '➕ Kỳ Trân Các có thẻ mới "Thêm lượt": mua thêm lượt Áp tiêu, Khoáng Động, Cổ Mộ Bí Cảnh, trận Chọi gà đấu tập, hồi đầy thể lực câu cá. Giá tăng gấp đôi mỗi lần mua trong ngày.',
      '🍀 Đá May Mắn (50 💎): bỏ vào lò rèn khi cường hoá – tỉ lệ thành công gấp đôi (cộng thêm tối đa 15%), dùng 1 lần.',
      '📢 Loa Thế Giới (5 💎): gõ /loa nội dung – lời nhắn chạy chữ to trên đầu màn hình mọi người chơi.',
      '👑 ĐẶC QUYỀN (bấm số 💎 trên cùng → 👑 Đặc Quyền, hoặc ở Kỳ Trân Các):',
      '👑 VIP 1–10 theo tổng tiền đã nạp: giảm giá Kỳ Trân Các 1–10%, quà VIP mỗi ngày (ngân lượng, Rương Thủ Lĩnh, Thiên Tinh Thạch, Bảo Hiểm Phù), huy hiệu VIP cạnh tên ở kênh chat – VIP càng cao huy hiệu càng đẹp (phát sáng, vệt sáng, VIP 10 cầu vồng + vương miện).',
      '🎫 Thẻ Tháng (300 💎 ở Kỳ Trân Các): 30 ngày, +5% kinh nghiệm suốt thời hạn, mỗi ngày nhận 30 Nguyên Bảo + 1 Rương Thủ Lĩnh.',
      '💎 Tích Nạp tuần: nạp đủ 100 / 300 / 1.000 / 3.000 / 6.000 Nguyên Bảo trong tuần nhận quà theo mốc (rương, đá, Đá May Mắn, ngoại trang Hắc Long Bào, Băng Tâm Ngọc Y).',
      '💸 Tích Tiêu tuần: tiêu đủ 200 / 600 / 1.500 / 4.000 / 8.000 Nguyên Bảo trong tuần nhận quà theo mốc (đến ngoại trang Hồng Liên Tiên Y, Xích Hỏa Chiến Bào). Tuần làm mới 0:00 Thứ 6.',
      '🛡️ Bảo Hiểm Phù không còn rơi từ quái và không còn đổi bằng Hoa Đăng. Vẫn có ở Kỳ Trân Các, Thương Nhân Bí Ẩn, cửa hàng Sư Đức, cống hiến môn phái, Vòng Quay, điểm danh, boss bang và quà VIP / Tích Nạp / Tích Tiêu.',
      '🐾 THÚ CƯNG (LINH THÚ) CHÍNH THỨC – nút 🐾 Thú cưng trên menu: 5 loài Tiên Mộc Linh (100 💎), Cơ Quan Khuyển (150 💎), Huyền Miêu (250 💎), Hỏa Linh Tử (300 💎) bán ở Kỳ Trân Các.',
      '🐾 Thú cưng đi theo chủ, cộng thuộc tính cho chủ (sinh lực, phòng thủ, công, chí mạng tuỳ loài), tự đánh quái chủ đang đánh mỗi 2 giây và có kỹ năng riêng: hồi máu chủ, cắn choáng, phép đánh lan, nổ lửa thiêu đốt, rồng phun lửa.',
      '⭐ Nâng cấp thú cưng: lên cấp khi cùng chủ hạ quái hoặc cho ăn Linh Thú Đan; nâng tới 5 sao bằng Linh Thú Thạch (mỗi sao +15% thuộc tính, +10% sát thương). Chuồng chứa 12 con.',
      '🥚 Trứng Linh Thú: rơi từ Boss thế giới, Boss dã ngoại, Đua Top Săn Quái, Tích Nạp, đổi Hoa Đăng. Ấp ra loài ngẫu nhiên, 15% ra phẩm chất HIẾM (chỉ số x1,35, có hào quang). Mua ở Kỳ Trân Các là phẩm chất Thường.',
      '🐉 Hồng Long Ấu Thú (bản thử nghiệm) nay là thú cưng chính thức: vào túi đồ → Sử dụng để thu nhận vào bảng Thú cưng.',
      '🎞️ Tiên Mộc Linh, Cơ Quan Khuyển và Hỏa Linh Tử có bộ chuyển động mới nhiều khung hình: đứng, bay / đi, chạy, ngồi nghỉ, tấn công, kỹ năng (Hỏa Linh Tử bắn cầu lửa, kỹ năng phun trào núi lửa).',
      '🌟 TIẾN HOÁ THÚ CƯNG: Tiên Mộc Linh đạt cấp 40 + 3 sao thì tiến hoá (20 Linh Thú Thạch + 500.000 lượng) thành Mộc Linh Hộ Vệ – hình mới cầm giáo, mang khiên; thuộc tính mạnh hơn (thêm phòng thủ), đánh thường x1,3, kỹ năng hồi 9% sinh lực. Giữ nguyên cấp, sao, phẩm chất.',
      '↔️ Thú cưng đứng yên giờ quay cùng hướng với chủ; khi di chuyển / tấn công quay theo hướng đi / hướng mục tiêu.',
      '🐾 Thú cưng thu nhỏ lại cho cân đối với nhân vật; sửa hình thú cưng bị khuyết / lủng chỗ (Mộc Linh Hộ Vệ, Cơ Quan Khuyển, Tiên Mộc Linh, Hỏa Linh Tử).',
      '💎 BỎ NGUYÊN BẢO KHOÁ: chỉ còn 1 loại Nguyên Bảo. Nguyên Bảo Khoá đang có được cộng hết vào Nguyên Bảo khi vào game. Mọi thưởng Nguyên Bảo trong game là Nguyên Bảo thường, mua được mọi món ở Kỳ Trân Các (thú cưng, thú cưỡi, ngoại trang, Đá Hồi Sinh…). Tích Tiêu tính mọi Nguyên Bảo đã tiêu.',
      '🎲 TƯ CHẤT THÚ CƯNG: mỗi con thú cưng có chỉ số ngẫu nhiên riêng cho từng thuộc tính và sát thương – mua ở Kỳ Trân Các 85–110%, nở từ Trứng Linh Thú 90–125% (trứng dễ ra con xịn hơn). Xem trong bảng 🐾 Thú cưng. Thú cưng đang có giữ nguyên 100%.',
      '💰 Hồng Long Ấu Thú thêm kỹ năng bị động Long Châu Hút Bảo: tự hút ngân lượng rơi quanh chủ (tầm 220, +20 mỗi sao).',
      '🐉 Hồng Long Ấu Thú là thú cưng SIÊU HIẾM: không còn bán ở Kỳ Trân Các, chỉ nở từ Trứng Linh Thú với tỉ lệ khoảng 1%. Ai đã có vẫn giữ nguyên.',
      '🐎 THÚ CƯỠI CÓ THUỘC TÍNH RIÊNG (có hiệu lực khi chọn thú, không cần cưỡi; +10% mỗi 10 cấp thú): Ngựa Nâu nhặt ngân lượng +8% · Bạch Mã né tránh +3% · Ô Truy Hắc Mã sát thương bạo kích +10% · Kim Ngưu phòng thủ +6% · Kim Quy giảm sát thương nhận 5% · Bạch Hổ Vương hút máu 3% · Hỏa Kỳ Lân kháng khống chế +12% · Thanh Long công +8% · Phượng Hoàng sinh lực +10% · Xe Máy Phân Khối Lớn giảm hồi chiêu 10%.'
    ]
  },
  {
    date: '17/11/2026',
    items: [
      '⚔️ TRANG BỊ BẬC MỚI: Thái Cổ (cấp 100), Hồng Hoang (cấp 110), Vô Thượng (cấp 120) cho mọi ô trang bị và vũ khí 9 môn phái, đủ 4 phẩm chất Thường / Hiếm / VIP / Truyền Kỳ, kèm Rương Thủ Lĩnh bậc mới và áo choàng 3 màu mới. Quái / boss cấp 100+ rơi đồ bậc mới; đồ Vô Thượng (cấp 120) rơi từ quái / boss cấp 115 trở lên.',
      '⚔️ HUYẾT CHIẾN (nút ⚔️ Huyết Chiến trên menu): bị người khác hạ lúc đang Luyện công thì kẻ đó vào danh sách KẺ THÙ – bạn đánh được kẻ thù ở mọi bãi luyện công mà không cần bật cờ PK, hạ lại được là BÁO THÙ (không tính tội, thêm điểm). Xem được kẻ thù đang online ở đâu.',
      '🩸 Điểm Huyết Chiến: hạ người chơi ngang tầm (từ cấp 30, lực chiến đối thủ ≥ 70% của bạn) được điểm đổi Huyền / Thiên Tinh Thạch, Mã Cụ Tinh Hoa, Rương Thủ Lĩnh, Bảo Hiểm Phù, Lệnh Bài Xoá Tội. Thêm bảng TOP ĐỒ SÁT vào Đua Top Tuần – hạng 1 nhận danh hiệu 【Huyết Sát Vô Địch】.',
      '💰 TRUY NÃ: treo thưởng ngân lượng lên đầu bất kỳ ai (tối thiểu 100.000 lượng, phí 10%), ai hạ được người đó nhận toàn bộ. 72 giờ không ai hạ được thì hoàn tiền.',
      '🌙 GIỜ HỖN CHIẾN 21:00–21:30 mỗi tối: mọi bãi luyện công PK tự do cho người từ cấp 30, không tính tội, Điểm Huyết Chiến x2. Khu VIP vẫn an toàn.',
      '🔥 Boss chỉ xuất hiện ở các khu đang mở; khi quản trị viên đóng khu, boss ở khu đó tự chuyển sang khu đang mở.',
      '🔴 Thần Binh và Thần Khí được nâng chỉ số theo bậc cao nhất mới – vẫn mạnh hơn đồ Truyền Kỳ cấp 120 ở mọi chỉ số (công, thủ, sinh lực, chí mạng).'
    ]
  },
  {
    date: '15/11/2026',
    items: [
      '🐎 Nâng Mã Cụ thú cưỡi nay dùng Thiên Tinh Thạch (đá vàng) thay cho ngọc khảm: +1–5 cần 1 viên, +6–10 cần 2, +11–12 cần 3, +13–15 cần 4, Mã Cụ V2 +16–20 cần 6. Vẫn cần Mã Cụ Tinh Hoa và ngân lượng như cũ.',
      '🪦 Cổ Mộ Bí Cảnh: quái nay theo đúng cấp nhân vật (trước theo bãi đang luyện).',
      '♻️ Người đã trùng sinh đánh Boss như bình thường: Boss không còn trâu hơn / đánh đau hơn theo số lần trùng sinh. Chỉ quái thường và quái tinh anh mới mạnh lên với người trùng sinh.'
    ]
  },
  {
    date: '14/11/2026',
    items: [
      '🪦 CỔ MỘ BÍ CẢNH: đang luyện công ở bãi quái, mỗi ngày bạn sẽ bất ngờ phát hiện lối vào Cổ Mộ đúng 1 lần – bảng hỏi hiện 60 giây, bấm Vào để bước vào Cổ Mộ riêng của mình. Quái trong Cổ Mộ là bản yếu của quái bãi đang luyện nhưng cho kinh nghiệm ×2,5, và CON NÀO CŨNG RƠI NGÂN LƯỢNG – mỗi đống bằng 5 lần mức gốc của quái. Cổ Mộ chỉ mở 30 phút, hết giờ tự đưa về đúng chỗ đang luyện. Người đang treo máy bằng Vé Treo Máy (VIP) sẽ không gặp Cổ Mộ.'
    ]
  },
  {
    date: '13/11/2026',
    items: [
      '🐎 MÃ CỤ THÚ CƯỠI: mỗi thú cưỡi có 4 ô nâng cấp riêng – thú: Yên Ngựa, Dây Cương, Bàn Đạp, Giáp Thú; xe máy: Động Cơ, Bình Xăng Con, Phuộc, Ống Pô. Nâng +1 đến +15 như đập đồ (cần Mã Cụ Tinh Hoa, ngọc khảm và ngân lượng; từ +10 thất bại rớt 1 cấp, có Bảo Hiểm Phù thì giữ nguyên). Chỉ số Mã Cụ cộng thẳng vào lực chiến khi chọn thú cưỡi đó. Mở bảng Thú Cưỡi để nâng.',
      '🔥 MÃ CỤ V2 (Thần Phẩm): 8 món cực hiếm chỉ rơi từ Boss (Boss Thế Giới ~1%, Boss phó bản ~0,15%, Boss dã ngoại ~0,1%) – Kim Long Bảo Yên, Huyết Ngọc Thần Cương, Phi Vân Bảo Đạp, Huyền Thiết Long Giáp; xe máy: Động Cơ Tăng Áp, Bình Xăng Con Độ Đua, Phuộc Nhún Thần Tốc, Ống Pô Titan. Lắp vào ô Mã Cụ: GIỮ NGUYÊN cấp đã nâng, chỉ số ×1,6 cộng thêm phần gốc, nâng tiếp tới +20. Rơi xuống đất, người gây sát thương cao nhất được ưu tiên nhặt 30 giây.',
      '🏮 Lễ Hội Hoa Đăng: Bảo Hiểm Phù chỉ đổi được 1 lần / tuần, Song Bội KN x2 đổi tối đa 10 lần / tuần (tuần tính từ 00:00 Thứ 2). Các quà khác vẫn 10 lần / ngày.',
      '🔨 RÃ ĐỒ TRUYỀN KỲ: rã trang bị Truyền Kỳ trong túi thành Mã Cụ Tinh Hoa (đồ cấp 90 = 10 Tinh Hoa, cộng thêm ½ cấp cường hoá); ngọc đang khảm được trả lại.'
    ]
  },
  {
    date: '12/11/2026',
    items: [
      '💎 Đá Hồi Sinh (trùng sinh) hiếm hơn: quái rơi ~1/20.000 con (trước ~1/5.000).',
      '🏆 Đua Top Tuần công bằng hơn: từ tuần bắt đầu 13/11, Top Cấp Độ và Top Lực Chiến xếp theo phần TĂNG THÊM trong tuần (so với mốc đầu tuần) – người mới, người cày chăm vẫn có cơ hội thắng.'
    ]
  },
  {
    date: '11/11/2026',
    items: [
      '🏍️ Mở bán Xe Máy Phân Khối Lớn ở Kỳ Trân Các: 8.000 Nguyên Bảo (ngang Thanh Long), +55% tốc độ.',
      '🔓 Bỏ chặn tạo tài khoản theo thiết bị (nhận diện máy hay nhầm khi dùng chung mạng / cùng đời máy). Game chỉ cảnh báo cho quản trị viên, không tự chặn.',
      '🏮 Lễ Hội Hoa Đăng: mỗi món quà đổi được tối đa 10 lần / ngày (trước 1 lần).',
      '🔒 Quà đổi từ Hoa Đăng (Song Bội KN x2, rương, đá, bùa, bí kíp…) và Hoa Đăng nhặt được giờ là đồ khoá: dùng được nhưng không giao dịch / bán chợ. Hoa Đăng có từ trước (trong túi, Tiền Trang, Hòm Đồ) cũng đã chuyển thành đồ khoá; Hoa Đăng đang bày bán ở chợ được gỡ về Hòm Đồ của người bán.',
      '🐴 Ô Truy Hắc Mã đổi hình mới: chiến mã mặc giáp, đứng yên thở phập phồng, phi nước đại 8 khung ở cả 4 hướng.'
    ]
  },
  {
    date: '10/11/2026',
    items: [
      '🎫 Vé Treo Máy chỉ trừ giờ khi đang BẬT Tự động (kể cả khi máy chủ treo hộ lúc thoát game). Tắt Tự động thì vé tạm dừng (nút hiện ⏸), Khu VIP vẫn vào được.',
      '🎣 Câu cá không còn hỏi mã xác nhận.',
      '🗺️ Quản trị viên có thể đóng / mở từng khu bản đồ luyện công; người đang ở khu bị đóng được tự động chuyển sang khu đang mở.',
      '🏯 Server hiện tại đổi tên thành server Tương Dương. Thêm server mới Tô Châu (tài khoản, nhân vật riêng) – chọn server ngay ở màn đăng nhập. Tô Châu sẽ mở cửa theo thông báo.',
      '🌐 Trang chọn server mới (volam2d.com/server): Tương Dương ở trên, Tô Châu ở dưới, nền động có các bóng võ sĩ luyện công. Nút Chơi ngay ở trang chủ dẫn vào trang này; đổi server ở màn đăng nhập.',
      '✨ Chọn server có hiệu ứng chuyển cảnh (vòng neon, máy quay lao về chân trời, các võ sĩ ôm quyền chào). Điện thoại: chạm màn hình để xoay ngang toàn màn hình.',
      '🏍️ Thú cưỡi mới: Xe Máy Phân Khối Lớn (+55% tốc độ) – đứng yên nổ máy phụt khói, chạy tung bụi, đèn pha sáng phía trước. Sắp mở bán ở Kỳ Trân Các.',
      '🌫️ Xe máy: vẽ lại bụi đường và khói pô ngay trong hình xe (pixel art, cuộn theo từng khung): chạy tung vệt bụi dài phía sau, đứng yên nổ máy phụt khói.',
      '💠 Giao diện mới Neon Huyền Cơ cho mọi server: bình Sinh lực / Nội lực dạng chất lỏng phát sáng, bảng – popup – nút – bản đồ phong cách neon tương lai.',
      '⚡ Giao diện Neon nhẹ hơn: mở túi đồ / các bảng không còn tụt FPS.',
      '🏍️ Cưỡi xe máy: dáng lái riêng cho từng phái – người đổ về trước, hai tay nắm ghi-đông, tay áo đúng màu áo của phái và cấp áo (binh khí tạm cất khi lái).',
      '🎛️ Cài đặt → Đồ họa → Kiểu giao diện: chọn Neon Huyền Cơ hoặc Cổ điển (giao diện cũ).',
      '👘 (Thử nghiệm) Ngoại trang: Bạch Y Thư Sinh, Hắc Long Bào, Hồng Liên Tiên Y, Băng Tâm Ngọc Y, Xích Hỏa Chiến Bào – đổi màu bộ áo theo kiểu áo của phái, mặc / cởi ở bảng Nhân vật.'
    ]
  },
  {
    date: '09/11/2026',
    items: [
      '🎁 Quà nạp đầu: lần nạp đầu tiên (bất kỳ mệnh giá) tặng 100 Rương Thủ Lĩnh + 10 Ngọc khảm cấp 5 (đồ khoá). Ai đã nạp trước đó cũng được gửi bù vào Hòm Đồ.',
      '🎥 Danh hiệu 【Streamer】 có hiệu ứng riêng (màn hình máy tính + bàn phím, chấm LIVE) do quản trị viên cấp; Streamer không vào bảng xếp hạng.',
      '🎁 Rương Thủ Lĩnh: Truyền Kỳ 7%.',
      '🌟 Quái thường và quái tinh anh lại có cơ hội nhỏ rơi Truyền Kỳ.',
      '💀 Người đã trùng sinh: quái trâu hơn và đánh đau hơn theo số lần trùng sinh (mỗi lần: quái chịu đòn +60%, sát thương quái +35%).',
      '🔥 CHẾT ĐI SỐNG LẠI (trùng sinh) tại NPC Thạch Lão Nhân ở Lan Châu Thành: đạt cấp 120 được hỏi trùng sinh (để sau thì vào bảng Nhân vật, có nút tự đi tới NPC). Phải cởi hết trang bị (có nút cởi & cất đồ tự động), lần đầu miễn phí, từ lần 2 cần 1 Đá Hồi Sinh (quái rơi ~1/5000). Về cấp 1, giữ 1/2 điểm tiềm năng và toàn bộ võ công; bảng xếp hạng cấp độ xếp người trùng sinh lên trên, có dòng "Trùng sinh N". Kèm phim hài hơn 1 phút: đại hiệp dẹp loạn Tương Dương rồi… vấp đá mất trí nhớ.',
      '🐉 Thanh Long vẽ lại theo bộ hình mới: rồng xanh cánh đỏ có yên, đủ 4 hướng; đứng yên thì đáp đất, khép cánh và thở, di chuyển thì vỗ cánh bay.',
      '🎓 Sư đồ: người chơi dùng chung mạng / wifi (cùng nhà, quán net) giờ bái sư được với nhau – chỉ còn chặn 2 tài khoản trên cùng một thiết bị.',
      '🤖 Tự động đánh giờ dùng cả Tuyệt Kỹ Giang Hồ (cùng Long Ấn) khi hồi chiêu xong.'
    ]
  },
  {
    date: '06/11/2026',
    items: [
      '💎 Nguyên Bảo từ hoạt động chỉ 5–10 mỗi lần (áp tiêu 10, Vòng Quay, điểm danh…; quà top sự kiện giữ nguyên), tối đa 50 / ngày từ hoạt động hằng ngày. Boss, phó bản, Bảo Rương, thưởng đạt cấp 10 và chương cuối cốt truyện không còn Nguyên Bảo.',
      '💠 Đá cường hoá và ngọc khảm cấp 4–5 hiếm hơn; ghép ngọc lên cấp 4 / 5 còn 50% / 30%.',
      '🔨 Phí ngân lượng cường hoá, khảm / tháo / nâng cấp ngọc tăng khoảng 30%.',
      '🎁 Rương Thủ Lĩnh theo cấp Boss (Sơ Cấp → Chí Tôn): rương bậc nào ra trang bị bậc đó, Truyền Kỳ 3%. Boss cấp càng cao rơi càng nhiều rương (boss dã ngoại 1–4 rương). Quái thường / tinh anh không còn rơi Rương Thủ Lĩnh.',
      '🌟 Trang bị Truyền Kỳ chỉ còn ra từ Boss (và Rương Thủ Lĩnh): quái thường, quái tinh anh, Rương Bí Ẩn không ra Truyền Kỳ nữa.',
      '⚔️ Tống Kim: đánh quái ít điểm hơn (tối đa 80 điểm / trận), hạ người chơi phe địch là cách kiếm điểm chính.',
      '💬 Khoe đồ lên chat: chọn món đồ → "💬 Khoe lên chat"; người khác bấm vào tên đồ để xem chỉ số.',
      '🥋 Nhiệm vụ ngày PK: thắng 1 trận Tỷ Võ cũng hoàn thành.',
      '🛡️ Mỗi thiết bị tạo tối đa 5 tài khoản; giao dịch / Chợ Phiên cần cấp 30.',
      '👑 Khu VIP: quái chỉ gây 50% sát thương.'
    ]
  },
  {
    date: '05/11/2026',
    items: [
      '🎉 Khai mở máy chủ 19:00 – có đồng hồ đếm ngược trên trang chủ.',
      '🛠 Sửa lỗi người chơi bị chặn nhầm "IP đã có đủ 3 tài khoản".',
      '🏮 Đổi Hoa Đăng: bỏ đổi Nguyên Bảo, mỗi món 1 lần / ngày, Bí Kíp Long Ấn cần 5.000 Hoa Đăng.',
      '❓ Đố Vui: tối đa 5 câu có thưởng / ngày.',
      '🏯 Lập bang hội cần 50 Nguyên Bảo.',
      '🐯 Sửa lỗi quái đang bị đánh bỏ chạy về và hồi đầy máu.'
    ]
  },
  {
    date: '04/11/2026',
    items: [
      '🧪 Bình máu / nội lực hồi chiêu 1 giây (PK vẫn 10 giây).',
      '🐺 Quái chỉ đuổi một đoạn gần; tự động đánh luyện tiếp ở chỗ vừa dừng.',
      '🔨 Cường hoá từ +11 cần thêm Huyền Tinh Thạch.',
      '🛒 Cướp tiêu tối đa 3 lần / ngày.',
      '🏯 Chế độ đồ hoạ 2.5D (Cài đặt → Đồ họa → Góc nhìn).',
      '🏯 Trang chủ mới volam2d.com, app Android (3 tài khoản) và app máy tính.',
      '🎬 Đoạn phim mở đầu chỉ phát nhạc riêng, nghe rõ lời dẫn.',
      '🤖 Mã xác nhận treo máy: đang ẩn tab có 60 giây để quay lại nhập.'
    ]
  },
  {
    date: '03/11/2026',
    items: [
      '🐓 Chọi gà ở Trường Gà Tương Dương; gà thả rông trong thành.',
      '🎣 Câu cá nâng cấp: 16 loại cá (có cá sấu, cá mập), minigame kéo cá, bảng Thánh Câu.',
      '❓ Đố Vui hơn 2000 câu hỏi.',
      '🏆 Đua Top Tuần 4 bảng, hạng 1 nhận danh hiệu riêng 7 ngày.',
      '🏯 Công Thành Chiến (20:30 thứ Sáu), Boss bang, nhiệm vụ bang, hoạt động môn phái mới.',
      '🎓 Sư đồ; 🗓️ điểm danh 7 ngày; 🌙 ngày đêm theo giờ thật, quái đêm và Thương Nhân Bí Ẩn.',
      '📜 Tàng Bảo Đồ: mảnh từ Boss bang, ghép 4 mảnh, giải đố tìm kho báu.',
      '🔥 Lò Luyện Đá và Đe Cường Hoá mới ở Thợ Rèn.',
      '💰 Vật phẩm tiền (ngân lượng, Nguyên Bảo dạng túi / phiếu); thuế giao dịch 3%.',
      '💳 Nạp Nguyên Bảo: bấm vào số 💎 trên màn hình.',
      '💥 PK hạ người có hiệu ứng nổ, xác văng xa.',
      '🛡️ Admin / GM không có tên trong bảng xếp hạng.'
    ]
  },
  {
    date: '02/11/2026',
    items: [
      '👑 Khu VIP ở mọi bãi luyện (cấm đồ sát, dành cho người có Vé Treo Máy); khu thường được +20% kinh nghiệm.',
      '🎫 Vé Treo Máy: treo không bị hỏi mã, tắt game máy chủ vẫn treo hộ.',
      '🐎 Vẽ lại toàn bộ thú cưỡi 4 hướng; không dùng thú cưỡi trong Tống Kim, Hoa Sơn, Đại Hội.',
      '📦 Hòm Đồ: túi đầy thì phần thưởng vào Hòm Đồ, không rơi mất.',
      '🗺️ Mỗi bãi luyện 20 khu, mỗi khu tối đa 10 người.',
      '🪧 Bia Chỉ Dẫn Giang Hồ ở giữa các thành.',
      '☠️ Người bật PK / Đồ sát dễ nhận ra hơn; 🚫 chặn từng loại lời mời trong Cài đặt.',
      '💰 Cân bằng ngân lượng: quái rơi ít hơn, bán đồ cho NPC rẻ hơn.'
    ]
  },
  {
    date: '30/10/2026',
    items: [
      '🐛 Sửa lỗi bật chiêu hỗ trợ (VD Ảnh Tung, Băng Tâm Quyết của Thúy Yên) làm Lực chiến tụt: chí mạng vượt giới hạn 75% khiến lực chiến bị trừ oan. Giờ lực chiến giữ nguyên khi bật buff.',
      '⚖️ Cân bằng 9 môn phái: Thiên Vương, Côn Lôn, Thúy Yên (Ngoại) giảm sát thương; Thiếu Lâm, Nga My, Đường Môn, Võ Đang (Nội), Ngũ Độc (Nội), Cái Bang tăng sát thương. Thúy Yên: Ảnh Tung +20% tấn công, +10% chí mạng; Băng Tâm Quyết +12% tấn công, +8% chí mạng, +45% sát thương bạo kích (không còn phí chí mạng khi chạm giới hạn).',
      '⚖️ Quái bãi luyện cấp 90+: giảm lực đánh (x2 ở cấp 90 thay vì x3) nhưng thủ cao hơn (+20%). Đồ +11/+12 vẫn thấy đau, đồ +15 chịu đòn tốt hơn hẳn.',
      '📉 Đá cường hoá rơi ở bãi luyện công hiếm hơn nữa: Huyền Tinh Thạch ở quái thường còn 1/3 (~1/200 con), Thiên Tinh Thạch còn khoảng 1/3; quái tinh anh không còn chắc chắn rơi Huyền Tinh Thạch (35%), Thiên Tinh Thạch 3%. Đá vẫn có nhiều ở Khoáng Động, Boss và phó bản.'
    ]
  },
  {
    date: '29/10/2026',
    items: [
      '⛏ Khoáng Động: mỗi lượt vé còn 10 phút nhưng mỗi nhát đào thưởng dày hơn – nhiều ngân lượng hơn, ra nhiều đá cường hoá (Huyền Tinh Thạch, Thiên Tinh Thạch) và Long Huyết Thạch để đột phá thú cưỡi.',
      '⛏ Khoáng Động: cấm PK (không ai đánh được ai, kể cả bật Đồ Sát); chia 5 khu như bãi luyện công (mỗi khu 10 người, mỏ đá riêng – bấm "Khu ▾" cạnh tên bản đồ để đổi); hang rộng gấp đôi với khoảng 70 mỏ đá mỗi khu.',
      '🤖 Bùa Tự Đào (10 Nguyên Bảo – Kỳ Trân Các): dùng trong Khoáng Động, nhân vật tự tìm mỏ đá gần nhất và đào liên tục tới hết lượt (vẫn cần Cuốc Chim). Chạm khung đồng hồ ⛏ để tạm dừng / chạy tiếp; tự điều khiển thì tự đào nhường 3 giây.',
      '💀 Quái bãi luyện từ cấp 90 trở lên đánh cực đau (lực đánh x3 ở cấp 90, tăng dần theo cấp). Chuẩn bị đồ và bình máu thật kỹ!',
      '😊 Khung chat có nút biểu cảm: chạm 😊 chọn icon chèn vào tin nhắn – trên điện thoại gửi được ngay không cần bật bàn phím.',
      '⚔️ Tống Kim: ô chat hiện lại trên điện thoại; bảng điểm chuyển sang bên trái (chỗ khung nhiệm vụ – khung nhiệm vụ tạm ẩn khi ở chiến trường) không che giữa màn hình nữa.',
      '⚙️ Thần Binh: tỉ lệ rơi từ Boss triệu hồi giảm còn 3–5%; cần 100 Mảnh Lệnh mới ghép được Triệu Hồi Lệnh; Boss triệu hồi đánh 10.000–20.000 mỗi đòn. Mặc đủ 5 món cùng bộ: thêm vụ nổ vàng dưới chân mỗi 5 giây – chớp sáng, sóng xung kích lan rộng, đất đá nứt toả ra, đá văng.',
      '⚔️ Chiến Trường Tống Kim: trọng thương không còn tự hồi sinh – chọn hồi sinh tại chỗ bằng 10 Nguyên Bảo hoặc về doanh trại phe mình (miễn phí).',
      '🧹 Menu gọn hơn: Túi đồ, Nhân vật, Võ công gộp chung một nút 🎒 Nhân vật (đổi qua lại bằng tab ở đầu bảng; phím I / C / K vẫn dùng được). Mời bạn, Gift code, Nhóm Zalo chuyển vào Cài đặt → Chung (chấm đỏ trên nút Cài đặt khi có quà chưa nhận).',
      '🔴 THẦN BINH (đồ đỏ) và 3 BOSS TRIỆU HỒI: Xích Viêm Ma Tôn, Huyền Băng Thánh Mẫu, Lôi Đình Chiến Thần (500 triệu sinh lực, đánh rất đau). Gom 50 Mảnh Lệnh (rơi ở quái cấp 50+, quái tinh anh, Boss dã ngoại / Boss thế giới) rồi Sử dụng để ghép Triệu Hồi Lệnh, dùng ở bãi luyện công để gọi Boss – toàn máy chủ được báo. Người ra đòn kết liễu được nhặt đồ trước 8 giây. Mỗi Boss có tỉ lệ thấp rơi 1 món Thần Binh đúng bộ (Nón, Áo, Quần, Giày, Găng; cấp 60): chỉ số trên cả Truyền Kỳ, 3 dòng hiệu ứng, 3 lỗ khảm, ô đồ đỏ có viền sáng chạy quanh. Mặc 3/5 món cùng bộ mở dòng ẩn, đủ 5 món mở thêm dòng thứ hai. Mặc Thần Binh: vòng ánh sáng tím xoay dưới chân và dải sáng xoắn ốc cuộn từ chân lên người (càng nhiều món càng nhiều dải).',
      '🏅 16 DANH HIỆU QUÀ TẶNG có hiệu ứng riêng, chỉ nhận bằng vật phẩm Lệnh Bài Danh Hiệu (quà sự kiện, gift code, giao dịch / bán ở chợ khi chưa dùng): Thiên Hạ Đệ Nhất (bảng vàng nền son, vương miện, cánh rồng, hào quang xoay), Cao Thủ Võ Lâm (song kiếm bắt chéo, kiếm khí), Sơ Nhập Giang Hồ (khung trúc, lá rơi), Long Ngâm Cửu Thiên (rồng vàng bay vòng), Phượng Hoàng Niết Bàn, Lôi Thần Giáng Thế, Băng Tâm Tiên Tử, Hoa Đào Tiên Duyên, Ám Dạ Sát Thần, Ngọc Diện Công Tử, Tinh Hà Vạn Lý, Nguyệt Hạ Thi Nhân, Thiên Trường Địa Cửu, Phú Khả Địch Quốc, Thái Cực Chân Nhân, Thất Thải Lưu Ly. Đã có thì đổi qua lại ở bảng Nhân vật → Danh hiệu → mục Quà tặng.',
      '⛏ KHOÁNG ĐỘNG ĐÀO ĐÁ làm lại: mua Vé Vào Khoáng Động (15 Nguyên Bảo) và Cuốc Chim (10 Nguyên Bảo, 50 lần đào) ở Kỳ Trân Các; Xa Phu không còn chở vào hang. Dùng vé để vào (cấp 25+, cấp 55+ vào Huyền Tinh Mật Cảnh ra đá cấp cao hơn). Trong hang không có quái, chỉ có mỏ đá: tới gần bấm ⛏ Đào (hoặc phím F), chờ 3 giây ra ngẫu nhiên đá khảm, vài món linh tinh (đá cường hoá, ngân lượng, thuốc…) hoặc không có gì. Mỏ vừa đào cạn 40 giây mới đào lại được. Mỗi ngày 3 lượt, mỗi lượt 60 phút, đồng hồ đếm ngược ở giữa trên màn hình; hết giờ tự về Tương Dương, rời hang giữa chừng là hết lượt đó.',
      '👹 Quái các bãi luyện từ cấp 45 trở lên trâu và đánh đau hơn: máu x3 ở cấp 50 (giảm dần còn x1,7 ở cấp 99 vì máu gốc đã cao), thủ và lực đánh tăng theo cấp. Bãi luyện cấp 50+ đông quái hơn 50%. Kinh nghiệm và ngân lượng mỗi con tăng bù theo máu.',
      '🧪 Thêm mác BETA TEST trên logo game: máy chủ đang trong giai đoạn thử nghiệm.',
      '🛡️ Chống tài khoản clone ăn quà Mời bạn: không tính tài khoản tạo trên máy đã có tài khoản khác, một mạng tạo quá nhiều tài khoản trong 24 giờ, hay tài khoản sau đó đăng nhập chung máy / chung mạng với người mời (chung mạng chỉ tính 1 người nhà). Bảng Mời bạn ghi rõ lý do người nào không được tính.',
      '📣 MỜI BẠN NHẬN QUÀ (nút 📣 Mời bạn trên menu): mỗi người có link mời riêng, chia sẻ lên Facebook, Zalo, TikTok… Bạn bè tạo tài khoản qua link nhận quà nhập môn (Song Bội Kinh Nghiệm x2, Rương Bí Ẩn, thuốc, ngân lượng). Người mời nhận quà khi bạn đạt cấp 10 / 30 / 50 (Rương Bí Ẩn, Rương Thủ Lĩnh, Thiên Tinh Thạch, Nguyên Bảo) và quà lớn khi đủ 3 / 5 / 10 / 20 người đạt cấp 30 (Bạch Hổ, danh hiệu Hào Sảng Hiệp Khách, Danh Chấn Giang Hồ…). Có bảng mời nhiều nhất tuần. Không tính tài khoản tạo trên cùng máy với người mời.',
      '🏅 Sửa lỗi khung Danh hiệu ở bảng Nhân vật tự đóng lại khi đang cuộn xem hoặc vừa đổi danh hiệu.',
      '🤖 Treo máy không bị ngắt khi máy chủ cập nhật: ai đang bật Tự động ở bãi luyện (kể cả đã tắt màn hình / thoát game) thì máy chủ khởi động lại xong tự treo tiếp đúng chỗ cũ, bảng kết quả treo tính liền cả quãng trước và sau cập nhật. Đang mở game thì tự tải lại, vào lại và bật lại Tự động.',
      '🔄 Cài đặt → Chung: mục "Tự vào lại game khi máy chủ có bản cập nhật mới" (bật sẵn). Khi có bản mới, game đếm ngược 8 giây rồi tự tải lại và vào thẳng game, đang treo Tự động thì bật lại Tự động – không phải bấm gì. Bấm "Huỷ tự vào" nếu muốn đọc kỹ nội dung cập nhật.',
      '👥 Cài đặt tự động có mục Tổ đội: bật "Tự đồng ý khi được mời vào tổ đội", chọn nhận lời mời từ Mọi người hoặc chỉ Bạn bè & cùng bang. Có tác dụng cả khi không bật Tự động và khi đang treo máy trên máy chủ; người trong danh sách chặn vẫn bị từ chối.',
      '📱 iPhone / lối tắt màn hình chính: khi màn hình đang xoay ngang, chạm vào ô nhập chữ (tài khoản, mật khẩu, tên nhân vật, chat…) sẽ mở khung nhập dựng đứng ngay trên bàn phím – không phải xoay điện thoại nữa. Form đăng nhập / đăng ký hiện đủ các ô để điền một lượt.',
      '👆 Chỉ dẫn tận tay cho người mới: ở bước mặc vũ khí và học bí kíp võ công, màn hình phủ tối, khoanh sáng và có bàn tay chỉ đúng chỗ cần bấm (nút Túi → món đồ → Trang bị / Sử dụng → nút chiêu thức). Bấm ✕ để tắt.',
      '💰 BÁN NHANH ĐỒ RÁC ngay trong Túi đồ, ở bất kỳ đâu (không cần chạy về NPC): bấm "💰 Bán đồ rác", lọc theo phẩm chất (Thường / Hiếm / VIP / Truyền Kỳ), tuỳ chọn giữ đồ đã cường hoá, bán cả nguyên liệu thường, hoặc chạm chọn từng món rồi bán một lần. Đồ VIP / Truyền Kỳ / đã cường hoá luôn hỏi lại trước khi bán.',
      '🏯 Tăng lượt đi phó bản: mọi phó bản giờ được vào 5 lượt mỗi ngày (trước 2–3 lượt).',
      '🎨 NÂNG CẤP ĐỒ HOẠ NHÂN VẬT: 9 môn phái vẽ lại nét gấp đôi – tô khối 7 cấp sáng tối có viền sáng, khuôn mặt chi tiết (mắt có tròng, đồng tử, ánh sáng, lông mày, mũi, môi), tóc có sợi, áo có nếp vải, giáp chế tác (tấm ngực, lá vai tách lớp có đinh tán, bao tay, ống chân, viền màu phái); màu phẩm chất giáp kiểu kim loại thay kiểu phủ đặc. Máy tính tự dùng bản nét cao; điện thoại dùng bản thường (vẫn là hình mới, nhẹ như cũ), điện thoại mạnh có thể bật nét cao (đổi ở Cài đặt → Đồ họa → Hình nhân vật).',
      '🎁 RƯƠNG THỦ LĨNH (chắc chắn ra đồ Hiếm trở lên) rơi rộng hơn: quái thường rất hiếm (~1/2.500 con), quái tinh anh 1,5%. Boss và sự kiện thay Rương Bí Ẩn bằng Rương Thủ Lĩnh: Boss dã ngoại rải 4 Rương Thủ Lĩnh; Boss Thế Giới hạng 1/2/3 nhận 3/2/1 rương; vượt phó bản thần tốc thêm 1 rương; Đại Hội Võ Lâm top 10 nhận 1 rương, người tham gia 30% nhận 1 rương; Hoa Sơn Luận Kiếm người tham gia 30% nhận 1 rương; Thiên Hạ Đệ Nhất Cao Thủ, Săn Quái top 3 và Bảo Rương (8%) đều ra Rương Thủ Lĩnh.'
    ]
  },
  {
    date: '28/10/2026',
    items: [
      '🎯 Chọn mục tiêu dễ hơn: máy tính bấm chuột TRÁI vào người chơi để chọn mục tiêu, chuột PHẢI mới mở bảng Xem thông tin / Kết bạn / Thách đấu…; điện thoại chạm 1 lần để chọn mục tiêu, BẤM GIỮ 1,5 GIÂY (có vòng đếm); vùng chạm joystick thu nhỏ lại để dễ chạm nhân vật mới mở bảng. Nút / phím Đổi mục tiêu giờ lần lượt qua cả quái, người chơi và NPC ở gần (NPC: chạm khung mục tiêu để đi tới nói chuyện). Tuyệt Kỹ Giang Hồ khi PK trở lại sát thương như cũ.',
      '🎶 NHẠC NỀN MỚI: 3 bản nhạc cổ phong thu sẵn thay nhạc tổng hợp – thành / chợ êm ả, dã ngoại sôi động, gặp Boss hoặc Tống Kim · Hoa Sơn · Đại Hội hào hùng; đổi nơi thì nhạc chuyển êm 2 giây, quay lại phát tiếp đúng đoạn cũ. Nhạc phát dần (không tải hết một lần), điện thoại tự dùng bản nhẹ, ẩn game thì tạm dừng cho đỡ pin. Tắt / chỉnh âm lượng ở Cài đặt → Âm thanh.',
      '🏷️ Ô trang bị hiện cấp đồ (Lv, đỏ nếu chưa đủ cấp mặc) ở túi đồ, trang bị đang mặc, khi xem thông tin người khác và trong gian hàng Chợ Phiên. Xem đồ người khác giờ có cả vòng cường hoá và hệ Nội/Ngoại; gian hàng ghi rõ "Cấp …" từng món và chạm vào ô đồ (điện thoại) để xem chi tiết.',
      '📖 Nâng tầng võ công giờ cần thêm 1 cuốn chính võ công đó (ngoài điểm võ học và ngân lượng): chiêu môn phái cần 1 Sách cùng tên (mua ở Tàng Kinh Các), Long Ấn cần 1 Bí Kíp rồng cùng hệ, Tuyệt Kỹ Giang Hồ cần 1 Bí Kíp tuyệt kỹ đó. Ví dụ nâng Kháng Long Hữu Hối cần 1 cuốn Kháng Long Hữu Hối. Học rồi đừng vứt sách thừa – giữ lại để nâng tầng.',
      '✨ Danh hiệu có hiệu ứng riêng trên đầu: Hộ Quốc Anh Hùng (khung vàng cánh rồng, hào quang xoay, kim tinh), Diệt Ma Chí Tôn (lửa cháy + tàn lửa), Vạn Trận Bất Bại (trận đồ bát quái + sét), Hoa Sơn Danh Kiếm (song kiếm + tuyết), Vạn Nhân Địch (chiến kỳ tung bay + khói), Võ Lâm Hào Kiệt (khung ngọc + cánh sen), Thần Tốc Hiệp Khách (vệt gió), danh hiệu hiếm có khung sáng. Ở chỗ đông người hiệu ứng tự giản lược cho đỡ giật.',
      '🏅 DANH HIỆU GIANG HỒ làm lại: không còn tự có theo lực chiến – phải tự giành qua Phó bản (Thám Hiểm Giả, Phá Trận Cao Thủ, Vạn Trận Bất Bại, Thần Tốc Hiệp Khách), Boss (Liệp Yêu Nhân, Trảm Ma Hiệp Khách, Diệt Ma Chí Tôn), Boss Thế Giới (Vệ Quốc Nghĩa Sĩ, Hộ Quốc Anh Hùng) và sự kiện (Sa Trường Lão Tướng, Vạn Nhân Địch – Tống Kim; Hoa Sơn Danh Kiếm; Võ Lâm Hào Kiệt – Đại Hội). Mở khoá giữ mãi, chọn 1 để đeo ở bảng Nhân Vật → 🏅 Danh hiệu. Số Boss đã đánh trước đây vẫn được tính.',
      '⚔️ Lực chiến tính lại theo đúng sát thương thật: điểm Sức Mạnh / Nội Công (tăng % sát thương võ công), tầng võ công (+10% mỗi tầng), chí mạng và bạo kích giờ được tính đầy đủ; Sinh Khí không còn bị đánh giá quá cao. Ai đánh Boss mạnh hơn thì lực chiến cao hơn (trước đây dồn Sinh Khí lực chiến cao hơn nhưng sát thương chỉ bằng ~58%, nâng tầng võ công không tăng lực chiến).',
      '⚡ Sửa cách tính LỰC CHIẾN: (1) dòng hiệu ứng của đá khảm cấp 4-5 và dòng đặc biệt trang bị (xuyên giáp, giảm sát thương, phản đòn, chí mạng bạo kích, hút máu, né...) giờ được cộng vào lực chiến – trước đây bị bỏ qua; (2) buff tạm thời (chiêu hỗ trợ) không còn làm lực chiến nhảy lên xuống; (3) khung so sánh đồ trong túi tính đúng như máy chủ: có điểm hệ Nội/Ngoại của món, hệ số bang hội / nội công / môn phái và dòng hiệu ứng của ngọc.',
      '🎲 Bí kíp Tuyệt Kỹ Giang Hồ không còn tự vào túi người gây sát thương cao nhất: bí kíp RƠI XUỐNG ĐẤT cạnh Boss, không thuộc về ai, ai nhanh tay thì nhặt (để 3 phút). Kênh Thế Giới báo khi bí kíp rơi và khi có người nhặt được.',
      '⏳ Tuyệt Kỹ Giang Hồ kéo dài thêm 2 giây: hiệu ứng nổ dội 3 lượt khắp màn hình, vết nứt và tên chiêu giữ lâu hơn, rung màn theo từng lượt. Bí kíp Tuyệt Kỹ giờ CỰC HIẾM: boss thế giới 2%, boss phó bản 0,3%, boss dã ngoại hiếm nhất 0,2% (~500 lần mới rơi 1 cuốn) (không tăng theo sự kiện nhân tỉ lệ rơi).',
      '🌐 9 Tuyệt Kỹ Giang Hồ giờ PHỦ TOÀN MÀN HÌNH: đánh mọi kẻ địch trong vùng 1360×840 quanh người ra chiêu (trước đây chỉ bán kính 230). Hiệu ứng nổ rải khắp màn hình. Phật Quang Phổ Chiếu (Nga My) hồi máu cho đồng đội trong cả vùng.',
      '📱 Điện thoại: thêm nút ⚡ TUYỆT riêng (viền vàng, góc trên cụm nút) để thi triển Tuyệt Kỹ Giang Hồ – trước đây tuyệt kỹ nằm ở phím 8/9 nên không có nút bấm trên điện thoại. Nút tự ẩn nếu đã gán tuyệt kỹ vào 1 trong 6 nút chiêu.',
      '⚡ TUYỆT KỸ GIANG HỒ (mới): 9 bộ võ công thất truyền của 9 đại môn phái – môn phái nào cũng học được (cấp 40+, ô kỹ năng riêng như Long Ấn, đổi tuỳ ý ở Võ Công → tab ⚡ Tuyệt Kỹ): Đạt Ma Độ Giang, Phá Thiên Trảm, Bạo Vũ Lê Hoa, Vạn Cổ Thực Hồn, Phật Quang Phổ Chiếu, Tuyết Ảnh Băng Tâm, Kháng Long Hữu Hối, Thái Cực Vô Cực, Thiên Lôi Vạn Kiếm.',
      '💥 Thi triển Tuyệt Kỹ Giang Hồ: màn hình vỡ ở 4 góc, mảnh kính pixel rơi, tên tuyệt kỹ chữ pixel đập giữa màn hình, giọng đọc tiếng Việt tên chiêu. Bí kíp chỉ rơi từ Boss (cực hiếm: boss thế giới 2%, boss phó bản 0,3%, boss dã ngoại 0,2%), rơi xuống đất cho ai nhanh tay nhặt.',
      '🕹️ Sửa lỗi cần điều khiển trên điện thoại: vòng joystick hiện lệch xuống dưới chỗ ngón tay chạm – nay hiện đúng tâm ngón tay (cả khi chơi màn hình dọc tự xoay).',
      '🏯 CHIẾN TRƯỜNG TỐNG KIM (mới): 22:00 – 22:35 mỗi tối, cấp 30+. Báo danh với Mộ Binh Quan ở Tương Dương từ 21:30 (đang đánh vẫn vào được). Máy tự chia hai phe Tống – Kim cân bằng theo lực chiến, tổ đội đi chung một phe. Hậu doanh hai đầu an toàn, có tháp canh bắn kẻ địch xông vào.',
      '⚔️ Luật Tống Kim: hạ người phe địch ~10 điểm (đối thủ mạnh hơn được nhiều hơn) + thưởng chặn liên trảm, hạ lính +1 / Hiệu Úy +5; 10 phút cuối có Đại Tướng hai phe (hạ được: phe mình +100). Tử trận không mất gì, 6 giây sau hồi sinh ở hậu doanh. Quân hàm Binh Sĩ → Nguyên Soái hiện trên đầu theo màu phe.',
      '🎖️ CÔNG TRẠNG: hết trận nhận kinh nghiệm, ngân lượng và Công Trạng theo điểm (phe thắng +50%, top 3 mỗi phe thêm). Đổi ở Mộ Binh Quan: Rương Bí Ẩn, ngân lượng, Huyền Tinh Thạch, Thiên Tinh Thạch, đá khảm cấp 4 – 5 (5 loại).',
      '💎 CHỢ PHIÊN: bày bán được bằng Nguyên Bảo – khi bày đồ chọn 💰 Lượng hoặc 💎 Nguyên Bảo (thuế chợ 5% như cũ). Bán hết hàng thì sạp tự động dẹp, nhường chỗ cho người khác.',
      '🏪 CHỢ PHIÊN: mở gian hàng ở bất kỳ chỗ trống nào trong chợ bằng nút "🏪 Sạp hàng của tôi" (hoặc dùng Lệnh Bài Bán Hàng) – không cần tìm Quản Lý Chợ. Gian hàng mở 6 giờ rồi tự dẹp để nhường chỗ (đồ chưa bán vẫn giữ, mở lại nút để thu về). Quảng trường giữa chợ bỏ cây, lát gạch trơn cho rộng chỗ bày hàng.',
      '🎨 Vẽ lại Sứ Giả Hoa Sơn (Tương Dương) và Chủ Trì Luận Kiếm (đỉnh Hoa Sơn) cùng phong cách các NPC khác: kiếm khách phái Hoa Sơn áo tím trắng thêu hoa mai, kiếm đeo tua.',
      '🐉 2 LONG ẤN MỚI (nay đủ 5): ⚡ Lôi Long Chấn Thiên – rồng sấm giáng 7 tia sét xuống diện rộng, làm choáng kẻ địch 1,5 giây; 🌑 Ám Long Phệ Hồn – rồng bóng tối mở xoáy nuốt hồn, làm chậm 3 giây và hút 25% sát thương gây ra thành sinh lực. Bí kíp rơi từ Boss / đổi Hoa Đăng như 3 Long Ấn cũ, hoặc mua 800 Nguyên Bảo ở Kỳ Trân Các.',
      '⚙️ CÀI ĐẶT GỌN GÀNG: chia 4 mục Đồ họa / Âm thanh / Phím bấm / Chung. Mới: 🔭 Độ rộng góc nhìn (80% – 150%) trong mục Đồ họa – kéo sang phải để nhìn xa hơn; giọng đọc phim mở đầu bật / tắt ở mục Âm thanh.',
      '⛰️ Hoa Sơn Luận Kiếm: bản đồ và 5 lôi đài to gấp đôi, đủ chỗ dùng khinh công. Người xem không bước lên được bục đài (ai đứng sẵn sẽ được đưa xuống khi trận bắt đầu) – hai đấu thủ tập trung tỷ thí. Trên núi thông báo được thu gọn, ẩn bảng nhiệm vụ phụ, bảng theo dõi giải tự thu nhỏ khi đang đấu.',
      '⛰️ HOA SƠN LUẬN KIẾM (mới): giải đấu loại trực tiếp 1 chọi 1 lúc 20:00 Thứ 7 hằng tuần trên bản đồ mới Hoa Sơn Luận Kiếm. Ghi danh cả tuần với Sứ Giả Hoa Sơn ở Tương Dương (cấp 30+). Vòng đầu đấu song song ở 4 đài phụ, Tranh Hạng Ba và Chung Kết ở đài chính. Vô địch nhận danh hiệu HOA SƠN KIẾM THÁNH 7 ngày + 300 Nguyên Bảo, Á quân và Hạng Ba có thưởng, ai tham gia cũng có quà.',
      '👁 Ai cũng lên núi xem được: chế độ Xem thi đấu (camera tự theo trận đang đấu, ◀ ▶ đổi trận) hoặc Tự do (tự đi lại quanh các đài).',
      '⚔️ Đại Hội Võ Lâm nay 1 tuần 1 lần (20:30 Chủ Nhật), Võ Lâm Minh Chủ giữ danh hiệu trọn 7 ngày.',
      '🔔 Thông báo nhặt / mua / mở đồ nhỏ gọn hơn và nổi lên trên túi đồ – dùng đồ trong túi thấy thông báo ngay.',
      '🛠️ Sửa lỗi kẹt cốt truyện ở bước Sứ Giả Nhiệm Vụ: nếu hôm nay đã nhận thưởng nhiệm vụ hàng ngày (kể cả đã nhận hết) thì bước này tự hoàn thành, không phải chờ sang ngày. Ai đang kẹt chỉ cần mở bảng Nhiệm vụ hoặc vào lại game.',
    ]
  },
  {
    date: '27/10/2026',
    items: [
      '🛠️ Sửa lỗi: máy chủ cập nhật / khởi động lại giữa khung giờ sự kiện (Nhân Đôi Kinh Nghiệm, Săn Quái, Tầm Bảo) thì sự kiện bị mất – nay tự bật lại cho hết phần thời gian còn lại.',
      '🎬 PHIM MỞ ĐẦU: lần đầu vào game sẽ xem đoạn phim mở đầu 9 cảnh theo cốt truyện Võ Mục Di Thư – thiết kỵ Mông Cổ, Tương Dương bị vây, bảy tàn quyển thất lạc, Thiên Ma Giáo tái xuất, chín đại môn phái và chính bạn đặt chân tới cổng thành. Có giọng đọc tiếng Việt (bật / tắt ở góc trên) và phụ đề; chạm để tua, có nút Bỏ qua. Xem lại ở Nhiệm vụ → Cốt truyện → "Xem lại phần mở đầu".',
      '🔒 ĐỒ KHOÁ: đồ mua ở NPC (kể cả Kỳ Trân Các, cửa hàng môn phái) và phần thưởng nhiệm vụ (hướng dẫn, nhiệm vụ ngày, cốt truyện, môn phái) là đồ khoá – không thể giao dịch hay bày bán ở Chợ Phiên. Có biểu tượng 🔒 trên ô đồ và trong mô tả. Đồ khoá không gộp chồng với đồ thường; khảm / luyện đá, chế áo choàng, mở rương từ đồ khoá thì đồ nhận được cũng là đồ khoá. Đồ có sẵn từ trước vẫn giao dịch bình thường.',
      '📖 MÔ TẢ CHIÊU THỨC: bảng Võ Công có lời mô tả cho từng chiêu kèm thông số chi tiết – loại đòn (đơn mục tiêu / diện rộng / đường thẳng / lướt), tầm đánh, phạm vi, % tấn công, hiệu ứng khống chế và tỉ lệ (choáng, làm chậm, đóng băng, độc...), tuyệt kỹ.',
      '🔤 CHỮ NHỎ GỌN HƠN: phông chữ toàn bộ giao diện và tên trên bản đồ nhỏ lại cho cân đối (bong bóng chat trên đầu giữ nguyên).',
      '🎨 TOÀN BỘ GIAO DIỆN SANG KIỂU MỚI: mọi bảng (túi đồ, nhân vật, võ công, thú cưỡi, cửa hàng, sự kiện, bang hội...), khung chat, khung nhiệm vụ, nút menu, hộp hồi sinh, bản đồ lớn... đều theo tông xám đá – nhấn xanh ngọc mới. Bỏ ngoại hình Chibi.',
      '🏪 CHỢ PHIÊN: bản đồ chợ mới (đi Xa Phu miễn phí). Có Lệnh Bài Bán Hàng (Quản Lý Chợ 20.000 lượng / Kỳ Trân Các 10 Nguyên Bảo) là mở được gian hàng 24 giờ, bày bán đồ cho người chơi khác – thoát game hàng vẫn bán, tiền tự cộng vào nhân vật (thuế chợ 5%).',
      '👹 BOSS CÓ LỜI THOẠI: mọi boss đều nói khi xuất hiện, khi đang giao chiến, khi còn 75/50/25/10% máu, khi hạ người chơi và khi bị đánh bại (bong bóng trên đầu + kênh bản đồ).',
      '🌍 BOSS THẾ GIỚI: có nhãn BOSS THẾ GIỚI trên đầu và trong khung mục tiêu; vào bản đồ boss thế giới có bảng Top sát thương trực tiếp (top 10 + hạng của bạn).',
      '⚔️ BOSS DÃ NGOẠI: chỉ rơi trang bị, đá cường hoá và 10 rương văng quanh boss (ai nhanh tay thì được). Boss dã ngoại và boss phó bản trâu và đánh đau hơn nhiều.',
      '📜 PHÓ BẢN: 7 Võ Mục Tàn Quyển rơi ngẫu nhiên từ boss phó bản theo tỉ lệ (phó bản càng cao tỉ lệ càng cao). Mỗi phó bản có giới hạn cấp – cấp cao chỉ vào được phó bản cấp cao. Thêm 2 phó bản mới: Thiên Cung Bí Cảnh (85-104), Cửu U Luyện Ngục (105-120).',
      '🛒 CỬA HÀNG: NPC không còn bán rương mở đồ (quản trị viên bật lại được ở chế độ Open Test). Lệnh Bài Xoá Tội chỉ bán bằng Nguyên Bảo ở Kỳ Trân Các.',
      '🎨 GIAO DIỆN MỚI: khung nhân vật, khung boss (thẻ BOSS, cấp, hệ, % máu), nút nhanh, cần điều khiển, bảng Cài đặt kiểu mới; ô FPS | độ trễ (ms) cạnh khung nhân vật.',
      '🚀 MƯỢT HƠN CHO ĐIỆN THOẠI YẾU: máy chủ chỉ gửi quái / người chơi ở gần và chỉ gửi phần thay đổi (dữ liệu mạng giảm 60–85%, nén thêm gói lớn); thêm mức đồ họa Siêu thấp; chỗ đông người chỉ vẽ chi tiết những người gần nhất; tuỳ chọn Ẩn hiệu ứng chiêu của người khác (Cài đặt); điện thoại cấu hình thấp tự vào mức đồ họa nhẹ ngay từ đầu.',
      '⚡ LƯU HÌNH ẢNH TRÊN MÁY: hình nhân vật, quái, NPC, thú cưỡi, hiệu ứng, âm thanh giờ được lưu hẳn trên máy người chơi – lần sau vào game không phải tải hay hỏi lại máy chủ, vào nhanh hơn và đỡ tốn mạng. Khi cập nhật chỉ tải lại đúng file thay đổi. (Nền đất, nhà cửa, cây cối vốn đã được vẽ ngay trên máy.)',
      '🚫 BỎ PK TỰ ĐỘNG: chế độ Tự động giờ chỉ đánh quái – không còn tự đánh trả, tự tấn công người chơi hay tự đánh đối thủ tỷ võ. Muốn PK phải tự điều khiển.',
      '📌 THÔNG BÁO GHIM CỦA ADMIN: dải chữ nhỏ màu vàng rực chạy trên cùng màn hình, lặp lại mỗi 5 phút cho tới khi quản trị viên tắt. Người vào game sau cũng thấy ngay.',
      '💨 KHINH CÔNG 3 LẦN: tích tối đa 3 lượt khinh công, nhảy liên tiếp được 3 lần; mỗi lượt hồi lại sau 5 giây (hồi lần lượt). Góc nút khinh công hiện số lượt còn lại (xanh lá = đầy).',
      '🗺️ NỀN BẢN ĐỒ NHẠT HƠN: mặt đất các bản đồ dịu màu và sáng hơn một chút để nhân vật, quái, đồ rơi nổi rõ hơn.',
      '🖼️ Biểu tượng mới cho game (logo Võ Lâm 2D) trên tab trình duyệt, màn hình chính điện thoại khi thêm game; nền các màn đăng nhập / tạo nhân vật / vào game sáng hơn để nhìn nhân vật rõ hơn.',
      '⚡ GIẢM GIẬT TRÊN ĐIỆN THOẠI KHI ĐÁNH NHIỀU QUÁI: số sát thương nổi lên trước đây được vẽ lại chữ có viền mỗi khung hình – đánh diện rộng trúng hàng chục quái là hàng trăm lần vẽ chữ mỗi giây, gây khựng 0,1-0,3 giây liên tục. Nay số được ghép từ bộ chữ số vẽ sẵn, tối đa 28 số cùng lúc trên điện thoại, số lớn rút gọn (207K, 1.5M), bớt tia sáng / hạt lửa bạo kích khi quá đông, bớt gợn nước trên hồ rộng. Đo trên máy giả lập chậm: từ 15 FPS và 132 lần khựng xuống còn 27-30 FPS và vài lần khựng.',
      '🧥 PHI PHONG HIỆN TRÊN NHÂN VẬT: mặc áo choàng là nhân vật khoác phi phong – nhìn trước thấy vạt áo hai bên và khuy cài vai, quay lưng thấy cả tấm phi phong, chạy / ra đòn thì vạt áo tung bay phía sau, cưỡi thú vẫn khoác. Mỗi bậc một màu vải (Bố, Bì, Ngân Văn, Kim Tuyến, Huyền Vũ, Long Văn, Thiên Tàm, Tử Hà, Cửu Long, Hỗn Nguyên); viền theo độ hiếm (Hiếm xanh, VIP tím, Truyền Kỳ vàng có ánh sáng); từ Long Văn trở lên có hoa văn sau lưng. Người khác cũng nhìn thấy.',
      '📱 TREO MÁY ĐIỆN THOẠI ỔN ĐỊNH HƠN: (1) Khi bật Tự động, game giữ sáng màn hình – điện thoại không tự tắt màn nữa (tắt ở Cài đặt → ☀️ Giữ sáng màn hình; kết hợp nút 🌙 Tắt màn để màn đen đỡ tốn pin). (2) Nếu màn vẫn tắt / khoá máy / thoát ra ngoài, máy chủ nhận ra sau khoảng 8 giây và tự treo hộ ngay (trước đây có máy phải chờ mất kết nối mới treo, hoặc không treo), mở lại là nhận lại nhân vật kèm báo cáo.',
      '🏆 BẢNG XẾP HẠNG: bấm vào bất kỳ ai để xem lực chiến, chỉ số, trang bị, ngọc đã khảm – kể cả người đang ngoại tuyến; có nút ◀ quay lại bảng xếp hạng.',
      '🖱️ KÉO THẢ (chuột trên PC, ngón tay trên điện thoại): kéo đồ trong túi thả vào ô trang bị để mặc, kéo đồ đang mặc thả vào túi để tháo (ô thả được sáng viền xanh). Điện thoại: chạm giữ ô đồ một chút rồi kéo – vuốt nhanh vẫn là cuộn danh sách.',
      '🪟 BẢNG KÉO ĐI ĐƯỢC: kéo thanh tiêu đề để dời bảng (Túi đồ, Nhân vật, Cửa hàng…) sang chỗ khác, nhấp đúp để về giữa; bảng không còn che tối màn hình nên vẫn thấy và chơi phía sau. Nút 🧷 Tách trên Túi đồ tách túi thành cửa sổ nhỏ riêng – vừa xem / kéo thả đồ vừa mở Nhân vật, Cửa hàng, Thợ Rèn… cùng lúc.',
      '💎 XEM NGỌC ĐÃ KHẢM: ô trang bị (đang mặc, trong túi, khi xem thông tin người khác) có chấm màu cho từng lỗ khảm – màu theo loại ngọc, số là cấp ngọc, chấm xám là lỗ trống. Bảng Nhân vật và bảng Thông tin Đại Hiệp có mục "Ngọc đã khảm": ngọc trên từng món cùng chỉ số, hiệu ứng, và tổng chỉ số nhận được từ ngọc.',
      '🎨 GIAO DIỆN MỚI HOÀN TOÀN trước khi vào game: nền động núi non lớp lớp, trăng, chùa tháp, rặng thông, hạc bay, hoa đào rơi; màn tải với thanh kiếm sáng dần và cuộn giấy mẹo; màn đăng nhập / đăng ký mới; màn vào game mới.',
      '🧭 TẠO NHÂN VẬT CHI TIẾT HƠN: biểu đồ NGŨ GIÁC (Tấn công · Phòng thủ · Sinh lực · Thân pháp · Tầm đánh) cho biết phái thiên công hay thiên thủ, so với hệ còn lại; CHỌN HỆ NỘI CÔNG / NGOẠI CÔNG ngay khi tạo nhân vật; thẻ Tiểu sử (lời môn phái, tổng đà, lịch sử, lối chơi từng hệ) và thẻ Võ công (chiêu thức, tuyệt kỹ, nội công bị động của hệ đã chọn); nút 🎲 tên ngẫu nhiên.',
      '🎮 TAY CẦM TỰ GÁN NÚT ĐẦY ĐỦ (Cài đặt → ⌨️ Cài đặt phím): mỗi việc gán được 2 nút tay cầm; gán được TỔ HỢP – giữ 1 nút rồi bấm thêm nút khác (vd LB+A) – nên đủ nút cho mọi việc. Mặc định: LB+A khinh công, LB+X nói chuyện / nhặt đồ, LB+B / LB+Y ô kỹ năng 6 / 7, RB+A thiền, RB+B về thành, RB+X ô 8, RB+Y danh sách mục tiêu (LB / RB bấm riêng vẫn là bình máu / nội lực, chạy khi thả nút). Nút D-pad gán việc khác thì thôi dùng để đi. Chỉ cần tay cầm: Back+Start mở bảng cài đặt, D-pad chọn ô, A gán, X xoá, B đóng.',
      '☠️ ÁN PHẠT ĐỒ SÁT: người mang sát khí từ 3 trở lên (tên đỏ) không đi được xe Xa Phu, không dùng được Hồi Thành Phù – phải tự chạy bộ qua các bản đồ – và không mua bán được với NPC. Sát khí vẫn tự giảm 1 điểm mỗi 15 phút.',
      '📜 LỆNH BÀI XOÁ TỘI: sử dụng để xoá sạch sát khí. Bán ở Tạp Hóa, Thương Nhân Lưu Động (30.000 lượng) và Kỳ Trân Các (30 💎) – kẻ đồ sát vẫn mua được.',
      '👁️ CÔNG CỤ GM cho quản trị viên: một nút 👁️ GM cạnh bản đồ mini (phím `), gộp chung với Bay dịch chuyển nhanh – thẻ ⚙️ GM (bật / tắt Tàng hình: người chơi không thấy, quái không đánh; Miễn PK: không ai đánh được; hồi đầy), 🗺️ Bản đồ (bay tới bản đồ bất kỳ), 👥 Người chơi (đến chỗ / kéo về / kick, xem sát khí; chủ server tặng điểm). Tài khoản quản trị không còn lên bảng xếp hạng.',
      '🔨 SỬA LỖI: trang bị bậc cấp 70 / 80 / 90 (Tiên Phẩm, Thánh Phẩm, Chí Tôn) nay cường hoá và kế thừa ở Thợ Rèn bình thường như các bậc khác (trước đây chọn đồ bậc này thì khung cường hoá / kế thừa bị lỗi, không bấm được).'
    ]
  },
  {
    date: '26/10/2026',
    items: [
      '🔮⚔️ ĐỒ NỘI / ĐỒ NGOẠI KHÁC NHAU: trước đây cùng một món thì đồ Nội và đồ Ngoại có chỉ số y hệt (chỉ khác +Nội Công / +Sức Mạnh). Nay đồ Ngoại công: tấn công +6%, phòng thủ +10%, chí mạng +20%, nội lực ít đi một nửa. Đồ Nội công: mọi món đều có thêm Nội lực (nội lực nhiều gấp ~2-3 lần), sinh lực +8%, phòng thủ −5%, chí mạng −20%. Áp dụng luôn cho đồ đang có. Sát thương PK chỉnh nhẹ để thời gian trận giữ như cũ. ĐỒ NỘI CHO NỘI CÔNG, ĐỒ NGOẠI CHO NGOẠI CÔNG: mặc đồ khác hệ đang tu thì chỉ số gốc chỉ còn 70% và không tăng sát thương võ công (ô đồ có dấu ✗ đỏ, khung đồ ghi KHÁC HỆ). Đồ đang mặc đã được đổi miễn phí sang hệ của bạn; đồ rơi nay 80% đúng hệ (trước 65%); đổi hệ võ công thì đồ đang mặc đổi theo; đồ khác hệ trong túi đổi hệ ở Thợ Rèn.',
      '⬆️ MỞ GIỚI HẠN CẤP 120: điểm võ học nay ~3,4 điểm mỗi cấp (tính lại cho mọi nhân vật, không cần làm gì) – cấp 99 có 333 điểm, cấp 120 có 405 điểm, vừa đủ nâng mọi võ công lên tầng tối đa.',
      '🗺️ BẢN ĐỒ MỚI: Thiên Ngoại Thiên (cấp 100-110, đi tiếp từ cổng Đông Đoạn Hồn Nhai) và Cửu U Ma Vực (cấp 110-120), 8 loại quái mới, Boss Thiên Ngoại Kiếm Thánh và Cửu U Ma Tôn. Xa Phu đã có đường tới cả hai.',
      '👑 BOSS: đánh theo % sinh lực tối đa của người trúng (nhiều máu hay ít máu đều chịu số đòn như nhau, thủ cao giảm tối đa 30%; lướt né chiêu vẫn tránh được). Nhạc Vũ Mục Anh Linh tăng lên 500 triệu máu, ở lại 3 giờ. Boss ngoài bản đồ nay chỉ rơi trang bị Truyền Kỳ ngẫu nhiên, tỉ lệ thấp: Boss thường 8-17% mỗi lần hạ (người gây sát thương cao nhất nhận); Nhạc Vũ Mục: hạng 1 chắc chắn, hạng 2-3 35%, hạng 4-10 10%, còn lại 2% – vẫn có Nguyên Bảo theo hạng, hạng 1 vẫn nhận Võ Mục Tâm Pháp.',
      '📜 VÕ MỤC TÀN QUYỂN: nay rơi từ Boss phó bản – mỗi người 25% (vượt thần tốc 30%) nhận 1 quyển ngẫu nhiên từ Nhất đến Thất, quyển Thất hiếm nhất. Boss ngoài bản đồ không còn rơi tàn quyển.',
      '⌨️ TỰ CÀI PHÍM: Cài đặt → ⌨️ Cài đặt phím – đổi phím cho di chuyển, đánh, 8 ô kỹ năng, khinh công, thuốc, tự động, mở bảng… Mỗi việc 2 phím bàn phím + 1 nút tay cầm. Thanh kỹ năng hiện đúng phím đã gán; có nút Khôi phục mặc định.',
      '🗺️ CHIA KHU: mỗi bãi luyện công có 5 khu, tối đa 10 người/khu, quái và đồ rơi riêng. Chạm Bia Chuyển Khu (bia đá cạnh mỗi cổng) hoặc "Khu n ▾" cạnh tên bản đồ để đổi khu (không đổi khi đang giao chiến). Thành, môn phái, chiến trường vẫn chung. Boss thế giới ở Khu 1.',
      '⚖️ CÂN BẰNG: công và thủ của trang bị −35%, riêng sinh lực từ trang bị tăng (+30% so với trước – đồ thiên về trâu máu), võ công đánh quái −15%. Bạo kích trên mỗi món tối đa 5%; mọi hiệu ứng % của trang bị (phản đòn, né, hút máu, xuyên giáp, sát thương bạo kích, choáng, đóng băng…) mỗi món tối đa 5% – đồ đang có cũng được quy đổi theo. Từ cấp 15 quái và boss trâu dần (cấp 90 khoảng gấp đôi máu, thủ cao hơn). Dưới cấp 15 vẫn dễ cày. PK giữ nguyên.',
      '📉 ĐỒ RƠI: bãi quái không còn ngập đồ – ngân lượng chỉ rơi khoảng 1/3 số lần (mỗi lần nhiều hơn), ít thuốc, đá, trang bị, ngọc hơn. Trang bị Truyền Kỳ giờ cực hiếm ở mọi nguồn.',
      '⚔️ TRANG BỊ MỚI: bậc cấp 70 / 80 / 90 (Tiên Phẩm, Thánh Phẩm, Chí Tôn) cho mọi loại đồ và vũ khí môn phái. Thêm ô Găng tay, Quần và 2 ô Nhẫn (tay trái / tay phải). Găng tay, quần rơi từ quái và bán ở Hiệu May.',
      '🧥 ÁO CHOÀNG: chỉ chế tạo ở bản đồ môn phái của mình – gặp Chưởng Phi Phong (cạnh Hộ Pháp). Cần ngân lượng, Huyền Tinh Thạch, điểm cống hiến và Thiên Tàm Ti (rơi từ quái / tinh anh / boss, hoặc đổi cống hiến ở Hộ Pháp). Ra ngẫu nhiên Thường → Truyền Kỳ.',
      '🧭 CHẠM VÀO NHIỆM VỤ ĐỂ TỰ ĐI: khung cốt truyện, nhiệm vụ ngày (dòng có 🧭), nhiệm vụ môn phái. Nhân vật tự chạy qua cổng, tới NPC thì mở hội thoại, tới bãi quái thì bật Tự động. Nhận nhiệm vụ môn phái mới hoặc cốt truyện sang bước mới cũng tự đi (tắt ở Cài đặt → "Tự đi làm nhiệm vụ khi nhận"). Đang tự đi có nút ⏹ Dừng dưới tên bản đồ; di chuyển tay cũng dừng.',
      '🤖 TREO MÁY TRÊN MÁY CHỦ: bật Tự động ở bãi luyện rồi thoát ra màn hình chính, tắt màn hình, chuyển tab hay mất mạng – máy chủ vẫn đánh quái, nhặt đồ, bơm máu hộ (mất mạng: tối đa 8 giờ). Vào lại sẽ có báo cáo. Không tự PK; chết hoặc về thành thì dừng.',
      '🌙 TẮT MÀN & TIẾT KIỆM PIN: nút 🌙 Tắt màn (cạnh nút toàn màn hình) cho màn đen hoàn toàn, máy chủ treo hộ, chạm 2 lần để bật lại. Cài đặt → 🔋 Tiết kiệm pin (mặc định bật trên điện thoại, 30 FPS) và ✨ Giảm hiệu ứng nặng cho máy yếu.',
      '📱 MƯỢT HƠN TRÊN ĐIỆN THOẠI: chuyển bản đồ không còn đơ màn hình, bớt tốn RAM và mạng. Gõ /fps trong chat để xem bảng đo khung hình.',
      '🔄 ĐỔI MÔN PHÁI: Chuyển Phái Lệnh (Kỳ Trân Các, 300 💎) – từ cấp 10, mỗi 3 ngày một lần. Giữ cấp, trang bị, tiềm năng; võ công chuyển sang chiêu cùng ô của phái mới, vũ khí môn phái đổi theo.',
      '🛠️ SỬA LỖI: Thẻ Đổi Tên chỉ miễn phí đúng 1 lần (trước đây nút vẫn ghi miễn phí nhưng bấm là bị trừ 50.000 lượng); tự động chạy mãi tới đồ / tiền rơi vào chỗ kẹt mà không nhặt được, không đánh quái; tự động vẫn chạy khi chuyển tab; máy chủ có thể bị sập khi quái tìm đường.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Tăng độc khi PK (Ngũ Độc và mọi hiệu ứng độc / bỏng / chảy máu từ người chơi): trước đây độc bị giảm theo sát thương PK nên gần như không thấm (~0,2% máu mỗi giây). Nay mỗi nhịp độc trừ theo % sinh lực tối đa của đối thủ (0,7%, chiêu độc chuyên như Xuyên Tâm Độc 0,9%), mạnh hơn khi trang bị tốt hơn đối thủ – độc cộng dồn từ nhiều chiêu mài máu rõ rệt.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Sửa tự nhặt không nhặt bình máu, đá: bộ lọc "Chỉ nhặt từ Hiếm / VIP trở lên" nay chỉ áp dụng cho trang bị. Bình máu / nội lực và đá, nguyên liệu, rương có tùy chọn nhặt riêng trong bảng Tự động (mặc định bật).'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Tự động / bấm đi tới: nhân vật biết tìm đường vòng qua tường, cây, nhà thay vì đâm vào vật cản rồi đứng kẹt; đuổi quái và chạy tới nhặt đồ phía sau vật cản được.',
      'Sửa tự nhặt đồ: túi đã mở rộng (trên 48 ô) vẫn nhặt bình thường; món nhặt không được (đồ của người khác, túi đầy) sẽ được bỏ qua thay vì đứng nhặt mãi; túi đầy thì có thông báo.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Quái không còn kẹt map: biết tìm đường vòng qua tường, cây, nhà khi đuổi người chơi và khi quay về chỗ cũ; lang thang qua lại quanh bãi; tự gỡ khi bị kẹt lâu.',
      'Sửa lỗi máy tính (nhất là máy có màn cảm ứng / bút) bị hiện giao diện điện thoại: nay nhận diện theo thiết bị trỏ chính. Nếu vẫn nhận nhầm, game sẽ hỏi chuyển khi thấy bạn dùng chuột; hoặc tự chọn ở Cài đặt → Giao diện (Tự động / Máy tính / Điện thoại).'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Boss thế giới Nhạc Vũ Mục Anh Linh không còn rơi thẳng Võ Mục Di Thư. Thay vào đó chỉ người gây sát thương cao nhất (top 1) nhận Võ Mục Tâm Pháp – bí quyết lĩnh hội Di Thư. Mỗi lần nghiền ngẫm Di Thư cần tiêu hao 1 Tâm Pháp (vẫn tối đa 5 lần mỗi nhân vật). Di Thư vẫn có được bằng cách gom đủ 7 tàn quyển.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Võ Mục Di Thư: mỗi nhân vật chỉ lĩnh hội tối đa 5 lần (mỗi lần +3% công / thủ / sinh lực, tổng +15%); học đủ thì sách thừa không bị trừ, có thể bán hoặc giao dịch. Số lần đã học hiện trong bảng Nhân vật và khi xem sách.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'PK cân bằng hơn cho phái cận chiến (Thiếu Lâm, Thiên Vương, Thúy Yên, Cái Bang): khi đánh người chơi gây thêm 15% sát thương, nhận ít hơn 15% sát thương (bị đánh xa còn được hộ thể thêm – tổng chỉ nhận ~72%), bị choáng / đóng băng / làm chậm từ người chơi ngắn hơn 30% để dễ áp sát.',
      'Nhãn hệ trên ô trang bị đổi sang chữ Việt: "Ngoại" / "Nội".'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Trang bị chia hai hệ: ⚔️ Ngoại công (cộng Sức Mạnh) và 🔮 Nội công (cộng Nội Công). Mặc đúng hệ đang tu, điểm này còn tăng % sát thương võ công như điểm tiềm năng; bậc, phẩm chất và cấp cường hóa càng cao cộng càng nhiều (bộ 6 món Truyền Kỳ +15 ≈ +210 điểm). Ô đồ có nhãn Ngoại / Nội.',
      'Mua trang bị ở tiệm được chọn hệ (mặc định theo hệ đang tu); đồ rơi ra phần lớn hợp hệ của người nhặt. Đồ đang có tự nhận hệ theo hệ bạn đang tu.',
      'Thợ Rèn: nút 🔄 Đổi hệ trang bị (tab Cường hóa) để chuyển một món giữa Ngoại công và Nội công.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Cài đặt → 📜 Lịch sử cập nhật: xem lại toàn bộ các bản cập nhật từ ngày ra mắt, có ô tìm kiếm (vd: thú cưỡi, PK, cường hóa) – người mới vào có thể đọc lại mọi thay đổi.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Sửa hiệu ứng trang bị khi PK: Phản Chấn trước đây gần như không phản được gì (bị giảm sát thương PK hai lần) – nay phản đúng % sát thương nhận vào và hiện chữ "Phản …" trên đầu kẻ ra đòn; Hút Máu trước đây hồi gấp nhiều lần sát thương gây ra – nay hồi đúng theo sát thương thật.',
      'Lưu ý: Bạo Liệt (+% sát thương bạo kích) chỉ tăng sát thương của đòn bạo kích, tỉ lệ ra bạo kích vẫn theo chỉ số Chí mạng.',
      'Bớt thông báo làm trôi kênh chat: chỉ khoe trang bị Truyền Kỳ (không còn báo nhặt đá, nguyên liệu, đồ VIP), cường hoá từ +12, tối đa 4 tin khoe mỗi phút. Tin hệ thống chỉ hiện ở tab Tất cả – tab Thế giới chỉ còn người chơi nói chuyện.',
      'Túi đồ: nút 🧹 Sắp xếp (gộp chồng, trang bị tốt lên đầu) và 🗑️ Vứt nhanh (chạm chọn nhiều món, vứt một lần).',
      'Vật phẩm mới: Thẻ Mở Rộng Hành Trang (+8 ô túi, tối đa 96 ô) – bán ở Kỳ Trân Các 50 💎.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Tự động nay hỗ trợ PK (tiện cho phái cận chiến): chọn một người chơi làm mục tiêu rồi bật Tự động – nhân vật tự đuổi theo và ra chiêu; khi tỷ võ luôn tự đánh đối thủ (kể cả trên Lôi Đài); mặc định tự đánh trả người chơi vừa tấn công mình. Tuỳ chọn thêm trong bảng Tự động: tự tấn công người chơi thù địch ở gần. Không bao giờ đánh người không thể tấn công (cùng bang, bản đồ an toàn, chế độ PK không cho phép).'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Kế thừa trang bị (Thợ Rèn → tab ♻️ Kế thừa): chuyển cấp cường hóa từ trang bị cũ sang trang bị mới cùng loại, bậc bằng hoặc cao hơn – lên cấp đổi đồ mới không phải đập lại từ đầu. Có thể chuyển cả đá khảm. Không tốn đá, không thất bại; phí bằng 20% số lượng đã tốn để cường hóa tới cấp đó. Món cũ về +0.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Phông chữ mới Be Vietnam Pro hiển thị dấu tiếng Việt sắc nét cho toàn bộ giao diện, tên nhân vật, số sát thương; tiêu đề dùng phông có chân Playfair Display.',
      'Bong bóng lời thoại trên đầu nhân vật vẽ lại như truyện tranh: nền giấy kem, đuôi cong chỉ vào người nói, bật nảy khi xuất hiện, chữ hiện dần như đang nói, nhãn kênh (Thế giới / Bang / Mật); nhiều người nói cùng lúc thì bong bóng xếp chồng, không đè nhau.',
      'Nút Ngồi thiền (phím Y, trên điện thoại là nút cạnh nút cưỡi thú): ngồi ngay ở bất cứ đâu khi không giao chiến – hồi máu / nội lực nhanh hơn; trong thành vẫn lĩnh ngộ thêm kinh nghiệm. Di chuyển, ra chiêu hoặc bị tấn công sẽ đứng dậy.',
      'Mượt hơn: lớp ám màu, tối viền và các lớp thời tiết (trời mưa tối, sương tuyết, nắng gắt, chớp sáng) chuyển sang để trình duyệt tự ghép thay vì vẽ lại cả màn hình mỗi khung; trời nắng nhẹ hơn ~200 lần, mưa / bão / tuyết bớt hạt cho nhẹ.',
      'Phím tắt: bảng Dịch chuyển nhanh của chủ server đổi sang phím ` (phím G vẫn mở Bang hội).'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Quản trị viên có thể tặng điểm tiềm năng và điểm võ học cho người chơi tự cộng (bảng 🧭 → Người chơi → ⭐+ / 📖+, lệnh /tiemnang <tên> <số>, /kynang <tên> <số>, hoặc trang quản trị). Điểm được tặng không mất khi tẩy điểm.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Sửa nhiều lỗi bảo mật nghiêm trọng: gói tin giả có thể làm sập máy chủ, biến ngân lượng thành lỗi rồi mua bán miễn phí, làm hỏng túi đồ / hệ võ công, hoặc ép người khác vào bang. Bang chủ giờ chỉ duyệt được người đã nộp đơn.',
      'Chặn hack tốc độ di chuyển (gửi dồn dập gói di chuyển).',
      'Giao dịch: nếu món đồ bị đổi cường hoá / đá khảm sau khi đã đưa lên bàn, giao dịch tự huỷ – không còn bị lừa nhận đồ khác với lúc khoá.',
      'Điện thoại: các nút nhanh (Bay, Toàn màn hình, chế độ PK, Mục tiêu, Tự động, Về thành) xếp gọn 2 cột sát bản đồ nhỏ; biểu tượng toàn màn hình không còn hiện ô vuông.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Làm lại tốc độ lên cấp: kinh nghiệm cần để lên cấp tăng rất mạnh, nhất là từ cấp 30 trở lên (cấp 60 ≈ 5.000 con quái mỗi cấp, cấp 90 ≈ 14.600 con). Leo từ 1 lên 99 nay mất vài trăm giờ cày, không còn 1 ngày là xong.',
      'Đánh quái cao hơn mình quá 6 cấp nhận rất ít kinh nghiệm (chặn kéo cấp bằng tổ đội cấp cao).',
      'Giảm kinh nghiệm từ phó bản, áp tiêu, nhiệm vụ môn phái, cốt truyện và ngồi thiền cho phù hợp. Nhiệm vụ ngày nay thưởng kinh nghiệm theo % cấp nên vẫn đáng làm ở cấp cao.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Nút ⛶ Toàn màn hình cạnh nút chế độ PK (hoặc phím F11); trên điện thoại vào toàn màn hình sẽ khoá màn hình ngang.',
      'Chủ server: nút 🧭 Dịch chuyển nhanh (phím G) – chọn bản đồ để bay tới ngay, hoặc tab Người chơi để Đến chỗ / Kéo về một người chơi đang online, có ô tìm tên.',
      'Sửa lỗi Lôi Đài Tỷ Võ: thoát game khi đang ở lôi đài nay vào lại sẽ về Tương Dương; không thể gửi thách đấu từ trong lôi đài.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Tỷ võ / PK trên điện thoại thoáng hơn: thanh tỷ võ thu gọn thành viên nhỏ ở mép dưới (chỉ còn giờ và nút Xin thua), khung mục tiêu nhỏ lại, khung chat thu gọn ẩn đi, thông báo chuyển xuống mép dưới – giữa màn hình không còn bảng nào che đối thủ. Chế độ gọn bật suốt trận tỷ võ, kể cả lúc đếm ngược.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Sửa giật / khựng khi di chuyển (rõ nhất ở Tương Dương): nền đất nay được vẽ trước theo từng phần nhỏ ở vùng sắp đi tới thay vì vẽ cả mảng lớn ngay lúc bước vào; nhớ được nhiều vùng hơn nên đi qua đi lại không phải vẽ lại.',
      'Nhân vật chạy không còn rung 1 điểm ảnh; khi máy chậm một nhịp nhân vật vẫn đi đúng quãng, không bị hãm lại.',
      'Phái đánh xa: vừa chạy vừa ra chiêu không còn bị kéo giật về chỗ cũ, không mất điểm đích đang đi tới.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Đang PK không còn bị thông báo che đối thủ: thông báo thu nhỏ, dạt lên mép trên, tối đa 2 dòng, tự tắt nhanh, không lặp lại cùng một câu; bỏ các thông báo vặt (chiêu chưa hồi, ngoài tầm, đã dùng bình…). Chữ tuyệt kỹ nhỏ lại và nằm phía trên, vết nứt màn hình dạt ra mép màn; tạm ẩn chữ chạy, khung nhiệm vụ / cốt truyện. Hết giao tranh 8 giây mọi thứ hiện lại như cũ.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Điểm tiềm năng: thêm ô nhập số điểm nhanh cho từng thuộc tính (gõ số rồi Enter), nút +10 và nút "Gợi ý theo hệ" tự chia 60% thuộc tính chính – 30% Sinh Khí – 10% Thân Pháp.',
      'Cân lại tiềm năng theo hệ võ công: Sức Mạnh +0,6 tấn công và +0,2% sát thương võ công khi tu Ngoại công; Nội Công +0,4 tấn công, +5 nội lực và +0,2% sát thương võ công khi tu Nội công; Sinh Khí +12 sinh lực, +0,3 phòng thủ; Thân Pháp +0,04% chí mạng, +0,025% né tránh, +0,05 tốc độ. Bảng Nhân vật hiện rõ thuộc tính nào hợp hệ đang tu và % sát thương đang được cộng.',
      'Né chiêu đổi thành Khinh công (Shift / Q): nhân vật tung mình nhảy vọt lên rồi đáp xuống (xa hơn, ~190), bóng đổ ở lại mặt đất, vẫn để lại bóng mờ phía sau và né mọi đòn khi đang trên không.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Tăng sát thương PK: đánh người chơi khác mạnh hơn khoảng 1,6 lần, cấp cao (70-99) mạnh hơn gần gấp đôi so với trước – không còn cảnh đánh mãi không chết. Hai bên ngang đồ đánh liên tục khoảng 40 giây - 1 phút là phân thắng bại, bên đồ tốt (ví dụ kiếm +15) hạ đối thủ nhanh hơn hẳn.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Vào game nhanh hơn: nén dữ liệu gửi về máy (gzip), màn hình chờ chỉ đợi phần cần thiết, hình nhân vật các phái khác tải dần trong nền.',
      'Màn hình tải khi qua bản đồ: hiện tên bản đồ, thanh tiến trình và mẹo chơi; tải sẵn hình quái, nhân vật và nền đất quanh mình trước khi vào nên đỡ giật lúc mới sang map.',
      'Thách đấu: khi đồng ý, cả hai được đưa sang bản đồ riêng Lôi Đài Tỷ Võ (hồi đầy máu / nội lực) để đánh, không gây lag cho thành; đấu xong 3 giây tự về đúng chỗ cũ. Thoát game giữa trận cũng được trả về chỗ cũ.',
      'Cân bằng PK: trang bị nay tạo chênh lệch rõ rệt – đồ cường hóa cao (ví dụ kiếm +15), bậc / phẩm chất tốt và khảm ngọc đánh đau hơn hẳn đối thủ đồ kém; hai bên ngang đồ vẫn đánh khoảng 1-2 phút.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Cân bằng PK: đánh nhau với người chơi ngang cấp, ngang đồ nay kéo dài khoảng 1-2 phút thay vì chết sau 1 chiêu (sát thương giữa người chơi giảm mạnh, đánh quái không đổi).',
      'Khi đang giao tranh với người chơi: hồi máu từ chiêu, hút máu và hồi phục còn 25%; bình máu hồi chiêu 10 giây, mỗi bình hồi tối đa 6% máu. Bình nội lực không bị ảnh hưởng.',
      'Giao tranh kéo dài quá 60 giây: sát thương hai bên tăng dần (+35% mỗi 10 giây) để trận đấu luôn có kết quả.',
      'PK trong thành mượt hơn: hiệu ứng chiêu vẽ nhẹ hơn (vòng phù văn vẽ sẵn, vệt sáng 2 lớp, ít hạt sáng), chiêu của người ngoài cuộc vẽ gọn khi đông người, máy chậm tự giảm hiệu ứng; bớt hoa / bụi cây trong thành.'
    ]
  },
  {
    date: '21/10/2026',
    items: [
      'Mỗi môn phái chia hai hệ: Nội công (vận khí, mạnh theo điểm Nội Công, xuyên 20% phòng thủ) và Ngoại công (binh khí, mạnh theo điểm Sức Mạnh). Mỗi hệ có bộ chiêu và nội công bị động riêng – xem bảng Võ Công, mục "Hệ phái". Đổi hệ miễn phí dưới cấp 20, từ cấp 20 cần Tẩy Tủy Kinh; chiêu đã lĩnh ngộ được chuyển sang chiêu tương ứng của hệ mới.',
      'Vật phẩm mới: Tẩy Tủy Kinh (tẩy điểm võ học) và Tẩy Tiềm Năng Đan (tẩy điểm tiềm năng miễn phí) – bán ở Tàng Kinh Các và Kỳ Trân Các.',
      'Ngồi thiền: đứng yên trong thành 30 giây sẽ tự ngồi thiền – hồi phục nhanh gấp đôi và mỗi 5 giây lĩnh ngộ thêm kinh nghiệm.',
      'Chiêu thức hiện hình rõ hơn: kiếm, côn, đao, đạn, băng, hoa, hình nhân… thay cho vệt sáng (ví dụ Vô Ngã Vô Kiếm của Võ Đang: kiếm bay quanh người rồi phóng tới địch).',
      'Tuyệt kỹ: rung màn hình dữ dội, màn hình nứt vỡ tại điểm giáng đòn; người bị trúng tuyệt kỹ cũng thấy màn hình nứt và viền đỏ.',
      'Tối ưu đồ họa, bớt giật lag: trời quang là chủ yếu (mưa, gió, tuyết, nắng gắt chỉ thỉnh thoảng và ngắn); bỏ cây cỏ / ruộng rau / chậu cảnh trang trí mới thêm; lớp ánh sáng, thời tiết, hạt bay vẽ nhẹ hơn; máy yếu tự tắt lớp ám màu và hạt bay.'
    ]
  },
  {
    date: '20/10/2026',
    items: [
      'Nhân vật di chuyển 8 hướng: đi xiên thấy dáng chéo (nghiêng 3/4), dừng lại vẫn giữ hướng chéo.',
      'Thêm dáng chạy: nhân vật chạy khi di chuyển bình thường, đi bộ khi bị làm chậm; bước chân khớp quãng đường, không còn trượt.',
      'Thêm khung hình cho mượt: đi và chạy 12 khung, đánh và ra chiêu 12 khung, trúng đòn 4, ngã 8; đầu gật và thân nhún theo nhịp bước.'
    ]
  },
  {
    date: '20/10/2026',
    items: [
      'Thú cưỡi mới: Hắc Long – rồng đen cánh dơi bay lượn, vỗ cánh che người cưỡi (8000 nguyên bảo tại Mã Phu).',
      'Vẽ lại Ngựa Nâu, Bạch Mã và Ô Truy Hắc Mã: nét hơn, đủ dáng nhìn ngang, trước và sau.',
      'Bản đồ thêm nhiều chi tiết: ruộng rau quanh thành và ngoại ô, chậu cảnh trước nhà và sạp hàng, nấm, gốc cây, khúc gỗ, bụi cây trong rừng; xương rồng mới ở sa mạc, cây khô trắng ở làng hoang và cổ mộ.'
    ]
  },
  {
    date: '20/10/2026',
    items: [
      'Khảm đá: 5 loại đá (Hồng Ngọc, Lục Bảo, Lam Ngọc, Hoàng Ngọc, Tử Tinh) × 5 cấp. Khảm vào trang bị tại Thợ Rèn để tăng chỉ số; đá cấp 4-5 thêm 1 dòng hiệu ứng. Luyện 3 viên thành 1 viên cấp cao hơn.',
      'Thợ Rèn Vương hướng dẫn khảm đá (từ cấp 15, tặng đá tập khảm). Bãi luyện đá mới: Bảo Thạch Khoáng Động (cấp 25+) và Huyền Tinh Mật Cảnh (cấp 55+), đi bằng Xa Phu.',
      'Trang bị cường hóa từ +5 có vòng sáng xoay quanh icon, càng cao càng rực rỡ (+14 trở lên: cầu vồng).',
      'Tên quản trị viên phát sáng 7 màu.',
      'Cân bằng môn phái: đánh xa phải đứng yên khi ra chiêu; cận chiến chạy nhanh hơn, đánh thường làm chậm, chịu ít sát thương hơn từ đánh xa, chiêu lướt hồi nhanh hơn; Đường Môn giảm tầm bắn.',
      'Choáng từ võ công nay kéo dài 3-8 giây, sau khi hết choáng được kháng choáng 3 giây.'
    ]
  },
  {
    date: '20/10/2026',
    items: [
      'Hướng dẫn tân thủ nay lồng vào Chương 1 cốt truyện "Sơ Nhập Giang Hồ", kèm mẹo thao tác ở từng bước.',
      'Vẽ lại toàn bộ quái và boss: quái hình người theo nhân vật mới, thú đúng giải phẫu, boss oai vệ hơn.',
      'Boss chỉ hồi máu khi 30 giây không bị đánh; giảm mạnh chiêu hút máu. Nhạc Vũ Mục Anh Linh tăng lên 50 triệu máu.',
      'Sửa danh sách "Chọn mục tiêu" không cuộn được trên điện thoại.'
    ]
  },
  // ---- các bản trước khi có bảng "Phiên bản mới" (tổng hợp lại từ lịch sử phát triển) ----
  {
    date: '20/10/2026',
    items: [
      'Giao diện pixel mới, nhà cửa trong thành vẽ lại; Thành Tương Dương có bố cục mới tự nhiên hơn; bản đồ cỏ và hang động vẽ lại, mỗi nơi một vẻ.',
      'Quái và boss vẽ mới theo phong cách nhân vật; chiêu của boss có hình ảnh thật thay vì chỉ vùng cảnh báo.',
      'Cốt truyện thêm boss và vật phẩm: tàn quyển Võ Mục Di Thư, Kim Luân Pháp Vương, Nhạc Vũ Mục Anh Linh (boss thế giới 50 triệu máu). Boss chỉ hồi máu khi 30 giây không bị đánh.',
      'Quái cấp cao và boss trâu hơn; dùng nhiều vật phẩm trong một lần bấm.'
    ]
  },
  {
    date: '19/10/2026',
    items: [
      'Thêm thành mới, Xa Phu ở các bản đồ, Phù Về Làng, bản đồ cấp cao 60-99, quái tinh anh và phó bản tổ đội.',
      'Thêm 9 bản đồ môn phái, nhiệm vụ môn phái (cống hiến, cấp bậc) và kiến trúc riêng từng phái.',
      'Nhân vật 9 môn phái vẽ mới chi tiết (trang phục, lớp trang bị); vẽ lại toàn bộ NPC và thú cưỡi; mọi thú cưỡi có hiệu ứng theo cấp, độ hiếm càng cao càng đẹp.',
      'Mỗi boss có bộ chiêu riêng với vùng cảnh báo và chiêu định hướng; thú cưng thử nghiệm Hồng Long Ấu Thú.',
      'Thẻ Đổi Tên (lần mua đầu miễn phí); so sánh trang bị bằng khung nổi; tối ưu cho điện thoại, nút thu gọn menu; cập nhật game không cần xoá bộ nhớ đệm trình duyệt.'
    ]
  },
  {
    date: '19/10/2026',
    items: [
      'Điểm tiềm năng: mỗi cấp 5 điểm, 4 thuộc tính (Sức Mạnh, Thân Pháp, Sinh Khí, Nội Công).',
      'Sự kiện Đại Hội Võ Lâm tranh ngôi Võ Lâm Minh Chủ; bản đồ thế giới, dẫn đường; bấm bản đồ nhỏ để mở bản đồ lớn; tổ đội cùng luyện công.',
      'Thách đấu tỷ võ 1-1; bảng chọn mục tiêu (phím V); Long Ấn thành tuyệt kỹ có rung màn hình, hồi chiêu 45 giây.',
      'Giao diện kiểu võ lâm, icon võ học và vật phẩm vẽ lại, âm thanh hiệu ứng thiết kế lại; thêm thú cưỡi Phượng Hoàng, Kim Quy, Kim Ngưu, vẽ lại Thanh Long và Hỏa Kỳ Lân.',
      'Tử trận chọn Về thành hoặc Hồi sinh tại chỗ; Bán nhanh ở cửa hàng; nút tham gia nhóm Zalo cộng đồng.'
    ]
  },
  {
    date: '18/10/2026',
    items: [
      'Cốt truyện chính "Võ Mục Di Thư": mở đầu và 7 chương; mục Gift Code riêng.',
      'Võ công buff chủ động và nội công bị động, bảng võ công gán phím; nhặt đồ: đi qua tự nhặt tiền, vật phẩm bấm nhặt hoặc bật tự động nhặt.',
      'Vẽ lại toàn bộ quái vật và boss có hoạt ảnh đánh / trúng đòn / ngã; biểu tượng vật phẩm kiểu tả thực; NPC vẽ lại; thêm Né chiêu (lướt) có bóng mờ.',
      'Chế độ PK (Luyện công / Đeo cờ PK / Đồ sát), Vận tiêu, Cướp tiêu và truy nã kẻ cướp.',
      'Thời tiết, thú cưỡi vẽ lại có tư thế ngồi cưỡi, Tiền Trang; vũ khí riêng từng phái, trang bị ngũ hành có hiệu ứng đặc biệt, so sánh trang bị, bản đồ rẽ nhánh.',
      'Ngoại hình nhân vật theo áo / mũ / vũ khí đang mặc; vòng phù văn cường hoá dưới chân; nhìn tên biết người mạnh yếu; bong bóng chat, hiệu ứng trạng thái, số bạo kích; cài đặt Tự động (tự nhặt, tự bơm máu).'
    ]
  },
  {
    date: '17/10/2026',
    items: [
      '🎉 Võ Lâm 2D ra mắt: webgame 2D giang hồ – 9 môn phái, cày cấp đánh quái, mỗi phái 6 võ công có hiệu ứng riêng.',
      'Cường hoá trang bị tới +15 có Bảo Hiểm Phù, thú cưỡi, Long Ấn ngũ hành (Hỏa / Thủy / Băng) cho mọi phái.',
      'Tài khoản tên đăng nhập / mật khẩu, sách võ công và nâng cấp võ công, gán phím; nhạc nền và âm thanh võ hiệp; cảnh vật chi tiết liền mạch.'
    ]
  }
];
module.exports = { CHANGELOG };
