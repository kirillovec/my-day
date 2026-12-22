import { cloudConfigured, cloudSession, cloudSignIn, cloudSignUp, cloudSignInGoogle, cloudSignOut, cloudLoad, cloudSave, cloudSubscribe, cloudCreateSpace, cloudJoinSpace, cloudLoadSpace, cloudSaveSpace, cloudSubscribeSpace, onAuthChange } from "./cloud.js";
const $=id=>document.getElementById(id);
const KEY='my-day-data-v2';
const OVERRIDE_KEY='my-day-override';
const THEME_KEY='my-day-theme';
const LANG_KEY='my-day-lang';
const REGION_KEY='my-day-region';
const HOUR_FMT_KEY='my-day-hour-fmt';
const ALARMS_KEY='my-day-alarms';
const PEOPLE_KEY='my-day-people';
const MAX_EXTRA_MEMBERS=5;

const REGIONS=[
{id:'local',label:{ru:'Местное время устройства',en:'Device local time',zh:'设备本地时间',de:'Gerätezeit',fr:"Heure de l'appareil"}},
{id:'Europe/Moscow',label:{ru:'Москва (UTC+3)',en:'Moscow (UTC+3)',zh:'莫斯科 (UTC+3)',de:'Moskau (UTC+3)',fr:'Moscou (UTC+3)'}},
{id:'Europe/Tallinn',label:{ru:'Таллин (UTC+2/+3)',en:'Tallinn (UTC+2/+3)',zh:'塔林 (UTC+2/+3)',de:'Tallinn (UTC+2/+3)',fr:'Tallinn (UTC+2/+3)'}},
{id:'Europe/Berlin',label:{ru:'Берлин (UTC+1/+2)',en:'Berlin (UTC+1/+2)',zh:'柏林 (UTC+1/+2)',de:'Berlin (UTC+1/+2)',fr:'Berlin (UTC+1/+2)'}},
{id:'Europe/Paris',label:{ru:'Париж (UTC+1/+2)',en:'Paris (UTC+1/+2)',zh:'巴黎 (UTC+1/+2)',de:'Paris (UTC+1/+2)',fr:'Paris (UTC+1/+2)'}},
{id:'Europe/London',label:{ru:'Лондон (UTC+0/+1)',en:'London (UTC+0/+1)',zh:'伦敦 (UTC+0/+1)',de:'London (UTC+0/+1)',fr:'Londres (UTC+0/+1)'}},
{id:'America/New_York',label:{ru:'Нью-Йорк (UTC−5/−4)',en:'New York (UTC−5/−4)',zh:'纽约 (UTC−5/−4)',de:'New York (UTC−5/−4)',fr:'New York (UTC−5/−4)'}},
{id:'America/Los_Angeles',label:{ru:'Лос-Анджелес (UTC−8/−7)',en:'Los Angeles (UTC−8/−7)',zh:'洛杉矶 (UTC−8/−7)',de:'Los Angeles (UTC−8/−7)',fr:'Los Angeles (UTC−8/−7)'}},
{id:'Asia/Shanghai',label:{ru:'Шанхай (UTC+8)',en:'Shanghai (UTC+8)',zh:'上海 (UTC+8)',de:'Shanghai (UTC+8)',fr:'Shanghai (UTC+8)'}},
{id:'Asia/Tokyo',label:{ru:'Токио (UTC+9)',en:'Tokyo (UTC+9)',zh:'东京 (UTC+9)',de:'Tokio (UTC+9)',fr:'Tokyo (UTC+9)'}},
{id:'Asia/Dubai',label:{ru:'Дубай (UTC+4)',en:'Dubai (UTC+4)',zh:'迪拜 (UTC+4)',de:'Dubai (UTC+4)',fr:'Dubaï (UTC+4)'}},
{id:'UTC',label:{ru:'UTC',en:'UTC',zh:'UTC',de:'UTC',fr:'UTC'}}
];

