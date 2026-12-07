/* node test/report.test.js */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const Bazi = require('../bazi.js');
const lunar = require('../lunar.js');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function between(src, a, b){
  const i = src.indexOf(a), j = src.indexOf(b);
  assert(i > 0 && j > i, 'markers missing');
  return src.slice(i, j);
}

/* unlock block is the client-side P+18 path, with no order API */
assert.strictEqual(html.includes('/order/redeem'), false);
assert.strictEqual(html.includes('/order/get'), false);
assert.strictEqual(html.includes('vercel.app'), false);
assert.ok(html.includes("ORDER_USES_KEY='bazi_love_order_uses'"));
assert.ok(html.includes('输入订单号'));
assert.ok(html.includes("const COL='bz'"));
assert.ok(html.includes('mantledb.sh'));
assert.ok(html.includes('bazi.js'));
assert.strictEqual(html.includes('月老'), false);
assert.strictEqual(html.includes('小奶狗'), false);
assert.strictEqual(html.includes('甜宠'), false);
assert.strictEqual(html.includes('治愈暖'), false);
assert.strictEqual(html.includes('portrait'), false);
assert.strictEqual(html.includes('function pickArch'), false);
['十道', '未来伴侣', '契合度', '❤'].forEach(s => assert.strictEqual(html.includes(s), false, s));

const block = between(html, '/* ORDER_UNLOCK_START */', '/* ORDER_UNLOCK_END */');
assert.strictEqual(block.includes('fetch'), false);
assert.strictEqual(block.includes('vercel'), false);
const store = { m: {} };
const localStorage = {
  getItem(k){ return store.m[k] || null },
  setItem(k, v){ store.m[k] = String(v) }
};
const ORDER_MAX = 3;
const ORDER_USES_KEY = 'bazi_love_order_uses';
function normalizeCode(v){ return String(v || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '') }
eval(block);
assert.strictEqual(orderFormatError('P123'), 'invalid');
assert.strictEqual(orderFormatError('P' + '1'.repeat(18)), 'invalid');
assert.strictEqual(orderFormatError('P' + '8'.repeat(19).slice(0, 18)), 'invalid');
assert.strictEqual(orderFormatError('P123456789012345678'), 'invalid');
assert.strictEqual(orderFormatError('P135792468013579246'), '');
assert.strictEqual(classifyInput('  p135792468013579246  ').type, 'order');
assert.strictEqual(classifyInput('BZAB12').type, 'code');
assert.strictEqual(classifyInput('P12345').type, 'order-invalid');
const id = 'P135792468013579246';
const a = redeemOrder(id);
assert.strictEqual(a.ok, true);
assert.strictEqual(a.uses, 1);
assert.strictEqual(a.remaining, 2);
assert.strictEqual(orderSuccessText(a), '验证成功，还可以测 2 次');
assert.strictEqual(redeemOrder(id).remaining, 1);
const last = redeemOrder(id);
assert.strictEqual(last.remaining, 0);
assert.strictEqual(orderSuccessText(last), '验证成功，这是最后一次');
const over = redeemOrder(id);
assert.strictEqual(over.uses, 4);
assert.strictEqual(orderSuccessText(over), '验证成功');
assert.strictEqual(JSON.parse(localStorage.getItem(ORDER_USES_KEY))[id], 4);
assert.strictEqual(html.includes('P811316'), false);

