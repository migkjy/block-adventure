// 학습 내용 자료. 새 영역은 여기에 묶음(pack)만 추가한다 — 게임 코드는 건드리지 않는다.
// 관계 = "모아 맞추기": 조각(pool)을 모아 목표 수(hp)를 딱 맞춘다.
//  pool 조각: 숫자 그대로(7) 또는 [보이는 글, 값] (예: ['3×4', 12])
//  name: 아이에게 보이는 이름(공부 느낌이 안 나는 장소 이름) · learn: 배우는 것(어른용 기록, 화면에 안 나옴)
//  parts: 정답에 필요한 조각 수(숫자 또는 [최소, 최대]) · preview: 쏠 만큼 미리 보여 주기 · d: 어려움 1~5(측정 봇의 실수 확률에 쓰임)
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const table = dans => dans.flatMap(d => range(1, 9).map(k => [`${d}×${k}`, d * k]));
const PACKS = [
  { id: 'add', icon: '⛏️', name: '반짝 동굴', learn: '덧셈', subject: '수학', grade: '1~2', levels: [
    { name: '풀잎 굴', learn: '작은 수 모으기', hp: [4, 9], pool: range(1, 6), parts: 2, preview: true, d: 1 },
    { name: '반딧불 굴', learn: '10 만들기', hp: [10, 10], pool: range(1, 9), parts: [2, 3], preview: true, d: 2 },
    { name: '수정 굴', learn: '받아올림', hp: [11, 18], pool: range(2, 9), parts: 2, d: 2 },
    { name: '버섯 굴', learn: '세 수 더하기', hp: [12, 24], pool: range(2, 9), parts: 3, d: 3 },
    { name: '얼음 굴', learn: '몇십 몇', hp: [21, 59], pool: [10, 10, 20, 20, ...range(1, 9)], parts: 3, d: 3 },
    { name: '번개 굴', learn: '두 자리 수 더하기', hp: [40, 99], pool: [10, 20, 30, 40, 5, 6, 7, 8, 9], parts: 3, d: 4 },
    { name: '용암 굴', learn: '백 넘기기', hp: [100, 180], pool: [10, 20, 30, 50, 60, 70, 80, 90], parts: 2, d: 5 },
    { name: '별빛 굴', learn: '세 자리 수 더하기', hp: [110, 250], pool: range(1, 9).map(k => k * 10).concat([15, 25, 35, 45]), parts: 3, d: 6 },
  ] },
  { id: 'mul', icon: '🌋', name: '불꽃 화산', learn: '곱셈구구', subject: '수학', grade: '2~3', levels: [
    { name: '잿빛 언덕', learn: '2단·5단', hp: [4, 40], pool: table([2, 5]).filter(p => p[1] <= 25), parts: 2, d: 2 },
    { name: '불씨 고개', learn: '3단·4단', hp: [6, 60], pool: table([3, 4]), parts: 2, d: 3 },
    { name: '용암 다리', learn: '6단·7단', hp: [12, 99], pool: table([6, 7]), parts: 2, d: 4 },
    { name: '불꽃 봉우리', learn: '8단·9단', hp: [16, 140], pool: table([8, 9]), parts: 2, d: 5 },
    { name: '화산 꼭대기', learn: '구구단 섞기', hp: [20, 160], pool: table([3, 4, 6, 7, 8, 9]), parts: 3, d: 6 },
  ] },
];
if (typeof module !== 'undefined') module.exports = PACKS;