const i18n={
ru:{heroTitle:'Планируй. Действуй.',heroSub:'Твой день под контролем',total:'Всего задач',done:'Выполнено',progress:'Прогресс',tabToday:'Сегодня',tabCalendar:'Календарь',tabFocus:'Фокус',tabGoals:'Цели',tabNotes:'Заметки',tabStats:'Статистика',tasksTitle:'Задачи на сегодня',tasksFor:'Задачи на',add:'Добавить',taskPh:'Добавить задачу...',once:'Один раз',daily:'Каждый день',weekly:'Каждую неделю',noTasks:'На сегодня задач нет. Добавь первую.',noTime:'Без времени',calHint:'Нажмите на дату, чтобы открыть задачи этого дня.',goalsTitle:'Мои цели',goalPh:'Новая цель...',noGoals:'Добавь цель, к которой хочешь прийти.',noDeadline:'Без срока',notesTitle:'Заметки',autosave:'Автосохранение',notesPh:'Идеи, мысли, важные записи...',statsTitle:'Статистика',sTasks:'Задач создано',sDone:'Завершено',sGoals:'Активных целей',statsHint:'Данные хранятся на этом устройстве.',exportBtn:'Экспорт JSON',importBtn:'Импорт JSON',focusTitle:'Pomodoro',work:'Работа',rest:'Отдых',longRest:'Длинный отдых',start:'Старт',pause:'Пауза',reset:'Сброс',work25:'Работа 25',rest5:'Отдых 5',rest15:'Отдых 15',modalTitle:'Настройки',modalDesc:'Язык, дата, команда и время.',labelLang:'Язык',labelDate:'Дата',labelTime:'Время',apply:'Применить',resetDate:'Сбросить',close:'Закрыть',footer:'MY DAY · Ваш день, ваши приоритеты',importFail:'Не удалось импортировать файл',pomoDone:'Pomodoro завершён!',dailyBadge:'каждый день',weeklyBadge:'каждую неделю',tasksShort:'зад.',clockTitle:'Часы',clockDesc:'Регион, время, будильник, секундомер и таймер',toolRegion:'Регион',toolTime:'Время',toolAlarm:'Будильник',toolStopwatch:'Секундомер',toolCountdown:'Таймер',labelRegion:'Регион / часовой пояс',labelHourFormat:'Формат времени',hour24:'24 часа',hour12:'12 часов (AM/PM)',alarmPh:'Название будильника',alarmEmpty:'Будильников пока нет',alarmRing:'Будильник!',cdDone:'Таймер завершён!',slotsLeft:'Свободно мест',noMembers:'Пока только вы',roleOwner:'Владелец',roleMember:'Участник',you:'вы',labelPeople:'Семья / команда (ещё до 5 человек)',copyInvite:'Копировать',regenInvite:'Новый код',joinGroup:'Войти',joinOk:'Вы в группе',joinFull:'Мест больше нет (макс. 5)',joinSelf:'Это ваш код',myNamePh:'Ваше имя',joinPh:'Код приглашения',copied:'Скопировано',locale:'ru-RU'},
en:{heroTitle:'Plan. Act.',heroSub:'Your day under control',total:'Total tasks',done:'Completed',progress:'Progress',tabToday:'Today',tabCalendar:'Calendar',tabFocus:'Focus',tabGoals:'Goals',tabNotes:'Notes',tabStats:'Stats',tasksTitle:'Tasks for today',tasksFor:'Tasks for',add:'Add',taskPh:'Add a task...',once:'Once',daily:'Every day',weekly:'Every week',noTasks:'No tasks for today.',noTime:'No time',calHint:'Tap a date to open tasks.',goalsTitle:'My goals',goalPh:'New goal...',noGoals:'Add a goal.',noDeadline:'No deadline',notesTitle:'Notes',autosave:'Autosave',notesPh:'Ideas, thoughts...',statsTitle:'Statistics',sTasks:'Tasks created',sDone:'Completed',sGoals:'Active goals',statsHint:'Data is stored on this device.',exportBtn:'Export JSON',importBtn:'Import JSON',focusTitle:'Pomodoro',work:'Work',rest:'Break',longRest:'Long break',start:'Start',pause:'Pause',reset:'Reset',work25:'Work 25',rest5:'Break 5',rest15:'Break 15',modalTitle:'Settings',modalDesc:'Language, team and time.',labelLang:'Language',labelDate:'Date',labelTime:'Time',apply:'Apply',resetDate:'Reset',close:'Close',footer:'MY DAY · Your day, your priorities',importFail:'Failed to import file',pomoDone:'Pomodoro finished!',dailyBadge:'daily',weeklyBadge:'weekly',tasksShort:'tasks',clockTitle:'Clock',clockDesc:'Region, time, alarm, stopwatch and countdown',toolRegion:'Region',toolTime:'Time',toolAlarm:'Alarm',toolStopwatch:'Stopwatch',toolCountdown:'Timer',labelRegion:'Region / time zone',labelHourFormat:'Time format',hour24:'24-hour',hour12:'12-hour (AM/PM)',alarmPh:'Alarm name',alarmEmpty:'No alarms yet',alarmRing:'Alarm!',cdDone:'Timer finished!',slotsLeft:'Slots left',noMembers:'Only you so far',roleOwner:'Owner',roleMember:'Member',you:'you',labelPeople:'Family / team (up to 5 more people)',copyInvite:'Copy',regenInvite:'New code',joinGroup:'Join',joinOk:'You joined the group',joinFull:'No slots left (max 5)',joinSelf:'This is your code',myNamePh:'Your name',joinPh:'Invite code',copied:'Copied',locale:'en-US'},
zh:{heroTitle:'计划。行动。',heroSub:'掌控你的一天',total:'全部任务',done:'已完成',progress:'进度',tabToday:'今天',tabCalendar:'日历',tabFocus:'专注',tabGoals:'目标',tabNotes:'笔记',tabStats:'统计',tasksTitle:'今日任务',tasksFor:'任务 ·',add:'添加',taskPh:'添加任务...',once:'一次',daily:'每天',weekly:'每周',noTasks:'今天还没有任务。',noTime:'无时间',calHint:'点击日期查看任务。',goalsTitle:'我的目标',goalPh:'新目标...',noGoals:'添加目标。',noDeadline:'无截止日期',notesTitle:'笔记',autosave:'自动保存',notesPh:'想法、灵感...',statsTitle:'统计',sTasks:'已创建任务',sDone:'已完成',sGoals:'进行中目标',statsHint:'数据保存在本设备。',exportBtn:'导出 JSON',importBtn:'导入 JSON',focusTitle:'番茄钟',work:'工作',rest:'休息',longRest:'长休息',start:'开始',pause:'暂停',reset:'重置',work25:'工作 25',rest5:'休息 5',rest15:'休息 15',modalTitle:'设置',modalDesc:'语言、团队与时间。',labelLang:'语言',labelDate:'日期',labelTime:'时间',apply:'应用',resetDate:'重置',close:'关闭',footer:'MY DAY · 你的一天，你的优先事项',importFail:'无法导入文件',pomoDone:'番茄钟已结束！',dailyBadge:'每天',weeklyBadge:'每周',tasksShort:'项',clockTitle:'时钟',clockDesc:'地区、时间、闹钟、秒表和倒计时',toolRegion:'地区',toolTime:'时间',toolAlarm:'闹钟',toolStopwatch:'秒表',toolCountdown:'倒计时',labelRegion:'地区 / 时区',labelHourFormat:'时间格式',hour24:'24 小时',hour12:'12 小时 (AM/PM)',alarmPh:'闹钟名称',alarmEmpty:'暂无闹钟',alarmRing:'闹钟！',cdDone:'倒计时结束！',slotsLeft:'剩余名额',noMembers:'目前只有你',roleOwner:'所有者',roleMember:'成员',you:'你',labelPeople:'家庭/团队（最多再加 5 人）',copyInvite:'复制',regenInvite:'新代码',joinGroup:'加入',joinOk:'已加入小组',joinFull:'名额已满（最多 5 人）',joinSelf:'这是你的代码',myNamePh:'你的名字',joinPh:'邀请码',copied:'已复制',locale:'zh-CN'},
de:{heroTitle:'Planen. Handeln.',heroSub:'Dein Tag unter Kontrolle',total:'Aufgaben gesamt',done:'Erledigt',progress:'Fortschritt',tabToday:'Heute',tabCalendar:'Kalender',tabFocus:'Fokus',tabGoals:'Ziele',tabNotes:'Notizen',tabStats:'Statistik',tasksTitle:'Aufgaben für heute',tasksFor:'Aufgaben am',add:'Hinzufügen',taskPh:'Aufgabe hinzufügen...',once:'Einmal',daily:'Täglich',weekly:'Wöchentlich',noTasks:'Keine Aufgaben für heute.',noTime:'Ohne Zeit',calHint:'Tippe auf ein Datum.',goalsTitle:'Meine Ziele',goalPh:'Neues Ziel...',noGoals:'Füge ein Ziel hinzu.',noDeadline:'Ohne Frist',notesTitle:'Notizen',autosave:'Autospeichern',notesPh:'Ideen...',statsTitle:'Statistik',sTasks:'Erstellte Aufgaben',sDone:'Erledigt',sGoals:'Aktive Ziele',statsHint:'Daten auf diesem Gerät.',exportBtn:'JSON exportieren',importBtn:'JSON importieren',focusTitle:'Pomodoro',work:'Arbeit',rest:'Pause',longRest:'Lange Pause',start:'Start',pause:'Pause',reset:'Zurücksetzen',work25:'Arbeit 25',rest5:'Pause 5',rest15:'Pause 15',modalTitle:'Einstellungen',modalDesc:'Sprache, Team und Zeit.',labelLang:'Sprache',labelDate:'Datum',labelTime:'Uhrzeit',apply:'Übernehmen',resetDate:'Zurücksetzen',close:'Schließen',footer:'MY DAY · Dein Tag, deine Prioritäten',importFail:'Import fehlgeschlagen',pomoDone:'Pomodoro beendet!',dailyBadge:'täglich',weeklyBadge:'wöchentlich',tasksShort:'Aufg.',clockTitle:'Uhr',clockDesc:'Region, Zeit, Wecker, Stoppuhr und Timer',toolRegion:'Region',toolTime:'Zeit',toolAlarm:'Wecker',toolStopwatch:'Stoppuhr',toolCountdown:'Timer',labelRegion:'Region / Zeitzone',labelHourFormat:'Zeitformat',hour24:'24 Stunden',hour12:'12 Stunden (AM/PM)',alarmPh:'Weckername',alarmEmpty:'Noch keine Wecker',alarmRing:'Wecker!',cdDone:'Timer beendet!',slotsLeft:'Freie Plätze',noMembers:'Bisher nur Sie',roleOwner:'Besitzer',roleMember:'Mitglied',you:'Sie',labelPeople:'Familie / Team (bis zu 5 weitere)',copyInvite:'Kopieren',regenInvite:'Neuer Code',joinGroup:'Beitreten',joinOk:'Beigetreten',joinFull:'Keine Plätze (max. 5)',joinSelf:'Das ist Ihr Code',myNamePh:'Ihr Name',joinPh:'Einladungscode',copied:'Kopiert',locale:'de-DE'},
fr:{heroTitle:'Planifie. Agis.',heroSub:'Ta journée sous contrôle',total:'Tâches totales',done:'Terminées',progress:'Progression',tabToday:"Aujourd'hui",tabCalendar:'Calendrier',tabFocus:'Focus',tabGoals:'Objectifs',tabNotes:'Notes',tabStats:'Stats',tasksTitle:"Tâches d'aujourd'hui",tasksFor:'Tâches du',add:'Ajouter',taskPh:'Ajouter une tâche...',once:'Une fois',daily:'Chaque jour',weekly:'Chaque semaine',noTasks:"Pas de tâches aujourd'hui.",noTime:'Sans heure',calHint:'Touche une date.',goalsTitle:'Mes objectifs',goalPh:'Nouvel objectif...',noGoals:'Ajoute un objectif.',noDeadline:'Sans échéance',notesTitle:'Notes',autosave:'Sauvegarde auto',notesPh:'Idées...',statsTitle:'Statistiques',sTasks:'Tâches créées',sDone:'Terminées',sGoals:'Objectifs actifs',statsHint:'Données sur cet appareil.',exportBtn:'Exporter JSON',importBtn:'Importer JSON',focusTitle:'Pomodoro',work:'Travail',rest:'Pause',longRest:'Longue pause',start:'Démarrer',pause:'Pause',reset:'Réinitialiser',work25:'Travail 25',rest5:'Pause 5',rest15:'Pause 15',modalTitle:'Paramètres',modalDesc:'Langue, équipe et heure.',labelLang:'Langue',labelDate:'Date',labelTime:'Heure',apply:'Appliquer',resetDate:'Réinitialiser',close:'Fermer',footer:'MY DAY · Ta journée, tes priorités',importFail:"Échec de l'import",pomoDone:'Pomodoro terminé !',dailyBadge:'quotidien',weeklyBadge:'hebdo',tasksShort:'tâches',clockTitle:'Horloge',clockDesc:'Région, heure, alarme, chrono et minuteur',toolRegion:'Région',toolTime:'Heure',toolAlarm:'Alarme',toolStopwatch:'Chrono',toolCountdown:'Minuteur',labelRegion:'Région / fuseau',labelHourFormat:'Format horaire',hour24:'24 heures',hour12:'12 heures (AM/PM)',alarmPh:"Nom de l'alarme",alarmEmpty:'Aucune alarme',alarmRing:'Alarme !',cdDone:'Minuteur terminé !',slotsLeft:'Places restantes',noMembers:'Vous seul pour l’instant',roleOwner:'Propriétaire',roleMember:'Membre',you:'vous',labelPeople:'Famille / équipe (jusqu’à 5 de plus)',copyInvite:'Copier',regenInvite:'Nouveau code',joinGroup:'Rejoindre',joinOk:'Vous avez rejoint',joinFull:'Plus de places (max. 5)',joinSelf:'C’est votre code',myNamePh:'Votre nom',joinPh:"Code d'invitation",copied:'Copié',locale:'fr-FR'}
};