/* known chart: 公历 1984-02-15 12:00 */
const male = Bazi.buildReport({ y: 1984, m: 2, d: 15, hour: 6, sex: 'm', city: '' }, { asOfYear: 2026 });
assert.deepStrictEqual(male.pillars.slice(0, 4).map(p => p.gan + p.zhi), ['甲子', '丙寅', '己卯', '庚午']);
assert.strictEqual(male.meta.lunar, '1984年正月十四');
assert.strictEqual(male.pillars[0].ganGod, '正官');
assert.strictEqual(male.pillars[1].ganGod, '正印');
assert.strictEqual(male.pillars[2].ganGod, '日主');
assert.strictEqual(male.pillars[3].ganGod, '伤官');
assert.deepStrictEqual(male.pillars[1].hide.map(h => h.gan), ['甲', '丙', '戊']);
assert.deepStrictEqual(male.pillars[1].zhiGods, ['正官', '正印', '劫财']);
assert.deepStrictEqual(male.pillars[2].zhiGods, ['七杀']);
const ec = lunar.Solar.fromYmdHms(1984, 2, 15, 12, 0, 0).getLunar().getEightChar();
assert.deepStrictEqual(male.pillars.map(p => p.nayin), [ec.getYearNaYin(), ec.getMonthNaYin(), ec.getDayNaYin(), ec.getTimeNaYin()]);
assert.deepStrictEqual(male.pillars.map(p => p.dishi), [ec.getYearDiShi(), ec.getMonthDiShi(), ec.getDayDiShi(), ec.getTimeDiShi()]);
assert.deepStrictEqual(male.pillars.map(p => p.xunkong), [ec.getYearXunKong(), ec.getMonthXunKong(), ec.getDayXunKong(), ec.getTimeXunKong()]);
male.pillars.forEach(p => assert.strictEqual(p.kong, p.xunkong.indexOf(p.zhi) >= 0));
assert.strictEqual(male.extras.dayKong, ec.getDayXunKong());
assert.strictEqual(male.extras.ziZuo, ec.getDayDiShi());
assert.strictEqual(male.extras.taiYuan, ec.getTaiYuan());
assert.strictEqual(male.extras.taiNaYin, ec.getTaiYuanNaYin());
assert.strictEqual(male.extras.mingGong, ec.getMingGong());
assert.strictEqual(male.extras.mingNaYin, ec.getMingGongNaYin());
assert.strictEqual(male.extras.shenGong, ec.getShenGong());
assert.strictEqual(male.extras.shenNaYin, ec.getShenGongNaYin());
assert.ok(male.shensha.includes('天乙贵人在年支子'));
assert.ok(male.shensha.includes('驿马在月支寅'));
assert.ok(male.shensha.includes('桃花在年支子'));
assert.strictEqual(male.shensha.some(s => /文昌|华盖|羊刃|十恶|血刃|孤辰|寡宿/.test(s)), false);
assert.ok(male.paras.relations[0].includes('子与午相冲'));
assert.ok(male.paras.relations[0].includes('子卯相刑'));
assert.ok(male.paras.relations[0].includes('寅午半合'));
assert.ok(male.geju.indexOf('月令甲透于年干，正官格。')===0 && male.geju.includes('摆在明面上'));
assert.strictEqual(male.yearYang, true);
assert.strictEqual(male.forward, true);
assert.strictEqual(male.jieName, '惊蛰');
assert.strictEqual(male.yunStart.year, 6);
assert.strictEqual(male.level, '偏弱');
assert.strictEqual(male.use.yong, '火');
assert.deepStrictEqual(male.use.xi, ['土']);
assert.deepStrictEqual(male.use.ji, ['木']);
assert.strictEqual(male.zy.name, '星藏不露');
assert.strictEqual(male.stars[0].god, '偏财');
assert.strictEqual(male.stars[0].gan, '癸');
const shown = male.steps.filter(s => s.gz);
assert.strictEqual(shown.length, 10);
assert.strictEqual(shown[0].gz, '丁卯');
assert.strictEqual(shown[shown.length - 1].gz, '丙子');
assert.strictEqual(male.steps.find(s => s.current).gz, '庚午');
assert.strictEqual(male.steps.find(s => s.current).ganGod, '伤官');
assert.strictEqual(male.flow[0].nearest, true);
assert.ok(male.flow[0].y <= male.flow[male.flow.length - 1].y);
assert.strictEqual(male.flow.some(it => it.y < male.flow[0].y), false);
const text = Bazi.plain(male);
assert.strictEqual(text.includes('%'), false);
assert.strictEqual(text.includes('月老'), false);
assert.ok(text.includes('日主是己土'));
assert.ok(text.includes('喜用火、土，忌木'));
assert.ok(text.includes('此造顺排'));
assert.ok(text.includes('起运于惊蛰'));
assert.ok(text.includes('正缘是「星藏不露」'));
assert.ok(male.paras.overview.length>=2 && male.paras.overview.length<=3);
assert.strictEqual(male.paras.imageName, '能收住的己土');
assert.ok(male.paras.overview[0].includes('据四柱取象'));
assert.ok(male.paras.overview.join('\n').includes('能收住的己土'));
assert.ok(male.paras.overview.join('\n').includes('后来喜用接上'));
const lessons = male.steps.filter(s => s.gz);
assert.strictEqual(lessons.length, 10);
lessons.forEach(s => assert.ok(s.lesson.length>=1 && s.lesson.length<=3, s.gz));
assert.ok(lessons.find(s => s.gz==='庚午').lesson.join('').includes('伤官'));
assert.ok(male.paras.now.join('\n').includes('当下十年在庚午'));
assert.strictEqual(/结婚|离婚|大富贵/.test(male.paras.now.join('')), false);
const gengLove = male.paras.loveYun.join('');
const gengLesson = lessons.find(s => s.gz==='庚午').lesson.join('');
assert.strictEqual(gengLove.includes('庚午'), gengLesson.includes('配偶星') || gengLesson.includes('关系上'));
assert.strictEqual(male.paras.earlyTitle, '前半生写照');
assert.ok(male.paras.earlyLife.length >= 3 && male.paras.earlyLife.length <= 5);
const early = male.paras.earlyLife.join('\n');
assert.ok(early.includes('心里还在找能靠的地方'));
assert.ok(early.includes('按别人的眼色'));
assert.ok(early.includes('驿马在命里'));
assert.ok(early.includes('拢得住'));
assert.strictEqual(early.includes('后来喜用接上'), false);
assert.ok(early.includes('配偶星藏着不透'));
assert.ok(male.paras.overview.join('\n').includes('不得令') && male.paras.overview.join('\n').includes('不托你'));
assert.ok(male.paras.overview.join('\n').includes('更费劲'));
assert.ok(male.paras.overview.join('\n').includes('根不深') && male.paras.overview.join('\n').includes('托你的不多'));
assert.ok(text.includes('正官格') && text.includes('摆在明面上'));
assert.ok(text.includes('余气，只沾到一点'));
assert.ok(gengLesson.includes('走泄') && gengLesson.includes('耗你'));
var flatLesson = male.steps.find(function(s){return s.lesson && s.lesson.join('').indexOf('叠死')>=0});
assert.ok(flatLesson && flatLesson.lesson.join('').includes('散着来'));
assert.ok(male.paras.now.join('\n').includes('偏印当令') && male.paras.now.join('\n').includes('琢磨'));
assert.ok(male.paras.now.join('\n').includes('劫财当令') && male.paras.now.join('\n').includes('边界'));
assert.strictEqual(male.paras.overview.join('\n').includes('驿马'), false);
assert.ok(male.paras.overview.join('\n').includes('潮土'));
assert.strictEqual(male.paras.overview.join('\n').includes('把散开的事拢在手里'), false);
function hanCount(s){ return (String(s).match(/[\u4e00-\u9fff]/g)||[]).length; }
const proseBits = [].concat(male.paras.overview, male.paras.strength, male.paras.earlyLife, male.paras.wuxing, male.paras.gods, male.paras.kin, male.paras.career, male.paras.remedy, male.paras.yun, lessons.map(s => s.lesson.join('')), male.paras.now, male.paras.palace, male.paras.zy, male.paras.windows, male.paras.loveYun, male.paras.years, male.paras.tips);
const proseHan = hanCount(proseBits.join(''));
assert.ok(proseHan>=7000 && proseHan<=8500, 'prose han '+proseHan);
const kin = male.paras.kin.join('\n');
assert.ok(kin.includes('年柱') && kin.includes('月柱') && kin.includes('夫妻宫'));
assert.strictEqual(/某一年家里发生过|结婚/.test(kin), false);
assert.strictEqual(male.paras.now.join('').includes('不把十二个月收成一件大事'), false);
const yearLines = male.paras.now.filter(l => /^\d{4}年/.test(l));
const yearTails = yearLines.map(l => l.split('。').filter(Boolean).pop());
assert.strictEqual(new Set(yearTails).size, yearTails.length);
assert.strictEqual(lessons.map(s => s.lesson.join('')).join('\n').includes('手上的事做完，再决定要不要加一摊'), false);
assert.ok(hanCount(male.paras.remedy.join(''))>=200 && hanCount(male.paras.remedy.join(''))<=350, 'remedy '+hanCount(male.paras.remedy.join('')));
assert.ok(male.paras.remedy.join('\n').includes('方位'));
assert.ok(male.paras.remedy.join('\n').includes('比较顺'));
assert.strictEqual(/调候|改了就能|转运|破灾/.test(male.paras.remedy.join('')), false);
const win = male.paras.windows.join('\n');
assert.ok(win.includes('婚缘较显'));
assert.ok(win.includes('2028'));
assert.ok(win.includes('当下') && win.includes('庚午'));
assert.ok(win.includes('不是答应'));
assert.strictEqual((win.match(/宜把该说的话说完/g)||[]).length, 0);
assert.strictEqual(win.indexOf('不是答应'), win.lastIndexOf('不是答应'));
assert.strictEqual(/一定结婚|保证成婚|必定结婚|改了就能/.test(win), false);
assert.strictEqual(/结婚|离婚|准确率|大师/.test(early), false);
assert.ok(text.includes('正官格'));
assert.ok(text.includes('日空' + ec.getDayXunKong()));
assert.ok(text.includes('胎元' + ec.getTaiYuan()));
assert.ok(text.includes('命宫' + ec.getMingGong()));
assert.ok(text.includes('姻缘议题较显的十年'));
assert.ok(text.includes(ec.getYearNaYin()) || male.pillars[0].nayin === ec.getYearNaYin());
assert.strictEqual(text.includes('（其他干支'), false);
assert.strictEqual(text.includes('日主（'), false);

