/* 子平排盘与报告。
   公历农历、四柱、大运起运交给 lunar.js。
   十神、藏干用 lunar.js 的表。
   旺衰与喜用是本页固定的扶抑计法，写在报告里，不另换结论。 */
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
    比肩:'比肩是与日主同类又同阴阳。做事愿意自己拿主意，合作时要先把边界说清。',
    劫财:'劫财是同类而阴阳相异。行动快，也容易和人抢同一件资源，宜先分清哪一部分是自己的。',
    食神:'食神是日主所生、阴阳相同。把想法做成具体的东西，说话留有余地。',
    伤官:'伤官是日主所生、阴阳相异。标准高，看不惯含糊，产出往外走，对成规也不耐烦。',
    正财:'正财是日主所克、阴阳相异。在意稳定的积累，进出都要有账。',
    偏财:'偏财是日主所克、阴阳相同。机会来得散，资源在流转里，不宜把一次进项当成常态。',
    正官:'正官是克日主、阴阳相异。愿意按职责把事情做完，在意秩序和别人怎么看这件事。',
    七杀:'七杀是克日主、阴阳相同。遇事要有结果，决断快，压力也来得快。',
    正印:'正印是生日主、阴阳相异。靠把事情弄懂来接住压力，节奏偏慢。',
    偏印:'偏印是生日主、阴阳相同。想得深，兴趣容易偏到一边，独处时更清楚。'
  };
  var GROUP_ABSENT = {
    比劫:'已见的柱里没有比肩或劫财。自我的力量不靠同类来撑，更多看印或看月令。',
    食伤:'已见的柱里没有食神或伤官。表达和产出不是这张盘最显的一条，做事更看职责和资源怎么接。',
    财:'已见的柱里没有正财或偏财。资源不是先透出来的主题，不宜据此说成没有收入，只是盘面上财不显。',
    官杀:'已见的柱里没有正官或七杀。规矩和压力不从官杀来，约束更多来自月令和自己的标准。',
    印:'已见的柱里没有正印或偏印。生身的字不在盘上，压力来时少一层缓冲。'
  };

  function glossFactory(){
    var seen = {};
    var book = {
      天干:'四柱上面的一个字',
      地支:'四柱下面的一个字',
      藏干:'地支里面含着的天干',
      十神:'其他干支相对日主的十种角色',
      日主:'日柱的天干，代表本人',
      月令:'月支，用来看哪一行当令',
      通根:'地支的藏干里有与日主同类的字',
      旺衰:'日主偏强还是偏弱',
      喜用:'按扶抑，对日主有帮助的五行',
      忌神:'按同一套扶抑，会加重失衡的五行',
      用神:'喜用里放在首位的那个五行',
      大运:'从月柱起顺排或逆排，十年一步',
      夫妻宫:'日支，看婚姻和日常相处落在哪里',
      配偶星:'男命取财星，女命取官杀',
      桃花:'年支或日支所在三合局的沐浴支',
      正缘:'只由夫妻宫和配偶星推出的相处类型',
      真太阳时:'按出生地经度，把钟表时间校正到相对东经120°的太阳时',
      五合:'天干相合，甲己、乙庚、丙辛、丁壬、戊癸',
      六合:'地支相合，子丑、寅亥、卯戌、辰酉、巳申、午未',
      六冲:'地支相冲，子午、丑未、寅申、卯酉、辰戌、巳亥'
    };
    return function T(word){
      if (!book[word] || seen[word]) return word;
      seen[word] = 1;
      return word+'（'+book[word]+'）';
    };
  }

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
    var T = glossFactory();

    var pillars = [];
    for (var i=0;i<4;i++){
      if (i===3 && hourUnknown){
        pillars.push({key:'time', label:'时柱', unknown:true, gan:'', zhi:'', ganGod:'', hide:[], zhiGods:[]});
        continue;
      }
      var hide = hides[i].map(function(g, idx){
        return {gan:g, el:GAN_EL[g], god:zhiGods[i][idx], rank:RANK_NAME[idx]};
      });
      pillars.push({
        key:['year','month','day','time'][i],
        label:PILLAR_NAME[i],
        unknown:false,
        gan:gans[i], zhi:zhis[i],
        ganEl:GAN_EL[gans[i]], zhiEl:ZHI_EL[zhis[i]],
        ganGod:ganGods[i],
        hide:hide,
        zhiGods:zhiGods[i].slice(),
        day:i===2
      });
    }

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
    var daList = yun.getDaYun(10);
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
    steps.forEach(function(s, i){ if (s.current) currentIdx = i; });
    var showIdx = [];
    if (currentIdx===0){
      showIdx = [1,2,3].filter(function(i){return steps[i]});
    } else {
      if (steps[currentIdx-1] && steps[currentIdx-1].gz) showIdx.push(currentIdx-1);
      showIdx.push(currentIdx);
      if (steps[currentIdx+1]) showIdx.push(currentIdx+1);
      if (steps[currentIdx+2]) showIdx.push(currentIdx+2);
    }
    steps.forEach(function(s, i){ s.show = showIdx.indexOf(i)>=0; });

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
    paras.pillars = pillarParas(T, meta, hourUnknown, hour, dayChanged, chartTime, chartLunar, boundary);
    paras.strength = strengthParas(T, dayGan, dmEl, level, monthZhi, monthMain, lingRel, roots, stemNotes, hideAdj, hourUnknown);
    paras.wuxing = wuxingParas(T, counts, use, dmEl, monthZhi, level);
    paras.gods = godParas(T, groups, hourUnknown);
    paras.career = careerParas(groups, level, use);
    paras.yun = yunParas(T, gans[0], yearYang, sex, forward, jie, yun, hourUnknown, steps, currentIdx, use, dayGan);
    paras.palace = palaceParas(T, sex, dayGan, dayZhi, stars, pillars, hourUnknown);
    paras.zy = zyParas(T, zy, primary, sex);
    var flow = flowYears(asOf, dayGan, dayZhi, zhis[0], sex, T);
    paras.years = flow.paras;
    paras.tips = tipParas(T, pillars, dayZhi, use, groups, stars, hourUnknown);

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

  function pillarParas(T, meta, hourUnknown, hour, dayChanged, chartTime, chartLunar, boundary){
    var lines = [];
    lines.push('下表是'+T('天干')+'、'+T('地支')+'、'+T('藏干')+'和'+T('十神')+'。十神以日柱天干为基准。');
    lines.push('公历'+meta.solar+'，农历'+meta.lunar+'。'+meta.hour+'。');
    lines.push(T('真太阳时')+'：'+meta.trueSolar);
    if (hour===0) lines.push('子时按所选日期的早子时（零点三十分）排，日柱就是这一天，不把日柱提前到前一天。');
    if (hourUnknown) lines.push('时辰不确定，所以只排年、月、日三柱。时柱空着。缺了时柱，时干上的十神看不到，大运的起运时刻也只能估算。'+(boundary?'这一天有节气交界，时辰不同则年柱或月柱会差一步。下面三柱按正午来排，交界当天要以真实时辰为准。':''));
    if (dayChanged) lines.push('校正后的农历是'+chartLunar.y+'年'+chartLunar.monthText+'月'+chartLunar.dayText+'，四柱按这个时刻。');
    return lines;
  }

  function strengthParas(T, dayGan, dmEl, level, monthZhi, monthMain, lingRel, roots, stemNotes, hideAdj, hourUnknown){
    var lingWord = {同:'与日主同类，日主当令',生:'生日主，日主得生',泄:'是日主所生，月令在泄身',耗:'是日主所克，月令在耗身',克:'克日主，日主不得令'}[lingRel];
    var lines = [];
    lines.push(T('日主')+'是'+dayGan+dmEl+'。'+DM_TEMP[dayGan]);
    lines.push(T('旺衰')+'看三处：'+T('月令')+'、'+T('通根')+'、天干和其余藏干的生克。月令权重最高。这是固定的扶抑计法。');
    lines.push('月令是'+monthZhi+'，本气'+monthMain+GAN_EL[monthMain]+'，'+lingWord+'。');
    if (!roots.length) lines.push('四柱地支里没有与日主同类的藏干，日主不通根。');
    else lines.push('通根在'+roots.map(function(r){return r.zhi+'中的'+r.gan+'（'+r.rank+'）'}).join('、')+'。'+(roots.every(function(r){return r.rank==='余气'})?'有根，但都是余气，根不深。':(roots.some(function(r){return r.rank==='本气'})?'其中有本气根，根是实的。':'根在中气或余气，能扶，但不是很深。')));
    lines.push('天干上，'+stemNotes.map(function(s){return s.pillar+s.gan+'为'+s.god+'，对日主是'+({同:'帮身',生:'生身',泄:'泄身',耗:'耗身',克:'克身'}[s.rel])}).join('；')+'。');
    if (Math.abs(hideAdj)>=6) lines.push('月令本气以外的藏干，生扶与克泄再有一块小的加减，不单独改月令的判断。');
    lines.push('合起来，日主'+level+'。'+(hourUnknown?'时柱未计入，若时辰补上，旺衰可能再动一档。':''));
    var visible = stemNotes.map(function(s){return s.god}).filter(function(g,i,a){return a.indexOf(g)===i});
    lines.push('性情从日主、月令和透出的十神来看：'+dayGan+dmEl+'生在'+monthZhi+'月，'+lingWord+'。天干透出'+visible.join('、')+'。'+(visible.indexOf('伤官')>=0?'伤官使标准偏高，不宜用含糊把事情带过。':'')+(visible.indexOf('正官')>=0||visible.indexOf('七杀')>=0?'官杀使你在意事情有没有结果、有没有规矩。':'')+(visible.indexOf('正印')>=0||visible.indexOf('偏印')>=0?'印使你倾向于先弄明白，再动手。':'')+(visible.indexOf('食神')>=0?'食神使表达偏缓，能把想法落成具体的东西。':'')+(visible.indexOf('正财')>=0||visible.indexOf('偏财')>=0?'财使你对资源和交代比较敏感。':'')+(visible.indexOf('比肩')>=0||visible.indexOf('劫财')>=0?'比劫使你更想自己作主。':''));
    return lines;
  }

  function seasonNote(monthZhi, use){
    var cold = '亥子丑'.indexOf(monthZhi)>=0;
    var hot = '巳午未'.indexOf(monthZhi)>=0;
    if (!cold && !hot) return '';
    var el = cold ? '火' : '水';
    var why = cold ? '冬月偏寒，火能暖局' : '夏月偏热，水能把热散开';
    var role = use.yong===el ? '这个五行正好是用神。' : (use.xi.indexOf(el)>=0 ? '它也在喜神里。' : (use.ji.indexOf(el)>=0 ? '按扶抑它属于忌神，只宜一点点，不能为了调候把扶抑推翻。' : '它只作调候，不改上面的喜用。'));
    return why+'。'+role;
  }
  function wuxingParas(T, counts, use, dmEl, monthZhi, level){
    var order = ['木','火','土','金','水'];
    var lines = [];
    lines.push('五行按天干每个计 1，藏干本气计 1、中气 0.6、余气 0.3。'+order.map(function(e){return e+counts[e]}).join('，')+'。');
    var food = GEN[dmEl], cai = KE[dmEl], guan = ctrlEl(dmEl), yin = parentEl(dmEl);
    if (use.mild){
      lines.push('日主中和，扶抑两边都说得通，不单立一个必须补的'+T('用神')+'，也不单立'+T('忌神')+'。若要一个参考，取生身的'+use.yong+'，并用'+use.xi[0]+'使气有去处。这只是参考，大运走到哪一步再看那一步的十神。');
    } else if (use.mode.indexOf('生扶')>=0){
      lines.push('日主'+level+'，'+T('喜用')+'取生扶。'+T('用神')+'是'+use.yong+'（'+yinName(use.yong, dmEl)+'），喜神是'+joinEls(use.xi)+'。'+T('忌神')+'是'+joinEls(use.ji)+'，那是克身的官杀。'+food+'为泄、'+cai+'为耗，都不取作喜用。');
    } else if (use.mode.indexOf('泄')>=0){
      lines.push('日主'+level+'，不取官杀来硬压，用泄。用神是'+use.yong+'（食伤），喜神是'+joinEls(use.xi)+'（财）。忌神是'+joinEls(use.ji)+'，再加印或比劫会把已经略旺的日主继续抬高。');
    } else {
      lines.push('日主'+level+'，喜用取克泄耗。用神是'+use.yong+'（官杀），喜神是'+joinEls(use.xi)+'。忌神是'+joinEls(use.ji)+'。');
    }
    var sea = seasonNote(monthZhi, use);
    if (sea) lines.push(sea);
    var yongAct = EL_ACT[use.yong];
    var xiAct = use.xi.map(function(e){return EL_ACT[e]}).join('，');
    if (use.ji.length){
      lines.push('日常只作很轻的对照：用神一侧宜'+yongAct+'；喜神一侧，'+xiAct+'。不宜让忌神'+joinEls(use.ji)+'长期主导安排。这只是五行的偏向，不对应方位。');
    } else {
      lines.push('日常只作很轻的对照：可让'+use.yong+'多一点，也就是'+yongAct+'。没有单立忌神，不宜把任何一行补到明显过头。不对应方位。');
    }
    return lines;
  }
  function yinName(el, dmEl){
    if (el===parentEl(dmEl)) return '印';
    if (el===dmEl) return '比劫';
    if (el===GEN[dmEl]) return '食伤';
    if (el===KE[dmEl]) return '财';
    return '官杀';
  }

  function placeText(o){
    if (o.where==='stem') return o.pillarName+'天干'+o.gan+'，透出';
    return o.pillarName+o.zhi+'藏'+o.gan+'（'+o.rank+'）';
  }
  function godParas(T, groups, hourUnknown){
    var lines = [];
    lines.push(T('十神')+'分成比劫、食伤、财、官杀、印五组。透出天干的，比只藏在地支里的更显；又透又有根，才算这组有力。'+(hourUnknown?'时柱未排，不把时干算进去。':''));
    ['比劫','食伤','财','官杀','印'].forEach(function(name){
      var g = groups[name];
      if (!g.items.length){ lines.push(name+'：'+GROUP_ABSENT[name]); return; }
      var where = g.items.map(placeText).join('；');
      var force = g.strong ? '这组有力。' : '这组有，但力量不大。';
      var uniq = [];
      g.items.forEach(function(o){ if (uniq.indexOf(o.god)<0) uniq.push(o.god); });
      var read = uniq.map(function(god){return GOD_READ[god]}).join('');
      lines.push(name+'：见'+uniq.join('、')+'。位置在'+where+'。'+force+read);
    });
    return lines;
  }

  function careerParas(groups, level, use){
    var food = groups['食伤'].weight, wealth = groups['财'].weight, officer = groups['官杀'].weight;
    var lines = [];
    lines.push('事业和财只看食伤、财、官杀的倾向，不对应具体职业、收入或哪一年。');
    if (officer>=food && officer>=4){
      lines.push('官杀比食伤显。更贴近职责清楚、按阶段交差的位置。内容可以调，主轴是把交代的事做完，而不是频繁改行。');
    } else if (food>officer && food>=4){
      lines.push('食伤比官杀显。产出和手艺比固定的名分更要紧，工作内容容易变，收入跟着做成的东西走。');
    } else {
      lines.push('食伤和官杀都不特别突出。盘面既不推向一直更换，也不推向守住一个位置不放。走到哪步大运，再看那十年是职责还是产出当令。');
    }
    if (wealth>=4 && food>=3){
      lines.push('财和食伤都在。资源多半跟在产出后面，属于先做成，再换成可以留下的东西，倾向流转，不是一次囤住。');
    } else if (wealth>=4 && (level==='偏弱'||level==='中和偏弱')){
      lines.push('财有分量，日主偏弱。资源从身边经过的时候多，自己接不住就留不久。宜先让日主一侧（'+use.yong+'）站住，再把摊子铺开。');
    } else if (wealth<2){
      lines.push('财星不显。钱的路径在这张盘上不是第一条线索，不宜据此说成没有财，只是它不靠财星透出来带动。');
    } else {
      lines.push('财星有，但没有强到盖过日主。资源随做事慢慢进出，看不到突然聚起、也看不到一定散掉。');
    }
    return lines;
  }

  function yunInteract(step, use){
    var els = [step.ganEl, step.zhiMainEl];
    var hitJi = els.filter(function(e){return use.ji.indexOf(e)>=0}).length;
    var hitXi = els.filter(function(e){return e===use.yong || use.xi.indexOf(e)>=0}).length;
    if (use.mild) return '日主中和，这一步不按吉凶来判，只看它把气带到印、食伤还是官杀。影响摊在十年里，不收成其中一两年。';
    if (hitJi===2) return '天干和地支本气都靠近忌神。这十年宜守住已经在做的事，少做把摊子一下子铺大的决定。不是某一年特别坏，是这一步的底色偏压。';
    if (hitXi && hitJi) return '这一步里喜用和忌神都有。十年里是拉扯，宜看清楚哪一边在主导，而不是等一个整年的好坏。';
    if (hitXi===2) return '天干和地支本气都靠近喜用，顺着扶抑的方向。用在把该做的事做完，不把顺当理解成某一年一定有结果。';
    if (hitXi===1) return '这一步只有一边靠近喜用，另一边不是。十年里是一边扶、一边在走，不单看成顺，也不收成其中一两年。';
    return '这一步与喜用、忌神都不完全重合。影响是慢的，摊在十年里。';
  }
  function yunParas(T, yearGan, yearYang, sex, forward, jie, yun, hourUnknown, steps, currentIdx, use, dayGan){
    var lines = [];
    var who = sex==='m'?'男':'女';
    var yy = yearYang?'阳':'阴';
    lines.push(T('大运')+'的方向：年干'+yearGan+'为'+yy+'。阳年男命、阴年女命顺排，阴年男命、阳年女命逆排。此造是'+yy+'年'+who+'命，'+(forward?'顺排，数到下一节':'逆排，数到上一节')+'。');
    var start = '由出生日'+ (forward?'顺数到':'逆数到') + jie.getName() +'，按三天折一年，起运约'+yun.getStartYear()+'岁'+yun.getStartMonth()+'个月'+yun.getStartDay()+'天。';
    if (hourUnknown){
      lines.push('时辰不明，起运按当日正午估算。'+start+'交运早晚会随真实时辰移动。顺逆由年干和性别决定，各步干支由月柱推出，这两项不依赖时辰。大运的细节因此有限，下面只给步骤和与日主的关系，不当成精确交运。');
    } else {
      lines.push(start);
    }
    if (currentIdx===0) lines.push('今年还在起运之前，没有大运干支。下面从第一步大运看，并带上其后两步。');
    else lines.push('今年落在'+steps[currentIdx].gz+'这一步。下面写这一步，并带上'+ (steps[currentIdx-1]&&steps[currentIdx-1].gz?'前一步和':'') +'后面一两步。每一步都是十年的底色，不把好坏收成其中一两年。');
    steps.forEach(function(s){
      if (!s.show || !s.gz) return;
      var mark = s.current ? '此步为当前十年。' : '';
      lines.push(s.gz+'，'+s.startAge+'至'+s.endAge+'岁（'+s.startYear+'–'+s.endYear+'）。天干'+s.gz[0]+'对'+dayGan+'为'+s.ganGod+'，地支本气为'+s.zhiGod+'。'+yunInteract(s, use)+mark);
    });
    return lines;
  }

  function starSentence(s, dayGan){
    var sit = s.inPalace ? '落在夫妻宫。' : '在'+s.pillarName+'。';
    var see = s.where==='stem' ? '透出天干。' : '藏在地支，不透。';
    var he = '';
    if (s.inPalace) he = '与日主同柱，不再与日支自冲自合。';
    else if (s.ganHe && s.he) he = '天干与日主'+dayGan+'成五合，地支又与夫妻宫六合。';
    else if (s.ganHe) he = '天干与日主'+dayGan+'成五合。地支与夫妻宫'+(s.chong?'六冲':'无六冲')+'。';
    else if (s.he) he = '地支与夫妻宫六合，天干不与日主五合。';
    else if (s.chong) he = '地支冲夫妻宫，天干不与日主五合。';
    else he = '与日主无五合，地支与夫妻宫也无六合、无六冲。';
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
  function palaceParas(T, sex, dayGan, dayZhi, stars, pillars, hourUnknown){
    var lines = [];
    var who = sex==='m' ? '男命的'+T('配偶星')+'取财星，也就是正财和偏财' : '女命的'+T('配偶星')+'取官杀，也就是正官和七杀';
    lines.push(T('夫妻宫')+'是日支'+dayZhi+'。'+who+'。合冲只取'+T('五合')+'、'+T('六合')+'和'+T('六冲')+'。下面的姻缘结论都从这里推，不另取外貌、身高或职业。');
    if (!stars.length){
      lines.push('已排的柱里没有配偶星。'+(hourUnknown?'时柱还空着，不能据此说成没有。':'这张盘上配偶星确实未落。')+'夫妻宫仍在，先看它和别的地支有没有合冲。');
    } else {
      lines.push('配偶星共'+stars.length+'处。'+stars.map(function(s){return starSentence(s, dayGan)}).join(''));
      if(stars.length>1) lines.push('其中最有力的一处，用来定后面的正缘类型：'+starSentence(stars[0], dayGan));
    }
    var rel = palaceRelations(pillars, dayZhi);
    lines.push(rel.length ? ('夫妻宫自身的合冲：'+rel.join('，')+'。合是呼应，冲是拉扯，都不是灾。') : '夫妻宫与其他已见地支没有六合，也没有六冲。');
    if (hourUnknown) lines.push('时柱未知，时柱上可能还有配偶星，或与夫妻宫另有合冲。');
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
    支冲相磨:'配偶星所在的地支冲夫妻宫。人会进入生活，关系里常有一拉一推。节奏不均匀。相处的感觉是在意，也容易为同一件事反复。冲在这里是动静，不是判语。',
    星藏不露:'配偶星只藏在地支，天干没有透出。轮廓要相处一段时间才清楚。节奏慢。相处的感觉是内敛，可靠与否看一起做成的事，不看场面。',
    星透旁柱:'配偶星透在年柱、月柱或时柱，不在日支，也没有与日主相合或相冲。人来自原来的生活圈，或在较后的阶段才成为日常。节奏平稳。相处的感觉是把日子过顺，而不是一次认定。',
    星未落柱:'已见的柱里没有配偶星，类型无法从星的位置来定。先看夫妻宫本身静不稳定。节奏不能从星上说。未见不等于没有，时辰若缺，时柱仍可能另有。'
  };
  function zyParas(T, zy, primary, sex){
    var basis = primary
      ? ('类型只根据最有力的那一处配偶星（'+primary.pillarName+'的'+primary.god+'）以及它和日主、夫妻宫的合冲。')
      : '已见的柱里没有配偶星，所以不用星的位置去套一个相处类型。';
    return [
      T('正缘')+'类型是「'+zy.name+'」。'+basis,
      ZY_TEXT[zy.name],
      '这里只谈人在不在日常里、节奏快慢、相处是什么感觉。不写长相，不写身高，也不写做什么工作。'
    ];
  }

  function flowYears(asOf, dayGan, dayZhi, yearZhi, sex, T){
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
      if (zhi===thDay && zhi===thYear) reasons.push('流年逢桃花'+zhi+'（年支与日支同）');
      else if (zhi===thDay) reasons.push('流年逢日支桃花'+zhi);
      else if (zhi===thYear) reasons.push('流年逢年支桃花'+zhi);
      if (reasons.length) items.push({y:y, gz:gz, reasons:reasons, nearest:false});
    }
    if (items.length) items[0].nearest = true;
    var paras = [];
    paras.push('看'+asOf+'至'+(asOf+9)+'这十年。某一年入选，只因三件事里至少有一件：配偶星出现、地支合夫妻宫、或逢'+T('桃花')+'。桃花取年支、日支三合局的沐浴位。不打分，不排心。');
    if (!items.length){
      paras.push('这十年里，流年没有出现配偶星，没有合夫妻宫，也没有逢桃花。没有这些标记，不等于没有相处，只是盘面上没有额外的对应。');
    } else {
      paras.push('标出的是最近的一年：'+items[0].y+'年'+items[0].gz+'。更远的年份即使理由更多，也不改成重点。');
      items.forEach(function(it){
        paras.push(it.y+'年'+it.gz+'：'+it.reasons.join('；')+'。'+(it.nearest?'这是最近的一年。':''));
      });
    }
    return {paras:paras, items:items};
  }

  function tipParas(T, pillars, dayZhi, use, groups, stars, hourUnknown){
    var rel = palaceRelations(pillars, dayZhi);
    var p1;
    if (!rel.length) p1 = '夫妻宫与已见的地支没有六合、没有六冲。相处的动静不靠冲合来制造，宜把分歧说成具体的一件事，而不是翻旧账。';
    else if (rel.some(function(r){return r.indexOf('冲')>=0})) p1 = rel.join('，')+'。冲的时候宜停在这一件事上说完，不要连到人品。合的柱则是容易被带着走的地方，宜知道自己是在应和，还是在放弃原来的安排。';
    else p1 = rel.join('，')+'。合是容易顺着走。宜定期看一眼：这件事是两个人都要的，还是只有一边在让。';

    var p2;
    if (use.ji.length) p2 = '喜用是'+[use.yong].concat(use.xi).join('、')+'，忌神是'+use.ji.join('、')+'。相处里宜'+EL_ACT[use.yong]+'。不宜长年用忌神那一套来压，例如一直催、一直耗，或一直不说明白。这与方位无关。';
    else p2 = '日主中和，没有单立忌神。相处宜'+EL_ACT[use.yong]+'，同时留一点'+use.xi[0]+'的余地。不宜把某一种方式用到极致。';

    var order = ['官杀','财','食伤','印','比劫'];
    var top = null;
    order.forEach(function(name){ if (!top && groups[name].strong) top = name; });
    if (!top) order.forEach(function(name){ if (!top && groups[name].items.length) top = name; });
    var p3map = {
      比劫:'比劫有分量。两个人都要作主时，宜先分哪一件事由谁定，避免为了同一件事各做一遍。',
      食伤:'食伤有分量。话会出来。宜让对方把话说完，再决定接不接受，不要中途改成讲道理。',
      财:'财星有分量。资源和交代要算清楚。宜把钱和承诺说在前面，少用「以后再看」把账留着。',
      官杀:'官杀有分量。你在意事情有没有结果。宜把要求说成一件可以完成的事，少把对方放在被考核的位置上。',
      印:'印有分量。你要先弄懂才安心。宜给彼此一段弄明白的时间，少在对方还没想完时要求立刻表态。'
    };
    var p3 = top ? p3map[top] : '十神没有特别突出的一组。相处宜就事论事，少用一种性格标签把对方定死。';
    if (stars[0] && stars[0].chong) p3 += '配偶星又冲夫妻宫，这一点比性格标签更要紧：先处理拉扯，再谈谁迁就。';
    if (hourUnknown) p3 += '时柱未排，这三条只覆盖已见的柱。';
    return [p1, p2, p3];
  }

  function plain(report){
    var p = report.paras;
    return [].concat(p.pillars, p.strength, p.wuxing, p.gods, p.career, p.yun, p.palace, p.zy, p.years, p.tips).join('\n');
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