let lang=localStorage.getItem(LANG_KEY)||'ru';if(!i18n[lang])lang='ru';let t=i18n[lang];
let region=localStorage.getItem(REGION_KEY)||'local';
let hourFmt=localStorage.getItem(HOUR_FMT_KEY)||'24';
let override=null;try{override=JSON.parse(localStorage.getItem(OVERRIDE_KEY)||'null')}catch{}
let theme=localStorage.getItem(THEME_KEY)||'light';
let alarms=[];try{alarms=JSON.parse(localStorage.getItem(ALARMS_KEY)||'[]')}catch{}
const firedAlarms=new Set();

let people={ownerId:null,inviteCode:null,members:[],myId:null,myName:''};
try{people={...people,...JSON.parse(localStorage.getItem(PEOPLE_KEY)||'{}')}}catch{}
function genInviteCode(){const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='MD';for(let i=0;i<6;i++)s+=c[Math.floor(Math.random()*c.length)];return s}
function savePeople(){localStorage.setItem(PEOPLE_KEY,JSON.stringify(people));if(people.myId===people.ownerId&&people.inviteCode){localStorage.setItem('my-day-space-'+people.inviteCode,JSON.stringify({inviteCode:people.inviteCode,ownerId:people.ownerId,members:people.members}))}renderPeople()}
function ensurePeople(){if(!people.myId)people.myId=crypto.randomUUID();if(!people.ownerId)people.ownerId=people.myId;if(!people.inviteCode)people.inviteCode=genInviteCode();if(!Array.isArray(people.members))people.members=[];if(!people.members.some(m=>m.id===people.myId)){people.members.unshift({id:people.myId,name:people.myName||'Я',role:people.myId===people.ownerId?'owner':'member',joinedAt:Date.now()})}savePeople()}
function extraMemberCount(){return people.members.filter(m=>m.id!==people.ownerId).length}
function freeSlots(){return Math.max(0,MAX_EXTRA_MEMBERS-extraMemberCount())}
function avatarColor(id){const colors=['#6d28d9','#2563eb','#059669','#d97706','#db2777','#0891b2','#7c3aed'];let h=0;for(let i=0;i<id.length;i++)h=(h+id.charCodeAt(i)*17)%colors.length;return colors[h]}
function renderPeople(){const list=$('memberList'),codeEl=$('inviteCodeDisplay'),slotsEl=$('slotsText'),nameInput=$('myNameInput');if(nameInput&&document.activeElement!==nameInput)nameInput.value=people.myName||'';if(codeEl)codeEl.textContent=people.inviteCode||'————';if(slotsEl)slotsEl.textContent=(t.slotsLeft||'Slots')+': '+freeSlots()+' / '+MAX_EXTRA_MEMBERS;if(!list)return;if(!people.members.length){list.innerHTML=`<div class="empty">${t.noMembers||''}</div>`;return}list.innerHTML=people.members.map(m=>{const initial=(m.name||'?').trim().charAt(0).toUpperCase()||'?';const role=m.role==='owner'?(t.roleOwner||'Owner'):(t.roleMember||'Member');const isMe=m.id===people.myId;const canRemove=people.myId===people.ownerId&&m.id!==people.ownerId;return `<div class="member-row"><div class="member-avatar" style="background:${avatarColor(m.id)}">${esc(initial)}</div><div class="member-info"><strong>${esc(m.name||'User')}${isMe?' · '+(t.you||'you'):''}</strong><span>${role}</span></div>${canRemove?`<button class="delete" type="button" data-prem="${m.id}">✕</button>`:''}</div>`}).join('')}