const female = Bazi.buildReport({ y: 1984, m: 2, d: 15, hour: 6, sex: 'f' }, { asOfYear: 2026 });
assert.strictEqual(female.forward, false);
assert.strictEqual(female.steps[1].gz, '乙丑');
assert.strictEqual(female.zy.name, '干合相印');
assert.strictEqual(female.stars[0].god, '正官');
assert.strictEqual(female.stars[0].ganHe, true);
assert.strictEqual(female.paras.earlyTitle, '前半生写照');
const earlyF = female.paras.earlyLife.join('\n');
assert.notStrictEqual(earlyF, male.paras.earlyLife.join('\n'));
assert.ok(earlyF.includes('配偶星与日主相合'));
assert.ok(earlyF.includes('对得上'));
assert.strictEqual(earlyF.includes('后来喜用接上'), false);
const young = Bazi.buildReport({ y: 2012, m: 8, d: 20, hour: 4, sex: 'm' }, { asOfYear: 2026 });
assert.strictEqual(young.paras.earlyTitle, '早年写照');
const earlyY = young.paras.earlyLife.join('\n');
assert.ok(earlyY.includes('这几年'));
assert.strictEqual(earlyY.includes('前半生'), false);
assert.strictEqual(/结婚|离婚|职场|事业有成/.test(earlyY), false);
const unkEarly = Bazi.buildReport({ y: 1984, m: 2, d: 15, hour: -1, sex: 'm' }, { asOfYear: 2026 });
const earlyU = unkEarly.paras.earlyLife.join('\n');
assert.strictEqual(earlyU.includes('后来喜用接上'), false);
assert.strictEqual(earlyU.includes('丁卯'), false);
assert.ok(earlyU.includes('驿马在命里'));
assert.notStrictEqual(female.paras.overview.join('\n'), male.paras.overview.join('\n'));
assert.ok(female.paras.overview.join('\n').includes('一会儿扶你'));
assert.notStrictEqual(female.paras.now.join('\n'), male.paras.now.join('\n'));
assert.strictEqual(young.paras.overview.join('\n').includes('前半生'), false);
assert.ok(young.paras.now.join('\n').includes('这几年'));
assert.strictEqual(young.paras.now.join('\n').includes('前半生'), false);
assert.strictEqual(unkEarly.paras.overview.join('\n').includes('后来喜用接上'), false);
assert.ok(unkEarly.paras.now.join('\n').includes('时辰未定'));
assert.ok(unkEarly.paras.now.join('\n').includes('轮廓'));
assert.notStrictEqual(female.paras.windows.join('\n'), win);
assert.ok(young.paras.windows.join('\n').includes('成年'));
assert.ok(young.paras.kin.join('\n').includes('人还早'));
assert.strictEqual(/结婚|前半生/.test(young.paras.kin.join('\n')), false);
assert.strictEqual(/201[0-9]年|202[0-9]年/.test(young.paras.windows.join('\n')), false);
assert.ok(unkEarly.paras.windows.join('\n').includes('不锁'));
assert.ok(unkEarly.paras.windows.join('\n').includes('轮廓'));
assert.strictEqual(unkEarly.paras.windows.join('\n').includes('2028'), false);

