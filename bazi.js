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
    paras.kin = kinParas(pillars, sex, Math.max(0, asOf - civil.y), hourUnknown);
    paras.career = careerParas(groups, level, use, Math.max(0, asOf - civil.y));
    paras.yun = yunParas(forward, jie, yun, hourUnknown, steps, currentIdx, use, dayGan, Math.max(0, asOf - civil.y));
    paras.palace = palaceParas(sex, dayGan, dayZhi, stars, pillars, hourUnknown);
    paras.zy = zyParas(zy);
    var flow = flowYears(asOf, dayGan, dayZhi, zhis[0], sex);
    paras.years = flow.paras;
    paras.loveYun = loveYunParas(steps, dayGan, dayZhi, sex);
    paras.tips = tipParas(pillars, dayZhi, use, groups, stars);
    paras.remedy = remedyParas(use);
    paras.windows = marriageWindows({
      sex: sex,
      dayGan: dayGan,
      dayZhi: dayZhi,
      steps: steps,
      asOf: asOf,
      age: Math.max(0, asOf - civil.y),
      birthYear: civil.y,
      hourUnknown: hourUnknown,
      currentIdx: currentIdx
    });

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
      var levelLife = {偏弱:'自己那点力不够满',中和偏弱:'力略不够满',中和:'力不大不小',中和偏旺:'劲略满',偏旺:'劲偏满，宜收一收'};
      var rankWord = {本气:'坐实的一层',中气:'次一层',余气:'只沾到一点'};
      var rootLine = !roots.length
        ? '地支没有同类的根。站得住，靠的不是地支。'
        : '根在'+roots.map(function(r){return r.zhi+'的'+r.gan+'，'+r.rank+'，'+rankWord[r.rank]}).join('；')+'。'+(roots.some(function(r){return r.rank==='本气'})?'托得住。':'根不深，底下托你的不多。');
      var bites = [];
      stemNotes.forEach(function(s){
        if (s.god==='伤官') bites.push('伤官在'+s.pillar+'。含糊的话，你听不下去');
        else if (s.god==='食神') bites.push('食神在'+s.pillar+'。想法要落成东西，话留余地');
        else if (s.god==='正官'||s.god==='七杀') bites.push(s.god+'在'+s.pillar+'。你在意事情有没有结果');
        else if (s.god==='正印'||s.god==='偏印') bites.push(s.god+'在'+s.pillar+'。想明白了才动手');
      });
      var p1 = '日主是'+dayGan+dmEl+'。'+DM_TEMP[dayGan]+'合起来，'+level+'，'+(levelLife[level]||'')+'。月令'+monthZhi+'，本气'+monthMain+GAN_EL[monthMain]+'，'+lingWord+(hourUnknown?'时柱未计入。':'')+'力不够用满的时候，你仍会把场面接住，接住和轻松不是一回事。别人看见稳，你自己知道还要补一口气。';
      var p2 = geju+rootLine+(bites.length?bites.join('。')+'。':'')+'这几股劲都落在日子里：该守的结果、该先想明白的事、听不下去的含糊，你自己分得开。';
      return [p1, p2];
    }

    function wuxingParas(use, dmEl, monthZhi, level){
      var head = use.mild
        ? '日主中和。喜用参考'+use.yong+'、'+joinEls(use.xi)+'。'
        : '日主'+level+'。喜用'+[use.yong].concat(use.xi).join('、')+'，忌'+joinEls(use.ji)+'。';
      return [
        head+usefulLife(use)+'这不是另找一套做法，就是你把一件事做下去时，哪一股劲容易落地、哪一股劲做久了人会紧。',
        '落在一天里，宜先把一件事做热、让它有个实在的结果，再谈铺开。'+((level==='偏弱'||level==='中和偏弱')?'力不够满的时候，热和实比铺得大更要紧。':'劲上来的时候，热起来也要收一收，别铺过了头。')+'硬往前顶、想把别人都管住，做着做着你会更累。累了就回到已经在做的那一件。先做完手里的，再决定要不要铺开。铺开若只是想把局面管住，你会更费劲。管住别人，不是你走得顺的那一路。自己补上的那一点，才算是你的。一天里可以这样过：先把一件已经打开的事做热，热了就收成一个实在的结果，结果自己过得去了再放下。不要在同一段时间里再认一摊新的，尤其不要用管住别人的方式把场面撑大。撑大的时候你看着忙，底是空的。'
      ];
    }
  function placeText(o){
      if (o.where==='stem') return o.pillarName+'天干'+o.gan+'，透出，摆在明面上';
      var rankWord = {本气:'坐实的一层',中气:'次一层',余气:'只沾到一点'};
      return o.pillarName+o.zhi+'藏'+o.gan+'（'+o.rank+'，'+rankWord[o.rank]+'）';
    }
    function godParas(groups){
      var bite = {
        比肩:'要自己作主，合作时先分哪一件事由谁定',
        劫财:'边界要先说清，不然容易跟别人抢同一件事',
        食神:'想法要做成看得见的东西，话留一点余地',
        伤官:'成规你不耐烦，含糊的话你听不下去',
        正财:'进出你心里有账，不靠空口',
        偏财:'机会来得散，留不住的你自己知道',
        正官:'眼色和规矩你记得，在意事情有没有结果',
        七杀:'压力来得直，你先要一个结果',
        正印:'想明白了才走，催你立刻表态你会慢',
        偏印:'想得深，热闹里反而更想自己琢磨'
      };
      function names(g){
        var u = [];
        g.items.forEach(function(o){ if (u.indexOf(o.god)<0) u.push(o.god); });
        return u;
      }
      function say(g){
        if (!g.items.length) return '';
        var u = names(g);
        var where = g.items.slice(0,3).map(placeText).join('，');
        return u.join('、')+'。'+where+'。'+(g.strong?'这组有力，会反复来找你。':'力量不大，在，但盖不过别的。')+u.map(function(god){return bite[god]||''}).join('。')+'。';
      }
      var guan = groups['官杀'], yin = groups['印'], food = groups['食伤'], cai = groups['财'], bi = groups['比劫'];
      var lines = [];
      var p1 = '';
      if (guan.items.length) p1 += '官杀是别人的眼色和要你出的结果。'+say(guan);
      else p1 += '官杀不显。规矩和压力不从这一组来。';
      if (yin.items.length) p1 += '印是你要先弄懂才安心。'+say(yin);
      else p1 += '印不显。你不太靠「先想很久」来接事。';
      if (guan.items.length && yin.items.length) p1 += '两股一起，是你既接收眼色，又要自己先看明白，看明白之前不爱被催。外面你先把交代接住，里面还在补那一口气。别人看见稳的时候，你多半还没把自己的空说出来。';
      lines.push(p1);
      var p2 = '';
      if (food.items.length) p2 = '食伤是你往外做、往外说的那一股。'+say(food)+'这股劲上来时，你会想改、想重做。宜用在把事情做完，少用来跟成规定输赢。改，是把含糊的那一处重做清楚；不是把人说输。你听完一句含糊的交代，手里会痒，痒完宜落到那一件事上。';
      else p2 = '食伤不显。表达和产出不是这张盘最显的一条，你更多是把已经交到手上的事做完。';
      lines.push(p2);
      var p3 = '';
      if (cai.items.length) p3 += '财是资源和交代。'+say(cai);
      else p3 += '财不显。资源跟着做事走，不先聚成一堆。';
      if (bi.items.length) p3 += '比劫是自己作主和同辈的边界。'+say(bi);
      else p3 += '比劫不显。你不太靠同类来撑自己。';
      lines.push(p3);
      var outer = guan.items.length ? '外面，你先接住别人的眼色和要的结果' : '外面，你不太靠别人的眼色来起手';
      var inner = yin.items.length ? '里面，你要先想明白才把那口气补上' : '里面，你不太靠想很久来接事';
      var mouth = food.items.length ? '嘴上和手上，含糊的交代你会想重做' : '嘴上你不多争，手上把交到的事做完';
      lines.push(outer+'。'+inner+'。'+mouth+'。这三层顺着的时候，你显得稳，稳是形状在；拧着的时候，你仍会把事做完，回到自己那儿再改。别人看见你接住了，不等于你已经把自己的空说出来。');
      lines.push('十神在日子里是分层的。官杀把眼色和结果送到你面前，印让你先想明白才接，食伤让你改掉含糊，财让资源跟着事情走而不是先堆成一堆，比劫只在你要自己作主时才站出来。有力的那几层会反复来，力量不大的就别当成主调。外面稳，是你把事接住了；里面空不空，只有你知道。');
      return lines;
    }

    function careerParas(groups, level, use, age){
      var young = age<30;
      var food = groups['食伤'].weight, wealth = groups['财'].weight, officer = groups['官杀'].weight;
      var hasShang = groups['食伤'].items.some(function(o){return o.god==='伤官'});
      var lines = [];
      if (officer>=food && officer>=4) lines.push((young?'这几年':'做事时')+'官杀比食伤显。你把一件事做完，比同时开好几摊更像你。结果和别人的眼色你都在意，在意完还是要看见东西做出来。'+(hasShang?'伤官也在，所以做得成的时候你仍会嫌哪里含糊。嫌完宜改在事情上，不必改成跟人过不去。':'')+(young?'这几年先把一件事做完，比同时答应好几件更像你。':'眼色你听得见，听完仍要自己过得去，这件事才算做完。'));
      else if (food>officer && food>=4) lines.push((young?'这几年':'做事时')+'食伤比官杀显。做成的东西比一个名分要紧，内容会变。你要看见东西落地，空的交代你待不久。');
      else lines.push('食伤和官杀都不抢戏。守着做完一件，或换一件做，看走到哪一步。没有哪一股盖过你。');
      if (wealth>=4 && (level==='偏弱'||level==='中和偏弱')) lines.push('财从身边过。日主'+level+'，自己那点力不够满，接不住的留不久。先把事情做热、做实，再去接新的进项。');
      else if (wealth<2) lines.push('财不显。资源跟着做事走，不先聚成一堆。来一笔不是常态，宜看它落不落得下。');
      else lines.push('财在，没盖过日主。进出随做事，不囤成一处。机会若是偏财，就是散的，留不住的你心里有数。钱跟着事情走。事情做热、做实了，进项才留得住；事情是空的，进项也留不久。');
      lines.push((young?'这几年一件事走到你手里，多半是这样：':'一件事走到你手里，多半是这样：')+'先看要的结果，再把含糊处找出来，做热、做实，自己过得去了再交回去。过不去的地方你会重做。重做宜落在事情上，不宜落成跟人较劲。名分可以后说，东西先做出来。');
      lines.push((young?'这几年不宜同时认下好几摊。':'摊子不宜同时铺开。')+'硬往前顶、想把局面管住，做着做着人会紧。紧了就回到已经在做的那一件，把它做热、做完，再看要不要下一件。进项跟着事情走，事情是空的，进项也留不久；事情做实了，留下的那一点才算数。');
      lines.push('做事的节奏可以拆开看。先是结果被放到你面前，你听得见，也记得。接着你自己找含糊的地方，含糊的话你听不下去，手里会想重做。重做的时候宜把事情做热、做实，自己过得去了再交回去。交回去以后，名分可以后说。若一上来就想把人都管住，这一段会紧，紧了人空，空了进项也留不住。留得住的，是你补上的那一点力气，和已经做完的那一件。');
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
    function yunParas(forward, jie, yun, hourUnknown, steps, currentIdx, use, dayGan, age){
      var lines = [];
      var named = steps.filter(function(s){return s.gz});
      lines.push('此造'+(forward?'顺排，十年一步顺着数下去':'逆排，十年一步倒着数回去')+'，起运于'+jie.getName()+'，约'+yun.getStartYear()+'岁'+yun.getStartMonth()+'个月'+yun.getStartDay()+'天。');
      if (hourUnknown) lines.push('时辰未定，起运按正午估算，交运早晚会随真实时辰移动。大运细节有限。先后只作轮廓，不把哪一步说死。');
      else if (named.length){
        function toneOf(list){
          if (!list.length) return '还没走进去';
          var pos=0, neg=0, mid=0;
          list.forEach(function(s){
            var sc = elSide(s.ganEl, use)+elSide(s.zhiMainEl, use);
            if (sc>0) pos++; else if (sc<0) neg++; else mid++;
          });
          if (pos>neg && pos>=mid) return '靠近帮你的一边多些';
          if (neg>pos && neg>mid) return '费劲的一边多些';
          if (mid>=pos && mid>=neg) return '跟两边都不黏死，散着来';
          return '有人帮你，也有地方在耗你';
        }
        var early = named.filter(function(s){return s.startAge<36});
        var mid = named.filter(function(s){return s.startAge>=36 && s.startAge<56});
        var late = named.filter(function(s){return s.startAge>=56});
        if (age<30) lines.push('人还在起头。大运排下来，开初'+toneOf(early)+'，中段'+toneOf(mid)+'，后头'+toneOf(late)+'。后头先不说满。');
        else lines.push('人生节奏：早年'+toneOf(early)+'，中段'+toneOf(mid)+'，后头'+toneOf(late)+'。不是越走越满，也不是一路都紧。十步不是往上的梯子，是有的十年有人托你，有的十年你要自己补。托你的十年宜把事情做完，要你自己补的十年宜守住已经在做的，不要把后头写成一定更满。');
      }
      if (named.length) lines.push('大运十步，自'+named[0].gz+'至'+named[named.length-1].gz+'。每一步下面写这一十年怎么过：课题是什么，哪一头帮你，哪一头耗你。不把十年收成一句吉利话。帮你的那一头，是把事情做热、做实；费劲的那一头，是硬往前顶、想把局面管住。两边都有的十年，不要单看成顺，也不要单看成紧。后头也不写成一定更满，满不满要看那一步靠近哪一头。靠近帮你的十年把事情做完，靠近费劲的十年就守着已经打开的那一件。');
      if (currentIdx===0 || !steps[currentIdx] || !steps[currentIdx].gz) lines.push('今年尚在起运之前。');
      else if (!hourUnknown) {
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
      var who = sex==='m' ? '配偶星为财，是你要去认的那个人' : '配偶星为官杀，是你要去认的那个人';
      var lines = [];
      lines.push('夫妻宫在日支'+dayZhi+'。'+who+'。宫在自己身上这一支，人近不近，先看星落在哪，不先看一个场面。');
      if (!stars.length){
        lines.push('已见的柱里没有配偶星。'+(hourUnknown?'时柱未排，时上还有可能另有。':'人的题目先看夫妻宫本身，不凭空补一个。'));
      } else {
        lines.push(stars.map(function(s){return starSentence(s, dayGan)}).join('')+'藏着的，要相处才清楚；透出的，摆在明面上，别人也能看见。看见和定下来，不是一回事。');
      }
      var rel = palaceRelations(pillars, dayZhi);
      lines.push(rel.length ? rel.join('，')+'。合的时候容易靠拢，冲的时候会顶一下。宜把顶的那一件事说完，不必把整段关系说成过不去。靠拢了也要问这是不是你要的近。' : '夫妻宫与其他地支无六合、无六冲。分歧宜说成具体的一件事，不靠宫位本身制造拉扯。没有合冲，不等于没有脾气，只是拉扯不写在宫位上，宜就事说事。');
      if (hourUnknown && stars.length) lines.push('时柱未排，时上的配偶星看不到。下面的窗口因此只作轮廓。');
      lines.push(sex==='m'
        ? '财不在日支上坐着的时候，人不是天天照面就清楚。你要认的轮廓往往藏着，要往回看、相处久了才显。这和你自己把感情收着，是同一路。配偶星若只藏着，第一面你看不准，也不该逼自己看准。一起做过的事，比谁先把话说满更可靠。'
        : '官杀不在日支上坐着的时候，人不是天天照面就清楚。你要认的是对得上、还是只是眼色。对得上，才是你要的那种近。第一面的眼色不是结论，一起做过的事才是。');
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
      正星守宫:'正星守在夫妻宫里。人在日常的距离中，不需要从很远的关系里去认。节奏偏慢。确认一件事，要看它过一阵还在不在。相处的感觉是清楚、可重复，少戏剧。你要的是还在，不是忽然被说服。',
      偏星临宫:'偏星也在夫妻宫。人离得近，来的方式却不按你排好的步骤。节奏时快时慢。相处的感觉是吸引力具体，同时你要守得住原来的步子。近，不等于你已经想好。',
      干合相印:'配偶星与日主相合，或它所在的地支合住夫妻宫。人一旦出现，对应关系比较明确。节奏由相识到觉得对得上，比较连贯。相处的感觉是说得上话、对得上事。你要的是对得上，不是场面。',
      支冲相磨:'配偶星所在的地支冲夫妻宫。人会进入生活，关系里常有一拉一推。节奏不均匀。相处的感觉是在意，也容易为同一件事反复。在意和顺，不是一回事。宜把反复的那一件说完。',
      星藏不露:'配偶星只藏在地支，天干没有透出。人的轮廓不在第一面，要相处一段时间、一起做过事，才看得清。节奏慢。你不靠场面认，靠还在不在、做得成做不成。外面的人会觉得你慢、觉得你淡。你不是没感觉，是感觉不拿到台面上换一个当场的答复。',
      星透旁柱:'配偶星透在年柱、月柱或时柱，不在日支，也没有与日主相合或相冲。人多从原来的生活圈里来，或在较后的阶段才成为日常。节奏平稳。相处的感觉是把日子过顺，不是先把关系说满。',
      星未落柱:'已见的柱里没有配偶星。先看夫妻宫本身怎么跟人相处。时辰若缺，时柱仍可能另有，这里不补一个没有的人。'
    };
    var ZY_MORE = {
      正星守宫:'日子过得重复，你才认。忽然热起来的一段，你看得到，但不靠它做决定。对你，还在，比好听更要紧。',
      偏星临宫:'人可以很近，步子却自己走。你若急着把对方排进原来的日子，两边都会紧。宜守住你本来的节奏，再看这一次近是不是你要的。',
      干合相印:'对得上的时候，你认得很清楚。对不上的场面，你过得去，也不拿它当依据。说得上话，是这一种缘分的核心，不是谁先表态。',
      支冲相磨:'顶一下，不代表这段要散。你在意的往往是同一件具体的事。说完那一件，比把人说成难相处有用。',
      星藏不露:'藏着，不是没有，是不摆在明面上。对得上的时候你认；对不上的场面，你过得去，也不靠它做决定。急着把关系说满的阶段，你反而看不清。',
      星透旁柱:'人往往先是生活里的一个位置，后来才变成日常。你不需要从很远的地方去认。把日子过顺，比把名分说在前面更像你。',
      星未落柱:'没有星，就不要提前写一个结果。先看你自己这一支怎么跟人相处，再等时辰或后来的运把题目带来。'
    };
    function zyParas(zy){
      return [
        '正缘是「'+zy.name+'」。'+ZY_TEXT[zy.name],
        ZY_MORE[zy.name],
        '年份上会有话题更显的时候，显了也要相处才清楚。不把某一天写成结果，也不靠场面替你做决定。你认的是还在不在、对得上对不上。急的人觉得你淡，你只是不把还没看清的事说满。说满了，你自己也不信。人可以先进入生活，你后头才承认这是你要的那种近。',
        '和人相处，你要的不是一场被说服。是过一阵还在，事情对得上，含糊的地方可以说完。说不完的热闹，你过得去，也不拿它当依据。窗口只告诉你题目什么时候更显，显了仍要你自己看。'
      ];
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
        if (CHONG[zhi]===dayZhi) reasons.push('流年'+zhi+'冲夫妻宫'+dayZhi);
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
          var feel = it.reasons.some(function(r){return r.indexOf('透出')>=0}) ? '星摆到明面上，人更容易被看见。看见，不是这一年就把事定下来。宜把话说清楚，再看还在不在。'
            : (it.reasons.some(function(r){return r.indexOf('冲')>=0}) ? '会顶一下。宜把顶的那件事说完，不必把这一年说成过不去。顶，是这一年的题目，不是结局。'
            : (it.reasons.some(function(r){return r.indexOf('六合')>=0}) ? '容易靠拢。靠拢了，要看是不是你要的那种近。近了也可以慢一点认。'
            : '星还藏着，或只是人缘近一点。轮廓仍要相处才清楚。不靠这一年的热闹做决定。'));
          paras.push(it.y+'年'+it.gz+'：'+it.reasons.join('；')+'。'+(it.nearest?'这是最近的一年。':'')+feel);
        });
      }
      return {paras:paras, items:items};
    }

    function tipParas(pillars, dayZhi, use, groups, stars){
      var rel = palaceRelations(pillars, dayZhi);
      var p1;
      if (!rel.length) p1 = '夫妻宫与已见的地支没有六合、没有六冲。分歧宜说成具体的一件事，说完再决定留不留，不必把情绪说成整个人。';
      else if (rel.some(function(r){return r.indexOf('冲')>=0})) p1 = rel.join('，')+'。冲的时候宜停在这一件事上说完。有合的柱，宜分清是在应和，还是在放下原来的安排。顶一下可以，把人说死就过了。';
      else p1 = rel.join('，')+'。合则容易顺着走，宜看这件事是两个人都要的，还是只有一边在让。顺着走很舒服，舒服和合适仍要再看一眼。';

      var p2;
      if (use.ji.length) p2 = '喜用是'+[use.yong].concat(use.xi).join('、')+'，忌神是'+use.ji.join('、')+'。相处里宜'+EL_ACT[use.yong]+'。忌神那一套是'+use.ji.map(elFeel).join('，')+'，不宜长年拿来压。压久了两个人都紧，宜退回一件具体的事。';
      else p2 = '日主中和。相处宜'+EL_ACT[use.yong]+'，同时留一点'+elFeel(use.xi[0])+'的余地。不必把一种做法用到头。';

      var order = ['官杀','财','食伤','印','比劫'];
      var top = null;
      order.forEach(function(name){ if (!top && groups[name].strong) top = name; });
      if (!top) order.forEach(function(name){ if (!top && groups[name].items.length) top = name; });
      var p3map = {
        比劫:'比劫有分量。两个人都要作主时，宜先分哪一件事由谁定。',
        食伤:'食伤有分量。话会出来。宜让对方把话说完，再决定接不接受。',
        财:'财星有分量。资源和交代要算清楚。宜把钱和承诺说在前面。',
        官杀:'官杀有分量。你在意事情有没有结果。宜把要求说成一件可以完成的事。说成一整个人，对方听不见，你自己也会累。一次只争一件，争完就停。一次只把一件要求说完，说完看对方接不接得住，再决定下一句。下一句可以慢，慢的是在看这件事还在不在。',
        印:'印有分量。你要先弄懂才安心。宜给彼此一段弄明白的时间。催出来的答应，你自己后来也不认。'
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
        if (!reasons.length) return;
        var gloss = reasons.some(function(r){return r.indexOf('冲')>=0})
          ? '这十年亲近里会顶一下。宜把顶回来的那件事说完，不必当成整段都要散。顶完仍可以相处，别把一次顶写成结局。'
          : (reasons.some(function(r){return r.indexOf('合')>=0})
            ? '这十年容易靠拢。近了，要看是不是你要的那种近，靠拢和合适不是一回事。宜慢一点确认。'
            : '配偶星在这一步出现。关系的题会显出来，是慢慢显的，不是忽然定下。显了，也要一起做过事才清楚。');
        lines.push(s.gz+'（'+s.startAge+'–'+s.endAge+'岁，'+s.startYear+'–'+s.endYear+'）：'+reasons.join('，')+'。'+gloss);
      });
      if (!lines.length) return ['已排大运里，没有十年见配偶星，也没有合冲夫妻宫。那些年关系的题目散着来，不集中在某一步。'];
      return ['姻缘议题较显的十年，是配偶星出现，或地支合上、冲上夫妻宫的那些步。显，是题目在，不是那十年就把事定下来。'].concat(lines);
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
    function zhiLife(z){
      return {
        子:'暗处的账比场面近',
        丑:'宜把已经答应的慢慢收住',
        寅:'往前顶的劲会来，人容易紧',
        卯:'亲近的边界会显，宜就一件事说',
        辰:'旧事会被翻出来，宜看哪一笔还要',
        巳:'事情要被看见一点，看见了再收',
        午:'宜把一件事做热做完，热过了要收',
        未:'宜落到实处，慢慢收，不铺新的',
        申:'界限在同辈之间，宜先说哪一份是你的',
        酉:'宜把结论说清，说清比说赢要紧',
        戌:'旧安排会来对一下，对完再决定留不留',
        亥:'给变化留一条缝，不要把路一次走死'
      }[z]||'';
    }
    function elFeel(el){
      return {木:'往前顶、想管住局面',火:'把事情做热、做亮',土:'落到实处、慢慢收住',金:'把话说清、把界限划开',水:'放活一点、留出变化'}[el]||el;
    }
    function usefulLife(use){
      if (!use.ji.length) return '宜'+elFeel(use.yong)+'，不必把一种做法用到头。';
      return '日子宜'+[use.yong].concat(use.xi).map(elFeel).join('，')+'；'+use.ji.map(elFeel).join('，')+'，会更费劲。';
    }
    function overviewParas(o){
      var levelLife = {偏弱:'自己那点力不够满',中和偏弱:'力略不够满',中和:'力不大不小',中和偏旺:'劲略满',偏旺:'劲偏满，宜收一收'};
      var scene = {
        甲:'画面是一棵要有方向的树。风一大，你自己知道是在借力，还是已经站得住。',
        乙:'画面是顺着缝往前的枝。不硬顶，也不停。',
        丙:'画面是摊开来的光。你要这件事被看见，也怕亮久了没人添。',
        丁:'画面是只照一处的火。热度不铺开，落在少数人和事上。',
        戊:'画面是先站住的土。事情来了你承着，承久了你自己知道沉。',
        己:'画面是一抔土，碎屑落到手里会先捏住。面上有形，底下厚不厚，要看那个月托不托你。',
        庚:'画面是先把话说清的金。原则在，硬碰的时候你会先收一下。',
        辛:'画面是慢慢攒的金。外面可以柔，里面有自己的完成度。',
        壬:'画面是铺开的水。线多，你得自己收一条主线。',
        癸:'画面是渗进去的水。感觉先到，话后到，不适合被催着立刻表态。'
      };
      var ling = {同:'月令与你同类，这个月的气帮你站着。',生:'月令来生你，这个月的气在补你。',泄:'月令在泄你，劲被往外送。',耗:'月令在耗你，要你去应付别人。',克:'月令来克。不得令。出生那个月的气不托你，你要自己补一点力。'}[o.lingRel]||'';
      var ge = '';
      if (o.geju.indexOf('未透')>=0) ge = '月令那一字没透出来，不摆在明面上。好处不写在脸上。';
      else if (o.geju.indexOf('正官格')>=0) ge = '正官格。规矩和别人的眼色，摆在明面上。';
      else if (o.geju.indexOf('七杀格')>=0) ge = '七杀格。逼你出结果的劲，摆在明面上。';
      else if (o.geju.indexOf('建禄')>=0) ge = '建禄。靠自己这件事，摆在明面上。';
      else if (o.geju.indexOf('月劫')>=0) ge = '月劫。同辈的力和边界，来得早。';
      else ge = o.geju;
      var root = !o.roots.length
        ? '地支没有深根。站得住，不靠地支托。'
        : '根在'+o.roots.map(function(r){return r.zhi}).join('、')+'。'+(o.roots.some(function(r){return r.rank==='本气'})?'根是实的，底下托得住。':'根不深，底下托你的不多。收得住，不是扎死。');
      var picture = scene[o.dayGan]||'';
      if (o.dayGan==='己' && (o.level==='偏弱'||o.level==='中和偏弱')) picture = '画面是一抔还没烘硬的潮土。碎屑落到手里，你先捏成一块；出生那个月的气往前顶，土没被托住，所以形状在，底不厚。';
      var p1 = '据四柱取象，观性情与行运。命主象：'+o.imageName+'。'+picture;
      var p2 = '日主是'+o.dayGan+o.dmEl+'，'+o.level+'，'+(levelLife[o.level]||'')+'。月令'+o.monthZhi+'，本气'+o.monthMain+'，坐实的那一层。'+ling+ge+root;
      var useLine = o.use.ji.length
        ? '喜用在'+[o.use.yong].concat(o.use.xi).join('、')+'，忌在'+o.use.ji.join('、')+'。'+usefulLife(o.use)
        : '日主中和。'+usefulLife(o.use);
      var rel = (o.relations&&o.relations[0])||'';
      var relLine = '';
      if (rel.indexOf('相冲')>=0) relLine = '柱里有冲。先头的安排，和后来的主意，会对一下。';
      else if (rel.indexOf('相刑')>=0) relLine = '柱里有刑。同一件事，你会跟自己较劲。';
      else if (rel.indexOf('六合')>=0) relLine = '柱里有合。容易顺着走，要看是不是你要的。';
      var p3 = useLine+arcLine(o)+relLine;
      return [p1, p2, p3];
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
      var score = elSide(step.ganEl, use)+elSide(step.zhiMainEl, use);
      var side;
      if (score>=2) side = '干支都近喜用，都靠近帮你的一边。宜把已经在做的事做完';
      else if (score<=-2) side = '干支都近忌神，都靠近费劲的一边。宜守成，少铺新摊子';
      else if (score>0) side = '一边近喜用。有扶，也有走泄：有人帮你一把，也有地方在耗你。不单看成顺';
      else if (score<0) side = '一边近忌神。有压，是费劲的那一头来了，不必当成整十年都紧';
      else side = '跟喜用、忌神都不叠死。帮你的气、耗你的气都不黏住，这十年散着来';
      function bit(el, which){
        var sc = elSide(el, use);
        if (sc>0) return which+'靠近帮你，宜'+elFeel(el);
        if (sc<0) return which+'靠近费劲的一边，'+elFeel(el)+'会更累';
        return which+'不黏死，'+elFeel(el)+'散着用';
      }
      var body = '天干'+step.gz[0]+'为'+step.ganGod+'。'+(theme[step.ganGod]||'这一步有自己的轻重。')+side+'。'+bit(step.ganEl,'天干')+'；'+bit(step.zhiMainEl,'地支')+'。';
      var hits = loveHits(step, dayGan, dayZhi, sex);
      if (hits.some(function(r){return r.indexOf('冲')>=0})) body += '关系上会顶。亲近的人不一定顺着你。';
      else if (hits.some(function(r){return r.indexOf('合')>=0})) body += '关系上容易靠拢。近了，也要看是不是你要的。';
      else if (hits.length) body += '配偶星在这一步出现。关系的题会显，不是忽然定下的那种。';
      var close = {
        正官:'别人的眼色会写到具体的交代上，宜做完再抬头。',
        七杀:'先要一个结果，少在压力里跟自己绕圈。',
        正印:'宜先想明白，想明白了再交出去，催出来的答应你自己也不认。',
        偏印:'热闹帮不上，你要一段自己把事情想完的时间。',
        食神:'宜把一个想法做成看得见的东西，话留一点余地。',
        伤官:'含糊的安排你会烦，宜把较真用在正事上，少用来争一句赢。',
        正财:'进出要落在账上，慢慢聚，不靠一句空话。',
        偏财:'机会来得散，宜看哪一笔真的落得下，落不下的就放。',
        比肩:'你更要自己拍板，合作先把边界说开。',
        劫财:'同辈的事会近，宜先说哪一部分是你的，再说一起做。'
      };
      var follow = {
        正官:'交代会不断来，宜一件做完，再接下一句解释。',
        七杀:'结果没出来之前，少在压力里跟自己绕。',
        正印:'没想明白的，先留在自己这儿，不要交出去。',
        偏印:'没想完的，不要拿去跟热闹换一个当场的答复。',
        食神:'做成一件看得见的，比把话说满更像这一步。',
        伤官:'重做宜落在那一件事上，不要落在人身上。',
        正财:'账上有的，比嘴上答应的可靠。',
        偏财:'落不下的那一笔，不要当成下一次还在。',
        比肩:'谁定哪一件，先说开，再一起动手。',
        劫财:'先分清你的那一份，再谈同辈能借来的力。'
      };
      body += '大约'+step.startAge+'到'+step.endAge+'岁，'+step.startYear+'到'+step.endYear+'年。'+(close[step.ganGod]||'这一步有自己的轻重。')+(follow[step.ganGod]||'')+'地支'+step.gz[1]+'，'+zhiLife(step.gz[1])+'。';
      return [body];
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
        var where = (o.hourUnknown?'轮廓落在':'当下十年在')+cur.gz;
        var pace10 = elSide(cur.ganEl, o.use)+elSide(cur.zhiMainEl, o.use);
        var hold = pace10>0 ? '这一步的气偏扶，有人托着你。宜把正事往前送，不必催自己换一条路。'
          : (pace10<0 ? '这一步的气偏紧。宜守住已有的，少铺新的。' : '这一步不偏不倚。按自己的节奏走。');
        lines.push(where+'。天干'+cur.ganGod+'，'+godLife+'。'+(young?'这几年的步子就在这里，后头先不说满。':'节奏看这一步，不把十年收成一件事。')+hold+'天干这一头是'+elFeel(cur.ganEl)+'，地支这一头是'+elFeel(cur.zhiMainEl)+'。哪一头帮你，就把正事放在那一头；哪一头耗你，就少在那里再开一摊。');
      }
      lines.push('近三年的轻重：');
      for (var i=1;i<=3;i++){
        var y = o.asOf+i;
        var gz = Solar.fromYmd(y, 6, 15).getLunar().getEightChar().getYear();
        var god = shiShen(o.dayGan, gz[0]);
        var side = elSide(GAN_EL[hideOf(gz[1])[0]], o.use);
        var godLife = {正官:'责任和眼色近一点',七杀:'事情催你出结果',正印:'宜先想明白',偏印:'你更想自己琢磨',食神:'宜把想法做成东西',伤官:'含糊的安排你会烦',正财:'进出要有个数',偏财:'机会来得散',比肩:'你更要自己作主',劫财:'同辈和边界的事会近'}[god]||'有自己的轻重';
        var zhiEl = GAN_EL[hideOf(gz[1])[0]];
        var yearClose = {
          正官:'责任会落到一件可以做完的事上，做完再解释给别人听。',
          七杀:'事情催你出结果，宜先做最急的那一件，少跟自己耗。',
          正印:'宜先把事情看清楚，看清楚再交，慢的是在看，不是在停。',
          偏印:'你更想自己琢磨，这段热闹帮不上，想完了再送出去。',
          食神:'宜把一个想法做成别人看得见的东西，话不必说满。',
          伤官:'含糊的交代你会想改，宜改在那一件事上，少改成跟人过不去。',
          正财:'进出要落在个数上，慢慢来的那一笔，比空口可靠。',
          偏财:'机会来得散，宜亲手看哪一笔留得住，留不住的不要当成常态。',
          比肩:'你要自己拍板的时候会多，合作先把谁定哪一件说开。',
          劫财:'同辈和分界的事会走到面前，宜先说哪一份是你的。'
        };
        var sideWord = side>0 ? '地支靠近帮你。' : (side<0 ? '地支做着费劲。' : '地支不黏死。');
        lines.push(y+'年'+gz+'，'+god+'当令，'+godLife+'。'+(yearClose[god]||'')+sideWord+gz[1]+'这一年，'+zhiLife(gz[1])+'。');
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
        己:{弱:'外人看见你把事接住了。你自己知道，心里还在找能靠的地方。那些年你把零碎收成一块，收完还会空一空，空的时候不爱说。外人觉得你稳，你多半还在找一个能靠一会儿的地方。接住别人的零碎，是你会的；把自己的空说出来，是你不常做的。',旺:'你要看见实在的结果。空转，你待不久。事情不落地，你就提不起劲。',中:'你收得住事，也不把人困死。收，是放在手里，不是把门关上。'},
        庚:{弱:'庚金力不足。原则还在，硬碰的时候你会先收一下。',旺:'庚金偏旺。话可以直，定了就少改口。',中:'庚金刚好。你讲清楚，也留得住一句转圜。'},
        辛:{弱:'辛金偏弱。分寸在，底气要慢慢攒。这一路你心里有数。',旺:'辛金偏旺。外面可以柔，里面的标准不让。',中:'辛金中和。你要完成度，不拿场面换。'},
        壬:{弱:'壬水不旺。思路铺得开，铺完你得自己收一条主线。',旺:'壬水偏旺。线多，你也走得动，不容易只留一条。',中:'壬水刚好。能铺开，也收得回来。'},
        癸:{弱:'癸水力薄。影响是渗进去的，不是当场表态。外人未必看得出来。感觉先到，话后到。催你立刻答应的时候，你会更想往回缩。',旺:'癸水偏旺。感受细，而且留得住。你慢，慢完仍有自己的主意。',中:'癸水中和。你慢，但不是没主意。该停的时候你停，不是被人催着走。'}
      };
      var lines = [];
      lines.push(voice[o.dayGan][bucket]);
      var g = o.geju || '';
      var gline = '';
      if (g.indexOf('未透')>=0) gline = '月令那一字没透出来。你的好处不写在脸上。';
      else if (g.indexOf('建禄')>=0) gline = phase+'多半靠自己，靠人的时候少。';
      else if (g.indexOf('月劫')>=0) gline = '同辈的力来得早。你要作主，也容易跟别人抢同一件事。';
      else if (g.indexOf('正官格')>=0) gline = (young?'这几年':'早年')+'你按别人的眼色把事做完。争，是后来才有的。眼色来得早，你记得谁的脸色，不一定当场顶回去。把事情做完，比当场争一句更早成为习惯。';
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
            yunLine = (young?'这几年起头并不松，后来才顺一点。':'开头并不顺。日子是后来才慢慢拢住的。');
          } else if (first===0 && pos>neg){
            yunLine = (young?'这几年起头平，后来才顺一点。你已经感觉到轻重，后头先不说满。':'开头那些年并不松快。后头才慢慢拢得住日子。头一段没有人把你托稳，是你自己把日子一点点拢住的。拢住是后来的事，开头你是硬接着的。');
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
      if (tags.indexOf('驿马')>=0) shenLine = '人坐得住，心却老想往别处去。驿马在命里，那些年尤其这样。人可以留在原地把事做完，念头先走，走完还是回来。走的是心，人还在把日子过完。';
      else if (tags.indexOf('华盖')>=0) shenLine = '华盖在。热闹过去，你还是要自己把事情想完。';
      else if (tags.indexOf('羊刃')>=0) shenLine = '羊刃在。让步之前，你先有一股不肯让的劲。';
      else if (tags.indexOf('桃花')>=0) shenLine = young ? '桃花已在。这几年有人近你，先不必把它说满。' : '桃花落得早。人缘不是后来才有的。';
      else if (tags.indexOf('文昌')>=0) shenLine = '文昌在。字句和琢磨，对你不是点缀。';
      else if (tags.indexOf('天乙贵人')>=0) shenLine = '关键处有人递过手。你记得是谁，不一定说出来。';
      if (shenLine) lines.push(shenLine);
      if (!young && o.zy){
        var id = o.zy.id;
        var spouse = '';
        if (id==='hide') spouse = '配偶星藏着不透。感情不声张，是相处久了才认清的那种。你不靠第一面认人，靠一起做过的事。藏着不是没有，是不摆出来。你不拿第一面交换一个结论。处久了还在，你才肯认。';
        else if (id==='he') spouse = '配偶星与日主相合。你要的是对得上，不是场面。说得上话的时候你认，对不上的热闹你过得去。';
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
    function yearLove(y, dayGan, dayZhi, sex){
      var gz = Solar.fromYmd(y, 6, 15).getLunar().getEightChar().getYear();
      var gan = gz[0], zhi = gz[1];
      var reasons = [];
      var sg = shiShen(dayGan, gan);
      if (isSpouseGod(sg, sex)) reasons.push('天干'+gan+'为'+sg);
      hideOf(zhi).forEach(function(g){
        var hg = shiShen(dayGan, g);
        if (isSpouseGod(hg, sex)) reasons.push(zhi+'藏'+g+'为'+hg);
      });
      if (LIUHE[zhi]===dayZhi) reasons.push(zhi+'合夫妻宫');
      if (CHONG[zhi]===dayZhi) reasons.push(zhi+'冲夫妻宫');
      return {y:y, gz:gz, reasons:reasons};
    }
    function marriageWindows(o){
      var lines = [];
      lines.push('婚缘较显的年份窗口。说的是这件事更容易被看见的时候，不是答应你哪一年一定能把事情定下来，也不是在替你做决定。');
      if (o.age<30) lines.push('人还早。下面只写成年以后的窗口，不把少年时候写成婚年。');
      if (o.hourUnknown){
        lines.push('时辰未定，起止会移。这里只按十年的轮廓说，不锁单独一年。');
        var shown = 0;
        o.steps.forEach(function(s){
          if (!s.gz || shown>=3 || s.endAge<22) return;
          var hits = loveHits(s, o.dayGan, o.dayZhi, o.sex);
          if (!hits.length) return;
          shown++;
          var hitText = hits.join('，');
          var gloss = hitText.indexOf('冲')>=0 ? '亲近里会顶一下，宜就那一件看。'
            : (hitText.indexOf('合')>=0 ? '人容易靠拢，靠拢了仍要看是不是你要的。'
            : '配偶星出现，轮廓是慢慢显的。');
          lines.push(s.gz+'这一步，大约'+s.startAge+'到'+s.endAge+'岁，年份会移。'+hitText+'。'+gloss);
        });
        if (!shown) lines.push('已排的大运里，成年以后没有特别显的十年。先看夫妻宫本身。');
        return lines;
      }
      var start = Math.max(o.asOf, o.birthYear+22);
      var hits = [];
      for (var y=start; y<=o.birthYear+55; y++){
        var h = yearLove(y, o.dayGan, o.dayZhi, o.sex);
        if (h.reasons.length) hits.push(h);
      }
      var clusters = [];
      hits.forEach(function(h){
        var last = clusters[clusters.length-1];
        if (last && h.y===last[last.length-1].y+1) last.push(h);
        else clusters.push([h]);
      });
      var windows = [];
      clusters.forEach(function(c){
        var i;
        for (i=0; i<c.length && windows.length<3; i+=3) windows.push(c.slice(i, i+3));
      });
      windows = windows.slice(0, 3);
      if (!windows.length){
        lines.push('成年以后这一段，流年里没有特别凑上配偶星或合冲夫妻宫的年份。话题散着来。');
        return lines;
      }
      var cur = o.steps[o.currentIdx];
      windows.forEach(function(w){
        var a = w[0].y, b = w[w.length-1].y;
        var label = a===b ? (a+'年') : (a+'–'+b+'年');
        var why = [];
        w.forEach(function(h){
          h.reasons.forEach(function(r){
            var bit = h.y+'年'+r;
            if (why.indexOf(bit)<0 && why.length<4) why.push(bit);
          });
        });
        var startsHere = cur && cur.gz && a>=cur.startYear && a<=cur.endYear;
        var endsHere = cur && cur.gz && b<=cur.endYear;
        var place = (startsHere && endsHere) ? '这还落在当下'+cur.gz+'这十年里。' : (startsHere ? '这一段从当下'+cur.gz+'这十年的后段走进去。' : '');
        var bag = why.join('');
        var read = (bag.indexOf('冲')>=0 && bag.indexOf('合')>=0) ? '这几年里有顶，也有靠拢。顶的那一件宜说完，靠拢了再看是不是你要的。'
          : (bag.indexOf('冲')>=0 ? '夫妻宫被流年顶到。亲近里会较真一次，宜就那一件停住。'
          : (bag.indexOf('合')>=0 ? '流年合上夫妻宫，人容易靠过来。靠过来之后，仍要看对不对得上。'
          : (bag.indexOf('天干')>=0 ? '配偶星摆到明面上，人更容易被看见。看见了，仍要相处，才知道还在不在。'
          : '配偶星藏在地支里，轮廓不在第一面，是慢慢显出来的。')));
        lines.push(label+'。'+place+why.join('，')+'。'+read);
      });
      return lines;
    }
    var EL_DIR = {木:'东',火:'南',土:'西南与中央',金:'西',水:'北'};
    var EL_COLOR = {木:'绿、青',火:'红、暖橙',土:'黄、棕、米',金:'白、浅金',水:'黑、蓝'};
    var EL_WORK = {木:'往前铺、把事情往外推',火:'被看见、把一件事做热',土:'收成、落实、慢慢攒',金:'分界、把规矩说清',水:'周转、给变化留缝'};
    function remedyParas(use){
      var good = [use.yong].concat(use.xi||[]);
      var bad = use.ji||[];
      var dirs = good.map(function(e){return EL_DIR[e]}).join('、');
      var cols = good.map(function(e){return EL_COLOR[e]}).join('，');
      var works = good.map(function(e){return EL_WORK[e]}).join('，');
      if (!bad.length){
        return [
          '改运只顺着喜用来，不另起一套。方位上'+dirs+'会比较顺。颜色和衣着、屋里的气氛宜'+cols+'。穿得暖一点、把住处收拾得实一点，比换一整套说法有用。',
          '比较顺的方向，是'+works+'的事。不必把一种做法用到头。这样会比较顺。顺是好走一点，不是改了就有个结果。'
        ];
      }
      var easeDir = bad.map(function(e){return EL_DIR[e]}).join('、');
      var easeCol = bad.map(function(e){return EL_COLOR[e]}).join('，');
      var easeWork = bad.map(elFeel).join('，');
      return [
        '改运只顺着现在这套喜用，不另起一套。方位上，'+dirs+'会比较顺；'+easeDir+'少当作主场。颜色和衣着、屋里的气氛，宜'+cols+'。'+easeCol+'不是不能用，用久了人容易紧。穿暖色、把住处收拾得实一点，比换一整套说法有用。床和桌子靠暖、靠实的一边，人会安一些。',
        '比较顺的方向，是'+works+'的事。没有指定你必须做哪一行，只是这一类你更容易把日子走顺。比较费劲的，是'+easeWork+'。紧了就退回已经在做的那一件。方位和颜色是气氛，帮你把顺的那一股用出来。这样会比较顺。顺是好走一点，不是改了就怎样。'
      ];
    }
    function kinTone(god){
      return {
        正官:'眼色和要结果的劲从这里来。你记得，不一定当场争。',
        七杀:'压力来得直，你先想把结果做出来。',
        正印:'先弄懂才安心。催你立刻表态，你会慢半拍。',
        偏印:'想得偏一点。热闹帮不上你把事情想完。',
        食神:'想法要落成东西，话可以留余地。',
        伤官:'含糊的话你听不下去。标准在你自己这儿。',
        正财:'进出要有个数，不靠空口。',
        偏财:'机会散，留不住的你知道，不写在脸上。',
        比肩:'你要自己作主，边界要先说清。',
        劫财:'同辈的力近，也容易跟别人抢同一件事。'
      }[god]||'这一柱有自己的轻重。';
    }
    function kinParas(pillars, sex, age, hourUnknown){
      var year = pillars[0], month = pillars[1], day = pillars[2], hour = pillars[3];
      var lines = [];
      lines.push('六亲只看柱上的位置，不编家里发生过的事。年是你打小接收到的眼色，月是更近的长辈和你被教成的做法，日支是家里的日常，时是后头才展开的那一头。');
      var yearHide = (year.hide||[]).slice(0,2).map(function(h){return h.god+'藏着，'+(h.rank==='本气'?'坐实':h.rank==='中气'?'次一层':'只沾到一点')}).join('，');
      lines.push('年柱'+year.gan+year.zhi+'。天干'+year.ganGod+'，摆在明面上。'+kinTone(year.ganGod)+(yearHide?yearHide+'。':'')+'这是早年家里给你的那层空气，不是某一年的事故。');
      var monthHide = (month.hide||[]).filter(function(h){return h.god!==month.ganGod}).slice(0,1).map(function(h){return '地支里还有'+h.god+'，'+(h.rank==='本气'?'坐实的一层':h.rank==='中气'?'次一层':'只沾到一点')}).join('');
      lines.push('月柱'+month.gan+month.zhi+'。天干'+month.ganGod+'。'+kinTone(month.ganGod)+monthHide+'。更近的人把你教成这样：先接住眼色，或先弄懂，再动手。教成的习惯在，不等于家里某一件事情被写死。');
      var dayHides = (day.hide||[]).map(function(h){return h.god}).join('、');
      var spouseSit = sex==='m'
        ? '配偶星是财，不坐在这一支上的时候，你要认的人不是天天照面就清楚。家里的压力，和那个人，不是同一件事。'
        : '配偶星是官杀。落在夫妻宫里，眼色就在日常里；不落在这一支，人要另找。家里的日常，和「对得上」，仍要分开看。';
      lines.push('日支'+day.zhi+'是夫妻宫'+(dayHides?'，里面藏着'+dayHides:'')+'。'+spouseSit+'相处久了才清楚的那种近，比第一面的场面可靠。宫里的压力若是直的，宜就一件事说完，不要把家里的日常说成整个人难处。');
      if (hourUnknown || !hour || hour.unknown){
        lines.push(age<30?'时柱未排。人还早，往后的家里和子女的题目先不写。':'时柱未排。后头家里的题目只作轮廓，不锁死。');
      } else if (age<30){
        lines.push('时柱'+hour.gan+hour.zhi+'，天干'+hour.ganGod+'。'+kinTone(hour.ganGod)+'这是往后才展开的一头。人还早，不把子女写成已经有的事，只看你以后会用什么标准去待后来的人。');
      } else {
        lines.push('时柱'+hour.gan+hour.zhi+'，天干'+hour.ganGod+'。'+kinTone(hour.ganGod)+'后头的家里，以及你对后来的人的标准，从这一柱看。标准在，不是已经点名了谁。');
      }
      lines.push('年月是打小的眼色和被教成的做法，日支是现在怎么同住，时是往后的标准。四柱分开，才不会把早年的眼色、家里的压力和后来的人揉成同一件事。眼色可以记得，不必当成现在还在替你做决定。压力宜就这一件说完，不必把一个人写死。');
      lines.push('年柱上的字，是你记得的眼色。月柱上的字，是你动手前那一下停，或那一下冲。日支上的字，是同住时的气压。时柱上的字，是你对后来的人清楚不清楚。四层都在，用的时候只取眼前这一层，不要四层一起算成同一种人。说完这一层，再决定要不要看下一层。不要一次把早年的眼色、同住的气压和后来的标准一起下结论。先停一下，再看下一层。');
      return lines;
    }
    function plain(report){
      var p = report.paras;
      return [].concat(p.overview, p.pillars, p.plate, p.shensha, p.relations, p.strength, p.earlyLife, p.wuxing, p.gods, p.kin, p.career, p.remedy, p.yun, p.yunLessons, p.now, p.palace, p.zy, p.windows, p.loveYun, p.years, p.tips).join('\n');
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
