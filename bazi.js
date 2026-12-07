/* 子平排盘与报告。
   公历农历、四柱、大运起运交给 lunar.js。
   十神、藏干用 lunar.js 的表。
   旺衰与喜用用固定的扶抑计法，报告只写结论。 */
(function (root, factory) {
  var lib = (typeof Solar !== 'undefined')
    ? {Solar: Solar, Lunar: Lunar, LunarYear: LunarYear, LunarUtil: LunarUtil}
    : require('./lunar.js');
  var api = factory(lib);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Bazi = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (lib) {
  var Solar = lib.Solar;
  var Lunar = lib.Lunar;
  var LunarYear = lib.LunarYear;
  var LunarUtil = lib.LunarUtil;

  var YEAR_MIN = 1901;
  var YEAR_MAX = 2100;
  var GAN = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  var ZHI = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  var GAN_EL = {甲:'木',乙:'木',丙:'火',丁:'火',戊:'土',己:'土',庚:'金',辛:'金',壬:'水',癸:'水'};
  var ZHI_EL = {子:'水',丑:'土',寅:'木',卯:'木',辰:'土',巳:'火',午:'火',未:'土',申:'金',酉:'金',戌:'土',亥:'水'};
  var YANG = {甲:1,乙:0,丙:1,丁:0,戊:1,己:0,庚:1,辛:0,壬:1,癸:0};
  var GEN = {木:'火',火:'土',土:'金',金:'水',水:'木'};
  var KE = {木:'土',土:'水',水:'火',火:'金',金:'木'};
  var WUHE = {甲:'己',己:'甲',乙:'庚',庚:'乙',丙:'辛',辛:'丙',丁:'壬',壬:'丁',戊:'癸',癸:'戊'};
  var LIUHE = {子:'丑',丑:'子',寅:'亥',亥:'寅',卯:'戌',戌:'卯',辰:'酉',酉:'辰',巳:'申',申:'巳',午:'未',未:'午'};
  var CHONG = {子:'午',午:'子',丑:'未',未:'丑',寅:'申',申:'寅',卯:'酉',酉:'卯',辰:'戌',戌:'辰',巳:'亥',亥:'巳'};
  var TAOHUA = {申:'酉',子:'酉',辰:'酉',寅:'卯',午:'卯',戌:'卯',巳:'午',酉:'午',丑:'午',亥:'子',卯:'子',未:'子'};
  var HOUR_CLOCK = [[0,30],[2,0],[4,0],[6,0],[8,0],[10,0],[12,0],[14,0],[16,0],[18,0],[20,0],[22,0]];
  var HOUR_NAME = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  var HOUR_SPAN = ['23–01','01–03','03–05','05–07','07–09','09–11','11–13','13–15','15–17','17–19','19–21','21–23'];
  var PILLAR_NAME = ['年柱','月柱','日柱','时柱'];
  var EL_ACT = {木:'把事情留出生长的空隙',火:'把话说明白',土:'把约定落到实处',金:'把界限说清楚',水:'给变化留一点余地'};
  var LING_PTS = {同:40,生:24,泄:-20,耗:-16,克:-28};
  var ROOT_PTS = [12,7,3];
  var STEM_PTS = {同:8,生:8,泄:-8,耗:-6,克:-10};
  var HIDE_W = [0.5,0.3,0.15];
  var RANK_NAME = ['本气','中气','余气'];

  /* 市中心经度，取到 0.1°。校正只用于 (经度-120)×4 分钟。 */
  var CITIES = [
    ['北京',116.4],['天津',117.2],['上海',121.5],['重庆',106.5],
    ['哈尔滨',126.5],['齐齐哈尔',123.9],['大庆',125.1],['长春',125.3],['吉林',126.6],['沈阳',123.4],['大连',121.6],
    ['呼和浩特',111.7],['包头',109.8],['石家庄',114.5],['唐山',118.2],['秦皇岛',119.6],['太原',112.5],['大同',113.3],
    ['济南',117.0],['青岛',120.4],['烟台',121.4],['威海',122.1],['郑州',113.6],['洛阳',112.5],['开封',114.3],
    ['南京',118.8],['苏州',120.6],['无锡',120.3],['常州',120.0],['南通',120.9],['徐州',117.2],['扬州',119.4],
    ['杭州',120.2],['宁波',121.6],['温州',120.7],['绍兴',120.6],['金华',119.6],['合肥',117.3],['芜湖',118.4],
    ['福州',119.3],['厦门',118.1],['泉州',118.6],['南昌',115.9],['赣州',114.9],
    ['武汉',114.3],['宜昌',111.3],['襄阳',112.1],['长沙',112.9],['株洲',113.1],['岳阳',113.1],
    ['广州',113.3],['深圳',114.1],['珠海',113.6],['佛山',113.1],['东莞',113.8],['汕头',116.7],['湛江',110.4],
    ['南宁',108.3],['桂林',110.3],['柳州',109.4],['海口',110.3],['三亚',109.5],
    ['成都',104.1],['绵阳',104.7],['贵阳',106.7],['昆明',102.7],['大理',100.2],['拉萨',91.1],
    ['西安',108.9],['咸阳',108.7],['宝鸡',107.1],['兰州',103.8],['天水',105.7],['西宁',101.8],['银川',106.3],
    ['乌鲁木齐',87.6],['喀什',76.0],['伊宁',81.3],['克拉玛依',84.9],['库尔勒',86.1],
    ['香港',114.2],['澳门',113.5],['台北',121.6],['高雄',120.3]
  ];

  function parentEl(el){return Object.keys(GEN).find(function(k){return GEN[k]===el})}
  function ctrlEl(el){return Object.keys(KE).find(function(k){return KE[k]===el})}
  function relEl(dm, other){
    if (other===dm) return '同';
    if (other===parentEl(dm)) return '生';
    if (GEN[dm]===other) return '泄';
    if (KE[dm]===other) return '耗';
    return '克';
  }
  function hideOf(zhi){return LunarUtil.ZHI_HIDE_GAN[zhi].slice()}
  function shiShen(dayGan, gan){return LunarUtil.SHI_SHEN[dayGan+gan]}
  function godGroup(name){
    if (name==='比肩'||name==='劫财') return '比劫';
    if (name==='食神'||name==='伤官') return '食伤';
    if (name==='正财'||name==='偏财') return '财';
    if (name==='正官'||name==='七杀') return '官杀';
    if (name==='正印'||name==='偏印') return '印';
    return '';
  }
  function isSpouseGod(name, sex){
    return sex==='m' ? (name==='正财'||name==='偏财') : (name==='正官'||name==='七杀');
  }
  function isZheng(name){return name==='正财'||name==='正官'||name==='正印'||name==='食神'||name==='比肩'}

  function solarToLunar(y, m, d){
    var L = Solar.fromYmd(y, m, d).getLunar();
    return {y:L.getYear(), m:L.getMonth(), d:L.getDay(), monthText:L.getMonthInChinese(), dayText:L.getDayInChinese()};
  }
  function lunarToSolar(y, m, d){
    var s = Lunar.fromYmd(y, m, d).getSolar();
    return {y:s.getYear(), m:s.getMonth(), d:s.getDay()};
  }
  function lunarMonthDays(y, m){
    var month = LunarYear.fromYear(y).getMonth(m);
    return month ? month.getDayCount() : 0;
  }
  function leapMonthOf(y){return LunarYear.fromYear(y).getLeapMonth()}

  function findCity(name){
    if (!name) return null;
    for (var i=0;i<CITIES.length;i++) if (CITIES[i][0]===name) return {name:CITIES[i][0], lon:CITIES[i][1]};
    return null;
  }
  function shiftClock(y, m, d, h, min, deltaMin){
    var dt = new Date(Date.UTC(y, m-1, d, h, min));
    dt.setUTCMinutes(dt.getUTCMinutes()+deltaMin);
    return {y:dt.getUTCFullYear(), m:dt.getUTCMonth()+1, d:dt.getUTCDate(), h:dt.getUTCHours(), min:dt.getUTCMinutes()};
  }
  function pad(n){return n<10?'0'+n:''+n}
  function clockText(h, min){return pad(h)+':'+pad(min)}

  function eightAt(y, m, d, h, min){
    var solar = Solar.fromYmdHms(y, m, d, h, min, 0);
    var lunar = solar.getLunar();
    var ec = lunar.getEightChar();
    return {solar:solar, lunar:lunar, ec:ec};
  }

  function levelOf(score){
    if (score>=20) return '偏旺';
    if (score>=8) return '中和偏旺';
    if (score>-8) return '中和';
    if (score>-20) return '中和偏弱';
    return '偏弱';
  }
  function usefulOf(level, dmEl){
    var yin = parentEl(dmEl), food = GEN[dmEl], cai = KE[dmEl], guan = ctrlEl(dmEl);
    if (level==='偏旺') return {yong:guan, xi:[food, cai], ji:[yin, dmEl], mode:'身旺取克泄'};
    if (level==='中和偏旺') return {yong:food, xi:[cai], ji:[yin, dmEl], mode:'略旺取泄'};
    if (level==='偏弱'||level==='中和偏弱') return {yong:yin, xi:[dmEl], ji:[guan], mode:'身弱取生扶'};
    return {yong:yin, xi:[food], ji:[], mode:'中和只作参考', mild:true};
  }

  var DM_TEMP = {
    甲:'甲木是阳木。做事要有一个方向，认定以后不太改口。',
    乙:'乙木是阴木。能顺着环境找缝，不硬顶，但会一直把事情往前送。',
    丙:'丙火是阳火。表里比较接近，在意一件事有没有被看见、有没有说开。',
    丁:'丁火是阴火。热度不铺开，落在具体的人和细节上，能持久，也能较真。',
    戊:'戊土是阳土。承事、守边界，变化来得慢，答应过的事会扛着。',
    己:'己土是阴土。善于把零散的事收成一块，在意实在的结果。',
    庚:'庚金是阳金。讲原则，决定之后少反复。话可以直，宜留一句转圜。',
    辛:'辛金是阴金。在意分寸和完成度，外面可以柔，里面有自己的标准。',
    壬:'壬水是阳水。思路铺得开，也容易同时铺太多线，宜自己先收一条主线。',
    癸:'癸水是阴水。感受细，影响是慢慢渗进去的，不适合被催着立刻表态。'
  };
  var GOD_READ = {
    比肩:'做事愿意自己拿主意，合作时要先把边界说清。',
    劫财:'行动快，也容易和人抢同一件资源，宜先分清哪一部分是自己的。',
    食神:'把想法做成具体的东西，说话留有余地。',
    伤官:'标准高，看不惯含糊，产出往外走，对成规也不耐烦。',
    正财:'在意稳定的积累，进出都要有账。',
    偏财:'机会来得散，资源在流转里，不宜把一次进项当成常态。',
    正官:'愿意按职责把事情做完，在意秩序和别人怎么看这件事。',
    七杀:'遇事要有结果，决断快，压力也来得快。',
    正印:'靠把事情弄懂来接住压力，节奏偏慢。',
    偏印:'想得深，兴趣容易偏到一边，独处时更清楚。'
  };
  var GROUP_ABSENT = {
    比劫:'不见比肩、劫财。自身的力量不靠同类来撑。',
    食伤:'不见食神、伤官。表达和产出不是这张盘最显的一条。',
    财:'不见正财、偏财。财不显。',
    官杀:'不见正官、七杀。规矩和压力不从官杀来。',
    印:'不见正印、偏印。生身的字不在盘上。'
  };

  function joinEls(list){return list.join('、')}

  function buildReport(input, opt){
    opt = opt || {};
    var asOf = opt.asOfYear || new Date().getFullYear();
    var sex = input.sex==='m' ? 'm' : 'f';
    var hour = (typeof input.hour==='number' && input.hour>=0 && input.hour<=11) ? input.hour : -1;
    var hourUnknown = hour<0;
    var city = findCity(input.city);
    var civil = {y:input.y|0, m:input.m|0, d:input.d|0};
    var clock = hourUnknown ? [12,0] : HOUR_CLOCK[hour];
    var entered = {y:civil.y, m:civil.m, d:civil.d, h:clock[0], min:clock[1]};
    var chartTime = {y:entered.y, m:entered.m, d:entered.d, h:entered.h, min:entered.min};
    var shiftMin = 0;
    var calibrated = false;
    if (city && !hourUnknown){
      shiftMin = Math.round((city.lon-120)*4);
      chartTime = shiftClock(entered.y, entered.m, entered.d, entered.h, entered.min, shiftMin);
      calibrated = true;
    }
    var boundary = false;
    if (hourUnknown){
      var earlyEc = eightAt(civil.y, civil.m, civil.d, 1, 0).ec;
      var lateEc = eightAt(civil.y, civil.m, civil.d, 22, 0).ec;
      boundary = earlyEc.getYear()!==lateEc.getYear() || earlyEc.getMonth()!==lateEc.getMonth();
    }
    var pack = eightAt(chartTime.y, chartTime.m, chartTime.d, chartTime.h, chartTime.min);
    var ec = pack.ec;
    var lunar = pack.lunar;
    var gans = [ec.getYearGan(), ec.getMonthGan(), ec.getDayGan()];
    var zhis = [ec.getYearZhi(), ec.getMonthZhi(), ec.getDayZhi()];
    var ganGods = [ec.getYearShiShenGan(), ec.getMonthShiShenGan(), '日主'];
    var zhiGods = [ec.getYearShiShenZhi(), ec.getMonthShiShenZhi(), ec.getDayShiShenZhi()];
    var hides = [ec.getYearHideGan(), ec.getMonthHideGan(), ec.getDayHideGan()];
    if (!hourUnknown){
      gans.push(ec.getTimeGan());
      zhis.push(ec.getTimeZhi());
      ganGods.push(ec.getTimeShiShenGan());
      zhiGods.push(ec.getTimeShiShenZhi());
      hides.push(ec.getTimeHideGan());
    }
    var dayGan = gans[2];
    var dayZhi = zhis[2];
    var dmEl = GAN_EL[dayGan];

    var pillars = [];
    for (var i=0;i<4;i++){
      if (i===3 && hourUnknown){
        pillars.push({key:'time', label:'时柱', unknown:true, gan:'', zhi:'', ganGod:'', hide:[], zhiGods:[]});
        continue;
      }
      var hide = hides[i].map(function(g, idx){
        return {gan:g, el:GAN_EL[g], god:zhiGods[i][idx], rank:RANK_NAME[idx]};
      });
      var nayin = [ec.getYearNaYin(), ec.getMonthNaYin(), ec.getDayNaYin(), hourUnknown?'':ec.getTimeNaYin()][i];
      var dishi = [ec.getYearDiShi(), ec.getMonthDiShi(), ec.getDayDiShi(), hourUnknown?'':ec.getTimeDiShi()][i];
      var xunkong = [ec.getYearXunKong(), ec.getMonthXunKong(), ec.getDayXunKong(), hourUnknown?'':ec.getTimeXunKong()][i];
      pillars.push({
        key:['year','month','day','time'][i],
        label:PILLAR_NAME[i],
        unknown:false,
        gan:gans[i], zhi:zhis[i],
        ganEl:GAN_EL[gans[i]], zhiEl:ZHI_EL[zhis[i]],
        ganGod:ganGods[i],
        hide:hide,
        zhiGods:zhiGods[i].slice(),
        nayin:nayin,
        dishi:dishi,
        xunkong:xunkong,
        kong:xunkong.indexOf(zhis[i])>=0,
        day:i===2
      });
    }
    var extras = {
      dayKong:ec.getDayXunKong(),
      taiYuan:ec.getTaiYuan(),
      taiNaYin:ec.getTaiYuanNaYin(),
      ziZuo:ec.getDayDiShi(),
      mingGong:hourUnknown?'':ec.getMingGong(),
      mingNaYin:hourUnknown?'':ec.getMingGongNaYin(),
      shenGong:hourUnknown?'':ec.getShenGong(),
      shenNaYin:hourUnknown?'':ec.getShenGongNaYin()
    };
    var shensha = shenSha(dayGan, zhis[0], dayZhi, pillars);
    var relations = relationFacts(pillars);

    /* 五行：天干每个 1；藏干本气 1、中气 0.6、余气 0.3 */
    var counts = {木:0,火:0,土:0,金:0,水:0};
    pillars.forEach(function(p){
      if (p.unknown) return;
      counts[p.ganEl] += 1;
      p.hide.forEach(function(h, idx){ counts[h.el] += [1, 0.6, 0.3][idx]; });
    });
    Object.keys(counts).forEach(function(k){ counts[k] = Math.round(counts[k]*10)/10; });

    /* 扶抑计分 */
    var score = 0;
    var monthZhi = zhis[1];
    var monthMain = hides[1][0];
    var geju = gejuLine(monthMain, gans);
    var lingRel = relEl(dmEl, GAN_EL[monthMain]);
    score += LING_PTS[lingRel];
    var roots = [];
    zhis.forEach(function(z){
      var best = -1;
      var hs = hideOf(z);
      hs.forEach(function(g, idx){
        if (GAN_EL[g]===dmEl && (best<0 || ROOT_PTS[idx]>ROOT_PTS[best])) best = idx;
      });
      if (best>=0){
        score += ROOT_PTS[best];
        roots.push({zhi:z, gan:hs[best], rank:RANK_NAME[best], pts:ROOT_PTS[best]});
      }
    });
    var stemNotes = [];
    [0,1].concat(hourUnknown?[]:[3]).forEach(function(i){
      var r = relEl(dmEl, GAN_EL[gans[i]]);
      score += STEM_PTS[r];
      stemNotes.push({pillar:PILLAR_NAME[i], gan:gans[i], god:ganGods[i], rel:r});
    });
    var hideAdj = 0;
    zhis.forEach(function(z, pi){
      hideOf(z).forEach(function(g, idx){
        if (GAN_EL[g]===dmEl) return;
        if (pi===1 && idx===0) return;
        var add = Math.round(STEM_PTS[relEl(dmEl, GAN_EL[g])] * HIDE_W[idx]);
        hideAdj += add;
      });
    });
    score += hideAdj;
    var level = levelOf(score);
    var use = usefulOf(level, dmEl);

    var occurrences = [];
    pillars.forEach(function(p, pi){
      if (p.unknown) return;
      if (pi!==2){
        occurrences.push({god:p.ganGod, group:godGroup(p.ganGod), pillar:pi, pillarName:p.label, where:'stem', gan:p.gan, zhi:p.zhi, weight:3});
      }
      p.hide.forEach(function(h, idx){
        occurrences.push({god:h.god, group:godGroup(h.god), pillar:pi, pillarName:p.label, where:'hide', hideIndex:idx, gan:h.gan, zhi:p.zhi, weight:[2,1.2,0.6][idx], rank:h.rank});
      });
    });
    var groups = {};
    ['比劫','食伤','财','官杀','印'].forEach(function(name){
      var items = occurrences.filter(function(o){return o.group===name});
      var w = items.reduce(function(s,o){return s+o.weight}, 0);
      var revealed = items.some(function(o){return o.where==='stem'});
      groups[name] = {items:items, weight:Math.round(w*10)/10, revealed:revealed, strong:w>=4.5 || (revealed && w>=3)};
    });

    /* 大运。时辰不明时按正午估算起运，并标明。 */
    var yunGender = sex==='m' ? 1 : 0;
    var yun = ec.getYun(yunGender, 2);
    var forward = !!yun.isForward();
    var yearYang = !!YANG[gans[0]];
    var jie = forward ? lunar.getNextJie() : lunar.getPrevJie();
    var daList = yun.getDaYun(11);
    var steps = daList.map(function(d, idx){
      var gz = d.getGanZhi();
      var step = {
        index:idx,
        gz:gz,
        startYear:d.getStartYear(),
        endYear:d.getEndYear(),
        startAge:d.getStartAge(),
        endAge:d.getEndAge(),
        current: asOf>=d.getStartYear() && asOf<=d.getEndYear()
      };
      if (gz){
        var hg = hideOf(gz[1]);
        step.ganGod = shiShen(dayGan, gz[0]);
        step.zhiGod = shiShen(dayGan, hg[0]);
        step.ganEl = GAN_EL[gz[0]];
        step.zhiMainEl = GAN_EL[hg[0]];
      }
      return step;
    });
    var currentIdx = 0;
    steps.forEach(function(s, i){ if (s.current) currentIdx = i; s.show = !!s.gz; });

    /* 配偶星 */
    var stars = occurrences.filter(function(o){return isSpouseGod(o.god, sex)}).map(function(o){
      var ganHe = o.where==='stem' && WUHE[o.gan]===dayGan;
      var he = o.pillar!==2 && LIUHE[o.zhi]===dayZhi;
      var chong = o.pillar!==2 && CHONG[o.zhi]===dayZhi;
      var inPalace = o.pillar===2;
      var scoreStar = (o.where==='stem'?10:[6,4,2][o.hideIndex]) + (inPalace?5:0) + (isZheng(o.god)?1:0);
      return Object.assign({}, o, {ganHe:ganHe, he:he, chong:chong, inPalace:inPalace, score:scoreStar, zheng:isZheng(o.god)});
    }).sort(function(a,b){
      if (b.score!==a.score) return b.score-a.score;
      if (b.zheng!==a.zheng) return (b.zheng?1:0)-(a.zheng?1:0);
      if (a.where!==b.where) return a.where==='stem' ? -1 : 1;
      return a.pillar-b.pillar;
    });
    var primary = stars[0] || null;
    var anyRevealed = stars.some(function(s){return s.where==='stem'});
    var zy = spouseType(primary, anyRevealed);

    var enteredLunar = solarToLunar(civil.y, civil.m, civil.d);
    var chartLunar = solarToLunar(chartTime.y, chartTime.m, chartTime.d);
    var dayChanged = chartTime.y!==civil.y || chartTime.m!==civil.m || chartTime.d!==civil.d;
    var chartZhi = hourUnknown ? '' : zhiOfClock(chartTime.h, chartTime.min);
    var enteredZhi = hourUnknown ? '' : HOUR_NAME[hour];

    var meta = {
      solar: civil.y+'年'+civil.m+'月'+civil.d+'日',
      lunar: enteredLunar.y+'年'+enteredLunar.monthText+'月'+enteredLunar.dayText,
      hour: hourUnknown ? '时辰不确定' : (HOUR_NAME[hour]+'时（'+HOUR_SPAN[hour]+'时）'),
      trueSolar: trueSolarText(city, hourUnknown, shiftMin, calibrated, enteredZhi, chartZhi, chartTime, dayChanged),
      calibrated: calibrated,
      ziNote: hour===0
    };

    var paras = {};
    paras.pillars = pillarParas(meta, hourUnknown, hour, dayChanged, chartTime, chartLunar, boundary);
    var plate = ['日空'+extras.dayKong, '胎元'+extras.taiYuan+extras.taiNaYin, '自坐'+extras.ziZuo];
    if (extras.mingGong) plate.push('命宫'+extras.mingGong+extras.mingNaYin);
    if (extras.shenGong) plate.push('身宫'+extras.shenGong+extras.shenNaYin);
    paras.plate = [plate.join('。')+'。'];
    paras.relations = relations;
    paras.shensha = shensha.length ? shensha : ['常用神煞未见'];
    paras.strength = strengthParas(dayGan, dmEl, level, monthZhi, monthMain, lingRel, roots, stemNotes, hourUnknown, geju);
    var early = earlyLifeParas({
      age: Math.max(0, asOf - civil.y),
      hourUnknown: hourUnknown,
      dayGan: dayGan,
      level: level,
      geju: geju,
      stemNotes: stemNotes,
      shensha: shensha,
      relations: relations,
      zy: zy,
      steps: steps,
      use: use
    });
    paras.earlyTitle = early.title;
    paras.earlyLife = early.lines;
    paras.imageName = mingXiang(dayGan, level);
    paras.overview = overviewParas({
      age: Math.max(0, asOf - civil.y),
      hourUnknown: hourUnknown,
      dayGan: dayGan,
      dmEl: dmEl,
      level: level,
      imageName: paras.imageName,
      geju: geju,
      monthZhi: monthZhi,
      monthMain: monthMain,
      lingRel: lingRel,
      use: use,
      shensha: shensha,
      relations: relations,
      stemNotes: stemNotes,
      roots: roots,
      zy: zy,
      steps: steps
    });
    steps.forEach(function(s){ if (s.gz) s.lesson = stepLesson(s, use, dayGan, dayZhi, sex); });
    paras.yunLessons = steps.filter(function(s){return s.gz}).map(function(s){return s.gz+'：'+s.lesson.join('');});
    paras.now = nowParas({
      age: Math.max(0, asOf - civil.y),
      asOf: asOf,
      hourUnknown: hourUnknown,
      dayGan: dayGan,
      use: use,
      steps: steps,
      currentIdx: currentIdx
    });
    paras.wuxing = wuxingParas(use, dmEl, monthZhi, level);
    paras.gods = godParas(groups);
    paras.career = careerParas(groups, level, use);
    paras.yun = yunParas(forward, jie, yun, hourUnknown, steps, currentIdx, use, dayGan);
    paras.palace = palaceParas(sex, dayGan, dayZhi, stars, pillars, hourUnknown);
    paras.zy = zyParas(zy);
    var flow = flowYears(asOf, dayGan, dayZhi, zhis[0], sex);
    paras.years = flow.paras;
    paras.loveYun = loveYunParas(steps, dayGan, dayZhi, sex);
    paras.tips = tipParas(pillars, dayZhi, use, groups, stars);

    var cover = {
      nick: (input.nick||'').trim(),
      pillars: pillars.map(function(p){return {label:p.label, gan:p.unknown?'':p.gan, zhi:p.unknown?'':p.zhi, unknown:p.unknown, ganEl:p.ganEl||'', zhiEl:p.zhiEl||''}}),
      dm: dayGan+dmEl,
      level: level,
      xi: use.mild ? ('中和，参考'+use.yong) : [use.yong].concat(use.xi).join('、'),
      zy: zy.name
    };

    return {
      sex:sex,
      hourUnknown:hourUnknown,
      dayGan:dayGan,
      dayZhi:dayZhi,
      dmEl:dmEl,
      level:level,
      score:score,
      use:use,
      counts:counts,
      pillars:pillars,
      extras:extras,
      shensha:shensha,
      geju:geju,
      groups:groups,
      meta:meta,
      forward:forward,
      yearYang:yearYang,
      yunStart:{year:yun.getStartYear(), month:yun.getStartMonth(), day:yun.getStartDay(), hour:yun.getStartHour()},
      jieName:jie.getName(),
      steps:steps,
      stars:stars,
      zy:zy,
      flow:flow.items,
      paras:paras,
      cover:cover,
      chartTime:chartTime,
      shiftMin:shiftMin
    };
  }

  function zhiOfClock(h, min){
    var mins = h*60+min;
    if (mins>=23*60 || mins<60) return '子';
    var idx = Math.floor((mins-60)/120)+1;
    return HOUR_NAME[idx];
  }
  function trueSolarText(city, hourUnknown, shiftMin, calibrated, enteredZhi, chartZhi, chartTime, dayChanged){
    if (!city) return '未校准，四柱按钟表时间。';
    if (hourUnknown) return '已填出生地'+city.name+'，时辰不确定，无法改时辰，未校准。';
    var sign = shiftMin>0 ? '+'+shiftMin : String(shiftMin);
    var moved = enteredZhi!==chartZhi;
    var dayNote = dayChanged ? '校正后跨过日界，日柱按校正后的日期。' : '日期不变。';
    var hourNote = moved ? ('时辰由'+enteredZhi+'时进入'+chartZhi+'时。') : ('校正后仍在'+enteredZhi+'时。');
    return '已按'+city.name+'（东经'+city.lon+'°）相对东经120°校正'+sign+'分钟，排盘时刻'+chartTime.y+'年'+chartTime.m+'月'+chartTime.d+'日 '+clockText(chartTime.h, chartTime.min)+'。'+hourNote+dayNote;
  }

    function pillarParas(meta, hourUnknown, hour, dayChanged, chartTime, chartLunar, boundary){
      var lines = [];
      lines.push('公历'+meta.solar+'，农历'+meta.lunar+'。'+meta.hour+'。');
      lines.push('真太阳时：'+meta.trueSolar);
      if (hour===0) lines.push('子时按所选日期的早子时（零点三十分）排，日柱就是这一天。');
      if (hourUnknown) lines.push('时辰未定，只排年、月、日，时柱空着。大运细节有限。'+(boundary?'这一天有节气交界，时辰不同则年柱或月柱会差一步，下面三柱按正午来排。':''));
      if (dayChanged) lines.push('校正后的农历是'+chartLunar.y+'年'+chartLunar.monthText+'月'+chartLunar.dayText+'，四柱按这个时刻。');
      return lines;
    }

    function strengthParas(dayGan, dmEl, level, monthZhi, monthMain, lingRel, roots, stemNotes, hourUnknown, geju){
      var lingWord = {同:'当令，这个月的气帮你站着。',生:'月令来生，这个月的气在补你。',泄:'月令在泄，这个月的气把你的劲往外送。',耗:'月令在耗，这个月的气要你去应付别人。',克:'月令来克，不得令。出生那个月的气不托你，你要自己补一点力。'}[lingRel];
      var lines = [];
      lines.push('日主是'+dayGan+dmEl+'。'+DM_TEMP[dayGan]);
      lines.push('月令'+monthZhi+'，本气'+monthMain+GAN_EL[monthMain]+'，'+lingWord);
      lines.push(geju);
      var rankWord = {本气:'坐实的一层',中气:'次一层',余气:'只沾到一点'};
      if (!roots.length) lines.push('地支没有同类的根。站得住，靠的不是地支。');
      else lines.push('根在'+roots.map(function(r){return r.zhi+'的'+r.gan+'，'+r.rank+'，'+rankWord[r.rank]}).join('；')+'。'+(roots.some(function(r){return r.rank==='本气'})?'托得住。':'根不深，底下托你的不多。'));
      lines.push(stemNotes.map(function(s){return s.pillar+s.gan+s.god}).join('，')+'。');
      var levelLife = {偏弱:'自己那点力不够满',中和偏弱:'力略不够满',中和:'力不大不小',中和偏旺:'劲略满',偏旺:'劲偏满，宜收一收'};
      lines.push('合起来，'+level+'，'+(levelLife[level]||'')+'。'+(hourUnknown?'时柱未计入。':''));
      stemNotes.forEach(function(s){
        if (s.god==='伤官') lines.push('伤官在'+s.pillar+'。含糊的话，你听不下去。');
        else if (s.god==='食神') lines.push('食神在'+s.pillar+'。想法要落成东西，话留余地。');
        else if (s.god==='正官'||s.god==='七杀') lines.push(s.god+'在'+s.pillar+'。你在意事情有没有结果。');
        else if (s.god==='正印'||s.god==='偏印') lines.push(s.god+'在'+s.pillar+'。想明白了才动手。');
      });
      return lines;
    }

    function seasonNote(monthZhi, use){
      var cold = '亥子丑'.indexOf(monthZhi)>=0;
      var hot = '巳午未'.indexOf(monthZhi)>=0;
      if (!cold && !hot) return '';
      var el = cold ? '火' : '水';
      var why = cold ? '冬月偏寒，火能暖局' : '夏月偏热，水能把热散开';
      if (use.ji.indexOf(el)>=0) return why+'，但'+el+'在忌神里，不宜加重。';
      return why+'。';
    }
    function wuxingParas(use, dmEl, monthZhi, level){
      var lines = [];
      if (use.mild) lines.push('日主中和。喜用参考'+use.yong+'、'+joinEls(use.xi)+'。'+usefulLife(use));
      else lines.push('日主'+level+'。喜用'+[use.yong].concat(use.xi).join('、')+'，忌'+joinEls(use.ji)+'。'+usefulLife(use));
      var sea = seasonNote(monthZhi, use);
      if (sea) lines.push(sea);
      return lines;
    }
  function placeText(o){
      if (o.where==='stem') return o.pillarName+'天干'+o.gan+'，透出，摆在明面上';
      var rankWord = {本气:'坐实的一层',中气:'次一层',余气:'只沾到一点'};
      return o.pillarName+o.zhi+'藏'+o.gan+'（'+o.rank+'，'+rankWord[o.rank]+'）';
    }
    function godParas(groups){
      var bite = {
        比肩:'要自己作主。',劫财:'边界要先说清，不然容易抢同一件事。',
        食神:'想法要做成东西。',伤官:'成规你不耐烦。',
        正财:'进出你心里有账。',偏财:'机会散，留不住的你知道。',
        正官:'眼色和规矩你记得。',七杀:'压力来得直。',
        正印:'想明白了才走。',偏印:'想得深，热闹里反而清。'
      };
      var lines = [];
      ['比劫','食伤','财','官杀','印'].forEach(function(name){
        var g = groups[name];
        if (!g.items.length){ lines.push(name+'：'+GROUP_ABSENT[name]); return; }
        var uniq = [];
        g.items.forEach(function(o){ if (uniq.indexOf(o.god)<0) uniq.push(o.god); });
        var where = g.items.slice(0,3).map(placeText).join('，');
        lines.push(name+'：'+uniq.join('、')+'。'+where+'。'+(g.strong?'这组有力。':'力量不大。')+uniq.map(function(god){return bite[god]||''}).join(''));
      });
      return lines;
    }

    function careerParas(groups, level, use){
      var food = groups['食伤'].weight, wealth = groups['财'].weight, officer = groups['官杀'].weight;
      var lines = [];
      if (officer>=food && officer>=4) lines.push('官杀比食伤显。你把交代的事做完，比不停换跑道更像你。');
      else if (food>officer && food>=4) lines.push('食伤比官杀显。做成的东西比名分要紧，内容会变。');
      else lines.push('食伤和官杀都不抢戏。守着做，或换一件做，看走到哪一步。');
      if (wealth>=4 && (level==='偏弱'||level==='中和偏弱')) lines.push('财从身边过。日主'+level+'，接不住就留不久。先让'+use.yong+'站住。');
      else if (wealth<2) lines.push('财不显。资源跟着做事走，不先聚成一堆。');
      else lines.push('财在，没盖过日主。进出随做事，不囤成一处。');
      return lines;
    }

    function yunInteract(step, use){
      var els = [step.ganEl, step.zhiMainEl];
      var hitJi = els.filter(function(e){return use.ji.indexOf(e)>=0}).length;
      var hitXi = els.filter(function(e){return e===use.yong || use.xi.indexOf(e)>=0}).length;
      if (use.mild) return '这一步走'+step.ganGod+'与'+step.zhiGod+'，影响散在这十年里。';
      if (hitJi===2) return '天干地支都近忌神，都靠近费劲的一边。这十年宜守成。';
      if (hitXi && hitJi) return '喜用与忌神同在这一步：一边有人托你，一边费劲。';
      if (hitXi===2) return '天干地支都近喜用，都靠近帮你的一边。这十年适合把手头的事做完。';
      if (hitXi===1) return '这一步一边近喜用，有人帮你一把，也有地方在耗你。不单看成顺。';
      return '这一步跟帮你的气、耗你的气都不黏死。影响散在这十年里。';
    }
    function yunParas(forward, jie, yun, hourUnknown, steps, currentIdx, use, dayGan){
      var lines = [];
      var named = steps.filter(function(s){return s.gz});
      lines.push('此造'+(forward?'顺排，十年一步顺着数下去':'逆排，十年一步倒着数回去')+'，起运于'+jie.getName()+'，约'+yun.getStartYear()+'岁'+yun.getStartMonth()+'个月'+yun.getStartDay()+'天。');
      if (hourUnknown) lines.push('时辰未定，起运按正午估算，交运早晚会随真实时辰移动。大运细节有限。');
      if (named.length) lines.push('大运十步，自'+named[0].gz+'至'+named[named.length-1].gz+'。');
      if (currentIdx===0 || !steps[currentIdx] || !steps[currentIdx].gz) lines.push('今年尚在起运之前。');
      else {
        var s = steps[currentIdx];
        var godLife = {正官:'责任和眼色会近',七杀:'事情催你出结果',正印:'宜先想明白再走',偏印:'你更想自己琢磨',食神:'宜把想法做成东西',伤官:'含糊的安排你会烦',正财:'进出要有个数',偏财:'机会来得散',比肩:'你更要自己作主',劫财:'同辈和边界的事会近'};
        lines.push('今年落在'+s.gz+'（'+s.startAge+'至'+s.endAge+'岁，'+s.startYear+'–'+s.endYear+'）。天干'+s.gz[0]+'为'+s.ganGod+(godLife[s.ganGod]?'，'+godLife[s.ganGod]:'')+'。'+yunInteract(s, use));
      }
      return lines;
    }

    function starSentence(s, dayGan){
      var sit = s.inPalace ? '落在夫妻宫。' : '在'+s.pillarName+'。';
      var see = s.where==='stem' ? '透出天干。' : '藏在地支，不透。';
      var he = '';
      if (s.inPalace) he = '与日主同柱。';
      else if (s.ganHe && s.he) he = '天干与日主'+dayGan+'五合，地支又与夫妻宫六合。';
      else if (s.ganHe) he = '天干与日主'+dayGan+'五合。地支与夫妻宫'+(s.chong?'六冲。':'无冲。');
      else if (s.he) he = '地支与夫妻宫六合。';
      else if (s.chong) he = '地支冲夫妻宫。';
      else he = '与日主无合，与夫妻宫无冲。';
      return s.god+s.gan+'，'+sit+see+he;
    }
    function palaceRelations(pillars, dayZhi){
      var notes = [];
      pillars.forEach(function(p, i){
        if (p.unknown || i===2) return;
        if (LIUHE[p.zhi]===dayZhi) notes.push(p.label+p.zhi+'与夫妻宫六合');
        if (CHONG[p.zhi]===dayZhi) notes.push(p.label+p.zhi+'冲夫妻宫');
      });
      return notes;
    }
    function palaceParas(sex, dayGan, dayZhi, stars, pillars, hourUnknown){
      var lines = [];
      lines.push('夫妻宫在日支'+dayZhi+'。配偶星'+(sex==='m'?'为财。':'为官杀。'));
      if (!stars.length){
        lines.push('已见的柱里没有配偶星。'+(hourUnknown?'时柱未排。':''));
      } else {
        lines.push(stars.map(function(s){return starSentence(s, dayGan)}).join(''));
      }
      var rel = palaceRelations(pillars, dayZhi);
      lines.push(rel.length ? rel.join('，')+'。' : '夫妻宫与其他地支无六合、无六冲。');
      if (hourUnknown && stars.length) lines.push('时柱未排，时上的配偶星看不到。');
      return lines;
    }

    function spouseType(primary, anyRevealed){
      if (!primary) return {id:'none', name:'星未落柱'};
      if (primary.chong) return {id:'chong', name:'支冲相磨'};
      if (primary.inPalace && primary.zheng) return {id:'zheng', name:'正星守宫'};
      if (primary.inPalace && !primary.zheng) return {id:'pian', name:'偏星临宫'};
      if (primary.ganHe || primary.he) return {id:'he', name:'干合相印'};
      if (!anyRevealed) return {id:'hide', name:'星藏不露'};
      return {id:'tou', name:'星透旁柱'};
    }
    var ZY_TEXT = {
      正星守宫:'正星守在夫妻宫里。人在日常的距离中，不需要从很远的关系里去认。节奏偏慢，确认一件事要看它是否还在。相处的感觉是清楚、可重复，少戏剧。',
      偏星临宫:'偏星也在夫妻宫，人离得近，来的方式却不按既定的步骤。节奏时快时慢。相处的感觉是吸引力具体，同时要自己守得住原来的步子。',
      干合相印:'配偶星与日主相合，或它所在的地支合住夫妻宫。人一旦出现，对应关系比较明确。节奏由相识到确认比较连贯。相处的感觉是说得上话、对得上事。',
      支冲相磨:'配偶星所在的地支冲夫妻宫。人会进入生活，关系里常有一拉一推。节奏不均匀。相处的感觉是在意，也容易为同一件事反复。',
      星藏不露:'配偶星只藏在地支，天干没有透出。轮廓要相处一段时间才清楚。节奏慢。相处的感觉是内敛，可靠与否看一起做成的事，不看场面。',
      星透旁柱:'配偶星透在年柱、月柱或时柱，不在日支，也没有与日主相合或相冲。人来自原来的生活圈，或在较后的阶段才成为日常。节奏平稳。相处的感觉是把日子过顺。',
      星未落柱:'已见的柱里没有配偶星。先看夫妻宫本身。时辰若缺，时柱仍可能另有。'
    };
    function zyParas(zy){
      return ['正缘是「'+zy.name+'」。', ZY_TEXT[zy.name]];
    }

    function flowYears(asOf, dayGan, dayZhi, yearZhi, sex){
      var items = [];
      for (var y=asOf; y<asOf+10; y++){
        var gz = Solar.fromYmd(y, 6, 15).getLunar().getEightChar().getYear();
        var gan = gz[0], zhi = gz[1];
        var reasons = [];
        var sg = shiShen(dayGan, gan);
        if (isSpouseGod(sg, sex)) reasons.push('流年天干'+gan+'为'+sg+'，配偶星透出');
        hideOf(zhi).forEach(function(g, idx){
          var hg = shiShen(dayGan, g);
          if (isSpouseGod(hg, sex)) reasons.push('流年'+zhi+'藏'+g+'为'+hg+'（'+RANK_NAME[idx]+'）');
        });
        if (LIUHE[zhi]===dayZhi) reasons.push('流年'+zhi+'与夫妻宫'+dayZhi+'六合');
        var thDay = TAOHUA[dayZhi], thYear = TAOHUA[yearZhi];
        if (zhi===thDay && zhi===thYear) reasons.push('流年逢桃花'+zhi);
        else if (zhi===thDay) reasons.push('流年逢日支桃花'+zhi);
        else if (zhi===thYear) reasons.push('流年逢年支桃花'+zhi);
        if (reasons.length) items.push({y:y, gz:gz, reasons:reasons, nearest:false});
      }
      if (items.length) items[0].nearest = true;
      var paras = [];
      if (!items.length){
        paras.push(asOf+'至'+(asOf+9)+'，流年未见配偶星、合夫妻宫或桃花。');
      } else {
        items.forEach(function(it){
          paras.push(it.y+'年'+it.gz+'：'+it.reasons.join('；')+'。'+(it.nearest?'这是最近的一年。':''));
        });
      }
      return {paras:paras, items:items};
    }

    function tipParas(pillars, dayZhi, use, groups, stars){
      var rel = palaceRelations(pillars, dayZhi);
      var p1;
      if (!rel.length) p1 = '夫妻宫与已见的地支没有六合、没有六冲。分歧宜说成具体的一件事。';
      else if (rel.some(function(r){return r.indexOf('冲')>=0})) p1 = rel.join('，')+'。冲的时候宜停在这一件事上说完。有合的柱，宜分清是在应和，还是在放下原来的安排。';
      else p1 = rel.join('，')+'。合则容易顺着走，宜看这件事是两个人都要的，还是只有一边在让。';

      var p2;
      if (use.ji.length) p2 = '喜用是'+[use.yong].concat(use.xi).join('、')+'，忌神是'+use.ji.join('、')+'。相处里宜'+EL_ACT[use.yong]+'。不宜长年用忌神那一套来压。';
      else p2 = '日主中和。相处宜'+EL_ACT[use.yong]+'，同时留一点'+use.xi[0]+'的余地。';

      var order = ['官杀','财','食伤','印','比劫'];
      var top = null;
      order.forEach(function(name){ if (!top && groups[name].strong) top = name; });
      if (!top) order.forEach(function(name){ if (!top && groups[name].items.length) top = name; });
      var p3map = {
        比劫:'比劫有分量。两个人都要作主时，宜先分哪一件事由谁定。',
        食伤:'食伤有分量。话会出来。宜让对方把话说完，再决定接不接受。',
        财:'财星有分量。资源和交代要算清楚。宜把钱和承诺说在前面。',
        官杀:'官杀有分量。你在意事情有没有结果。宜把要求说成一件可以完成的事。',
        印:'印有分量。你要先弄懂才安心。宜给彼此一段弄明白的时间。'
      };
      var p3 = top ? p3map[top] : '十神没有特别突出的一组。相处宜就事论事。';
      if (stars[0] && stars[0].chong) p3 += '配偶星又冲夫妻宫，先处理这一拉一推。';
      return [p1, p2, p3];
    }

    function gejuLine(monthMain, gans){
      var god = shiShen(gans[2], monthMain);
      var where = [];
      gans.forEach(function(g, i){ if (g===monthMain) where.push(['年干','月干','日干','时干'][i]); });
      if (!where.length) return '月令本气未透，不以常格单论。';
      var name = {比肩:'建禄',劫财:'月劫',正官:'正官格',七杀:'七杀格',正财:'正财格',偏财:'偏财格',正印:'正印格',偏印:'偏印格',食神:'食神格',伤官:'伤官格'}[god];
      var life = {正官格:'规矩和别人的眼色，摆在明面上。',七杀格:'逼你出结果的那股劲，摆在明面上。',正印格:'先想明白再走，这是摆在明面上的。',偏印格:'往偏处想，这是摆在明面上的。',正财格:'进出要有账，这是摆在明面上的。',偏财格:'机会来得散，这是摆在明面上的。',食神格:'要把想法做成东西，这是摆在明面上的。',伤官格:'听不得含糊，这是摆在明面上的。',建禄:'靠自己，这是摆在明面上的。',月劫:'同辈的力，摆在明面上。'}[name]||'';
      return '月令'+monthMain+'透于'+where.join('、')+'，'+name+'。透出来，就是别人也能看见。'+life;
    }
    function shenSha(dayGan, yearZhi, dayZhi, pillars){
      var vis = pillars.filter(function(p){return !p.unknown});
      var mark = [];
      function take(name, before){
        var n0 = mark.length;
        var bucket = [];
        var seen = {};
        vis.forEach(function(p){
          if (!before(p.zhi)) return;
          var label = p.label.replace('柱','支')+p.zhi;
          if (seen[label]) return;
          seen[label]=1;
          bucket.push(label);
        });
        bucket.forEach(function(s){ mark.push(name+'在'+s); });
        return n0;
      }
      var ty = {甲:'丑未',戊:'丑未',乙:'子申',己:'子申',丙:'亥酉',丁:'亥酉',壬:'巳卯',癸:'巳卯',庚:'午寅',辛:'午寅'}[dayGan]||'';
      take('天乙贵人', function(z){return ty.indexOf(z)>=0});
      var wc = {甲:'巳',乙:'午',丙:'申',丁:'酉',戊:'申',己:'酉',庚:'亥',辛:'子',壬:'寅',癸:'卯'}[dayGan];
      take('文昌', function(z){return z===wc});
      var horses = {};
      [yearZhi, dayZhi].forEach(function(z){
        var h = {申:'寅',子:'寅',辰:'寅',寅:'申',午:'申',戌:'申',亥:'巳',卯:'巳',未:'巳',巳:'亥',酉:'亥',丑:'亥'}[z];
        if (h) horses[h]=1;
      });
      take('驿马', function(z){return horses[z]});
      var hg = {};
      [yearZhi, dayZhi].forEach(function(z){
        var h = {申:'辰',子:'辰',辰:'辰',寅:'戌',午:'戌',戌:'戌',亥:'未',卯:'未',未:'未',巳:'丑',酉:'丑',丑:'丑'}[z];
        if (h) hg[h]=1;
      });
      take('华盖', function(z){return hg[z]});
      var th = {};
      [yearZhi, dayZhi].forEach(function(z){ if (TAOHUA[z]) th[TAOHUA[z]]=1; });
      take('桃花', function(z){return th[z]});
      var yr = {甲:'卯',乙:'寅',丙:'午',戊:'午',丁:'巳',己:'巳',庚:'酉',辛:'申',壬:'子',癸:'亥'}[dayGan];
      take('羊刃', function(z){return z===yr});
      return mark;
    }
    function relationFacts(pillars){
      var vis = pillars.filter(function(p){return !p.unknown});
      var bits = [];
      var HAI = {子:'未',未:'子',丑:'午',午:'丑',寅:'巳',巳:'寅',卯:'辰',辰:'卯',申:'亥',亥:'申',酉:'戌',戌:'酉'};
      var i, j;
      for (i=0;i<vis.length;i++){
        for (j=i+1;j<vis.length;j++){
          var a=vis[i], b=vis[j];
          if (LIUHE[a.zhi]===b.zhi) bits.push(a.zhi+'与'+b.zhi+'六合');
          if (CHONG[a.zhi]===b.zhi) bits.push(a.zhi+'与'+b.zhi+'相冲');
          if (HAI[a.zhi]===b.zhi) bits.push(a.zhi+'与'+b.zhi+'相害');
        }
      }
      var zset = {};
      vis.forEach(function(p){ zset[p.zhi]=(zset[p.zhi]||0)+1; });
      [['申','子','辰'],['寅','午','戌'],['亥','卯','未'],['巳','酉','丑']].forEach(function(g){
        var hit=g.filter(function(z){return zset[z]});
        if (hit.length===3) bits.push(hit.join('')+'三合');
        else if (hit.length===2) bits.push(hit.join('')+'半合');
      });
      [['寅','巳','申'],['丑','戌','未']].forEach(function(g){
        var hit=g.filter(function(z){return zset[z]});
        if (hit.length>=2) bits.push(hit.join('')+'相刑');
      });
      if (zset['子']&&zset['卯']) bits.push('子卯相刑');
      ['辰','午','酉','亥'].forEach(function(z){ if (zset[z]>=2) bits.push(z+'自刑'); });
      if (!bits.length) return ['柱间无合、冲、刑、害。'];
      return [bits.join('，')+'。'];
    }
    function loveHits(step, dayGan, dayZhi, sex){
      var reasons = [];
      if (!step.gz) return reasons;
      var sg = shiShen(dayGan, step.gz[0]);
      if (isSpouseGod(sg, sex)) reasons.push('天干'+step.gz[0]+'为'+sg);
      hideOf(step.gz[1]).forEach(function(g){
        var hg = shiShen(dayGan, g);
        if (isSpouseGod(hg, sex)) reasons.push(step.gz[1]+'藏'+g+'为'+hg);
      });
      if (LIUHE[step.gz[1]]===dayZhi) reasons.push(step.gz[1]+'合夫妻宫'+dayZhi);
      if (CHONG[step.gz[1]]===dayZhi) reasons.push(step.gz[1]+'冲夫妻宫'+dayZhi);
      return reasons;
    }
    function loveYunParas(steps, dayGan, dayZhi, sex){
      var lines = [];
      steps.forEach(function(s){
        if (!s.gz) return;
        var reasons = loveHits(s, dayGan, dayZhi, sex);
        if (reasons.length) lines.push(s.gz+'（'+s.startAge+'–'+s.endAge+'岁，'+s.startYear+'–'+s.endYear+'）：'+reasons.join('，')+'。');
      });
      if (!lines.length) return ['已排大运里，没有十年见配偶星，也没有合冲夫妻宫。'];
      return ['姻缘议题较显的十年：'].concat(lines);
    }
    function mingXiang(dayGan, level){
      var b = (level==='偏弱'||level==='中和偏弱')?'弱':((level==='偏旺'||level==='中和偏旺')?'旺':'中');
      var map = {
        甲:{弱:'借风的甲木',旺:'不回头的甲木',中:'能弯的甲木'},
        乙:{弱:'找缝的乙木',旺:'缠住不放的乙木',中:'让而不散的乙木'},
        丙:{弱:'要人添的丙火',旺:'摊开来的丙火',中:'该亮才亮的丙火'},
        丁:{弱:'只照一处的丁火',旺:'较真的丁火',中:'不灭的丁火'},
        戊:{弱:'承久会沉的戊土',旺:'先站住的戊土',中:'知道何时放的戊土'},
        己:{弱:'能收住的己土',旺:'要看见结果的己土',中:'收得住的己土'},
        庚:{弱:'先收一下的庚金',旺:'定了少改的庚金',中:'留得住转圜的庚金'},
        辛:{弱:'慢慢攒的辛金',旺:'标准不让的辛金',中:'要完成度的辛金'},
        壬:{弱:'得自己收线的壬水',旺:'线多也走得动的壬水',中:'铺得开也收得回的壬水'},
        癸:{弱:'渗进去的癸水',旺:'留得住的癸水',中:'慢却有主意的癸水'}
      };
      return map[dayGan][b];
    }
    function arcLine(o){
      if (o.hourUnknown) return '行运的起止随时辰会移。先后不在这里说死。';
      var walked = (o.steps||[]).filter(function(s){return s.gz && s.startAge<=o.age && s.startAge<36});
      if (o.age<30) return '这几年还在起头。后头的势，先不说满。';
      if (!walked.length) return '前半段的步子还没真正走进去。';
      var scores = walked.map(function(s){return elSide(s.ganEl, o.use)+elSide(s.zhiMainEl, o.use)});
      var first = scores[0], rest = scores.slice(1);
      var pos = rest.filter(function(n){return n>0}).length;
      var neg = rest.filter(function(n){return n<0}).length;
      if (!rest.length) return '前半生刚走进第一步。轻重已经在身上。';
      if (first<0 && pos>neg) return '前半生起头并不顺，后来喜用接上。不是一开始就有势。';
      if (first===0 && pos>neg) return '前半生起头平，后来喜用接上，帮你的那种做法才用得上。不是一开始就有势。';
      if (first>0 && neg>pos) return '前半生开头还轻，后面压上来。你不是一直顺。';
      if (neg>pos) return '前半生忌神来得多。你是自己过来的。外人看着未必那么难。';
      if (pos>neg) return '前半生里喜用接得多。紧过，也有地方落。';
      return '前半生一会儿扶你，一会儿压你。你习惯了事情忽然变脸。';
    }
    function usefulLife(use){
      var feel = {木:'往前顶、想管住局面',火:'把事情做热、做亮',土:'落到实处、慢慢收住',金:'把话说清、把界限划开',水:'放活一点、留出变化'};
      function f(el){return feel[el]||el}
      if (!use.ji.length) return '宜'+f(use.yong)+'，不必把一种做法用到头。';
      return '日子宜'+[use.yong].concat(use.xi).map(f).join('，')+'；'+use.ji.map(f).join('，')+'，会更费劲。';
    }
    function overviewParas(o){
      var lines = [];
      lines.push('据四柱取象，观性情与行运。');
      lines.push('命主象：'+o.imageName+'。');
      var levelLife = {偏弱:'自己那点力不够满',中和偏弱:'力略不够满',中和:'力不大不小',中和偏旺:'劲略满',偏旺:'劲偏满，宜收一收'};
      lines.push('日主是'+o.dayGan+o.dmEl+'，'+o.level+'，'+(levelLife[o.level]||'')+'。');
      var ling = {同:'月令与你同类，这个月的气帮你站着。',生:'月令来生你，这个月的气在补你。',泄:'月令在泄你，劲被往外送。',耗:'月令在耗你，要你去应付别人。',克:'月令来克。不得令。出生那个月的气不托你，你要自己补一点力。'}[o.lingRel]||'';
      lines.push('月令'+o.monthZhi+'，本气'+o.monthMain+'，坐实的那一层。'+ling);
      if (o.geju.indexOf('未透')>=0) lines.push('月令那一字没透出来，不摆在明面上。好处不写在脸上。');
      else if (o.geju.indexOf('正官格')>=0) lines.push('正官格。规矩和别人的眼色，摆在明面上。');
      else if (o.geju.indexOf('七杀格')>=0) lines.push('七杀格。逼你出结果的劲，摆在明面上。');
      else if (o.geju.indexOf('建禄')>=0) lines.push('建禄。靠自己这件事，摆在明面上。');
      else if (o.geju.indexOf('月劫')>=0) lines.push('月劫。同辈的力和边界，来得早。');
      else lines.push(o.geju);
      if (o.use.ji.length) lines.push('喜用在'+[o.use.yong].concat(o.use.xi).join('、')+'，忌在'+o.use.ji.join('、')+'。'+usefulLife(o.use));
      else lines.push('日主中和。'+usefulLife(o.use));
      if (!o.roots.length) lines.push('地支没有深根。站得住，不靠地支托。');
      else lines.push('根在'+o.roots.map(function(r){return r.zhi}).join('、')+'。'+(o.roots.some(function(r){return r.rank==='本气'})?'根是实的，底下托得住。':'根不深，底下托你的不多。收得住，不是扎死。'));
      lines.push(arcLine(o));
      var rel = (o.relations&&o.relations[0])||'';
      if (rel.indexOf('相冲')>=0) lines.push('柱里有冲。先头的安排，和后来的主意，会对一下。');
      else if (rel.indexOf('相刑')>=0) lines.push('柱里有刑。同一件事，你会跟自己较劲。');
      else if (rel.indexOf('六合')>=0) lines.push('柱里有合。容易顺着走，要看是不是你要的。');
      if (lines.length>15) lines = lines.slice(0,15);
      return lines;
    }
    function stepLesson(step, use, dayGan, dayZhi, sex){
      var theme = {
        正官:'课题在责任和眼色。按规矩把事情做完。',
        七杀:'课题在压力。先要结果，少跟自己耗。',
        正印:'课题在学习和被托住。想明白再走，节奏偏慢。',
        偏印:'课题在独处里的琢磨。热闹帮不上你。',
        食神:'课题在把想法做成东西。话可以留余地。',
        伤官:'课题在自己的标准。成规你会烦，宜把劲用在正事上。',
        正财:'课题在进出的账。资源慢慢聚，不靠空口。',
        偏财:'课题在散开来的机会。留得住的不多。',
        比肩:'课题在自己作主。合作要先分边界。',
        劫财:'课题在同辈和边界。容易跟别人抢同一件事。'
      };
      var lines = [];
      lines.push('天干'+step.gz[0]+'为'+step.ganGod+'。'+(theme[step.ganGod]||'这一步有自己的轻重。'));
      var score = elSide(step.ganEl, use)+elSide(step.zhiMainEl, use);
      if (score>=2) lines.push('干支都近喜用，都靠近帮你的一边。宜把已经在做的事做完。');
      else if (score<=-2) lines.push('干支都近忌神，都靠近费劲的一边。宜守成，少铺新摊子。');
      else if (score>0) lines.push('一边近喜用。有扶，也有走泄：有人帮你一把，也有地方在耗你。不单看成顺。');
      else if (score<0) lines.push('一边近忌神。有压，是费劲的那一头来了，不必当成整十年都紧。');
      else lines.push('跟喜用、忌神都不叠死。帮你的气、耗你的气都不黏住，这十年散着来。');
      var hits = loveHits(step, dayGan, dayZhi, sex);
      if (hits.some(function(r){return r.indexOf('冲')>=0})) lines.push('关系上会顶。亲近的人不一定顺着你。');
      else if (hits.some(function(r){return r.indexOf('合')>=0})) lines.push('关系上容易靠拢。近了，也要看是不是你要的。');
      else if (hits.length) lines.push('配偶星在这一步出现。关系的题会显，不是忽然定下的那种。');
      if (lines.length>3) lines = lines.slice(0,3);
      return lines;
    }
    function nowParas(o){
      var lines = [];
      var young = o.age<30;
      var cur = (o.currentIdx>0 && o.steps[o.currentIdx] && o.steps[o.currentIdx].gz) ? o.steps[o.currentIdx] : null;
      if (o.hourUnknown) lines.push('时辰未定。今年落在哪一步，只作轮廓，起止会移。');
      if (!cur){
        lines.push(young?'尚未交上大运。这几年先看起运前的轻重。':'尚未交上大运。眼下还在起运之前。');
      } else {
        var godLife = {正官:'责任和别人的眼色会近一点',七杀:'事情催你出结果',正印:'宜先想明白再走',偏印:'你更想自己琢磨',食神:'宜把想法做成东西',伤官:'含糊的安排你会烦',正财:'进出要有个数',偏财:'机会来得散',比肩:'你更要自己作主',劫财:'同辈和边界的事会近'}[cur.ganGod]||'这一步有自己的轻重';
        lines.push((o.hourUnknown?'轮廓落在':'当下十年在')+cur.gz+'。天干'+cur.ganGod+'，'+godLife+'。'+(young?'这几年的步子就在这里，后头先不说满。':'节奏看这一步，不把十年收成一件事。'));
        var score = elSide(cur.ganEl, o.use)+elSide(cur.zhiMainEl, o.use);
        if (score>0) lines.push('这一步的气偏扶，有人托着你。宜把正事往前送，不必催自己换一条路。');
        else if (score<0) lines.push('这一步的气偏紧。宜守住已有的，少铺新的。');
        else lines.push('这一步不偏不倚。按自己的节奏走。');
      }
      lines.push('近三年的轻重：');
      for (var i=1;i<=3;i++){
        var y = o.asOf+i;
        var gz = Solar.fromYmd(y, 6, 15).getLunar().getEightChar().getYear();
        var god = shiShen(o.dayGan, gz[0]);
        var side = elSide(GAN_EL[hideOf(gz[1])[0]], o.use);
        var godLife = {正官:'责任和眼色近一点',七杀:'事情催你出结果',正印:'宜先想明白',偏印:'你更想自己琢磨',食神:'宜把想法做成东西',伤官:'含糊的安排你会烦',正财:'进出要有个数',偏财:'机会来得散',比肩:'你更要自己作主',劫财:'同辈和边界的事会近'}[god]||'有自己的轻重';
        var pace = side>0?'气顺一点，宜把正事送出去。':(side<0?'气偏紧，宜守，少铺摊子。':'不偏不倚，按自己的节奏。');
        lines.push(y+'年'+gz+'，'+god+'当令，'+godLife+'。'+pace);
      }
      return lines;
    }
    function elSide(el, use){
      if (!el || !use) return 0;
      if (el===use.yong || use.xi.indexOf(el)>=0) return 1;
      if (use.ji.indexOf(el)>=0) return -1;
      return 0;
    }
    function earlyLifeParas(o){
      var young = o.age < 30;
      var title = young ? '早年写照' : '前半生写照';
      var phase = young ? '这几年' : '前半生';
      var bucket = (o.level==='偏弱'||o.level==='中和偏弱') ? '弱' : ((o.level==='偏旺'||o.level==='中和偏旺') ? '旺' : '中');
      var voice = {
        甲:{弱:'甲木力浅。看着能扛，风一大你自己知道是在借力。',旺:'甲木身旺。方向一定，你很少回头。',中:'甲木刚好。你能弯，弯完还是往原处长。'},
        乙:{弱:'乙木身弱。你顺着缝走，不硬顶，也不会停。',旺:'乙木偏旺。柔是外表，底下一直往前。',中:'乙木中和。你让人，不把自己让没。'},
        丙:{弱:'丙火不旺。你要亮，也怕亮久了没人添。这一路你心里有数。',旺:'丙火偏旺。事情摊开你才安心。',中:'丙火中和。该照的时候你照，不是一直烧着。'},
        丁:{弱:'丁火力薄。热度不铺开，只落在少数人和事上。外人未必看得出来。',旺:'丁火偏旺。细节上你较真，而且能熬。',中:'丁火刚好。不铺满，该亮的地方你不灭。'},
        戊:{弱:'戊土偏弱。你肯承事，承久了自己也知道沉。',旺:'戊土身旺。边界在你这儿，事情来了你先站住。',中:'戊土中和。你扛得住，也知道何时放下。'},
        己:{弱:'外人看见你把事接住了。你自己知道，心里还在找能靠的地方。',旺:'你要看见实在的结果。空转，你待不久。',中:'你收得住事，也不把人困死。'},
        庚:{弱:'庚金力不足。原则还在，硬碰的时候你会先收一下。',旺:'庚金偏旺。话可以直，定了就少改口。',中:'庚金刚好。你讲清楚，也留得住一句转圜。'},
        辛:{弱:'辛金偏弱。分寸在，底气要慢慢攒。这一路你心里有数。',旺:'辛金偏旺。外面可以柔，里面的标准不让。',中:'辛金中和。你要完成度，不拿场面换。'},
        壬:{弱:'壬水不旺。思路铺得开，铺完你得自己收一条主线。',旺:'壬水偏旺。线多，你也走得动，不容易只留一条。',中:'壬水刚好。能铺开，也收得回来。'},
        癸:{弱:'癸水力薄。影响是渗进去的，不是当场表态。外人未必看得出来。',旺:'癸水偏旺。感受细，而且留得住。',中:'癸水中和。你慢，但不是没主意。'}
      };
      var lines = [];
      lines.push(voice[o.dayGan][bucket]);
      var g = o.geju || '';
      var gline = '';
      if (g.indexOf('未透')>=0) gline = '月令那一字没透出来。你的好处不写在脸上。';
      else if (g.indexOf('建禄')>=0) gline = phase+'多半靠自己，靠人的时候少。';
      else if (g.indexOf('月劫')>=0) gline = '同辈的力来得早。你要作主，也容易跟别人抢同一件事。';
      else if (g.indexOf('正官格')>=0) gline = (young?'这几年':'早年')+'你按别人的眼色把事做完。争，是后来才有的。';
      else if (g.indexOf('七杀格')>=0) gline = '七杀当令。压力来得直，你先把结果做出来。';
      else if (g.indexOf('正印格')>=0) gline = '印星透着。你习惯先想明白，急的人觉得你慢。';
      else if (g.indexOf('偏印格')>=0) gline = '偏印透着。你想得偏，热闹里反而更清楚。';
      else if (g.indexOf('正财格')>=0) gline = '正财透着。进出你心里有账。';
      else if (g.indexOf('偏财格')>=0) gline = '偏财透着。机会来得散，你知道哪一笔留不住。';
      else if (g.indexOf('食神格')>=0) gline = '食神透着。想法你要做成具体的东西，话留余地。';
      else if (g.indexOf('伤官格')>=0) gline = '伤官透着。标准高，含糊的安排你待不久。';
      if (gline) lines.push(gline);
      if (!o.hourUnknown){
        var walked = (o.steps||[]).filter(function(s){return s.gz && s.startAge<=o.age && s.startAge<36});
        if (walked.length){
          var scores = walked.map(function(s){return elSide(s.ganEl, o.use)+elSide(s.zhiMainEl, o.use)});
          var first = scores[0];
          var rest = scores.slice(1);
          var pos = rest.filter(function(n){return n>0}).length;
          var neg = rest.filter(function(n){return n<0}).length;
          var yunLine;
          if (!rest.length){
            yunLine = young ? '这几年就这一步在走，轻重你已经感觉到了。' : '前半生刚走进第一步，轻重已经在身上。';
          } else if (first<0 && pos>neg){
            yunLine = (young?'这几年起头并不松，后来才接上顺一点的气。':'前半生起头并不顺，后来喜用接上。日子是慢慢拢住的。你心里有数。');
          } else if (first===0 && pos>neg){
            yunLine = (young?'这几年起头平，后来才顺一点。':'开头那些年并不松快。后头才慢慢拢得住日子。');
          } else if (first>0 && neg>pos){
            yunLine = (young?'这几年开头还轻，后面开始压。':'前半生开头还轻，后面忌神压上来。你不是一直顺。');
          } else if (pos>neg && first>0){
            yunLine = (young?'这几年喜用多些，不是没紧过。':'前半生里喜用接得多。不是没紧过，紧完有地方落。');
          } else if (neg>pos){
            yunLine = (young?'这几年压你的气多。外人未必看得出来。':'前半生忌神来得多。你是自己过来的，外人看着未必那么难。');
          } else {
            yunLine = (young?'这几年一会儿松、一会儿紧。':'前半生一会儿扶你，一会儿压你。你习惯了事情忽然变脸。外人未必看得出来。');
          }
          lines.push(yunLine);
        }
      }
      var shenLine = '';
      var tags = (o.shensha||[]).join(' ');
      if (tags.indexOf('驿马')>=0) shenLine = '人坐得住，心却老想往别处去。驿马在命里，那些年尤其这样。';
      else if (tags.indexOf('华盖')>=0) shenLine = '华盖在。热闹过去，你还是要自己把事情想完。';
      else if (tags.indexOf('羊刃')>=0) shenLine = '羊刃在。让步之前，你先有一股不肯让的劲。';
      else if (tags.indexOf('桃花')>=0) shenLine = young ? '桃花已在。这几年有人近你，先不必把它说满。' : '桃花落得早。人缘不是后来才有的。';
      else if (tags.indexOf('文昌')>=0) shenLine = '文昌在。字句和琢磨，对你不是点缀。';
      else if (tags.indexOf('天乙贵人')>=0) shenLine = '关键处有人递过手。你记得是谁，不一定说出来。';
      if (shenLine) lines.push(shenLine);
      if (!young && o.zy){
        var id = o.zy.id;
        var spouse = '';
        if (id==='hide') spouse = '配偶星藏着不透。感情不声张，是相处久了才认清的那种。';
        else if (id==='he') spouse = '配偶星与日主相合。你要的是对得上，不是场面。';
        else if (id==='chong') spouse = '夫妻宫那边有冲。亲近的人也会跟你顶一下，你心里有数。';
        else if (id==='zheng') spouse = '正星守在夫妻宫。你要的是还在，不是忽然。';
        else if (id==='pian') spouse = '偏星坐在夫妻宫。人近，步子却不按你排的来。';
        else if (id==='tou') spouse = '配偶星透在旁处。人多半从原有的圈子里来。';
        if (spouse && lines.length<5) lines.push(spouse);
      }
      var shang = (o.stemNotes||[]).filter(function(s){return s.god==='伤官'});
      if (shang.length && g.indexOf('伤官')<0 && lines.length<5) lines.push('伤官在'+shang[0].pillar+'。含糊的话，你听不下去。');
      if (lines.length>5) lines = lines.slice(0,5);
      return {title:title, lines:lines};
    }
    function plain(report){
      var p = report.paras;
      return [].concat(p.overview, p.pillars, p.plate, p.shensha, p.relations, p.strength, p.earlyLife, p.wuxing, p.gods, p.career, p.yun, p.yunLessons, p.now, p.palace, p.zy, p.loveYun, p.years, p.tips).join('\n');
    }

  return {
    YEAR_MIN:YEAR_MIN,
    YEAR_MAX:YEAR_MAX,
    CITIES:CITIES,
    HOUR_NAME:HOUR_NAME,
    HOUR_SPAN:HOUR_SPAN,
    solarToLunar:solarToLunar,
    lunarToSolar:lunarToSolar,
    lunarMonthDays:lunarMonthDays,
    leapMonthOf:leapMonthOf,
    shiShen:shiShen,
    hideOf:hideOf,
    findCity:findCity,
    buildReport:buildReport,
    plain:plain,
    levelOf:levelOf
  };
});