/* 1990-01-27 辰时：己巳年，阴年，男逆女顺 */
const y1990 = Bazi.buildReport({ y: 1990, m: 1, d: 27, hour: 4, sex: 'm' }, { asOfYear: 2026 });
assert.strictEqual(y1990.pillars.map(p => p.gan + p.zhi).join(' '), '己巳 丁丑 壬辰 甲辰');
assert.strictEqual(y1990.yearYang, false);
assert.strictEqual(y1990.forward, false);
assert.strictEqual(Bazi.buildReport({ y: 1990, m: 1, d: 27, hour: 4, sex: 'f' }, { asOfYear: 2026 }).forward, true);
assert.strictEqual(y1990.pillars[0].ganGod, '正官');
assert.strictEqual(y1990.pillars[3].ganGod, '食神');

/* 闰四月 */
const leap = Bazi.solarToLunar(2020, 5, 23);
assert.strictEqual(leap.y, 2020);
assert.strictEqual(leap.m, -4);
assert.strictEqual(leap.d, 1);
assert.strictEqual(leap.monthText, '闰四');
const back = Bazi.lunarToSolar(2020, -4, 1);
assert.deepStrictEqual(back, { y: 2020, m: 5, d: 23 });
assert.strictEqual(Bazi.leapMonthOf(2020), 4);
assert.strictEqual(Bazi.lunarMonthDays(2020, -4), 29);
assert.strictEqual(Bazi.lunarMonthDays(2020, 4), 30);
const leapChart = Bazi.buildReport({ y: back.y, m: back.m, d: back.d, hour: 6, sex: 'f' }, { asOfYear: 2026 });
assert.strictEqual(leapChart.meta.lunar.indexOf('闰四') >= 0, true);

