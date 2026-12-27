'use strict';
/* Hai thứ tiếng. Game viết bằng tiếng Việt; khi chọn tiếng Anh thì mọi chữ hiện ra màn hình được tra bảng này rồi thay ngay trước khi vẽ.
   Thêm câu mới trong game thì thêm một dòng "tiếng Việt|English" vào bảng; câu có số hoặc ghép từ nhiều phần thì thêm một mẫu vào MAU. */
{
  const X = G.tu = {}, BANG = `
Vương miện|The Crown
Kẻ bị lãng quên|The Forgotten One
Nàng Hồ|Lady of the Lake
Hồi máu và giáp|Health and armour restored
+50 nộ|+50 rage
Đầy mana, +30|Full mana, +30
+1 điểm nâng cấp|+1 upgrade point
Mở|Open
Rương bên đường: lại gần để mở|Roadside chest: walk up to open it
Bùa hộ mệnh mới|New amulet
Giáp ngựa mới|New horse armour
Kho đồ nằm trong nút tạm dừng|Your inventory is in the pause menu
Phím I: mở kho đồ|Press I to open the inventory
Ta đã chết một lần trong tuyết rồi.|I already died once, out in the snow.
Lần này… ta không chịu!|This time… I refuse!
Ta từng cứu tất cả. Rồi tất cả quên ta.|I saved them all. Then they all forgot me.
Vậy thì hãy biến mất cùng ta!|Then vanish with me!
Nằm yên. Chẳng ai nhớ ngươi ngã xuống ở đây.|Lie still. No one will remember you fell here.
Không. Có người nhớ.|No. Someone remembers.
Biết bao thanh kiếm đã nằm lại trên con đường này.|So many swords were left behind along this road.
Ta nghe thấy chúng. Tất cả đang chờ một tiếng gọi.|I can hear them. All of them, waiting for one call.
Lĩnh hội chiêu nộ mới|New rage skill awakened
Chạm nút vàng để mở lãnh địa.|Tap the golden button to open the domain.
Phím R để mở lãnh địa.|Press R to open the domain.
Kĩ năng mới|New skill
Chiêu nộ mới|New rage skill
Đêm thế này mà ngươi đi một mình sao?|Travelling alone, on a night like this?
Ta là Văn Lâm, hiệp sĩ lang bạt. Chỉ đi ngang qua thôi.|I am Văn Lâm, a wandering knight. Only passing through.
Ngươi từ đâu tới?|Where did you come from?
Ta… không nhớ. Đi lâu quá rồi.|I… don't remember. I have been on the road too long.
Vậy thử cầm thanh kiếm kia xem.|Then try taking hold of that sword.
Vết mòn trên chuôi vừa khít tay ngươi đấy.|The worn grip fits your hand exactly.
Nó đang thử ngươi. Đừng buông tay!|It is testing you. Don't let go!
Lần nữa…|Once more…
Nó chọn ngươi rồi.|It has chosen you.
Sao lại là ta? Ta có ai đâu.|Why me? I have no one.
Kiếm chưa bao giờ chọn người không có ai.|The sword has never chosen a man with no one.
Tia sáng ban nãy còn nằm trong lưỡi thép.|That light is still inside the steel.
Dựng kiếm lên trước mặt mà gọi nó ra.|Raise the blade before you and call it out.
Quỷ đánh hơi thấy kiếm rồi. Chuẩn bị đi!|The demons have caught the sword's scent. Get ready!
Nhìn kìa! Ngôi làng dưới kia đang cháy.|Look! The village down there is burning.
Ta không quen ai ở đó. Nhưng ta sẽ đến.|I know no one there. But I will go.
Vậy thì đi mau. Quỷ không chờ ai cả.|Then hurry. Demons wait for no one.
Chương I|Chapter I
Làng trong lửa|The Burning Village
Con tôi còn kẹt trong nhà!|My child is still trapped inside!
Bé Lyn… nó mới sáu tuổi!|Little Lyn… she is only six!
Lao vào lửa cứu đứa bé?|Run into the fire to save the child?
Cánh cửa này… phải đẩy góc dưới.|This door… you have to push the bottom corner.
Sao ta lại biết?|How do I know that?
Giữ|Hold
Lyn! Con còn sống!|Lyn! You're alive!
Sao chú rành nhà cháu thế?|How do you know our house so well, sir?
…Ta không biết.|…I don't know.
Cháu tặng chú con ngựa gỗ này.|This wooden horse is for you.
Chẳng ai nhớ người nào đã khắc nó.|No one remembers who carved it.
Nó sẽ cứu chú một lần. Thật đấy!|It will save you once. It really will!
Ngựa gỗ của Lyn|Lyn's Wooden Horse
Quỷ còn tràn vào làng. Ta không thể dừng.|Demons are still pouring in. I cannot stop.
Không… đừng bỏ con tôi!|No… don't leave my child!
Trong tro có một con ngựa gỗ.|There is a wooden horse in the ashes.
Sao ta thấy nó quen thế này?|Why does it look so familiar?
+1 điểm|+1 point
Thanh kiếm đó… Ngài Mordath chờ nó hai mươi năm!|That sword… Lord Mordath has waited twenty years for it!
Đêm tuyết ấy, không nhà nào nhận ra ngài.|That night in the snow, not one house knew his face.
Nên mỗi làng ta chừa một kẻ sống. Để kể lại.|So in every village I leave one alive. To tell the tale.
Kẻ đốt làng|Burner of Villages
Grumak chỉ là tay sai. Chủ hắn là Mordath.|Grumak was only a servant. His master is Mordath.
Sao hắn luôn chừa một người sống?|Why does he always leave one alive?
Để trên đời còn có người nhớ tới hắn.|So that someone in this world still remembers him.
Học lấy Kiếm khí đã. Đường còn dài.|Learn Sword Wave first. The road is long.
Chương II|Chapter II
Người giữ cầu|The Bridge Keeper
Chúng tôi cũng từng cầm thanh kiếm ấy.|We, too, once held that sword.
Không còn ai nhớ tên chúng tôi nữa.|No one remembers our names any more.
Khi cần thêm người, hãy gọi chúng tôi.|When you need more swords, call us.
Ngươi vừa bước qua cây cầu của ta.|You have just stepped onto my bridge.
Hai mươi năm trước, ta thề giữ cầu cho tới khi ngài ấy về.|Twenty years ago I swore to hold it until he returned.
Ta quên mặt ngài rồi. Nhưng lời thề thì còn.|I have forgotten his face. But the oath remains.
Còn ngươi? Có ai đang đợi ngươi về không?|And you? Is anyone waiting for you to come home?
Không ai cả. Ta chỉ là kẻ đi đường.|No one. I am only a traveller.
Vậy ngươi không có lí do gì để qua đây. Rút kiếm đi.|Then you have no reason to cross. Draw your sword.
Hiệp Sĩ Đen|The Black Knight
Hai mươi năm giữ cầu… cho một cái tên ta không nhớ nổi.|Twenty years on this bridge… for a name I cannot recall.
Ta mệt rồi. Kết liễu ta đi.|I am tired. End it.
Tha mạng cho Gareth?|Spare Gareth's life?
Ngươi… tha cho ta?|You… spare me?
Vậy hãy cầm huy hiệu của ngài. Cái tên khắc trên đó đã mờ.|Then take his badge. The name carved on it has faded.
Khi ngươi cần, ta sẽ tới.|When you need me, I will come.
Huy hiệu mờ tên|The Faded Badge
Cuối cùng… ta cũng được về.|At last… I can go home.
Con ngựa này… nó nhận ra ngươi.|This horse… it knows you.
Ta chưa từng gặp nó.|I have never seen it before.
Kiếm chỉ lấy được trí nhớ của con người.|The sword can only take the memories of people.
Thú vật thì không quên.|Animals do not forget.
Kiếm lấy trí nhớ? Của ai?|The sword takes memories? Whose?
Của những người thương ngươi.|Those of the people who love you.
Mỗi lần ngươi mượn sức nó, lại có người quên ngươi.|Each time you borrow its strength, someone forgets you.
Chương III|Chapter III
Chén máu|The Cup of Blood
Để ta cho ngươi xem một thứ.|Let me show you something.
Một bàn ăn. Ba cái bát.|A table. Three bowls.
Và một người đàn ông không có mặt.|And a man without a face.
Đó là ai?|Who is he?
Thắng ta đi, rồi ta nói.|Defeat me, and I will tell you.
Kẻ giữ chén máu|Keeper of the Blood Cup
Người đàn ông ấy… chẳng còn ai nhớ hắn.|That man… no one remembers him now.
Từng có kẻ quỳ đúng chỗ này, và cũng bị quên như thế.|Another once knelt right here, forgotten the same way.
Uống đi. Cả thế giới sẽ nhớ ngươi.|Drink. The whole world will remember you.
Uống máu quỷ?|Drink the demon blood?
+2 điểm|+2 points
Ngươi… đã uống sao?|You… drank it?
Mordath cũng bắt đầu như thế.|That is how Mordath began.
Hắn chỉ muốn có người nhớ mình.|He only wanted someone to remember him.
Ngươi đổ nó đi được.|You were able to pour it away.
Mordath thì không.|Mordath was not.
Hàng vạn người ngã xuống ở đây. Không ai nhớ tên họ.|Tens of thousands fell here. No one knows their names.
Hãy cắm kiếm và quỳ xuống. Họ sẽ trả lời ngươi.|Plant your sword and kneel. They will answer you.
Cảm ơn… bạn của ta.|Thank you… my friend.
Chương IV|Chapter IV
Nước không quên|Water Does Not Forget
Ngươi lại tới.|You have come again.
Ta chưa từng tới đây.|I have never been here.
Ngươi thì quên. Nước thì không.|You forget. Water does not.
Đêm ấy ngươi rửa kiếm ở bờ này, và gọi tên hai người.|That night you washed your sword here, and called two names.
Hai người nào?|Which two?
Ta đã hứa với Merlin là không nói.|I promised Merlin I would not say.
Dưới đáy hồ có một hiệp sĩ.|A knight lies at the bottom of the lake.
Ông ấy phản bội người bạn thân nhất, rồi xin ta cho quên đi.|He betrayed his dearest friend, then begged me to let him forget.
Nhưng nước không biết quên.|But water cannot forget.
Hãy cho ông ấy yên nghỉ.|Give him his rest.
Làm sao ta ra được giữa hồ?|How do I reach the middle of the lake?
Cứ bước đi. Nước sẽ đỡ chân ngươi.|Just walk. The water will carry you.
Về đi. Ở đây chỉ có nước và một kẻ có tội.|Go home. There is only water here, and a guilty man.
Ông là ai?|Who are you?
Lancelot. Tên thì ta còn nhớ.|Lancelot. The name, I still remember.
Ta đã phản bội một người. Ta không nhớ là ai.|I betrayed someone. I don't remember who.
Nhưng tội thì còn nguyên.|But the guilt is still whole.
Thanh kiếm ấy… ta biết nó.|That sword… I know it.
Rút kiếm đi. Để xem nó có còn biết ta không.|Draw it. Let us see if it still knows me.
Lần này không ai được bỏ chạy. Kể cả ta.|This time no one runs away. Not even me.
Hiệp sĩ chết đuối|The Drowned Knight
Nước lên rồi.|The water is rising.
Đừng tha cho ta!|Do not spare me!
Phải rồi… chính là thanh kiếm của ngài.|Yes… it is his sword.
Ta từng thề giữ lưng cho ngài. Rồi ta quay lưng đi.|I swore to guard his back. Then I turned mine.
Nếu ngươi gặp ngài, hãy nói là Lancelot xin lỗi.|If you meet him, tell him Lancelot is sorry.
Đứng dậy đi. Ông tự nói với ngài.|Get up. Tell him yourself.
Nước không cho ta đi, cũng không cho ta chết. Chỉ thanh kiếm ấy làm được.|The water will not let me leave, nor let me die. Only that sword can.
Ta xin ngươi. Đừng để ta chìm thêm lần nữa.|I beg you. Don't let me sink again.
Không còn cách nào khác.|There is no other way.
Giết|Kill
Ông ấy ngủ rồi. Nước nhẹ hẳn đi.|He sleeps now. The water feels so light.
Hãy cầm lấy chiếc nhẫn này. Nó là một giọt của hồ.|Take this ring. It is one drop of the lake.
Hồ sâu bao nhiêu, sức trong ngươi sẽ sâu bấy nhiêu.|As deep as the lake, so deep will your power be.
Đi đi. Phía đông có khói. Con rồng đã bay về đồng lúa mì.|Go. There is smoke in the east. The dragon flew to the wheat fields.
Hai cái tên ta đã gọi… bà vẫn không nói sao?|The two names I called… you still won't say?
Rồi chính ngươi sẽ đọc thấy tên mình.|Soon you will read your own name.
Đã cất trong kho đồ|Kept in your inventory
Chương V|Chapter V
Con rồng khóc|The Weeping Dragon
Rồng ở trên trời. Hãy gọi mặt đất kéo nó xuống.|The dragon is in the sky. Call the earth to pull it down.
Rồng Lửa|Fire Dragon
Kẻ không quên|The One Who Remembers
Nhìn mắt nó kìa. Nó đang khóc.|Look at its eyes. It is weeping.
Không ai xích nó cả. Nó tự đi theo Mordath.|No one chained it. It follows Mordath by choice.
Vì sao?|Why?
Vì chỉ còn mình nó nhớ hắn từng là ai.|Because it alone remembers who he used to be.
Tha cho rồng?|Spare the dragon?
Hơi thở của nó… làm chữ trên huy hiệu sáng lên.|Its breath… is lighting up the letters on the badge.
Một cái tên. Đừng đọc lên vội.|A name. Don't speak it yet.
Hãy đợi đúng người cần nghe nó.|Wait for the one who needs to hear it.
Nó vừa gọi tên thật của hắn đấy.|It just called him by his true name.
Tiếc là không ai hiểu tiếng rồng.|A pity no one understands dragons.
Kiếm lửa|Flame Sword
Lửa rồng đã nhập vào kiếm.|The dragon's fire has entered the blade.
Kẻ cuối cùng còn nhớ Mordath… vừa chết rồi.|The last one who remembered Mordath… has just died.
Đến lúc ngươi đọc cuốn sách này rồi.|It is time you read this book.
Đây là tên những người từng cầm kiếm.|These are the names of all who held the sword.
Mười cái đầu là mười kỵ sĩ ngươi vẫn gọi ra trận.|The first ten are the knights you call into battle.
Cái tên cuối cùng…|The last name…
…là Văn Lâm.|…is Văn Lâm.
Năm năm trước, ngươi đã rút kiếm một lần rồi.|Five years ago, you drew the sword once before.
Để cứu vợ và con gái ngươi.|To save your wife and daughter.
Elaine… và Lyn?|Elaine… and Lyn?
Elaine… Vậy đứa bé trong căn nhà cháy…|Elaine… Then the child in the burning house…
Họ quên ngươi. Đó là cái giá.|They forgot you. That was the price.
…Là con gái ngươi.|…was your daughter.
Còn trí nhớ của ngươi, chính ta đã lấy đi.|And your own memory, I took that myself.
Ta tưởng như thế là thương ngươi.|I thought it was a kindness.
Ta phải về nhà.|I have to go home.
Nó muốn bạn cũ dừng lại|It wants its old friend to stop
Chương VI|Chapter VI
Vị vua bị xoá tên|The King Without a Name
Trong lưỡi kiếm có một vị vua đang nhìn ta.|A king is looking at me from inside the blade.
Đôi mắt ấy… giống hệt kẻ ngồi trên ngai.|Those eyes… the same as the one on the throne.
Ngươi cũng đứng ngoài cửa sổ nhà mình rồi, phải không?|You have stood outside your own window too, haven't you?
Ta từng là vua của họ. Ta rút kiếm cứu cả vương quốc.|I was their king. I drew the sword and saved the kingdom.
Khi ta về, lính gác đuổi ta ra ngoài tuyết.|When I came home, the guards drove me out into the snow.
Hoàng hậu hỏi ta là ai.|My queen asked me who I was.
Không ai nhớ ta vì điều tốt.|No one remembered me for the good I did.
Vậy thì cả thế giới sẽ nhớ ta vì sợ!|Then the whole world will remember me in fear!
Quỷ Vương|The Demon King
Vua không chịu chết|The King Who Would Not Die
Ta không nhớ ngươi là ai. Ta chỉ nhớ là mình phải đến.|I don't remember who you are. Only that I had to come.
Giết ta đi. Rồi kẻ khác sẽ ngồi vào chiếc ghế này.|Kill me. Another will sit in this chair.
Nghe đi. Quỷ vẫn đang tràn lên.|Listen. The demons are still coming.
Gọi ta một lần cuối. Mọi con quỷ sẽ tan biến.|Call on me one last time. Every demon will vanish.
Đổi lại, không còn ai nhớ ngươi. Kể cả chính ngươi.|In return, no one will remember you. Not even yourself.
Dùng sức mạnh cuối cùng của kiếm?|Use the sword's last power?
Miễn là họ được sống.|As long as they live.
Không. Ta… chỉ muốn họ nhớ ta.|No. I… only want them to remember me.
Ngươi đã uống máu quỷ. Ngươi là của ta.|You drank the demon blood. You are mine.
Đội ta lên. Rồi cả thế giới sẽ nhớ.|Put me on. The whole world will remember.
Không. Về đi. Về đi…|No. Go home. Go home…
…Ta không biết tên ông.|…I don't know your name.
Thấy chưa? Đến ngươi cũng không nhớ.|You see? Even you don't remember.
Đội ta lên. Rồi cả thế giới sẽ nhớ ngươi.|Put me on. The whole world will remember you.
Về thôi, Arthur.|Let's go home, Arthur.
Về đâu? Con gái ngươi cháy trong căn nhà ấy.|Home? Your daughter burned in that house.
Còn ngươi thì quay lưng đi.|And you turned your back.
Đội ta lên. Ngươi không còn nhà để về nữa.|Put me on. You have no home to go back to.
…Ngươi vừa gọi ta là gì?|…What did you just call me?
Arthur. Đó là tên ông.|Arthur. That is your name.
Đó… là ta.|That… is me.
Hai mươi năm rồi… mới có người gọi tên ta.|Twenty years… since anyone called me by name.
Lancelot nhờ ta nói lời xin lỗi.|Lancelot asked me to say he is sorry.
Ta tha cho ông ấy từ lâu rồi.|I forgave him long ago.
Ngoài kia… tuyết tạnh chưa?|Out there… has the snow stopped?
Tạnh rồi.|It has stopped.
Vậy thì… ta về đây.|Then… I am going home.
Khoan!|Wait!
Sức mạnh|Strength
Máu|Health
Phép|Magic
Nhanh nhẹn|Agility
Kiếm khí|Sword Wave
Thánh Quang Trảm|Holy Light Slash
Vạn kiếm|Ten Thousand Swords
Tường thánh|Holy Wall
Chặn 10 đòn|Blocks 10 blows
Thánh kỵ sĩ|Holy Knights
10 kỵ sĩ, 30 giây|10 knights, 30 seconds
Kỵ sĩ trắng|White Knight
Mọc cánh, cưỡi bạch mã 75 giây, mỗi nhát giáo phóng kiếm khí. Giữ nút chém: xuống ngựa, choáng mọi kẻ địch trong 200 m|Grow wings and ride a white horse for 75 seconds; every lance thrust fires a sword wave. Hold attack: dismount and stun every enemy within 200 m
Thánh thư|Holy Scripture
Hồi 50% máu và giáp|Restores 50% health and armour
Thổ thuật|Earth Magic
Nhấc bổng cả bầy rồi cho nổ tung, dưới 20% máu là gục|Lifts the whole pack and blows it apart; anyone below 20% health dies
Kiếm Ánh Sáng|Swords of Light
8 kiếm bay quanh người, đánh xa 100 m. Chạm: phóng một thanh. Giữ: phóng hết|8 swords circle you, reach 100 m. Tap: launch one. Hold: launch all
Tai họa của Chúa trời|Calamity of God
Giáp hoàng kim 60 giây, máu gấp đôi. Mỗi nhát chém phóng kiếm khí, thêm 200 sát thương, càng chém càng nhanh tới gấp đôi|Golden armour for 60 seconds, double health. Every slash fires a sword wave with 200 extra damage, and you strike faster and faster, up to double speed
Kiếm thánh|Sword Saint
Linh hồn nhà vua trồi lên từ hồ, vung kiếm ba nhát|The king's spirit rises from the lake and swings three times
Kiếm Vực|Sword Domain
Lãnh địa 500 m, 50 giây: kẻ địch đứng im, mỗi nhát chém trúng tất cả. Giữ nút chém: năm kiếm cắm vào một điểm, kiếm cuối to gấp 5|A 500 m domain for 50 seconds: enemies are frozen and every slash hits them all. Hold attack: five swords strike one point, the last one 5 times larger
Giáp hiệp sĩ|Knight Armour
Kỷ luật|Discipline
đỡ hoặc né chính xác thì hồi 25% giáp|a perfect parry or dodge restores 25% armour
Giáp Grumak|Grumak Armour
Địa chấn|Earthquake
đòn mạnh rung đất, đỡ gần như không mất máu|heavy attacks shake the ground, blocking costs almost no health
Giáp Hắc Kỵ|Black Rider Armour
Bóng đêm|Night Shade
né xong chém mạnh gấp rưỡi, đòn chém +12%|attacks after a dodge hit 50% harder, slashes +12%
Giáp Huyết Thuật|Blood Mage Armour
Hút máu|Life Steal
chém trúng thì hồi máu, mana hồi nhanh gấp rưỡi|hits restore health, mana recovers 50% faster
Giáp Người Đá|Stone Man Armour
Thân đá|Stone Body
không bị đánh bật, giáp tự liền lại|cannot be knocked back, armour repairs itself
Giáp Vảy Rồng|Dragon Scale Armour
Long hoả|Dragon Fire
đòn mạnh thiêu đốt, bớt 30% lửa và đòn đỏ|heavy attacks burn, 30% less damage from fire and red attacks
Giáp Băng|Ice Armour
Hàn khí|Frost
kẻ đánh ngươi hoặc trúng đòn mạnh bị chậm lại|enemies who hit you, or take a heavy attack, are slowed
Cứu ngươi một lần khi sắp gục|Saves you once when you are about to fall
Quà của một đứa trẻ|A gift from a child
Nanh Sói|Wolf Fang
Hạ một kẻ địch hồi 4% máu|Each kill restores 4% health
Mắt Quạ|Raven Eye
Đỡ và né chính xác dễ hơn|Perfect parries and dodges are easier
Phản kích mạnh hơn 30%|Counters hit 30% harder
Kỉ vật của một hiệp sĩ|A knight's keepsake
Giọt Hồ Thiêng|Drop of the Holy Lake
Thêm 50 mana|+50 mana
Nhẫn Nàng Hồ|Ring of the Lady
Nâng mana từ 100 lên 200|Raises mana from 100 to 200
Quà của Nàng Hồ|A gift from the Lady of the Lake
Than Hồng|Ember
Nộ đầy nhanh hơn 30%|Rage fills 30% faster
Tim Hồng Ngọc|Ruby Heart
Thêm 25% máu|+25% health
Trăng Lam|Blue Moon
Thêm 80 mana|+80 mana
Nhật Nguyệt|Sun and Moon
Thêm 20% máu và 60 mana|+20% health and 60 mana
Chén Avalon|Cup of Avalon
Thêm 40% máu và 100 mana|+40% health and 100 mana
Giáp Bạch Mã|White Barding
Bộ giáp đầu tiên của bạch mã|The white horse's first armour
Giáp Hắc Thiết|Black Iron Barding
Trên yên bớt 40% sát thương|40% less damage in the saddle
Giáp Hoàng Kim|Golden Barding
Cưỡi lâu thêm 25 giây|Ride for 25 more seconds
Kẻ bị ngựa húc bốc cháy|Enemies rammed by the horse catch fire
Nộ đã đầy: đủ cho một chiêu mạnh hoặc hai chiêu vừa|Rage is full: one great skill or two lesser ones
Đòn kết|Finisher
Quỷ đang đỡ: giữ nút kiếm để chém mạnh|The demon is blocking: hold the sword button for a heavy attack
Quỷ choáng: chém ngay để phản kích|The demon is stunned: strike now to counter
Đỡ chính xác|Perfect parry
Né chính xác|Perfect dodge
Vuốt mạnh sang bên để đổi mục tiêu|Swipe hard to the side to change target
Liên hoàn ảnh|Shadow Combo
Phản kích|Counter
Giữ 2 giây: ba đường kiếm khí|Hold 2 seconds: three sword waves
Giữ nút để tụ lực, thả ra để chém|Hold to charge, release to slash
Giữ nút nộ để đổi chiêu|Hold the rage button to change skill
Phím Q: đổi chiêu nộ|Press Q to change rage skill
Chém nhẹ|Light attack
Chạm nút kiếm. Chạm liền tay để nối thành chuỗi.|Tap the sword button. Keep tapping to chain blows.
Bấm chuột trái. Bấm liền tay để nối thành chuỗi.|Left click. Keep clicking to chain blows.
Còn xa quá. Lại gần quỷ rồi chém.|Too far. Move closer to the demon, then strike.
Chém mạnh|Heavy attack
Quỷ giơ vũ khí đỡ. Giữ nút kiếm tới khi vòng sáng đầy, rồi thả.|The demon is blocking. Hold the sword button until the ring fills, then release.
Quỷ giơ vũ khí đỡ. Giữ chuột trái tới khi vòng sáng đầy, rồi thả.|The demon is blocking. Hold the left button until the ring fills, then release.
Chém nhẹ bị chặn lại. Giữ lâu hơn rồi mới thả.|Light attacks are blocked. Hold longer before you release.
Kết liễu|Execute
Quỷ choáng rồi. Chém thêm một nhát!|The demon is stunned. One more blow!
Nó quỵ xuống. Chạm nút đỏ để kết liễu.|It is on its knees. Tap the red button to finish it.
Nó quỵ xuống. Bấm F để kết liễu.|It is on its knees. Press F to finish it.
Đỡ đòn|Block
Quỷ chém thì giữ nút đỡ. Kiếm chặn đòn, chỉ mất chút máu.|When the demon swings, hold the block button. Your sword stops the blow and you lose little health.
Quỷ chém thì giữ chuột phải. Kiếm chặn đòn, chỉ mất chút máu.|When the demon swings, hold the right button. Your sword stops the blow and you lose little health.
Trúng đòn rồi. Giữ nút đỡ trước khi quỷ chém tới.|You were hit. Hold block before the blow lands.
Quỷ hở sườn. Phản kích ngay!|The demon is wide open. Counter now!
Chậm mất rồi. Nút kiếm sáng vàng thì chém liền.|Too slow. Strike as soon as the sword button glows gold.
Đừng giữ. Vòng sáng khép vào nút thì chạm đỡ một cái.|Don't hold. Tap block once when the ring closes on the button.
Đừng giữ. Vòng sáng khép vào nút thì bấm chuột phải một cái.|Don't hold. Right click once when the ring closes on the button.
Khiên hiện ra là quỷ hở sườn. Chạm nút kiếm!|The shield flash means it is wide open. Tap the sword!
Khiên hiện ra là quỷ hở sườn. Bấm chuột trái!|The shield flash means it is wide open. Left click!
Tự làm lại|Now on your own
Lần này thời gian không đứng lại. Đỡ đúng lúc rồi phản kích.|This time the clock won't stop for you. Parry in time, then counter.
Né đòn|Dodge
Quỷ loé đỏ: đòn này không đỡ được. Chạm nút né đúng lúc.|A red flash means this blow can't be blocked. Tap dodge just in time.
Quỷ loé đỏ: đòn này không đỡ được. Bấm phím cách đúng lúc.|A red flash means this blow can't be blocked. Press Space just in time.
Quỷ lỡ đà, thời gian chậm lại. Chém ngay!|The demon overreaches and time slows. Strike now!
Tự né một lần|Dodge on your own
Kéo cần để chọn hướng né. Né tốn 10 mana.|Drag the stick to choose a direction. A dodge costs 10 mana.
Giữ W A S D để chọn hướng né. Né tốn 10 mana.|Hold W A S D to choose a direction. A dodge costs 10 mana.
Quay mặt về phía quỷ, rồi giữ nút này.|Face the demon, then hold this button.
Thả sớm quá. Giữ lâu hơn một chút.|Released too early. Hold a little longer.
Càng giữ, kiếm càng sáng và càng to. Đợi đủ ba chấm.|The longer you hold, the brighter and larger the blade. Wait for all three dots.
Tụ lực|Charge
Thả tay để chém!|Release to slash!
Né hay chém thì mất thế. Giữ nút tới khi đủ ba chấm.|Dodging or attacking breaks the stance. Hold until all three dots light up.
Được rồi, nhưng mới tụ có chút. Giữ gần đủ 3 giây xem.|That works, but it was barely charged. Try holding nearly 3 seconds.
Chém trượt. Nhìn thẳng vào quỷ rồi mới thả tay.|Missed. Look straight at the demon before you release.
Quỷ giẫm lên vết nứt thì đi chậm, đánh chậm. Tốn 100 mana, hồi 120 giây.|Demons on the crack move and strike slowly. Costs 100 mana, 120 s cooldown.
Vết nứt|The crack
Hạ nốt con quỷ|Finish the demon
Chém nhẹ, chém mạnh hay kết liễu đều được.|Light attack, heavy attack or finisher, your choice.
Khoá mục tiêu|Lock on
Chạm nút vòng ngắm: mắt luôn bám theo một kẻ.|Tap the target button: your eyes stay on one enemy.
Bấm T: mắt luôn bám theo một kẻ.|Press T: your eyes stay on one enemy.
Vuốt mạnh sang bên để đổi sang kẻ kia.|Swipe hard to the side to switch to the other one.
Rê chuột mạnh sang bên để đổi sang kẻ kia.|Flick the mouse to the side to switch to the other one.
Đổi mục tiêu|Change target
Hạ cả hai|Defeat both
Dùng mọi thứ vừa học. Chạm vòng ngắm lần nữa để tắt khoá.|Use everything you have learned. Tap the target button again to unlock.
Dùng mọi thứ vừa học. Bấm T lần nữa để tắt khoá.|Use everything you have learned. Press T again to unlock.
Thanh đỏ. Cạn là ngã xuống, lên cấp sẽ hồi lại.|The red bar. Empty, and you fall. Levelling up refills it.
Thanh xanh. Né và kĩ năng đều tốn, đứng yên cũng tự hồi.|The blue bar. Dodges and skills use it. It refills by itself.
Nộ|Rage
Thanh vàng. Chém trúng và đỡ trúng thì đầy, để tung chiêu nộ.|The golden bar. Hits and parries fill it. Spend it on rage skills.
Di chuyển|Move
Đặt ngón trái lên màn hình rồi kéo để đi. Kéo hết cỡ để chạy.|Put your left thumb on the screen and drag to walk. Drag all the way to run.
Giữ phím W A S D để đi.|Hold W A S D to walk.
Nhìn quanh|Look around
Vuốt nửa phải màn hình để xoay mắt.|Swipe the right half of the screen to look around.
Rê chuột để xoay mắt.|Move the mouse to look around.
Tới thanh kiếm|Go to the sword
Đi theo dấu thoi vàng.|Follow the golden diamond.
Giữ để tụ lực, tối đa 3 giây, rồi thả ra chém thẳng. Tốn 100 mana, hồi 120 giây.|Hold to charge, up to 3 seconds, then release to slash straight ahead. Costs 100 mana, 120 s cooldown.
Chạm: một đường kiếm khí. Giữ 2 giây: ba đường.|Tap: one sword wave. Hold 2 seconds: three waves.
Chạm: mưa kiếm dội xuống quanh ngươi. Tốn hết mana.|Tap: swords rain down around you. Uses all your mana.
Chạm nút vàng để tung chiêu.|Tap the golden button to unleash it.
Phím R để tung chiêu.|Press R to unleash it.
Chạm nút vàng để tung chiêu. Giữ để đổi chiêu khác.|Tap the golden button to unleash it. Hold to change skill.
Phím R để tung chiêu. Phím Q để đổi chiêu khác.|Press R to unleash it. Press Q to change skill.
Sớm quá. Đợi vòng sáng chạm vào nút.|Too early. Wait until the ring touches the button.
Trễ quá. Bấm sớm hơn một chút.|Too late. Press a little earlier.
Đỡ ngay!|Block now!
Né ngay!|Dodge now!
Bỏ qua|Skip
X: bỏ qua|X: skip
Ngươi đánh như kẻ chẳng còn gì để mất.|You fight like a man with nothing left to lose.
Ta không nhớ mình từng có gì.|I don't remember ever having anything.
Vậy là ngươi may mắn hơn ta!|Then you are luckier than I am!
Ngươi không muốn biết ai ngồi ở ghế thứ ba sao?|Don't you want to know who sat in the third chair?
Muốn.|I do.
Vậy hạ kiếm xuống, và uống đi!|Then lower your sword, and drink!
Vợ ngươi mở cửa, rồi hỏi ngươi là ai. Đúng không?|Your wife opened the door and asked who you were. Didn't she?
Cô ấy vẫn dọn ba cái bát.|She still sets three bowls.
Câm đi! Không ai dọn bát cho ta cả!|Silence! No one sets a bowl for me!
Bấm liên tục để đẩy lùi!|Tap fast to push back!
Giữ nút để rút kiếm|Hold to draw the sword
Giữ chặt, đừng buông!|Hold tight, don't let go!
Còn 5% máu: chạm nút đỏ để kết liễu|5% health left: tap the red button to finish it
Choáng|Stunned
Quỷ choáng: giữ nút kiếm để tung đòn kết|The demon is stunned: hold the sword button for a finisher
Chạm: phóng một kiếm. Giữ: phóng hết|Tap: launch one sword. Hold: launch all
Bấm: phóng một kiếm. Giữ: phóng hết|Click: launch one sword. Hold: launch all
Nghĩa địa cổ|Old Graveyard
Vòng đá phương Bắc|Northern Stone Circle
Rừng sồi già|Old Oak Wood
Tu viện hoang|Ruined Abbey
Cánh đồng lúa mì|Wheat Fields
Thành Quỷ|Demon Castle
Giáp|Armour
Chiêu nộ|Rage
Bùa|Amulets
Giáp ngựa|Horse
Đã vỡ để cứu ngươi|It broke to save you
Cần có chiêu nộ Kỵ sĩ trắng|Needs the White Knight rage skill
Mật khẩu|Password
Đóng|Close
Giữ nút chém: xuống ngựa và làm choáng quanh mình|Hold attack: dismount and stun everyone around you
Người Lái Đò|The Ferryman
Đò của ta chở được một người.|My boat has room for one.
Bước lên là quên hết. Ngươi muốn quên ai?|Step aboard and forget it all. Whom do you wish to forget?
Không. Ta muốn nhớ.|No. I want to remember.
Vậy thì đi bộ. Dưới đáy hồ.|Then walk. Along the bottom of the lake.
Khách quen. Đò vẫn còn một chỗ.|A familiar face. There is still one seat.
Nước lên rồi! Xuống đò đi!|The water is rising! Get in the boat!
Trả tiền đò đi!|Pay your fare!
Chìm rồi sẽ hết đau.|Once you sink, it stops hurting.
Ai lên đò cũng cảm ơn ta.|Everyone who boards thanks me.
Đò… trôi mất rồi…|My boat… has drifted away…
Lần này, ta không quay lưng nữa.|This time, I will not turn my back.
Quỷ! Chạy mau!|Demons! Run!
Cứu làng với!|Help the village!
Thịt tươi tự bước tới bàn của ta.|Fresh meat, walking right up to my table.
Đứng yên nào. Ta chặt nhanh lắm.|Hold still. I chop quickly.
Vẫn đứng được à? Thịt dai ta mới thích!|Still standing? I like my meat tough!
Đau! Ta sẽ băm ngươi thật nhỏ!|That hurt! I'll mince you!
Nghe tiếng xương kìa!|Listen to those bones!
Đừng chạy, thịt sẽ chua mất!|Don't run, it sours the meat!
Một nhát nữa thôi!|Just one more cut!
Con dao của ta… cùn rồi…|My cleaver… has gone blunt…
Khẽ thôi. Các con ta đang ngủ.|Hush. My children are sleeping.
Ngươi đánh thức chúng rồi. Chúng đói lắm.|You woke them. They are so hungry.
Các con ta vẫn nhớ mùi của ngươi.|My children still remember your scent.
Dậy đi, các con! Ăn nó đi!|Wake up, children! Eat!
Ngoan nào, đừng khóc.|There now, don't cry.
Để mẹ ru ngươi ngủ.|Let mother sing you to sleep.
Các con nhìn mẹ săn mồi này!|Children, watch mother hunt!
Các con… chạy đi…|Children… run…
Ta cũng từng cầm một thanh kiếm sáng như thế.|I once held a sword as bright as that.
Ta đứng đây chờ người nói cho ta biết.|I stand here waiting for someone to tell me.
Ngươi lại đến. Ngươi còn nhớ tên mình chứ?|You again. Do you still remember your own name?
Thanh kiếm ấy… đưa nó đây!|That sword… give it to me!
Buông kiếm đi, khi còn kịp.|Let go of it, while you still can.
Ta từng đánh giống hệt ngươi.|I used to fight just like you.
Tên ta… là gì?|What… is my name?
Chưa… ta vẫn chưa nhớ ra…|Not yet… I still can't remember…
Ta chưa được phép gục!|I am not allowed to fall yet!
Khoan… ta nhớ ra rồi. Tên ta là…|Wait… I remember now. My name is…
Đầm này nhớ mặt mọi kẻ đã chìm.|This mire remembers every face that sank.
Nó thì thầm rằng ngươi từng có một mái nhà.|It whispers that you once had a home.
Bùn vẫn còn giữ dấu chân ngươi.|The mud still holds your footprints.
Nước ơi, dâng lên! Nuốt lấy hắn!|Rise, waters! Swallow him!
Chìm đi. Dưới này yên lắm.|Sink. It is so quiet down here.
Ngươi nghe họ gọi chưa?|Can you hear them calling?
Bùn sẽ khép mắt cho ngươi.|The mud will close your eyes.
Đầm lầy… sẽ nhớ ngươi…|The mire… will remember you…
Ta. Ngủ. Nghìn năm.|I. Slept. A thousand years.
Ngươi. Ồn. Quá.|You. Too. Loud.
Vẫn. Ồn.|Still. Loud.
Đá… nứt… Ta… giận!|Stone… cracks… I… rage!
Nhỏ. Yếu. Vỡ.|Small. Weak. Broken.
Nằm. Xuống.|Lie. Down.
Im. Lặng.|Be. Quiet.
Lại… được ngủ… rồi…|Sleep… again… at last…
Ngươi lạnh à? Lại gần đây cho ấm.|Are you cold? Come closer and warm up.
Ta sẽ sưởi ngươi tới khi chỉ còn tro.|I will warm you until only ash is left.
Tro của ngươi còn ấm lắm.|Your ashes are still so warm.
Cháy lên! Cháy nữa lên!|Burn! Burn brighter!
Thơm mùi thép nung!|I love the smell of hot steel!
Giáp ngươi chảy ra rồi kìa!|Look, your armour is melting!
Nhảy đi! Nhảy trong lửa đi!|Dance! Dance in the fire!
Lạnh… sao mà lạnh thế…|Cold… why is it so cold…
Tới lượt ngươi, Lam!|Your turn, Azure!
Kẻ này cũng khá đấy!|This one isn't bad!
Trả Lam lại đây!|Give Azure back to me!
Một mình ta cũng đủ!|I am enough on my own!
Lam! Ngươi sẽ trả giá!|Azure! You will pay for this!
Lam… đừng dừng lại…|Azure… don't stop…
Chờ ta với… Lam…|Wait for me… Azure…
Kết thúc hắn đi, Hồng!|Finish him, Crimson!
Chậm quá! Chậm quá!|Too slow! Too slow!
Trả Hồng lại đây!|Give Crimson back to me!
Ta đánh thay phần của Hồng!|I fight for Crimson too!
Hồng ơi! Ta sẽ xé xác hắn!|Crimson! I will tear him apart!
Hồng… chạy đi…|Crimson… run…
Hồng… ta tới đây…|Crimson… I'm coming…
Nghe tiếng chân hắn chưa, Lam?|Do you hear his steps, Azure?
Nghe rồi. Chỉ có một mình thôi, Hồng.|I do. He is all alone, Crimson.
Vậy mỗi ta một nửa.|Then half for each of us.
Hắn lại đến kìa. Lần này chia cho đều nhé.|He is back. Let's share him evenly this time.
Ta không nhớ vì sao mình theo ngài Mordath.|I don't remember why I follow Lord Mordath.
Chỉ nhớ đêm đó tuyết rơi mãi, và ta đứng gác.|Only that the snow kept falling, and I stood guard.
Ông có thể thôi canh gác rồi.|You can stop standing guard now.
Chưa ai ra lệnh cho ta nghỉ.|No one has given the order to rest.
Cổng vẫn đóng. Về đi.|The gate is still closed. Go home.
Tuyết ơi, rơi xuống đi!|Fall, snow! Fall!
Đóng băng cùng ta!|Freeze with me!
Máu ngươi đông lại rồi.|Your blood is freezing.
Đứng yên. Tuyết sẽ phủ kín ngươi.|Stand still. The snow will cover you.
Lạnh dần… rồi sẽ hết đau.|Colder… and then the pain ends.
Tuyết… ngừng rơi rồi sao…|The snow… has it stopped…
Máy không mở được đồ hoạ 3D. Hãy cập nhật iOS hoặc thử trình duyệt khác.|This device could not start 3D graphics. Please update iOS or try another browser.
Đồ Tể|The Butcher
Quỷ Mẫu|Demon Mother
Hiệp Sĩ Không Tên|The Nameless Knight
Phù Thủy Đầm Lầy|Witch of the Mire
Người Đá|Stone Man
Quỷ Lửa|Fire Demon
Hồng Kiếm|Crimson Blade
Lam Kiếm|Azure Blade
Hồng|Crimson
Lam|Azure
Tướng Băng|Ice General
Song Kiếm|Twin Blades
Lớp đá rất dày: chém mạnh để phá thế|The stone is thick: use heavy attacks to break its guard
Cột sáng đỏ: mini boss đang canh giữ phần thưởng|Red pillar of light: a mini boss guards a reward
Dễ|Easy
Quái ít và chậm|Fewer, slower foes
Thường|Normal
Cân bằng|Balanced
Khó|Hard
Đông và dồn dập|Many and relentless
Không nương tay|No mercy
Ngày xưa có một vị vua rất tốt. Không còn ai nhớ tên ông.|Once there was a good king. No one remembers his name.
Đêm tuyết ấy, ông gõ từng cánh cửa. Không ai nhận ra ông.|One snowy night he knocked on every door. No one knew him.
Rồi quỷ dữ tràn xuống. Chúng gọi chủ mình là Mordath.|Then the demons came. They called their master Mordath.
Kỵ sĩ của nhà vua lao ra. Không ai trở về.|The king's knights rode out. None returned.
Rồng thiêu rụi từng ngôi làng. Mỗi nơi chỉ chừa lại một người.|The dragon burned village after village, leaving one alive in each.
Ngai vàng bỏ trống. Không ai nhớ nó từng là của ai.|The throne stood empty. No one remembered whose it was.
Merlin cắm Excalibur trở lại vào đá, và chờ.|Merlin drove Excalibur back into the stone, and waited.
Đêm nay, một hiệp sĩ lang bạt đi ngang qua. Tên anh là Văn Lâm.|Tonight a wandering knight passes by. His name is Văn Lâm.
Vị vua già ra đi. Lần này, có người gọi tên ông.|The old king is gone. This time, someone called his name.
Văn Lâm đặt Excalibur xuống. Anh không cần nó nữa.|Văn Lâm lays Excalibur down. He no longer needs it.
Rồi anh gõ một cánh cửa. “Ngài tìm ai?”|Then he knocks on a door. “Who are you looking for?”
“Ta là Văn Lâm. Ta muốn làm quen lại từ đầu.”|“I am Văn Lâm. I would like to start again from the beginning.”
Lyn kéo chiếc ghế thứ ba ra: “Cơm còn nóng ạ.”|Lyn pulls out the third chair: “Supper is still warm.”
Đi tới đâu anh cũng kể về vị vua bị lãng quên. Vì thế ngày nay ai cũng biết tên Arthur.|Wherever he went, he told of the forgotten king. That is why everyone today knows the name Arthur.
Văn Lâm đội vương miện quỷ. Từ nay cả thế giới phải nhớ anh.|Văn Lâm puts on the demon crown. Now the whole world must remember him.
Ai cũng thuộc tên anh. Không ai dám gọi.|Everyone knows his name. No one dares to say it.
Anh đốt ngôi làng đầu tiên, và chừa lại một người.|He burns the first village, and leaves one person alive.
Là bé Lyn. Cuối cùng con bé cũng nhớ mặt cha.|Little Lyn. At last she remembers her father's face.
Là Elaine. Cuối cùng cô cũng nhớ mặt chồng.|Elaine. At last she remembers her husband's face.
Thế giới được cứu. Không ai biết ai đã cứu.|The world is saved. No one knows by whom.
Merlin mở sách định ghi một cái tên, rồi không nhớ phải ghi tên ai.|Merlin opens his book to write a name, and cannot remember whose.
Rồi một đêm mưa, có hiệp sĩ lang bạt đi ngang tảng đá.|Then, one rainy night, a wandering knight passes the stone.
“Đêm thế này mà ngươi đi một mình sao?”|“Travelling alone, on a night like this?”
Đêm đó, Elaine lại dọn ba cái bát. Nhà chỉ có hai mẹ con.|That night Elaine set three bowls again. Only two live in the house.
Đêm đó, Elaine vẫn dọn ba cái bát. Nhà chỉ còn một mình cô.|That night Elaine still set three bowls. She lives there alone.
“Năm năm rồi tôi vẫn dọn thừa một cái. Tôi không biết vì sao.”|“Five years, and I still set one too many. I don't know why.”
Sáng sau, Văn Lâm quay lại ngôi làng mình đã cứu.|The next morning, Văn Lâm returns to the village he saved.
Elaine cúi chào như người lạ: “Nghe nói có ai đó đã cứu con tôi.”|Elaine bows as if to a stranger: “They say someone saved my child.”
Elaine đi ngang qua anh như người lạ. Cô vẫn tìm con trong đống tro.|Elaine walks past him like a stranger, still searching the ashes for her child.
“Tiếc là tôi không nhớ mặt.”|“I am sorry I can't recall his face.”
Không ai trong làng nhớ mặt người đã cứu họ.|No one in the village remembers the face of the man who saved them.
Đêm đó, Văn Lâm mơ thấy một bàn ăn, và một người đàn ông không có mặt.|That night Văn Lâm dreams of a table, and a man without a face.
Phù thuỷ từng đưa chén máu cho một người khác. Ông ta đã uống.|The witch once offered the cup of blood to another man. He drank it.
Từ đêm ấy, không ai còn dám quên hắn.|From that night on, no one dared forget him.
Năm năm trước, Văn Lâm rút Excalibur để cứu vợ và con gái.|Five years ago, Văn Lâm drew Excalibur to save his wife and daughter.
Khi quỷ tan đi, Elaine ngẩng lên hỏi: “Ngài là ai?”|When the demons were gone, Elaine looked up and asked: “Who are you?”
Đêm nay, anh đứng ngoài cửa sổ nhà mình. Trên bàn vẫn có ba cái bát.|Tonight he stands outside his own window. There are still three bowls on the table.
Đêm nay, anh đứng ngoài cửa sổ nhà mình. Ba cái bát, và chỉ một người ngồi.|Tonight he stands outside his own window. Three bowls, and only one person seated.
Elaine mở cửa: “Ngài tìm ai?”|Elaine opens the door: “Who are you looking for?”
“…Ta nhầm nhà.”|“…I have the wrong house.”
Ngày xưa, nhà vua có một người bạn thân nhất.|Long ago, the king had one dearest friend.
Người bạn ấy phản bội ông, rồi không dám quay về xin lỗi.|That friend betrayed him, and never dared return to say sorry.
Nhà vua vẫn để dành một chỗ ngồi. Cho tới ngày chính ông cũng bị quên.|The king still kept a seat for him. Until the day he, too, was forgotten.
Chưa có|None yet
Có|Yes
Không|No
Tiếp tục|Continue
Tác giả|Creator
Kịch bản|Story
Đạo diễn|Director
Thiết kế trò chơi|Game design
Thiết kế nhân vật|Character design
Thiết kế thế giới|World design
Thiết kế chiến đấu|Combat design
Hình ảnh|Art
Âm nhạc và âm thanh|Music and sound
Lập trình|Programming
Sản xuất|Producer
Một trò chơi của|A game by
Cảm ơn bạn đã chơi|Thank you for playing
Bát cơm thứ ba|The Third Bowl
Kết thúc tốt|Good ending
Sử sách không có vua nào tên Văn Lâm. Nhưng ngươi biết là có.|History knows no king named Văn Lâm. But you know better.
Vua của nỗi sợ|King of Fear
Kết thúc xấu|Bad ending
Chén máu đã chọn thay ngươi.|The cup of blood chose for you.
Ngươi gọi được tên hắn, nhưng không còn nhà để về.|You could call his name, but had no home to return to.
Muốn gọi được tên thật của Mordath, hãy tha cho những kẻ còn nhớ hắn.|To learn Mordath's true name, spare those who still remember him.
Kẻ đi đường|The Traveller
Kết thúc buồn|Sad ending
Không ai nhớ ngươi. Trừ người đang cầm máy.|No one remembers you. Except the one holding this screen.
Nút vòng ngắm: khoá mắt vào một kẻ địch|Target button: lock on to one enemy
Phím T: khoá mắt vào một kẻ địch|Press T to lock on to one enemy
Nút đỏ: kết liễu tất cả cùng lúc|Red button: finish them all at once
Tương tác|Interact
Chờ tới Chương I|Available from Chapter I
Máy không cho lưu|Saving is blocked here
Đã lưu|Saved
Lưu|Save
Bành trướng lãnh địa|Domain Expansion
Giữ nút chém: năm kiếm cắm vào một điểm|Hold attack: five swords strike one point
Thế giới trong game|The game world
Thông tin trận đấu|Battle status
Cấp và kinh nghiệm|Level and experience
Máu và giáp|Health and armour
Tạm dừng|Paused
Đọ sức với trùm|Clash with the boss
Chém. Chạm là đòn nhẹ, giữ là đòn mạnh|Attack. Tap for light, hold for heavy
Đỡ đòn bằng kiếm. Giữ để đỡ, bấm đúng lúc để phản kích|Block with the sword. Hold to block, tap in time to parry
Kĩ năng 1|Skill 1
Kĩ năng 2|Skill 2
Kĩ năng 3|Skill 3
Chọn chiêu nộ|Choose a rage skill
Phần thưởng|Reward
Nhận|Take
Cốt truyện|Story
Nâng cấp|Upgrades
điểm|points
Kho đồ|Inventory
Loại trang bị|Equipment type
Xong|Done
Chơi tiếp|Resume
Cài đặt|Settings
Thoát|Quit
Ngươi đã ngã xuống|You have fallen
Đánh lại|Try again
Chơi lại từ đầu|Start over
Trang đầu|Title screen
Nữ hiệp sĩ mặc giáp, một tay chống kiếm, một tay giữ cờ, sau lưng là nhà thờ lớn|A knight in armour, one hand on her sword, the other holding a banner, a cathedral behind her
Đang dựng vương quốc|Building the kingdom
Bắt đầu|Start
Tắt|Turn off
Xoá|Delete
Độ khó|Difficulty
Nhạc nền|Music
Âm thanh|Sound
Độ nhạy|Sensitivity
Góc nhìn|Field of view
Đồ hoạ|Graphics
Tự động|Auto
Thấp|Low
Vừa|Medium
Cao|High
Rung màn hình|Screen shake
Đảo trục dọc|Invert look
Hiện FPS|Show FPS
Lưu game|Save game
Ngôn ngữ|Language
WASD di chuyển, chuột trái chém (giữ để chém mạnh), chuột phải đỡ (đúng lúc để phản kích), phím cách né, 1 2 3 kĩ năng, R chiêu nộ, Q đổi chiêu nộ, F kết liễu, T khoá mục tiêu, E dùng.|WASD move, left click attack (hold for heavy), right click block (in time to parry), Space dodge, 1 2 3 skills, R rage skill, Q change rage skill, F finish, T lock on, E use.
Xem cốt truyện|Watch the story
Chương|Chapters
Chọn chương|Choose a chapter
Mở đầu|Prologue
Thanh kiếm trong đá|The sword in the stone
Chưa mở|Locked
Về Mở đầu|Back to the prologue
Về Chương I|Back to Chapter I
Về Chương II|Back to Chapter II
Về Chương III|Back to Chapter III
Về Chương IV|Back to Chapter IV
Về Chương V|Back to Chapter V
Về Chương VI|Back to Chapter VI
Trống|Empty
Ghi đè?|Replace?
Chắc chưa?|Are you sure?
Đang chơi|Now playing
Chưa có gì để lưu|Nothing to save yet
Bật âm thanh|Turn sound on
Tắt âm thanh|Turn sound off
Phiên bản|Version
Cập nhật|Updated
Có gì mới|What's new
Đã mở hết|All unlocked
Mở mọi chương, mọi chiêu. Nộ và mana không bao giờ cạn.|Every chapter, every skill. Rage and mana never run out.
Chọn giết trùm: mỗi trùm một đòn kết liễu riêng|Choose to kill a boss: each one has its own finisher
Bỏ cảnh giữ nút bắn chưởng, trận đánh trùm liền mạch|No more hold-to-blast scene, boss fights flow without a break
Mật khẩu mở mọi chương, mọi chiêu, mana không cạn|The password opens every chapter and skill, with endless mana
Cửa tu viện cổ ở Chương III đi qua được hết|Every door of the old abbey in Chapter III can be walked through
Văn Lâm|Văn Lâm
Toàn màn hình|Full screen
Thoát toàn màn hình|Exit full screen
Mở trang riêng|Open the game page
Mở trang này bằng Safari|Open this page in Safari
Chạm nút Chia sẻ|Tap the Share button
Chạm ••• rồi Chia sẻ|Tap ••• then Share
Chọn Thêm vào MH chính|Choose Add to Home Screen
Mở game từ biểu tượng mới|Open the game from its new icon
iPhone chỉ cho chơi kín màn hình khi mở từ Màn hình chính.|iPhone only allows full screen when the game is opened from the Home Screen.
Khung này không cho phóng to. Mở trang riêng của game rồi bấm lại nút này.|This frame can't go full screen. Open the game's own page, then press this button again.
Trình duyệt này không cho phóng to. Hãy mở bằng Chrome hoặc Safari.|This browser can't go full screen. Please use Chrome or Safari.
Kiếm thánh: nhà vua hiện rõ mặt, áo giáp, bước chân và nhát chém như người thật|Holy Sword: the king now has a clear face and armour, and steps and strikes like a real man
Nút chơi toàn màn hình ở trang đầu và trong Cài đặt|Full screen button on the start page and in Settings
`;
  let D = null, on = false; const nho = new Map(), T = s => {
    if (!on || typeof s !== 'string') return s; const t = s.trim(); if (!t || !/[^\x00-\x40\x5b-\x60\x7b-\x7f]/.test(t)) return s;
    let r = nho.get(t); if (r === undefined) { r = dich(t); if (nho.size > 500) nho.clear(); nho.set(t, r); } return r === t ? s : s.replace(t, () => r);
  }, co = t => D.has(t), so = (n, a) => n + ' ' + a + (+n === 1 ? '' : 's');
  X.T = T;
  /* câu có số hoặc ghép từ nhiều phần; trả về undefined thì thử mẫu kế tiếp */
  const MAU = [
    [/^\+(\d+) điểm nâng cấp$/, n => '+' + so(n, 'upgrade point')],
    [/^(\d+) giáp$/, n => n + ' armour'], [/^(\d+) giáp\. (.+): (.+)$/, (n, a, b) => `${n} armour. ${T(a)}: ${T(b)}`],
    [/^(\d+) nộ$/, n => n + ' rage'], [/^(\d+) nộ, hồi (\d+) giây$/, (n, s) => `${n} rage, ${s} s cooldown`], [/^(\d+) máu, (\d+) mana$/, (a, b) => `${a} health, ${b} mana`],
    [/^Mana tối đa (\d+)$/, n => 'Max mana ' + n], [/^Cấp (\d+)$/, n => 'Level ' + n], [/^Phiên bản (\d+)$/, n => 'Version ' + n], [/^Nâng (.+)$/, a => co(a) ? 'Upgrade ' + T(a) : undefined],
    [/^Trong rương ở chương (\d+)$/, n => 'In a chest in chapter ' + n], [/^Nhận được ở chương (\d+)$/, n => 'Earned in chapter ' + n],
    [/^Chương ([IVX]+), (.+)$/, (c, h) => `Chapter ${c}, ${h}`], [/^Đã mở (\d) trên (\d) cái kết$/, (a, b) => `${a} of ${b} endings found`], [/^Đã nhập (\d) trên (\d) số$/, (a, b) => `${a} of ${b} digits entered`],
    [/^Quay mặt về phía quỷ, rồi giữ phím (\d)\.$/, n => `Face the demon, then hold ${n}.`], [/^Giữ phím (\d) để tụ lực, tối đa 3 giây, rồi thả ra chém thẳng\. Tốn 100 mana, hồi 120 giây\.$/, n => `Hold ${n} to charge, up to 3 seconds, then release to slash straight ahead. Costs 100 mana, 120 s cooldown.`],
    [/^Phím (\d): (.+)$/, (n, a) => { const b = 'Chạm: ' + a; return co(b) ? T(b).replace('Tap', 'Key ' + n) : undefined; }],
    [/^(.+), chưa có$/, a => co(a) ? T(a) + ', not owned yet' : undefined], [/^(.+) đã gục$/, a => co(a) ? T(a) + ' defeated' : undefined], [/^(.+) và (.+)$/, (a, b) => co(a) && co(b) ? `${T(a)} and ${T(b)}` : undefined],
    [/^(.+) · (.+)$/, (a, b) => co(a) || co(b) ? `${T(a)} · ${T(b)}` : undefined], [/^(.+):$/, a => co(a) ? T(a) + ':' : undefined], [/^([^:]+): (.+)$/, (a, b) => co(a) ? `${T(a)}: ${T(b)}` : undefined]
  ];
  const dich = t => { const r = D.get(t); if (r !== undefined) return r; for (const [q, f] of MAU) { const m = q.exec(t); if (m) { const v = f(...m.slice(1)); if (v !== undefined) return v; } } return t; };

  /* ---------- thay chữ trên trang; giữ lại chữ gốc để đổi về được ---------- */
  const TT = ['aria-label', 'alt'], chu = n => { const v = n.nodeValue; if (n._en === v) return; const r = T(v); if (r !== v) { n._vi = v; n._en = r; n.nodeValue = r; } };
  const the = e => { for (const a of TT) { const v = e.getAttribute(a); if (!v) continue; const q = e._tt?.[a]; if (q && q[1] === v) continue; const r = T(v); if (r !== v) { (e._tt ||= {})[a] = [v, r]; e.setAttribute(a, r); } } };
  const ve = e => { if (e.nodeType === 3) { if (e._vi !== undefined && e._en === e.nodeValue) e.nodeValue = e._vi; e._en = undefined; } else if (e._tt) { for (const a in e._tt) if (e.getAttribute(a) === e._tt[a][1]) e.setAttribute(a, e._tt[a][0]); e._tt = null; } };
  const di = (g, f) => { if (g.nodeType === 3) return f ? ve(g) : chu(g); if (g.nodeType !== 1) return; f ? ve(g) : the(g); const w = document.createTreeWalker(g, 5); let n; while ((n = w.nextNode())) f ? ve(n) : n.nodeType === 3 ? chu(n) : the(n); };
  const xem = new MutationObserver(L => { for (const m of L) if (m.type === 'childList') for (const n of m.addedNodes) di(n); else if (m.type === 'attributes') the(m.target); else chu(m.target); });
  /* đổi tiếng: 'vi' hoặc 'en' */
  X.doi = k => {
    const v = k === 'en'; if (v === on) return; if (v && !D) { D = new Map(); for (const q of BANG.split('\n')) { const i = q.indexOf('|'); if (i > 0) D.set(q.slice(0, i), q.slice(i + 1)); } }
    document.documentElement.lang = v ? 'en' : 'vi'; if (v) { on = true; di(document.body); xem.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: TT }); } else { xem.disconnect(); on = false; di(document.body, 1); }
  };
  X.doi(G.set.lang);
}
