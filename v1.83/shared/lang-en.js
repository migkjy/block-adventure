// 영어 사전. exact = 화면에 나오는 한국어 글 그대로 → 영어, rules = 수가 섞인 글의 틀.
// 채우는 법: ?lang=en 으로 화면을 돌며 I18N.miss 에 모인 글을 옮겨 적는다.
window.LANGS = window.LANGS || {};
window.LANGS.en = {
  exact: {
    '지도로': 'Map', '장비': 'Gear', '퀘스트': 'Quests', '친구': 'Friends', '도감': 'Monsters', '보호자': 'Parents', '길게': 'hold',
    '보통': 'Normal', '어려움': 'Hard', '악몽': 'Nightmare', '지옥': 'Hell',
    '벚꽃': 'Blossom', '마을': 'Village', '노을': 'Sunset', '들판': 'Fields', '버섯': 'Mushroom', '바닷가': 'Coast', '별빛': 'Starlight', '섬': 'Isle', '무지개': 'Rainbow', '숲': 'Forest', '모래': 'Sand', '사막': 'Desert',
    '여기!': 'Here!', '쏘기': 'Fire', '쏘기!': 'Fire!', '확인!': 'Check!', '다음': 'Next', '해 볼래!': "Let's go!", '계속!': 'Go on!',
  },
  rules: [
    [/^레벨 (\d+)\/(\d+)$/, 'Level $1/$2'],
    [/^체력 ([\d.,]+)$/, 'HP $1'],
    [/^다음 친구까지$/, 'Next friend in'],
  ],
};