/* 乌鲁木齐午时：经度校正会跨时辰 */
const ur = Bazi.buildReport({ y: 1998, m: 6, d: 15, hour: 6, sex: 'm', city: '乌鲁木齐' }, { asOfYear: 2026 });
assert.strictEqual(ur.shiftMin, -130);
assert.strictEqual(ur.chartTime.h, 9);
assert.strictEqual(ur.meta.calibrated, true);
assert.ok(ur.meta.trueSolar.includes('巳时'));
assert.strictEqual(ur.pillars[3].zhi, '巳');
const plain = Bazi.buildReport({ y: 1998, m: 6, d: 15, hour: 6, sex: 'm' }, { asOfYear: 2026 });
assert.strictEqual(plain.meta.calibrated, false);
assert.strictEqual(plain.pillars[3].zhi, '午');
assert.ok(Bazi.plain(plain).includes('未校准'));

/* 时辰不明：不排时柱，大运标明有限 */
const unk = Bazi.buildReport({ y: 1998, m: 6, d: 15, hour: -1, sex: 'f', city: '北京' }, { asOfYear: 2026 });
assert.strictEqual(unk.hourUnknown, true);
assert.strictEqual(unk.pillars[3].unknown, true);
assert.strictEqual(unk.meta.calibrated, false);
assert.strictEqual(unk.extras.mingGong, '');
assert.strictEqual(unk.extras.shenGong, '');
const unkText = Bazi.plain(unk);
assert.ok(unkText.includes('大运细节有限'));
const boundary = Bazi.buildReport({ y: 1984, m: 3, d: 5, hour: -1, sex: 'm' }, { asOfYear: 2026 });
assert.ok(Bazi.plain(boundary).includes('节气交界'));
assert.strictEqual(Bazi.plain(unk).includes('节气交界'), false);
assert.ok(unkText.includes('只排年、月、日'));
assert.strictEqual(unk.forward, Bazi.buildReport({ y: 1998, m: 6, d: 15, hour: 6, sex: 'f' }).forward);

