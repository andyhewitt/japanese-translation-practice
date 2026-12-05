import { businessDialogues } from './business-dialogues.js';

export const places = {
  cafe: 'Café',
  shop: 'Supermarket',
  transit: 'Train station',
  clinic: 'Clinic',
  work: 'Workplace',
  business: 'Business dialogues',
  life: 'Daily life',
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
