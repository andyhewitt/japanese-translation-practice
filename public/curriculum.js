import { businessDialogues } from './business-dialogues.js';

export const places = {
  cafe: 'Café',
  shop: 'Supermarket',
  transit: 'Train station',
  clinic: 'Clinic',
  work: 'Workplace',
  business: 'Business dialogues',
  life: 'Daily life',
  home: 'Home and housing',
  community: 'Community events',
  learning: 'Classes and study',
  services: 'Around town',
};

const topic = (id, level, lesson, canDo, title, target, entries) => ({
  id, level, lesson, canDo, title, target,
  source: 'https://www.irodori.jpf.go.jp/assets/data/' +
    (level === 'A1' ? 'starter/pdf/X' : 'elementary01/pdf/Y') +
    '_L' + String(lesson).padStart(2, '0') + '.pdf',
  scenes: entries.map(([place, context, prompt, reference], index) => ({
    id: id + '-' + (index + 1), place, context, prompt, reference,
  })),
});

export const curriculum = [
  topic('ordering', 'A1', 6, 'Order food or drinks at a counter.', 'Polite requests', '～（を）ください', [
    ['cafe', 'You’re ordering at a café counter. Speak to the barista.', 'One iced coffee, please.', 'アイスコーヒーを一つください。'],
    ['cafe', 'You’re ordering lunch at a sandwich shop. Speak to the cashier.', 'A tuna sandwich, please.', 'ツナサンドをください。'],
    ['cafe', 'You’re at a food-truck window. Speak to the cook taking orders.', 'Two rice balls, please.', 'おにぎりを二つください。'],
    ['cafe', 'You’re buying a snack at a bakery. Speak to the person at the register.', 'This bread, please.', 'このパンをください。'],
    ['cafe', 'You’re buying a drink at a kiosk. Speak to the cashier.', 'A small orange juice, please.', '小さいオレンジジュースをください。'],
    ['cafe', 'You’re at a noodle-shop counter. Order from the staff member.', 'One bowl of udon and one rice ball, please.', 'うどんを一杯とおにぎりを一つください。'],
    ['cafe', 'You’re buying snacks to take home. Speak to the bakery clerk.', 'Three chocolate croissants, please.', 'チョコクロワッサンを三つください。'],
  ]),
  topic('availability', 'A1', 15, 'Ask staff where to find an item.', 'Asking where things are', '～はどこにありますか／～はどこですか', [
    ['shop', 'You’re in a supermarket. Ask an employee.', 'Where is the oat milk?', 'オーツミルクはどこにありますか。'],
    ['shop', 'You’re in a stationery shop. Ask an employee.', 'Where are the envelopes?', '封筒はどこにありますか。'],
    ['shop', 'You’re in a convenience store. Ask the cashier.', 'Where are the umbrellas?', '傘はどこにありますか。'],
    ['shop', 'You’re in a hardware shop. Ask the person at the counter.', 'Where is the tape?', 'テープはどこにありますか。'],
    ['shop', 'A supermarket employee is restocking the shelves. Ask for help.', 'Excuse me, where are the eggs?', 'すみません、卵はどこにありますか。'],
    ['shop', 'You need to weigh produce. Ask a supermarket employee.', 'Where is the scale?', 'はかりはどこですか。'],
    ['shop', 'You’re shopping for dinner. Ask an employee for help.', 'Where is the frozen food section?', '冷凍食品売り場はどこですか。'],
  ]),
  topic('transport', 'A1', 13, 'Check whether a bus or train goes to your destination.', 'Destinations with に', '～に行きますか', [
    ['transit', 'You’re beside a bus about to leave. Ask the driver.', 'Does this bus go to the museum?', 'このバスは美術館に行きますか。'],
    ['transit', 'You’re about to get on a train. Ask a staff member.', 'Does this train go to Kyoto?', 'この電車は京都に行きますか。'],
    ['transit', 'You’re at an airport shuttle stop. Ask the shuttle attendant.', 'Does this shuttle go to Terminal 2?', 'このシャトルバスは第２ターミナルに行きますか。'],
    ['transit', 'You’re at a tram platform. Ask someone waiting there.', 'Does this tram go to city hall?', 'この路面電車は市役所に行きますか。'],
    ['transit', 'Two trains are at the platform. Ask a station attendant.', 'Does this train go to Yokohama?', 'この電車は横浜に行きますか。'],
    ['transit', 'You’re getting on a bus. Ask the driver.', 'Excuse me, does this bus go to the hospital?', 'すみません、このバスは病院に行きますか。'],
    ['transit', 'You’re at a ferry terminal. Ask the person at the boarding gate.', 'Does this ferry go to the island?', 'このフェリーは島に行きますか。'],
  ]),
  topic('plans', 'A1', 18, 'Talk about things you want to do on a day off.', 'Saying what you want to do', '動詞のます形の語幹＋たいです', [
    ['life', 'A coworker asks about your weekend plans. Answer politely.', 'I want to visit the aquarium.', '水族館に行きたいです。'],
    ['life', 'A classmate asks what you want to do after class. Answer politely.', 'I want to watch a movie.', '映画を見たいです。'],
    ['life', 'A neighbor asks what you want to do on your day off. Answer politely.', 'I want to make curry.', 'カレーを作りたいです。'],
    ['life', 'A tour guide asks what you want to do this afternoon.', 'I want to take some photos.', '写真を撮りたいです。'],
    ['life', 'A classmate asks about your weekend plans. Answer politely.', 'I want to go hiking on Sunday.', '日曜日にハイキングに行きたいです。'],
    ['life', 'You’re talking about the holidays with a neighbor.', 'I want to see my grandparents this winter.', 'この冬は祖父母に会いたいです。'],
    ['life', 'A community center volunteer asks what you’d like to learn.', 'I want to learn how to make bread.', 'パンの作り方を習いたいです。'],
  ]),
  topic('directions', 'A2', 6, 'Understand simple directions by practicing how to give them.', 'Giving directions', '動詞のて形で動作をつなぐ', [
    ['transit', 'You’re helping a visitor find the ticket gates. Give directions politely.', 'Go straight and turn left.', 'まっすぐ行って、左に曲がってください。'],
    ['life', 'A visitor asks how to get to the post office. Give directions politely.', 'Cross the bridge and turn right.', '橋を渡って、右に曲がってください。'],
    ['transit', 'Someone asks where the platform is. Speak politely.', 'Go up the stairs and turn left.', '階段を上がって、左に曲がってください。'],
    ['transit', 'Outside the station, someone asks how to get to the bus stop. Give directions politely.', 'Cross this street and go straight.', 'この道を渡って、まっすぐ行ってください。'],
    ['life', 'A visitor wants to find the library entrance. Give directions politely.', 'Go past the park and turn right at the traffic light.', '公園を通り過ぎて、信号で右に曲がってください。'],
    ['life', 'A visitor at the community center asks how to get to the hall.', 'Take the elevator to the third floor and turn left.', 'エレベーターで３階まで行って、左に曲がってください。'],
    ['transit', 'A traveler asks you how to transfer. Give directions politely.', 'Go down the stairs and follow the signs for platform four.', '階段を下りて、４番ホームの案内に沿って進んでください。'],
  ]),
  topic('lateness', 'A2', 7, 'Contact someone to explain that you will be late.', 'Giving a reason', '～ので、～／～から、～', [
    ['transit', 'You’re messaging a coworker who is waiting at the station. Use polite language.', 'I’ll be a little late because I missed my train.', '電車に乗り遅れたので、少し遅れます。'],
    ['life', 'You’re messaging your Japanese teacher before class. Use polite language.', 'I’ll be a little late because the bus hasn’t come yet.', 'バスがまだ来ないので、少し遅れます。'],
    ['life', 'You’re calling a colleague on the way to a meeting. Use polite language.', 'I’ll be ten minutes late because I got lost.', '道に迷ったので、10分遅れます。'],
    ['life', 'You’re messaging the host of a neighborhood event. Use polite language.', 'I’ll be about five minutes late because I’m still at work.', 'まだ仕事中なので、5分くらい遅れます。'],
    ['work', 'You’re messaging your team lead before a morning briefing.', 'My previous meeting is running over, so I’ll join ten minutes late.', '前の会議が長引いているので、１０分遅れて参加します。'],
    ['work', 'You’re sending your supervisor a message from the office lobby.', 'I forgot my entry card, so I’ll be a little late to the meeting.', '入館証を忘れたので、会議に少し遅れます。'],
    ['work', 'You’re calling the colleague covering your desk. Explain the delay politely.', 'The bus is delayed because of the rain, so I’ll be about fifteen minutes late.', '雨でバスが遅れているので、１５分くらい遅れます。'],
    ['transit', 'You’re calling someone who is waiting for you at the station.', 'I got on the wrong train, so I’ll be about twenty minutes late.', '電車を間違えたので、２０分くらい遅れます。'],
    ['transit', 'You’re messaging a friend waiting at the next stop. Use polite language.', 'The train has stopped, so I’ll be a little late.', '電車が止まっているので、少し遅れます。'],
  ]),
  topic('permission', 'A2', 14, 'Ask for permission in a workplace.', 'Asking permission', '～てもいいですか', [
    ['life', 'You’re at work. Ask your supervisor politely.', 'May I leave early today?', '今日は早く帰ってもいいですか。'],
    ['life', 'You’re at the office. Ask a colleague about a meeting room.', 'May I use this room for a call?', 'この部屋で電話してもいいですか。'],
    ['life', 'You’re starting a shift. Ask your supervisor about your break.', 'May I take my break at two?', '２時に休憩してもいいですか。'],
    ['life', 'You’re doing an inventory check. Ask your supervisor.', 'May I take a picture of this shelf?', 'この棚の写真を撮ってもいいですか。'],
    ['work', 'You’re getting ready for a meeting. Ask your manager for permission.', 'May I include these figures in the handout?', 'この数字を配布資料に入れてもいいですか。'],
    ['work', 'The office printer is occupied. Ask a colleague about the one upstairs.', 'May I use the printer on the second floor?', '２階のプリンターを使ってもいいですか。'],
    ['work', 'You’re preparing to send a report. Ask the report owner politely.', 'May I share this report with the sales team?', 'この報告書を営業チームと共有してもいいですか。'],
    ['work', 'You need more time to confirm a detail. Ask your supervisor.', 'May I send the revised version tomorrow morning?', '修正版を明日の朝に送ってもいいですか。'],
  ]),
  topic('symptoms', 'A2', 15, 'Explain your symptoms at a clinic.', 'Connecting symptoms', '～が痛くて、～／～があって、～などのて形', [
    ['clinic', 'You’re at a clinic. Tell the doctor what you’re feeling.', 'My throat hurts, and I have a cough.', 'のどが痛くて、せきが出ます。'],
    ['clinic', 'You’re speaking to a nurse on a clinic phone call. Use polite language.', 'I have a fever, and my head hurts.', '熱があって、頭が痛いです。'],
    ['clinic', 'You’re checking in at a walk-in clinic. Speak to the receptionist.', 'My stomach hurts, and I feel nauseous.', 'おなかが痛くて、吐き気がします。'],
    ['clinic', 'You’re at a follow-up visit. Describe your symptoms to the doctor.', 'I feel dizzy, and I’m really tired.', 'めまいがして、とてもだるいです。'],
    ['clinic', 'You’re explaining why you’re calling to a receptionist.', 'I have a fever, and I have chills.', '熱があって、寒気がします。'],
    ['clinic', 'You’re describing what happened after a long walk to a clinician.', 'My knee hurts, and my ankle is swollen.', 'ひざが痛くて、足首が腫れています。'],
    ['clinic', 'A doctor asks what’s bothering you today. Answer politely.', 'I have a headache, and I feel nauseous.', '頭が痛くて、吐き気がします。'],
  ]),
  topic('repetition', 'A1', 2, 'Ask someone to repeat what they said.', 'Asking for repetition', 'もう一度お願いします／もう一度言ってください', [
    ['life', 'You missed the room number at a community-center reception desk.', 'Sorry, could you say the room number again?', 'すみません、部屋の番号をもう一度言ってください。'],
    ['life', 'A teacher gives the class an instruction you missed.', 'Could you say that again, please?', 'すみません、もう一度お願いします。'],
    ['life', 'You missed a last name during an introduction at a neighborhood event.', 'Could you say your last name again?', '名字をもう一度お願いします。'],
    ['work', 'You’re taking a phone message and missed the callback number.', 'Could you say the phone number again, please?', '電話番号をもう一度お願いします。'],
    ['work', 'You’re booking a room and didn’t hear the date a colleague gave you.', 'Sorry, could you say the date again?', 'すみません、日にちをもう一度言ってください。'],
    ['work', 'A colleague gives you an address over the phone. The line cuts out briefly.', 'Could you repeat the address, please?', '住所をもう一度お願いします。'],
  ]),
  topic('prices', 'A1', 16, 'Ask a shop employee how much something costs.', 'Asking prices', '～はいくらですか', [
    ['shop', 'You’re at a market stall. Point to a basket and ask the vendor.', 'How much are these strawberries?', 'このイチゴはいくらですか。'],
    ['shop', 'A store employee shows you two packs. Ask about the smaller one.', 'How much is the small one?', '小さいほうはいくらですか。'],
    ['shop', 'You’re at a produce stand. Ask the person serving you.', 'How much are the peaches each?', '桃は一ついくらですか。'],
    ['shop', 'You’re double-checking a price with the cashier at a supermarket.', 'Excuse me, how much is this bag of rice?', 'すみません、このお米はいくらですか。'],
  ]),
  topic('past-activities', 'A1', 17, 'Say what you did on a day off.', 'Talking about past activities', '動詞の～ました／～ませんでした', [
    ['life', 'A neighbor asks about your weekend. Answer politely.', 'I went to the library on Saturday.', '土曜日に図書館に行きました。'],
    ['life', 'A classmate asks how you spent the holiday. Answer politely.', 'I made dinner with my family.', '家族と晩ご飯を作りました。'],
    ['life', 'Someone at your language class asks if you went out yesterday.', 'I didn’t go out yesterday.', '昨日は出かけませんでした。'],
    ['life', 'Someone asks what you did on your day off. Answer politely.', 'I watched a movie at home.', '家で映画を見ました。'],
  ]),
  topic('meeting', 'A2', 7, 'Suggest a time or place to meet.', 'Suggesting a meeting time or place', '～はどうですか／～ましょう', [
    ['work', 'You’re arranging a project check-in with a colleague.', 'How about meeting in the small meeting room at three tomorrow?', '明日の３時に小会議室で会うのはどうですか。'],
    ['work', 'A colleague has agreed on Saturday but you still need a place to meet before an event.', 'Let’s meet at the east entrance at nine.', '９時に東口で会いましょう。'],
    ['work', 'You’re rescheduling a call with a coworker whose morning is booked.', 'How about a call at two this afternoon?', '今日の午後２時に電話するのはどうですか。'],
    ['work', 'Your team has agreed to review a document together. Suggest a time.', 'Let’s meet at ten on Thursday to go over the document.', '木曜日の１０時に集まって、資料を確認しましょう。'],
  ]),
  topic('ingredients', 'A2', 11, 'Ask staff whether a dish contains an ingredient.', 'Checking ingredients', '～は入っていますか', [
    ['cafe', 'You’re deciding which soup to order. Ask the server politely.', 'Does this soup contain dairy?', 'このスープには乳製品が入っていますか。'],
    ['cafe', 'You’re at the bakery counter. Ask the person serving you.', 'Are there walnuts in these cookies?', 'このクッキーにはクルミが入っていますか。'],
    ['cafe', 'You’re ordering lunch at a café. Ask the server about the sauce.', 'Does the dressing contain mustard?', 'ドレッシングにはマスタードが入っていますか。'],
    ['cafe', 'You’re looking at a menu at a noodle shop. Ask the staff about the broth.', 'Is there fish in the broth?', 'このだしには魚が入っていますか。'],
  ]),
  topic('work-problem', 'A2', 13, 'Explain a workplace problem and ask for help.', 'Reporting a problem at work', '～んですが、～', [
    ['work', 'The office printer is stuck. Ask the colleague who looks after it for help.', 'The paper is jammed in the printer. Could you take a look?', 'プリンターに紙が詰まっているんですが、見てもらえませんか。'],
    ['work', 'You’re preparing a handout and need to tell your team lead about an error.', 'The date in the handout is wrong. May I fix it before we send it?', '資料の日付が間違っているんですが、送る前に直してもいいですか。'],
    ['work', 'An attachment in a recent email won’t open. Ask the sender politely.', 'I can’t open the attachment. Could you send it again?', '添付ファイルが開けないんですが、もう一度送ってもらえませんか。'],
    ['work', 'Another group has taken the room you booked. Ask your supervisor what to do.', 'The meeting room is already in use. What should we do?', '会議室がもう使われているんですが、どうしたらいいですか。'],
    ['work', 'You notice a discrepancy just before submitting a report. Ask a teammate to check it.', 'The totals don’t match. Could you check them with me?', '合計が合わないんですが、一緒に確認してもらえませんか。'],
  ]),
  topic('introductions', 'A1', 3, 'Introduce yourself by name or say where you are from.', 'Introducing yourself', '～です／～から来ました', [
    ['community', 'Introduce yourself to the other volunteers at a neighborhood clean-up.', 'I’m Mina, and I’m from Sendai.', 'ミナです。仙台から来ました。'],
    ['community', 'At a local choir rehearsal, the director asks where you are from.', 'I’m from Taiwan.', '台湾から来ました。'],
    ['community', 'Give your name to the person sitting next to you at a residents’ meeting.', 'Nice to meet you, I’m Ken.', 'はじめまして、ケンです。'],
    ['work', 'Introduce yourself to the team on your first shift.', 'Good morning, I’m Sato.', 'おはようございます、佐藤です。'],
    ['work', 'A coworker at an orientation asks where you are from.', 'I’m from Nagano.', '長野から来ました。'],
    ['work', 'Open a video call with a teammate you have never met.', 'I’m Hana from the sales team.', '営業のハナです。'],
  ]),
  topic('room-features', 'A1', 7, 'Check whether a house or room has what you need.', 'Checking what a room has', '～に～はありますか／～はありますか', [
    ['home', 'Ask a rental agent while you tour a studio.', 'Does this apartment have a washing machine?', 'この部屋に洗濯機はありますか。'],
    ['home', 'Ask the landlord about the kitchen before you move in.', 'Is there a gas stove in the kitchen?', '台所にガスコンロはありますか。'],
    ['home', 'Ask about storage in a room you might rent.', 'Is there a closet in the bedroom?', '寝室にクローゼットはありますか。'],
    ['services', 'Ask the hotel receptionist about the room you booked.', 'Is there a desk in the room?', '部屋に机はありますか。'],
    ['services', 'At a guesthouse, ask about the shared kitchen.', 'Is there a rice cooker in the shared kitchen?', '共用の台所に炊飯器はありますか。'],
    ['services', 'Ask the staff before booking a room at a hostel.', 'Do the rooms have air conditioning?', '部屋にエアコンはありますか。'],
  ]),
  topic('locating-people', 'A1', 8, 'Ask or tell someone where a person is.', 'Saying where someone is', '人は場所にいます／どこにいますか', [
    ['work', 'You need a signature and ask the person at the next desk.', 'Where is the team leader?', 'リーダーはどこにいますか。'],
    ['work', 'A visitor asks where your coworker is.', 'Ms. Mori is in the break room.', '森さんは休憩室にいます。'],
    ['work', 'Tell a new hire where to find their supervisor.', 'The supervisor is at reception.', '上司は受付にいます。'],
    ['community', 'Tell another volunteer where to find a fellow volunteer.', 'Mr. Ito is by the stage.', '伊藤さんはステージのそばにいます。'],
    ['community', 'At a neighborhood festival, ask a member of staff.', 'Where are the other volunteers?', 'ほかのボランティアの人たちはどこにいますか。'],
    ['community', 'Tell a visitor where to find the club president.', 'The club president is in the lobby.', '会長はロビーにいます。'],
  ]),
  topic('borrowing', 'A1', 10, 'Ask someone to lend you an item.', 'Asking to borrow something', '～を貸してください', [
    ['work', 'Ask a teammate for something to open a package.', 'Could you lend me your scissors?', 'はさみを貸してください。'],
    ['work', 'Ask reception for an item you need to open a cabinet.', 'Please lend me the key to the cabinet.', '棚の鍵を貸してください。'],
    ['work', 'Your laptop battery is low before a meeting. Ask a coworker.', 'Could you lend me your laptop charger?', 'ノートパソコンの充電器を貸してください。'],
    ['learning', 'You forgot a pen before a class exercise. Ask your classmate.', 'Could you lend me a pen?', 'ペンを貸してください。'],
    ['learning', 'You missed yesterday’s lesson. Ask another student.', 'Could you lend me your notes from yesterday?', '昨日のノートを貸してください。'],
    ['learning', 'You need to draw a straight line in a workshop. Ask the person beside you.', 'Please lend me your ruler.', '定規を貸してください。'],
  ]),
  topic('scheduling-availability', 'A1', 9, 'Ask or say when you are free to arrange a time.', 'Checking availability', '～は大丈夫ですか／～なら大丈夫です', [
    ['home', 'Offer the landlord a day to come by and look at the heater.', 'Friday works for me.', '金曜日なら大丈夫です。'],
    ['home', 'Ask whether the movers can come in the morning.', 'Does Tuesday morning work for you?', '火曜日の午前中は大丈夫ですか。'],
    ['home', 'Tell the repair company when you can be at home.', 'Any time after six is fine.', '６時以降なら大丈夫です。'],
    ['community', 'Ask a neighbor about planning a residents’ meeting.', 'Is Saturday afternoon okay?', '土曜日の午後は大丈夫ですか。'],
    ['community', 'Suggest a time to another volunteer who is free in the morning.', 'Is ten in the morning okay?', '午前１０時は大丈夫ですか。'],
    ['community', 'Reply to the organizer of a group rehearsal.', 'Next week works for me.', '来週なら大丈夫です。'],
  ]),
  topic('invitations', 'A1', 12, 'Invite someone to join you for an outing.', 'Inviting someone', '動詞の～ませんか', [
    ['community', 'Invite another volunteer to an event after your shift.', 'Would you like to go to the photo exhibition together?', '一緒に写真展に行きませんか。'],
    ['community', 'Invite your neighbor to a local festival.', 'Would you like to watch the parade with me?', '一緒にパレードを見ませんか。'],
    ['community', 'Invite a person you know to a neighborhood clean-up.', 'Would you like to help clean up the park together?', '一緒に公園の掃除をしませんか。'],
    ['life', 'You are planning a quiet afternoon. Invite an acquaintance.', 'Would you like to take a walk together?', '一緒に散歩しませんか。'],
    ['life', 'Ask a friend if they want to join you at the pool.', 'Would you like to go swimming on Sunday?', '日曜日に泳ぎに行きませんか。'],
    ['life', 'Invite a classmate to spend lunch outside.', 'Would you like to have lunch in the park?', '公園でお昼を食べませんか。'],
  ]),
  topic('current-location', 'A1', 14, 'Tell someone on the phone where you are.', 'Describing your location', '～の前／そば／中＋にいます', [
    ['services', 'Tell the person picking you up where to find you.', 'I’m in front of the post office.', '郵便局の前にいます。'],
    ['services', 'Call a friend who is meeting you at a concert hall.', 'I’m by the ticket counter.', 'チケット売り場のそばにいます。'],
    ['services', 'Call a friend who is looking for you at the library.', 'I’m inside the library.', '図書館の中にいます。'],
    ['transit', 'Someone calls to ask where you are at a tram stop.', 'I’m next to the route map.', '路線図の隣にいます。'],
    ['transit', 'Tell your ride where you are at the ferry terminal.', 'I’m in front of the terminal entrance.', 'ターミナルの入り口の前にいます。'],
    ['transit', 'A friend is looking for you at a bus terminal.', 'I’m by the number three bus stop.', '３番のりばのそばにいます。'],
  ]),
  topic('seasonal-changes', 'A2', 3, 'Describe how conditions change with the seasons.', 'Describing changes', 'い形容詞の～くなります／な形容詞の～になります', [
    ['home', 'Explain to a guest what your attic is like in summer.', 'The attic gets hot in summer.', '夏は屋根裏が暑くなります。'],
    ['home', 'Tell a new housemate what winter mornings are like.', 'The kitchen gets cold on winter mornings.', '冬の朝は台所が寒くなります。'],
    ['home', 'Tell your new neighbor what late autumn is like on your street.', 'Our street gets quieter in late autumn.', '晩秋になると、この通りは静かになります。'],
    ['life', 'Someone who has just moved to your area asks about the seasons.', 'The days get longer in spring.', '春は日が長くなります。'],
    ['life', 'Describe a seasonal change to a friend going to the coast.', 'The waves get higher in winter.', '冬は波が高くなります。'],
    ['life', 'Tell a friend when you like walking by the river.', 'The air gets cooler in September.', '９月になると空気が涼しくなります。'],
  ]),
  topic('directions-by-phone', 'A2', 6, 'Call someone to ask how to reach a place.', 'Asking how to get somewhere', '～へはどう行ったらいいですか／～にはどうやって行けばいいですか', [
    ['services', 'Call city hall because you cannot find the night entrance.', 'How do I get to the night entrance?', '夜間入口へはどう行ったらいいですか。'],
    ['services', 'Call a library branch from the nearest bus stop.', 'How do I get to the library from this bus stop?', 'このバス停から図書館へはどう行ったらいいですか。'],
    ['services', 'Call the public pool before setting out by bicycle.', 'How do I get to the pool by bike?', '自転車でプールへはどう行ったらいいですか。'],
    ['services', 'On the phone with museum reception, ask for the step-free route.', 'How do I get to the gallery without using the stairs?', '階段を使わずに展示室へはどう行ったらいいですか。'],
    ['services', 'Call a hotel because its parking entrance is hard to find.', 'How do I get to the hotel parking lot from the main road?', '大通りからホテルの駐車場へはどう行ったらいいですか。'],
    ['services', 'Call the event hall from the north exit of the station.', 'How do I get to the hall from the north exit?', '北口からホールへはどう行ったらいいですか。'],
  ]),
  topic('past-experiences', 'A2', 8, 'Ask about past experiences or share one of your own.', 'Talking about experience', '動詞のた形＋ことがあります／ありますか', [
    ['community', 'Before a community cooking class, ask another participant.', 'Have you ever made soba noodles?', 'そばを打ったことがありますか。'],
    ['community', 'At a sports club, tell the instructor about your background.', 'I’ve played badminton before.', 'バドミントンをしたことがあります。'],
    ['community', 'The festival coordinator asks if you know the dance.', 'I’ve never done Bon dancing.', '盆踊りをしたことがありません。'],
    ['life', 'A friend is planning a trip and asks about your experience.', 'I’ve stayed in a mountain hut before.', '山小屋に泊まったことがあります。'],
    ['life', 'You and a friend are discussing a weekend excursion.', 'Have you ever taken an overnight ferry?', '夜行フェリーに乗ったことがありますか。'],
    ['life', 'A friend invites you to a pottery studio.', 'I’ve never used a pottery wheel.', 'ろくろを使ったことがありません。'],
  ]),
  topic('language-help', 'A2', 9, 'Ask someone for help with your Japanese.', 'Asking someone to help', '動詞のて形＋もらえませんか', [
    ['learning', 'Ask the teacher about a word you have underlined.', 'Could you tell me how to read this kanji?', 'この漢字の読み方を教えてもらえませんか。'],
    ['learning', 'Before a speech, ask your study partner for feedback.', 'Could you listen to my pronunciation?', '私の発音を聞いてもらえませんか。'],
    ['learning', 'Ask a language-exchange partner for help with a worksheet.', 'Could you explain what this sentence means?', 'この文の意味を説明してもらえませんか。'],
    ['work', 'Ask a trusted coworker before sending a message in Japanese.', 'Could you check if this email sounds polite?', 'このメールが失礼じゃないか確認してもらえませんか。'],
    ['work', 'You are learning unfamiliar terms on your first shift.', 'Could you write that word in hiragana?', 'その言葉をひらがなで書いてもらえませんか。'],
    ['work', 'Ask a colleague to help with a delivery address.', 'Could you check how to read this place name?', 'この地名の読み方を確認してもらえませんか。'],
  ]),
  topic('class-inquiries', 'A2', 10, 'Explain what class you are interested in and ask for details.', 'Opening an inquiry', '動詞の～たいんですが、～', [
    ['learning', 'Call a language school before registering.', 'I’d like to take a conversation class. Are there any evening classes?', '会話のクラスを受けたいんですが、夜のクラスはありますか。'],
    ['learning', 'Ask a teacher about observing a lesson before you enroll.', 'I’d like to sit in on a lesson. Do I need to book?', '授業を見学したいんですが、予約は必要ですか。'],
    ['learning', 'Ask the school office about a course you would like to try.', 'I’d like to start the writing course. When does it begin?', '作文の講座を受けたいんですが、いつ始まりますか。'],
    ['community', 'Ask at a community center about a weekend workshop.', 'I’d like to try the pottery class. How much is it?', '陶芸教室に参加してみたいんですが、いくらですか。'],
    ['community', 'Ask at the recreation center about signing up for a sport.', 'I’d like to learn archery. Is there a class for beginners?', '弓道を習いたいんですが、初心者向けのクラスはありますか。'],
    ['community', 'A library is offering a short course on using a computer.', 'I’d like to join the computer class. How do I sign up?', 'パソコン教室に参加したいんですが、どうやって申し込めばいいですか。'],
  ]),
  topic('work-estimates', 'A2', 13, 'Tell a coworker how much longer a task will take.', 'Estimating progress', '動詞のます形の語幹＋そうです', [
    ['work', 'Tell a colleague when you expect to send a revised quote.', 'It looks like I can send the quote by noon.', '正午までに見積もりを送れそうです。'],
    ['work', 'Your manager asks when the installation will be done.', 'It looks like the installation will take another hour.', '設置にはあと１時間かかりそうです。'],
    ['work', 'Give the warehouse supervisor a quick packing update.', 'It looks like packing will be finished by three.', '３時までに梱包が終わりそうです。'],
    ['work', 'Another team is waiting for your test results.', 'It looks like we’ll have the test results this afternoon.', '今日の午後にはテストの結果が出そうです。'],
    ['work', 'Update your teammate about a spreadsheet that needs to be fixed.', 'It looks like I can fix the spreadsheet today.', '今日中に表を直せそうです。'],
    ['work', 'A teammate asks when the replacement part will come in.', 'It looks like the replacement part will arrive tomorrow morning.', '交換用の部品は明日の朝に届きそうです。'],
  ]),
  topic('gift-origins', 'A2', 17, 'Explain who gave you something.', 'Saying who gave you something', '人に～をもらいました／人が～をくれました', [
    ['home', 'A guest notices the plant on your windowsill.', 'My sister gave me this plant.', '姉がこの鉢植えをくれました。'],
    ['home', 'A guest asks how you got the dishes you are serving dinner on.', 'I got these plates from my grandfather.', 'このお皿は祖父にもらいました。'],
    ['home', 'Your housemate notices a new mug in the kitchen.', 'A friend gave me this mug for my birthday.', '誕生日に友だちがこのマグカップをくれました。'],
    ['community', 'Another choir member asks about the scarf you are wearing.', 'I got this scarf from my neighbor.', 'このマフラーは近所の人にもらいました。'],
    ['community', 'A volunteer asks about the toolbox you brought.', 'My uncle gave me this toolbox.', 'おじがこの工具箱をくれました。'],
    ['community', 'After a festival, someone asks where your set of photos came from.', 'The photographer gave me these photos.', 'この写真はカメラマンにもらいました。'],
  ]),
];

export const practiceBank = [...curriculum, businessDialogues];

export function promptKey(prompt) {
  return prompt.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

export const preparedPromptKeys = new Set(
  practiceBank.flatMap(({ scenes }) => scenes.map(({ prompt }) => promptKey(prompt))),
);

export function findScene(id) {
  for (const pattern of practiceBank) {
    const scene = pattern.scenes.find((entry) => entry.id === id);
    if (scene) return { pattern, scene };
  }
  return null;
}