/* 十神表与藏干跟 lunar.js 一致 */
const { LunarUtil } = require('../lunar.js');
assert.strictEqual(Bazi.shiShen('甲', '己'), '正财');
assert.strictEqual(Bazi.shiShen('甲', '庚'), '七杀');
assert.strictEqual(Bazi.shiShen('己', '甲'), '正官');
assert.strictEqual(Bazi.shiShen('己', '癸'), '偏财');
assert.deepStrictEqual(Bazi.hideOf('寅'), LunarUtil.ZHI_HIDE_GAN['寅']);
assert.deepStrictEqual(Bazi.hideOf('丑'), ['己', '癸', '辛']);

/* 六种正缘类型都能从盘里推出来 */
const want = new Set(['正星守宫', '偏星临宫', '干合相印', '支冲相磨', '星藏不露', '星透旁柱']);
const seen = new Set();
for (let y = 1984; y <= 1996 && seen.size < want.size; y++){
  for (let month = 1; month <= 12 && seen.size < want.size; month += 2){
    for (const sex of ['m', 'f']){
      try {
        const r = Bazi.buildReport({ y, m: month, d: 15, hour: 6, sex }, { asOfYear: 2026 });
        seen.add(r.zy.name);
      } catch (e) {}
    }
  }
}
for (const name of want) assert.ok(seen.has(name), 'missing type ' + name + ' got ' + [...seen].join(','));

const banned = [
  '小奶狗', '甜宠', '治愈暖', '月老', '%', '方位就能', '准确率',
  '下表是天干', '旺衰看三处', '固定的扶抑计法', '五行按天干每个计 1',
  '十神分成比劫', '事业和财只看食伤', '阳年男命、阴年女命顺排',
  '某一年入选，只因三件事', '不打分，不排心', '沐浴位',
  '类型只根据最有力的那一处', '合冲只取五合',
  '不写长相', '不另取外貌', '不对应方位', '这与方位无关',
  '十神（', '日主（', '喜用（', '大运（', '夫妻宫（', '配偶星（',
  '不宜用含糊把事情带过', '大富贵', '血光'
];
for (const s of banned) assert.strictEqual(text.includes(s), false, s);

console.log('ok', male.pillars.map(p => p.gan + p.zhi).join(' '), male.zy.name, 'types', [...seen].join(' '));