function getNow(){if(override?.date){const[y,m,d]=override.date.split('-').map(Number);const[hh=0,mm=0,ss=0]=(override.time||'00:00:00').split(':').map(Number);return new Date(y,m-1,d,hh,mm,ss)}if(region&&region!=='local'){try{const parts=new Intl.DateTimeFormat('en-US',{timeZone:region,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).formatToParts(new Date());const get=type=>parts.find(p=>p.type===type)?.value;return new Date(+get('year'),+get('month')-1,+get('day'),+get('hour'),+get('minute'),+get('second'))}catch{}}return new Date()}
function localDateISO(date){return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0')}
function today(){return localDateISO(getNow())}
let state={tasks:[],goals:[],notes:''};try{state={...state,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
let month=new Date();let selectedDate=null;
function save(){localStorage.setItem(KEY,JSON.stringify(state));localStorage.setItem(KEY+'-updated',String(Date.now()));render();scheduleCloudSave()}
function saveAlarms(){localStorage.setItem(ALARMS_KEY,JSON.stringify(alarms));renderAlarms()}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&','<':'<','>':'>','"':'"',"'":'&#39;'}[c]))}
function applyTheme(){if(theme==='dark')document.documentElement.setAttribute('data-theme','dark');else document.documentElement.removeAttribute('data-theme');$('themeBtn').textContent=theme==='dark'?'☀️':'🌙';localStorage.setItem(THEME_KEY,theme)}
function fillRegions(){const sel=$('regionSelect');if(!sel)return;sel.innerHTML=REGIONS.map(r=>`<option value="${r.id}">${r.label[lang]||r.label.en}</option>`).join('');sel.value=region}
function applyI18n(){t=i18n[lang]||i18n.ru;document.documentElement.lang=lang==='zh'?'zh-CN':lang;
const set=(sel,val)=>{const el=typeof sel==='string'?document.querySelector(sel):sel;if(el)el.textContent=val};
document.querySelector('.hero h1').textContent=t.heroTitle;document.querySelector('.hero p').textContent=t.heroSub;
const spans=document.querySelectorAll('.stats-row .stat-chip span');if(spans[0])spans[0].textContent=t.total;if(spans[1])spans[1].textContent=t.done;if(spans[2])spans[2].textContent=t.progress;
const tabLabels=[t.tabToday,t.tabCalendar,t.tabFocus,t.tabGoals,t.tabNotes,t.tabStats];document.querySelectorAll('#tabs .tab').forEach((el,i)=>{if(tabLabels[i])el.textContent=tabLabels[i]});
$('taskInput').placeholder=t.taskPh;const rep=$('taskRepeat');if(rep){rep.options[0].text=t.once;rep.options[1].text=t.daily;rep.options[2].text=t.weekly}
document.querySelector('#taskForm button.primary').textContent=t.add;document.querySelector('#goalForm button.primary').textContent=t.add;
$('goalInput').placeholder=t.goalPh;$('notesArea').placeholder=t.notesPh;document.querySelector('#notes .pill').textContent=t.autosave;
document.querySelector('#focus h2').textContent=t.focusTitle;$('pomoStart').textContent=t.start;$('pomoPause').textContent=t.pause;$('pomoReset').textContent=t.reset;
$('pomoWork').textContent=t.work25;$('pomoShort').textContent=t.rest5;$('pomoLong').textContent=t.rest15;
document.querySelector('#goals h2').textContent=t.goalsTitle;document.querySelector('#notes h2').textContent=t.notesTitle;document.querySelector('#stats h2').textContent=t.statsTitle;
document.querySelector('#stats .muted').textContent=t.statsHint;$('exportBtn').textContent=t.exportBtn;$('importBtn').textContent=t.importBtn;
document.querySelector('.footer').textContent=t.footer;document.querySelector('#calendar .muted').textContent=t.calHint;
$('modalTitle').textContent=t.modalTitle;$('modalDesc').textContent=t.modalDesc;$('labelLang').textContent=t.labelLang;$('labelDate').textContent=t.labelDate;$('labelTime').textContent=t.labelTime;
$('applyDateBtn').textContent=t.apply;$('resetDateBtn').textContent=t.resetDate;$('langSelect').value=lang;
const chips=document.querySelectorAll('#stats .stat-chip span');if(chips[0])chips[0].textContent=t.sTasks;if(chips[1])chips[1].textContent=t.sDone;if(chips[2])chips[2].textContent=t.sGoals;
if($('clockToolsTitle'))$('clockToolsTitle').textContent=t.clockTitle;if($('clockToolsDesc'))$('clockToolsDesc').textContent=t.clockDesc;
if($('toolTabRegion'))$('toolTabRegion').textContent=t.toolRegion;if($('toolTabTime'))$('toolTabTime').textContent=t.toolTime;
if($('toolTabAlarm'))$('toolTabAlarm').textContent=t.toolAlarm;if($('toolTabStopwatch'))$('toolTabStopwatch').textContent=t.toolStopwatch;if($('toolTabCountdown'))$('toolTabCountdown').textContent=t.toolCountdown;
if($('labelRegion'))$('labelRegion').textContent=t.labelRegion;if($('labelHourFormat'))$('labelHourFormat').textContent=t.labelHourFormat;
if($('hourFormatSelect')){$('hourFormatSelect').options[0].text=t.hour24;$('hourFormatSelect').options[1].text=t.hour12}
if($('labelOverrideDate2'))$('labelOverrideDate2').textContent=t.labelDate;if($('labelOverrideTime2'))$('labelOverrideTime2').textContent=t.labelTime;
if($('clockApplyDateBtn'))$('clockApplyDateBtn').textContent=t.apply;if($('clockResetDateBtn'))$('clockResetDateBtn').textContent=t.resetDate;if($('clockToolsClose'))$('clockToolsClose').textContent=t.close;
if($('alarmLabel'))$('alarmLabel').placeholder=t.alarmPh;if($('swStart'))$('swStart').textContent=t.start;if($('swPause'))$('swPause').textContent=t.pause;if($('swReset'))$('swReset').textContent=t.reset;
if($('cdStart'))$('cdStart').textContent=t.start;if($('cdPause'))$('cdPause').textContent=t.pause;if($('cdReset'))$('cdReset').textContent=t.reset;
if($('labelPeople'))$('labelPeople').textContent=t.labelPeople;if($('copyInviteBtn'))$('copyInviteBtn').textContent=t.copyInvite;if($('regenInviteBtn'))$('regenInviteBtn').textContent=t.regenInvite;
if($('joinGroupBtn'))$('joinGroupBtn').textContent=t.joinGroup;if($('myNameInput'))$('myNameInput').placeholder=t.myNamePh;if($('joinCodeInput'))$('joinCodeInput').placeholder=t.joinPh;
fillRegions();renderPeople()}

function renderDigitClock(now){const el=$('liveTimeDigits');if(!el)return;const opts={hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:hourFmt==='12'};let str=new Intl.DateTimeFormat(t.locale,opts).format(now);str=str.replace(/\./g,':');const parts=[];for(const ch of str){if(/\d/.test(ch))parts.push(`<span class="digit-box">${ch}</span>`);else if(ch===':'||ch==='：')parts.push('<span class="digit-sep">:</span>');else if(ch.trim())parts.push(`<span class="digit-sep" style="font-size:12px;margin-left:4px">${esc(ch)}</span>`)}el.innerHTML=parts.join('');if($('liveTime'))$('liveTime').textContent=new Intl.DateTimeFormat(t.locale,opts).format(now)}
function updateLiveClock(){try{const now=getNow();const dateEl=$('liveDate');if(dateEl)dateEl.innerHTML='<strong>'+new Intl.DateTimeFormat(t.locale,{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now)+'</strong>';renderDigitClock(now);checkAlarms(now)}catch(e){console.error(e)}}
function checkAlarms(now){const hhmm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');const key=localDateISO(now)+' '+hhmm;alarms.forEach(a=>{if(a.time===hhmm&&!firedAlarms.has(key+a.id)){firedAlarms.add(key+a.id);if('Notification' in window&&Notification.permission==='granted')new Notification('My Day',{body:(a.label||t.alarmRing)+' · '+a.time});else try{alert((a.label||t.alarmRing)+' · '+a.time)}catch{}}})}
async function loadWeather(){try{const pos=await new Promise((res,rej)=>navigator.geolocation.getCurrentPosition(res,rej,{timeout:8000}));const{latitude:lat,longitude:lon}=pos.coords;const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`);const data=await r.json();const temp=Math.round(data.current.temperature_2m);const code=data.current.weather_code;const icon=code===0?'☀️':code<3?'⛅':code<50?'☁️':code<70?'🌧️':code<80?'❄️':'🌫️';const box=$('weatherBox');if(box){box.textContent=`${icon} ${temp}°C`;box.classList.remove('hidden')}}catch{const box=$('weatherBox');if(box)box.classList.add('hidden')}}
function renderCalendar(){const y=month.getFullYear(),m=month.getMonth();const first=(new Date(y,m,1).getDay()+6)%7;const days=new Date(y,m+1,0).getDate();const monthPicker=$('monthPicker'),yearPicker=$('yearPicker');const monthNames=Array.from({length:12},(_,i)=>new Intl.DateTimeFormat(t.locale,{month:'long'}).format(new Date(2020,i,1)));if(monthPicker){monthPicker.innerHTML=monthNames.map((name,i)=>`<option value="${i}">${name}</option>`).join('');monthPicker.value=String(m)}if(yearPicker){const cy=getNow().getFullYear();yearPicker.innerHTML=Array.from({length:21},(_,i)=>cy-10+i).map(year=>`<option value="${year}">${year}</option>`).join('');yearPicker.value=String(y)}const names={ru:['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],en:['Mo','Tu','We','Th','Fr','Sa','Su'],zh:['一','二','三','四','五','六','日'],de:['Mo','Di','Mi','Do','Fr','Sa','So'],fr:['Lu','Ma','Me','Je','Ve','Sa','Di']}[lang]||['Mo','Tu','We','Th','Fr','Sa','Su'];let html=names.map(n=>`<div class="dow">${n}</div>`).join('')+Array(first).fill('<div></div>').join('');const tday=today();for(let i=1;i<=days;i++){const d=String(i).padStart(2,'0');const iso=`${y}-${String(m+1).padStart(2,'0')}-${d}`;const n=state.tasks.filter(task=>task.date===iso).length;html+=`<div class="day ${iso<tday?'past':''} ${iso===tday?'today':''} ${iso===selectedDate?'selected':''}" data-date="${iso}">${i}<small>${n?n+' '+t.tasksShort:''}</small></div>`}$('calendarGrid').innerHTML=html}
function renderAlarms(){const list=$('alarmList');if(!list)return;if(!alarms.length){list.innerHTML=`<div class="empty">${t.alarmEmpty}</div>`;return}list.innerHTML=alarms.map(a=>`<div class="alarm-item"><div><strong>${esc(a.time)}</strong> · ${esc(a.label||t.toolAlarm)}</div><button class="delete" type="button" data-adel="${a.id}">✕</button></div>`).join('')}
function render(){const viewDate=selectedDate||today();const tasks=state.tasks.filter(x=>x.date===viewDate).sort((a,b)=>(a.time||'').localeCompare(b.time||''));const done=state.tasks.filter(task=>task.done).length;const rate=state.tasks.length?Math.round(done/state.tasks.length*100):0;$('totalStat').textContent=state.tasks.length;$('doneStat').textContent=done;$('rateStat').textContent=rate+'%';$('taskCount').textContent=tasks.length;$('tasksTitle').textContent=selectedDate?(t.tasksFor+' '+selectedDate):t.tasksTitle;$('taskList').innerHTML=tasks.length?tasks.map(task=>`<div class="task"><input type="checkbox" data-check="${task.id}" ${task.done?'checked':''}><div class="task-main"><div class="${task.done?'done':''}">${esc(task.title)}${task.repeat?`<span class="badge-repeat">${task.repeat==='daily'?t.dailyBadge:t.weeklyBadge}</span>`:''}</div><div class="meta">${task.time||t.noTime}</div></div><button class="delete" data-del="${task.id}" type="button">✕</button></div>`).join(''):`<div class="empty">${t.noTasks}</div>`;$('goalList').innerHTML=state.goals.length?state.goals.map(g=>`<div class="item"><input type="checkbox" data-goal="${g.id}" ${g.done?'checked':''}><div class="task-main ${g.done?'done':''}">${esc(g.title)}<div class="meta">${g.date||t.noDeadline}</div></div><button class="delete" data-gdel="${g.id}" type="button">✕</button></div>`).join(''):`<div class="empty">${t.noGoals}</div>`;if($('notesArea')&&document.activeElement!==$('notesArea'))$('notesArea').value=state.notes||'';$('sTasks').textContent=state.tasks.length;$('sDone').textContent=done;$('sGoals').textContent=state.goals.filter(g=>!g.done).length;renderCalendar();renderAlarms()}

let pomoTotal=25*60,pomoSeconds=25*60,pomoTimer=null,pomoRunning=false,pomoLabelKey='work';
function updatePomo(){const m=Math.floor(pomoSeconds/60),s=pomoSeconds%60;$('pomoTime').textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;const progress=Math.max(0,Math.min(100,((pomoTotal-pomoSeconds)/pomoTotal)*100));$('pomoRing').style.setProperty('--pomo-progress',progress+'%');$('pomoMode').textContent=t[pomoLabelKey]||t.work}
function startPomo(){if(pomoRunning)return;pomoRunning=true;pomoTimer=setInterval(()=>{if(pomoSeconds<=0){clearInterval(pomoTimer);pomoRunning=false;if('Notification' in window&&Notification.permission==='granted')new Notification('My Day',{body:t.pomoDone});return}pomoSeconds--;updatePomo()},1000)}
function pausePomo(){clearInterval(pomoTimer);pomoRunning=false}
function resetPomo(sec=25*60,labelKey='work'){pausePomo();pomoTotal=sec;pomoSeconds=sec;pomoLabelKey=labelKey;updatePomo()}
let swMs=0,swTimer=null,swRunning=false;
function fmtSw(ms){const m=Math.floor(ms/60000),s=Math.floor((ms%60000)/1000),cs=Math.floor((ms%1000)/10);return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${String(cs).padStart(2,'0')}`}
function updateSw(){if($('stopwatchDisplay'))$('stopwatchDisplay').textContent=fmtSw(swMs)}
function startSw(){if(swRunning)return;swRunning=true;const start=performance.now()-swMs;swTimer=setInterval(()=>{swMs=performance.now()-start;updateSw()},30)}
function pauseSw(){clearInterval(swTimer);swRunning=false}
function resetSw(){pauseSw();swMs=0;updateSw()}
let cdLeft=5*60,cdTimer=null,cdRunning=false;
function fmtCd(sec){const h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s=sec%60;if(h>0)return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`}
function readCdInputs(){const h=Math.max(0,Math.min(23,+($('cdH')?.value||0)));const m=Math.max(0,Math.min(59,+($('cdM')?.value||0)));const s=Math.max(0,Math.min(59,+($('cdS')?.value||0)));return h*3600+m*60+s}
function updateCd(){if($('countdownDisplay'))$('countdownDisplay').textContent=fmtCd(cdLeft)}
function startCd(){if(cdRunning)return;if(cdLeft<=0)cdLeft=readCdInputs();if(cdLeft<=0)return;cdRunning=true;cdTimer=setInterval(()=>{if(cdLeft<=0){clearInterval(cdTimer);cdRunning=false;if('Notification' in window&&Notification.permission==='granted')new Notification('My Day',{body:t.cdDone});else try{alert(t.cdDone)}catch{}return}cdLeft--;updateCd()},1000)}
function pauseCd(){clearInterval(cdTimer);cdRunning=false}
function resetCd(){pauseCd();cdLeft=readCdInputs()||5*60;updateCd()}

function safeOn(id,ev,fn){const el=$(id);if(el)el[ev]=fn}
safeOn('pomoStart','onclick',startPomo);safeOn('pomoPause','onclick',pausePomo);safeOn('pomoReset','onclick',()=>resetPomo(pomoTotal,pomoLabelKey));
safeOn('pomoWork','onclick',()=>resetPomo(25*60,'work'));safeOn('pomoShort','onclick',()=>resetPomo(5*60,'rest'));safeOn('pomoLong','onclick',()=>resetPomo(15*60,'longRest'));
$('tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id===b.dataset.tab));if(b.dataset.tab==='today')selectedDate=null;render()};
$('taskForm').onsubmit=e=>{e.preventDefault();const title=$('taskInput').value.trim();if(!title)return;state.tasks.push({id:crypto.randomUUID(),title,time:$('taskTime').value,date:selectedDate||today(),done:false,repeat:$('taskRepeat').value||''});$('taskInput').value='';$('taskTime').value='';$('taskRepeat').value='';save();$('taskInput').focus()};
$('goalForm').onsubmit=e=>{e.preventDefault();const title=$('goalInput').value.trim();if(!title)return;state.goals.push({id:crypto.randomUUID(),title,date:$('goalDate').value,done:false});$('goalInput').value='';$('goalDate').value='';save()};
document.addEventListener('change',e=>{const d=e.target.dataset;if(d.check){const task=state.tasks.find(x=>x.id===d.check);if(task){task.done=e.target.checked;save()}}if(d.goal){const g=state.goals.find(x=>x.id===d.goal);if(g){g.done=e.target.checked;save()}}});
document.addEventListener('click',e=>{const d=e.target.dataset;if(d.del){state.tasks=state.tasks.filter(x=>x.id!==d.del);save()}if(d.gdel){state.goals=state.goals.filter(x=>x.id!==d.gdel);save()}if(d.adel){alarms=alarms.filter(x=>x.id!==d.adel);saveAlarms()}if(d.prem){if(people.myId===people.ownerId){people.members=people.members.filter(m=>m.id!==d.prem);savePeople()}}const dayEl=e.target.closest('[data-date]');if(dayEl){selectedDate=dayEl.dataset.date;document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.dataset.tab==='today'));document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id==='today'));render()}});
$('notesArea').oninput=e=>{state.notes=e.target.value;localStorage.setItem(KEY,JSON.stringify(state));localStorage.setItem(KEY+'-updated',String(Date.now()));scheduleCloudSave()};
safeOn('prevMonth','onclick',()=>{month.setMonth(month.getMonth()-1);renderCalendar()});safeOn('nextMonth','onclick',()=>{month.setMonth(month.getMonth()+1);renderCalendar()});
safeOn('monthPicker','onchange',e=>{month=new Date(month.getFullYear(),Number(e.target.value),1);renderCalendar()});safeOn('yearPicker','onchange',e=>{month=new Date(Number(e.target.value),month.getMonth(),1);renderCalendar()});
safeOn('themeBtn','onclick',()=>{theme=theme==='dark'?'light':'dark';applyTheme()});
safeOn('notifyBtn','onclick',async()=>{if('Notification' in window)await Notification.requestPermission()});
safeOn('gearBtn','onclick',()=>{const now=getNow();$('overrideDate').value=localDateISO(now);$('overrideTime').value=now.toTimeString().slice(0,8);$('langSelect').value=lang;$('settingsModal').classList.remove('hidden');renderPeople()});
$('settingsModal').onclick=e=>{if(e.target===$('settingsModal'))$('settingsModal').classList.add('hidden')};
safeOn('langSelect','onchange',e=>{lang=e.target.value;localStorage.setItem(LANG_KEY,lang);applyI18n();updateLiveClock();render()});
safeOn('applyDateBtn','onclick',()=>{override={date:$('overrideDate').value,time:$('overrideTime').value||'00:00:00'};localStorage.setItem(OVERRIDE_KEY,JSON.stringify(override));lang=$('langSelect').value;localStorage.setItem(LANG_KEY,lang);$('settingsModal').classList.add('hidden');applyI18n();updateLiveClock();render()});
safeOn('resetDateBtn','onclick',()=>{override=null;localStorage.removeItem(OVERRIDE_KEY);$('settingsModal').classList.add('hidden');updateLiveClock();render()});

function openClockTools(tab='region'){const modal=$('clockToolsModal');if(!modal)return;modal.classList.remove('hidden');document.querySelectorAll('.tools-tab').forEach(x=>x.classList.toggle('active',x.dataset.tool===tab));const map={region:'toolRegion',time:'toolTime',alarm:'toolAlarm',stopwatch:'toolStopwatch',countdown:'toolCountdown'};document.querySelectorAll('.tools-panel').forEach(x=>x.classList.toggle('active',x.id===map[tab]));fillRegions();if($('hourFormatSelect'))$('hourFormatSelect').value=hourFmt;const now=getNow();if($('clockOverrideDate'))$('clockOverrideDate').value=localDateISO(now);if($('clockOverrideTime'))$('clockOverrideTime').value=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0')+':'+String(now.getSeconds()).padStart(2,'0');renderAlarms();updateSw();updateCd()}
safeOn('clockGearBtn','onclick',()=>openClockTools('region'));
safeOn('clockToolsClose','onclick',()=>$('clockToolsModal').classList.add('hidden'));
$('clockToolsModal')&&($('clockToolsModal').onclick=e=>{if(e.target===$('clockToolsModal'))$('clockToolsModal').classList.add('hidden')});
$('toolsTabs')&&($('toolsTabs').onclick=e=>{const b=e.target.closest('[data-tool]');if(b)openClockTools(b.dataset.tool)});
safeOn('regionSelect','onchange',e=>{region=e.target.value;localStorage.setItem(REGION_KEY,region);updateLiveClock()});
safeOn('hourFormatSelect','onchange',e=>{hourFmt=e.target.value;localStorage.setItem(HOUR_FMT_KEY,hourFmt);updateLiveClock()});
safeOn('clockApplyDateBtn','onclick',()=>{override={date:$('clockOverrideDate').value,time:$('clockOverrideTime').value||'00:00:00'};localStorage.setItem(OVERRIDE_KEY,JSON.stringify(override));updateLiveClock();render()});
safeOn('clockResetDateBtn','onclick',()=>{override=null;localStorage.removeItem(OVERRIDE_KEY);updateLiveClock();render()});
safeOn('addAlarmBtn','onclick',()=>{const time=$('alarmTime').value;if(!time)return;alarms.push({id:crypto.randomUUID(),time,label:$('alarmLabel').value.trim()||''});$('alarmLabel').value='';$('alarmTime').value='';saveAlarms()});
safeOn('swStart','onclick',startSw);safeOn('swPause','onclick',pauseSw);safeOn('swReset','onclick',resetSw);
safeOn('cdStart','onclick',startCd);safeOn('cdPause','onclick',pauseCd);safeOn('cdReset','onclick',resetCd);
['cdH','cdM','cdS'].forEach(id=>{const el=$(id);if(el)el.onchange=()=>{if(!cdRunning){cdLeft=readCdInputs();updateCd()}}});

safeOn('saveNameBtn','onclick',()=>{const name=($('myNameInput').value||'').trim()||(t.you||'User');people.myName=name;const me=people.members.find(m=>m.id===people.myId);if(me)me.name=name;else people.members.unshift({id:people.myId,name,role:people.myId===people.ownerId?'owner':'member',joinedAt:Date.now()});savePeople()});
safeOn('copyInviteBtn','onclick',async()=>{try{await navigator.clipboard.writeText(people.inviteCode);$('copyInviteBtn').textContent=t.copied||'Copied';setTimeout(()=>{if($('copyInviteBtn'))$('copyInviteBtn').textContent=t.copyInvite||'Copy'},1500)}catch{prompt('Invite',people.inviteCode)}});
safeOn('regenInviteBtn','onclick',()=>{if(people.myId!==people.ownerId)return;people.inviteCode=genInviteCode();savePeople()});
safeOn('joinGroupBtn','onclick',()=>{const code=($('joinCodeInput').value||'').trim().toUpperCase();if(!code)return;if(code===people.inviteCode){alert(t.joinSelf||'Your code');return}const spaceKey='my-day-space-'+code;let space=null;try{space=JSON.parse(localStorage.getItem(spaceKey)||'null')}catch{}if(!space)space={inviteCode:code,ownerId:'remote-owner',members:[]};if(!space.ownerId)space.ownerId='remote-owner';const extras=space.members.filter(m=>m.id!==space.ownerId).length;if(extras>=MAX_EXTRA_MEMBERS&&!space.members.some(m=>m.id===people.myId)){alert(t.joinFull||'Full');return}people.inviteCode=code;people.ownerId=space.ownerId;if(!space.members.some(m=>m.id===people.myId))space.members.push({id:people.myId,name:people.myName||'User',role:'member',joinedAt:Date.now()});people.members=space.members.slice();localStorage.setItem(spaceKey,JSON.stringify(space));savePeople();$('joinCodeInput').value='';alert(t.joinOk||'Joined')});

safeOn('exportBtn','onclick',()=>{const a=document.createElement('a');const u=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));a.href=u;a.download='my-day-backup.json';a.click();URL.revokeObjectURL(u)});
safeOn('importBtn','onclick',()=>$('importFile').click());
safeOn('importFile','onchange',async e=>{try{const x=JSON.parse(await e.target.files[0].text());if(!Array.isArray(x.tasks))throw new Error('bad');state={tasks:x.tasks||[],goals:x.goals||[],notes:x.notes||''};save()}catch{alert(t.importFail)}});

(function ensureRecurring(){const todayStr=today();state.tasks.filter(task=>task.repeat&&task.date<todayStr).forEach(task=>{const exists=state.tasks.some(x=>x.title===task.title&&x.date===todayStr&&x.repeat===task.repeat);if(!exists){const sameWeekday=new Date(task.date+'T12:00:00').getDay()===new Date(todayStr+'T12:00:00').getDay();if(task.repeat==='daily'||(task.repeat==='weekly'&&sameWeekday)){state.tasks.push({...task,id:crypto.randomUUID(),date:todayStr,done:false})}}})})();


let authSession=null,cloudChannelCleanup=null,cloudSaveTimer=null,cloudApplyingRemote=false,cloudInitialised=false,activeSpaceId=null,activeSpaceCode='';
function authMessage(message,isError=false){const el=$('authStatus');if(el){el.textContent=message;el.style.color=isError?'#b91c1c':''}}
function renderAuth(){
 const signed=!!authSession;
 $('authSignedOut')?.classList.toggle('hidden',signed);
 $('authSignedIn')?.classList.toggle('hidden',!signed);
 if($('authUser'))$('authUser').textContent=authSession?.user?.email||authSession?.user?.user_metadata?.name||'Аккаунт';
 if($('authStatus')&&!signed)authMessage(cloudConfigured()?'Войдите, чтобы включить облачное хранение.':'Не заданы параметры Supabase.',!cloudConfigured());
}
function scheduleCloudSave(){
 if(!authSession||!cloudInitialised||cloudApplyingRemote)return;
 clearTimeout(cloudSaveTimer);
 cloudSaveTimer=setTimeout(async()=>{try{if(activeSpaceId)await cloudSaveSpace(activeSpaceId,state);else await cloudSave(authSession,state);authMessage((activeSpaceId?'Общее пространство синхронизировано':'Синхронизировано')+' · '+new Date().toLocaleTimeString())}catch(e){authMessage('Ошибка синхронизации: '+(e.message||e),true)}},900);
}
async function applyCloudPayload(payload){
 if(!payload||typeof payload!=='object')return;
 cloudApplyingRemote=true;
 state={tasks:Array.isArray(payload.tasks)?payload.tasks:[],goals:Array.isArray(payload.goals)?payload.goals:[],notes:typeof payload.notes==='string'?payload.notes:''};
 localStorage.setItem(KEY,JSON.stringify(state));localStorage.setItem(KEY+'-updated',String(Date.now()));render();
 cloudApplyingRemote=false;
}
async function activateCloudSession(session){
 authSession=session;cloudInitialised=false;renderAuth();
 if(cloudChannelCleanup){cloudChannelCleanup();cloudChannelCleanup=null}
 if(!session){cloudInitialised=false;authMessage('Вы вышли из аккаунта. Локальные данные сохранены на этом устройстве.');return}
 authMessage('Подключение к облаку…');
 try{
  const remote=await cloudLoad(session);
  const localRaw=localStorage.getItem(KEY);const localHasData=!!localRaw&&(()=>{try{const x=JSON.parse(localRaw);return (x.tasks?.length||x.goals?.length||x.notes)}catch{return false}})();
  const remoteHasData=!!remote?.payload&&(remote.payload.tasks?.length||remote.payload.goals?.length||remote.payload.notes);
  if(remoteHasData&&localHasData){
    const chooseCloud=confirm('В облаке уже есть данные. Нажмите ОК, чтобы загрузить их на это устройство. Нажмите Отмена, чтобы сохранить текущие данные устройства в облако.');
    if(chooseCloud)await applyCloudPayload(remote.payload);
    else await cloudSave(session,state);
  }else if(remoteHasData){await applyCloudPayload(remote.payload)}
  else if(localHasData){await cloudSave(session,state)}
  else {await cloudSave(session,state)}
  cloudInitialised=true;
  cloudChannelCleanup=await cloudSubscribe(session,async event=>{
    if(!cloudInitialised||cloudApplyingRemote||!event?.new?.payload)return;
    if(JSON.stringify(event.new.payload)===JSON.stringify(state))return;
    const remoteTime=Date.parse(event.new.updated_at||'')||0;
    const localTime=Number(localStorage.getItem(KEY+'-updated')||0);
    if(remoteTime>localTime){
      const accept=confirm('Обнаружены изменения с другого устройства. Загрузить их сейчас?');
      if(accept)await applyCloudPayload(event.new.payload);
    }
  });
  authMessage('Облако подключено · '+(session.user.email||'Google аккаунт'));
 }catch(e){authMessage('Не удалось подключить облако: '+(e.message||e),true)}
}
async function initCloudAuth(){
 renderAuth();
 if(!cloudConfigured()){authMessage('Supabase не настроен: проверьте URL и publishable key.',true);return}
 try{const session=await cloudSession();await activateCloudSession(session)}catch(e){authMessage('Ошибка Supabase: '+(e.message||e),true)}
 onAuthChange((session,error)=>{if(error){authMessage('Ошибка авторизации: '+(error.message||error),true);return}if(session?.user?.id!==authSession?.user?.id)activateCloudSession(session)});
}
safeOn('emailLoginBtn','onclick',async()=>{try{authMessage('Вход…');await cloudSignIn($('authEmail').value.trim(),$('authPassword').value)}catch(e){authMessage(e.message||String(e),true)}});
safeOn('emailRegisterBtn','onclick',async()=>{try{authMessage('Создание аккаунта…');const session=await cloudSignUp($('authEmail').value.trim(),$('authPassword').value);if(!session)authMessage('Проверьте почту и подтвердите регистрацию, затем войдите.')}catch(e){authMessage(e.message||String(e),true)}});
safeOn('googleLoginBtn','onclick',async()=>{try{authMessage('Переход к Google…');await cloudSignInGoogle()}catch(e){authMessage(e.message||String(e),true)}});
safeOn('logoutBtn','onclick',async()=>{try{await cloudSignOut();await activateCloudSession(null)}catch(e){authMessage(e.message||String(e),true)}});
safeOn('cloudUploadBtn','onclick',async()=>{try{if(!authSession)throw new Error('Сначала войдите');await cloudSave(authSession,state);authMessage('Данные устройства отправлены в облако.')}catch(e){authMessage(e.message||String(e),true)}});
safeOn('cloudDownloadBtn','onclick',async()=>{try{if(!authSession)throw new Error('Сначала войдите');if(!confirm('Заменить текущие данные данными из облака?'))return;const remote=await cloudLoad(authSession);if(remote)await applyCloudPayload(remote.payload);authMessage(remote?'Данные загружены из облака.':'В облаке пока нет сохранённых данных.')}catch(e){authMessage(e.message||String(e),true)}});
safeOn('createSpaceBtn','onclick',async()=>{try{if(!authSession)throw new Error('Сначала войдите');const space=await cloudCreateSpace();if(!space?.space_id)throw new Error('Не удалось создать пространство');if(cloudChannelCleanup)cloudChannelCleanup();activeSpaceId=space.space_id;activeSpaceCode=space.invite_code;$('activeSpaceLabel').textContent='Общее пространство · '+activeSpaceCode;$('spaceInviteCode').textContent=activeSpaceCode;await cloudSaveSpace(activeSpaceId,state);cloudChannelCleanup=await cloudSubscribeSpace(activeSpaceId,event=>{if(!event?.new?.payload||JSON.stringify(event.new.payload)===JSON.stringify(state))return;if(confirm('Участник изменил общее пространство. Загрузить его изменения?'))applyCloudPayload(event.new.payload)});authMessage('Общее пространство создано. Передайте код второму участнику.')}catch(e){authMessage(e.message||String(e),true)}});
safeOn('joinSpaceBtn','onclick',async()=>{try{if(!authSession)throw new Error('Сначала войдите');const code=$('spaceCodeInput').value.trim().toUpperCase();if(!code)throw new Error('Введите код приглашения');const space=await cloudJoinSpace(code);if(!space?.space_id)throw new Error('Не удалось присоединиться');if(cloudChannelCleanup)cloudChannelCleanup();activeSpaceId=space.space_id;activeSpaceCode=space.invite_code;$('activeSpaceLabel').textContent='Общее пространство · '+activeSpaceCode;$('spaceInviteCode').textContent=activeSpaceCode;const remote=await cloudLoadSpace(activeSpaceId);if(remote?.payload&&confirm('Загрузить общие данные и заменить текущие данные на этом устройстве?'))await applyCloudPayload(remote.payload);else await cloudSaveSpace(activeSpaceId,state);cloudChannelCleanup=await cloudSubscribeSpace(activeSpaceId,event=>{if(!event?.new?.payload||JSON.stringify(event.new.payload)===JSON.stringify(state))return;if(confirm('Участник изменил общее пространство. Загрузить его изменения?'))applyCloudPayload(event.new.payload)});authMessage('Вы подключены к общему пространству.')}catch(e){authMessage(e.message||String(e),true)}});
safeOn('leaveSpaceBtn','onclick',()=>{if(cloudChannelCleanup){cloudChannelCleanup();cloudChannelCleanup=null}activeSpaceId=null;activeSpaceCode='';$('activeSpaceLabel').textContent='Личное пространство';authMessage('Вы вернулись к личной синхронизации.')});

try{ensurePeople();applyTheme();applyI18n();updateLiveClock();setInterval(updateLiveClock,1000);loadWeather();updatePomo();updateSw();updateCd();render();initCloudAuth()}catch(e){console.error('init',e)}
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
