/* Taurewild localization presentation layer. Original game-state strings stay English. */
(() => {
  'use strict';
  const labels={en:'English',fr:'Français',es:'Español',de:'Deutsch',it:'Italiano'};
  const key='taurewild.language.9128';
  const tables=window.TWLanguageData9128=window.TWLanguageData9128||{};
  const loading=new Map();
  function load(key){
    if(key==='en'||tables[key])return Promise.resolve(true);
    if(loading.has(key))return loading.get(key);
    const job=new Promise(resolve=>{
      const script=document.createElement('script');script.src='startup826/localization9133-'+key+'.js';script.async=true;
      let complete=false;
      const finish=ok=>{if(complete)return;complete=true;clearTimeout(timer);script.onload=script.onerror=null;resolve(ok)};
      const timer=setTimeout(()=>finish(false),8000);
      script.onload=()=>finish(!!tables[key]);script.onerror=()=>finish(false);document.head.append(script);
    }).finally(()=>loading.delete(key));loading.set(key,job);return job;
  }
  const protectedNames=new Set(window.TWLanguageProtected9128||[]);
  let saved='';try{saved=localStorage.getItem(key)||''}catch(_){}
  let language='en';
  const first=!Object.prototype.hasOwnProperty.call(labels,saved);
  let startupSettled9146=false,resolveStartup9146;
  const startup9146=new Promise(resolve=>{resolveStartup9146=resolve});
  function finishStartup9146(){if(!startupSettled9146){startupSettled9146=true;resolveStartup9146(language)}}

  let root,chooserButtons=[],selected=0,open=false,canCancel=false,previousFocus=null;
  const cache=new Map(),records=new WeakMap(),ancestors=new WeakSet(),attrs=new WeakMap();
  const content=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
  const originalGet=content.get,originalSet=content.set;
  const denied='script,style,noscript,textarea,select[data-no-translate],#tvNameValue,.tvNameValue,.typewriter916,#welcomeWritten923,#welcomeUnwritten923,#twLang9128,[data-no-translate],svg';
  const manual={
    en:{},fr:{'New Game':'Nouvelle partie','NEW GAME':'NOUVELLE PARTIE','Continue':'Continuer','CONTINUE':'CONTINUER','Options':'Options','Settings':'Paramètres','Language':'Langue','Back':'Retour','BACK':'RETOUR','Taureling':'Taureling','Taurelings':'Taurelings','Prismatic':'Prismatic','Fight':'Combattre','Battle':'Combat','Run':'Fuir','Capture':'Capturer','Party':'Équipe','Bag':'Sac','Item':'Objet','Items':'Objets','Close':'Fermer','Quests':'Quêtes','Multiplayer':'Multijoueur','Victory':'Victoire','Defeat':'Défaite','Music: on':'Musique : activée','Music: off':'Musique : désactivée','On':'Activé','Off':'Désactivé','Sound effects':'Effets sonores','Music':'Musique','Save':'Sauvegarder','Load':'Charger','Save game':'Sauvegarder la partie','CreatureDex':'CreatureDex','Map':'Carte','HP':'PV','XP':'EXP','Lv.':'Niv.','Level':'Niveau','Level-up moves:':'Attaques apprises par niveau :','Clear':'Dégagé','Male':'Masculin','Female':'Féminin','Flame':'Flamme','Nature':'Nature','Water':'Eau','Stone':'Pierre','Air':'Air','Storm':'Tempête','Shadow':'Ombre','Bug':'Insecte','Neutral':'Neutre','Frost':'Givre','Venom':'Venin','Arcane':'Arcane','Metal':'Métal','Celestial':'Céleste','Rift':'Rift','SUPER EFFECTIVE':'TRÈS EFFICACE','NOT VERY EFFECTIVE':'PEU EFFICACE'},
    es:{'New Game':'Nueva partida','NEW GAME':'NUEVA PARTIDA','Continue':'Continuar','CONTINUE':'CONTINUAR','Options':'Opciones','Settings':'Ajustes','Language':'Idioma','Back':'Volver','BACK':'VOLVER','Taureling':'Taureling','Taurelings':'Taurelings','Prismatic':'Prismatic','Fight':'Luchar','Battle':'Combate','Run':'Huir','Capture':'Capturar','Party':'Equipo','Bag':'Mochila','Item':'Objeto','Items':'Objetos','Close':'Cerrar','Quests':'Misiones','Multiplayer':'Multijugador','Victory':'Victoria','Defeat':'Derrota','Music: on':'Música: activada','Music: off':'Música: desactivada','On':'Activado','Off':'Desactivado','Sound effects':'Efectos sonoros','Music':'Música','Save':'Guardar','Load':'Cargar','Save game':'Guardar partida','CreatureDex':'CreatureDex','Map':'Mapa','HP':'PS','XP':'EXP','Lv.':'Nv.','Level':'Nivel','Level-up moves:':'Ataques por nivel:','Clear':'Despejado','Male':'Masculino','Female':'Femenino','Flame':'Llama','Nature':'Naturaleza','Water':'Agua','Stone':'Piedra','Air':'Aire','Storm':'Tormenta','Shadow':'Sombra','Bug':'Insecto','Neutral':'Neutral','Frost':'Escarcha','Venom':'Veneno','Arcane':'Arcano','Metal':'Metal','Celestial':'Celestial','Rift':'Rift','SUPER EFFECTIVE':'MUY EFICAZ','NOT VERY EFFECTIVE':'POCO EFICAZ'},
    de:{'New Game':'Neues Spiel','NEW GAME':'NEUES SPIEL','Continue':'Fortsetzen','CONTINUE':'FORTSETZEN','Options':'Optionen','Settings':'Einstellungen','Language':'Sprache','Back':'Zurück','BACK':'ZURÜCK','Taureling':'Taureling','Taurelings':'Taurelings','Prismatic':'Prismatic','Fight':'Kämpfen','Battle':'Kampf','Run':'Fliehen','Capture':'Fangen','Party':'Team','Bag':'Tasche','Item':'Gegenstand','Items':'Gegenstände','Close':'Schließen','Quests':'Aufträge','Multiplayer':'Mehrspieler','Victory':'Sieg','Defeat':'Niederlage','Music: on':'Musik: an','Music: off':'Musik: aus','On':'An','Off':'Aus','Sound effects':'Soundeffekte','Music':'Musik','Save':'Speichern','Load':'Laden','Save game':'Spiel speichern','CreatureDex':'CreatureDex','Map':'Karte','HP':'KP','XP':'EP','Lv.':'Lv.','Level':'Stufe','Level-up moves:':'Attacken nach Stufe:','Clear':'Klar','Male':'Männlich','Female':'Weiblich','Flame':'Flamme','Nature':'Natur','Water':'Wasser','Stone':'Stein','Air':'Luft','Storm':'Sturm','Shadow':'Schatten','Bug':'Käfer','Neutral':'Neutral','Frost':'Frost','Venom':'Gift','Arcane':'Arkan','Metal':'Metall','Celestial':'Himmlisch','Rift':'Rift','SUPER EFFECTIVE':'SEHR EFFEKTIV','NOT VERY EFFECTIVE':'WENIG EFFEKTIV'},
    it:{'New Game':'Nuova partita','NEW GAME':'NUOVA PARTITA','Continue':'Continua','CONTINUE':'CONTINUA','Options':'Opzioni','Settings':'Impostazioni','Language':'Lingua','Back':'Indietro','BACK':'INDIETRO','Taureling':'Taureling','Taurelings':'Taurelings','Prismatic':'Prismatic','Fight':'Combatti','Battle':'Battaglia','Run':'Fuggi','Capture':'Cattura','Party':'Squadra','Bag':'Borsa','Item':'Oggetto','Items':'Oggetti','Close':'Chiudi','Quests':'Missioni','Multiplayer':'Multigiocatore','Victory':'Vittoria','Defeat':'Sconfitta','Music: on':'Musica: attiva','Music: off':'Musica: disattiva','On':'Attivo','Off':'Disattivo','Sound effects':'Effetti sonori','Music':'Musica','Save':'Salva','Load':'Carica','Save game':'Salva partita','CreatureDex':'CreatureDex','Map':'Mappa','HP':'PS','XP':'ESP','Lv.':'Liv.','Level':'Livello','Level-up moves:':'Mosse per livello:','Clear':'Sereno','Male':'Maschile','Female':'Femminile','Flame':'Fiamma','Nature':'Natura','Water':'Acqua','Stone':'Pietra','Air':'Aria','Storm':'Tempesta','Shadow':'Ombra','Bug':'Insetto','Neutral':'Neutro','Frost':'Gelo','Venom':'Veleno','Arcane':'Arcano','Metal':'Metallo','Celestial':'Celestiale','Rift':'Rift','SUPER EFFECTIVE':'SUPER EFFICACE','NOT VERY EFFECTIVE':'POCO EFFICACE'}
  };
  const settingsWords={
    fr:{'Overworld quality':'Qualité du monde','Battle quality':'Qualité des combats','Battle effects':'Effets de combat','Sound effects':'Effets sonores','SFX':'Sons','Auto':'Auto','Auto (adaptive)':'Auto (adaptative)','Reduced':'Réduits','Performance':'Performance','Full':'Complets','On':'Activés','Off':'Désactivés','on':'activé','off':'désactivé','Skip welcome':'Passer l’introduction','Reveal text':'Afficher le texte','Enable soundtrack':'Activer la musique','Soundtrack enabled':'Musique activée','FIELD BRIEFING':'BRIEFING DE TERRAIN','Field researcher':'Chercheuse de terrain','BATTLE EFFECTS':'EFFETS DE COMBAT','BATTLE RESULTS':'RÉSULTATS DU COMBAT','saveSlots':'$1 / 3 emplacements utilisés'},
    es:{'Overworld quality':'Calidad del mundo','Battle quality':'Calidad de combate','Battle effects':'Efectos de combate','Sound effects':'Efectos sonoros','SFX':'Sonidos','Auto':'Auto','Auto (adaptive)':'Auto (adaptativa)','Reduced':'Reducidos','Performance':'Rendimiento','Full':'Completos','On':'Activados','Off':'Desactivados','on':'activado','off':'desactivado','Skip welcome':'Saltar la introducción','Reveal text':'Mostrar texto','Enable soundtrack':'Activar la música','Soundtrack enabled':'Música activada','FIELD BRIEFING':'INFORME DE CAMPO','Field researcher':'Investigadora de campo','BATTLE EFFECTS':'EFECTOS DE COMBATE','BATTLE RESULTS':'RESULTADOS DEL COMBATE','saveSlots':'$1 / 3 ranuras utilizadas'},
    de:{'Overworld quality':'Weltgrafik','Battle quality':'Kampfgrafik','Battle effects':'Kampfeffekte','Sound effects':'Soundeffekte','SFX':'Sounds','Auto':'Auto','Auto (adaptive)':'Auto (adaptiv)','Reduced':'Reduziert','Performance':'Leistung','Full':'Vollständig','On':'An','Off':'Aus','on':'an','off':'aus','Skip welcome':'Einführung überspringen','Reveal text':'Text anzeigen','Enable soundtrack':'Musik einschalten','Soundtrack enabled':'Musik eingeschaltet','FIELD BRIEFING':'FELDEINWEISUNG','Field researcher':'Feldforscherin','BATTLE EFFECTS':'KAMPFEFFEKTE','BATTLE RESULTS':'KAMPFERGEBNISSE','saveSlots':'$1 / 3 Speicherplätze belegt'},
    it:{'Overworld quality':'Qualità del mondo','Battle quality':'Qualità delle battaglie','Battle effects':'Effetti di battaglia','Sound effects':'Effetti sonori','SFX':'Suoni','Auto':'Auto','Auto (adaptive)':'Auto (adattiva)','Reduced':'Ridotti','Performance':'Prestazioni','Full':'Completi','On':'Attivi','Off':'Disattivi','on':'attivo','off':'disattivo','Skip welcome':'Salta l’introduzione','Reveal text':'Mostra il testo','Enable soundtrack':'Attiva la musica','Soundtrack enabled':'Musica attivata','FIELD BRIEFING':'BRIEFING SUL CAMPO','Field researcher':'Ricercatrice sul campo','BATTLE EFFECTS':'EFFETTI DI BATTAGLIA','BATTLE RESULTS':'RISULTATI DELLA BATTAGLIA','saveSlots':'$1 / 3 slot utilizzati'}
  };
  // The heat relay now summons a non-combustible volcanic stone span.
  const emberBasalt9162={
    fr:{'The receiver will raise the basalt bridge when all three relays are aligned.':'Le récepteur fera surgir le pont de basalte lorsque les trois relais seront alignés.','The receiver ignites. A basalt bridge rises from the lava.':'Le récepteur s’illumine. Un pont de basalte surgit de la lave.'},
    es:{'The receiver will raise the basalt bridge when all three relays are aligned.':'El receptor elevará el puente de basalto cuando los tres relés estén alineados.','The receiver ignites. A basalt bridge rises from the lava.':'El receptor se enciende. Un puente de basalto emerge de la lava.'},
    de:{'The receiver will raise the basalt bridge when all three relays are aligned.':'Der Empfänger hebt die Basaltbrücke an, wenn alle drei Relais ausgerichtet sind.','The receiver ignites. A basalt bridge rises from the lava.':'Der Empfänger leuchtet auf. Eine Basaltbrücke erhebt sich aus der Lava.'},
    it:{'The receiver will raise the basalt bridge when all three relays are aligned.':'Il ricevitore solleverà il ponte di basalto quando tutti e tre i relè saranno allineati.','The receiver ignites. A basalt bridge rises from the lava.':'Il ricevitore si illumina. Un ponte di basalto emerge dalla lava.'}
  };
  const lookup=s=>emberBasalt9162[language]?.[s]??settingsWords[language]?.[s]??manual[language]?.[s]??tables[language]?.[s];
  const matches=(x)=>protectedNames.has(x)||protectedNames.has(x[0]?.toUpperCase()+x.slice(1));
  function translate(value){
    if(language==='en'||typeof value!=='string'||value.length<2)return value;
    if(cache.has(value))return cache.get(value);
    const raw=value,s=raw.trim(); let result=raw;
    if(!s||!/[a-zA-Z]{2}/.test(s)||matches(s))return raw;
    let found=lookup(s);
    const polished={
      fr:{'⚔ Fight':'⚔ Combattre','◇ Taureling':'◇ Taureling','▣ Items':'▣ Objets','↩ Run':'↩ Fuir','CURRENT LOCATION':'POSITION ACTUELLE','ROUTE INFORMATION':'ITINÉRAIRE','Female adventurer':'Aventurière','Male adventurer':'Aventurier','Music: on':'Musique : activée','Music: off':'Musique : désactivée'},
      es:{'⚔ Fight':'⚔ Luchar','◇ Taureling':'◇ Taureling','▣ Items':'▣ Objetos','↩ Run':'↩ Huir','CURRENT LOCATION':'UBICACIÓN ACTUAL','ROUTE INFORMATION':'INFORMACIÓN DE LA RUTA','Female adventurer':'Aventurera','Male adventurer':'Aventurero','Music: on':'Música: activada','Music: off':'Música: desactivada'},
      de:{'⚔ Fight':'⚔ Kämpfen','◇ Taureling':'◇ Taureling','▣ Items':'▣ Gegenstände','↩ Run':'↩ Fliehen','CURRENT LOCATION':'AKTUELLER STANDORT','ROUTE INFORMATION':'WEGBESCHREIBUNG','Female adventurer':'Abenteurerin','Male adventurer':'Abenteurer','Music: on':'Musik: an','Music: off':'Musik: aus'},
      it:{'⚔ Fight':'⚔ Combatti','◇ Taureling':'◇ Taureling','▣ Items':'▣ Oggetti','↩ Run':'↩ Fuggi','CURRENT LOCATION':'POSIZIONE ATTUALE','ROUTE INFORMATION':'INDICAZIONI','Female adventurer':'Avventuriera','Male adventurer':'Avventuriero','Music: on':'Musica: attiva','Music: off':'Musica: disattiva'}
    }[language];
    if(polished[s])found=polished[s];
    const sw=settingsWords[language];
    let slot=s.match(/^(\d+)\s*\/\s*3 save slots used$/i);if(slot)found=sw.saveSlots.replace('$1',slot[1]);
    let setting=s.match(/^(Overworld quality|Battle quality|Battle effects|Sound effects|Music|SFX):\s*(.+)$/i);
    if(setting&&!polished[s]){const k=Object.keys(sw).find(k=>k.toLowerCase()===setting[1].toLowerCase())||setting[1],v=setting[2];found=(lookup(k)||k)+': '+(lookup(v)||v)}
    let music=s.match(/^(♪\s*)(Enable soundtrack|Soundtrack enabled)$/i);if(music)found=music[1]+(lookup(music[2])||music[2]);
    if(!found){
      const variants={
        fr:{wild:'Un Taureling sauvage, $1, apparaît !$2',guardian:'Le gardien ancestral $1 apparaît !$2',used:'$1 utilise $2$3',challenge:'$1 te défie !$2',caught:'$1 a été capturé !$2',victory:'Victoire contre $1 !$2',fainted:'$1 est K.-O. !$2',recover:'$1 a récupéré.$2',welcome:'Bienvenue à New Taured, $1. Je suis Alison, chercheuse ici à Tidewake. Dans tout New Taured, les habitants voyagent aux côtés de remarquables êtres élémentaires appelés Taurelings. Chaque expédition commence par un lien.'},
        es:{wild:'¡Ha aparecido un Taureling salvaje, $1!$2',guardian:'¡Ha aparecido el guardián ancestral $1!$2',used:'¡$1 usó $2$3',challenge:'¡$1 te desafía!$2',caught:'¡Has capturado a $1!$2',victory:'¡Victoria contra $1!$2',fainted:'¡$1 se ha debilitado!$2',recover:'$1 se ha recuperado.$2',welcome:'Te damos la bienvenida a New Taured, $1. Soy Alison, investigadora de Tidewake. Por todo New Taured, la gente viaja junto a extraordinarios seres elementales conocidos como Taurelings. Toda expedición comienza con un vínculo.'},
        de:{wild:'Ein wilder Taureling, $1, erscheint!$2',guardian:'Der uralte Wächter $1 erscheint!$2',used:'$1 setzt $2 ein$3',challenge:'$1 fordert dich heraus!$2',caught:'$1 wurde gefangen!$2',victory:'Sieg über $1!$2',fainted:'$1 ist kampfunfähig!$2',recover:'$1 hat sich erholt.$2',welcome:'Willkommen in New Taured, $1. Ich bin Alison, eine Forscherin hier in Tidewake. Überall in New Taured reisen die Menschen gemeinsam mit bemerkenswerten Elementarwesen, den Taurelings. Jede Expedition beginnt mit einer Verbindung.'},
        it:{wild:'È apparso un Taureling selvatico, $1!$2',guardian:'È apparso l’antico guardiano $1!$2',used:'$1 usa $2$3',challenge:'$1 ti sfida!$2',caught:'Hai catturato $1!$2',victory:'Vittoria contro $1!$2',fainted:'$1 è esausto!$2',recover:'$1 si è ripreso.$2',welcome:'Benvenuto a New Taured, $1. Sono Alison, una ricercatrice qui a Tidewake. In tutta New Taured, gli abitanti viaggiano accanto a straordinari esseri elementali chiamati Taurelings. Ogni spedizione inizia con un legame.'}
      }[language];
      const patterns=[['wild',/^A wild (.+?) appeared!([\s\S]*)$/],['guardian',/^The ancient guardian (.+?) appeared!([\s\S]*)$/],['used',/^([^.!?]{1,65}) used (.+?)([!.](?:.*)?)$/],['challenge',/^(.{1,65}?) challenges you!([\s\S]*)$/],['caught',/^Captured (.+?)!([\s\S]*)$/],['victory',/^Victory over (.+?)!([\s\S]*)$/],['fainted',/^(.{1,65}?) fainted!([\s\S]*)$/],['recover',/^(.{1,65}?) recovered\.([\s\S]*)$/],['welcome',/^Welcome to New Taured, (.+?)\. I’m Alison,[\s\S]*$/]];
      for(const [k,re] of patterns){const m=s.match(re);if(m){found=variants[k].replace(/\$(\d)/g,(_,idx)=>{let val=m[Number(idx)]||'';return Number(idx)===1?val:translate(val)});break}}
    }
    if(!found && s===s.toUpperCase()){
      const title=s.toLowerCase().replace(/^./,x=>x.toUpperCase());
      const cap=lookup(title);if(cap)found=cap.toLocaleUpperCase(language);
    }
    if(!found){
      // Dynamic displays use stable English segments and delimiters; preserve numbers and names.
      const parts=s.split(/(\s+[·•|]\s+|\s+\/\s+|\s+—\s+|\n+)/);
      if(parts.length>1)found=parts.map((p,i)=>i%2?p:translate(p)).join('');
      else {
        let m=s.match(/^(Lv\.|Level|PAGE|Floor|HP|XP)\s*(\d+.*)$/i);
        if(m){const label=lookup(m[1])||lookup(m[1][0].toUpperCase()+m[1].slice(1).toLowerCase());if(label)found=label+' '+m[2]}
        if(!found){
          // Only translate a known prefix/suffix when separated by a space, punctuation or number.
          // Don't translate arbitrary proper names or substrings inside words.
          for(let i=Math.min(s.length-1,180);i>=3&&!found;i--){
            if(!/[\s:!?.,]/.test(s[i])&&!/[\s:!?.,]/.test(s[i-1]))continue;
            const left=s.slice(0,i).trim(),right=s.slice(i).trim();
            const a=lookup(left),b=lookup(right);
            if(a&&left.length>=4&&!matches(left)&&(/\d/.test(right)||matches(right)||lookup(right)||/[!:]$/.test(left)||left.includes(' ')))found=a+' '+(b||right);
            else if(b&&right.length>=4&&!matches(right)&&(/\d/.test(left)||matches(left)||lookup(left)||right.includes(' ')))found=(a||left)+' '+b;
          }
        }
      }
    }
    if(found&&typeof found==='string'&&!/ZXQ/i.test(found)&&found.length<=Math.max(96,s.length*3+48)&&(!/[\u0370-\u052f\u0590-\u08ff\u4e00-\u9fff]/.test(found)||/[\u0370-\u052f\u0590-\u08ff\u4e00-\u9fff]/.test(s))&&!/(.)\1{12,}/.test(found)&&!/\b(\w{1,20})(?:[ ,.]+\1){4,}\b/i.test(found)){result=raw.slice(0,raw.indexOf(s))+found+raw.slice(raw.indexOf(s)+s.length)}
    if(cache.size>10000)cache.clear();cache.set(value,result);return result;
  }
  function mark(n){for(let p=n.parentNode;p;p=p.parentNode)ancestors.add(p)}
  function source(n){if(!n)return null;const native=originalGet.call(n);if(n.nodeType===9||n.nodeType===10)return native;const k=records.get(n);
    if(k&&k.display===native)return k.original;
    if(!ancestors.has(n)||!n.childNodes?.length)return native;
    let text='';for(const ch of n.childNodes){if(ch.nodeType===1||ch.nodeType===3||ch.nodeType===4)text+=source(ch)||''}return text;
  }
  // Preserve reads made by engine comparisons, asynchronous quest guards and
  // controller logic. The native text node still paints localized display text.
  function sourceGetter(active){Object.defineProperty(Node.prototype,'textContent',active?{...content,get(){return source(this)},set(v){originalSet.call(this,v)}}:content)}
  function eligible(n){const p=n.parentElement;return p&&!p.closest(denied)}
  function updateNode(n){
    if(n.nodeType!==3||!eligible(n))return;
    const current=originalGet.call(n), old=records.get(n);
    const orig=old&&old.display===current?old.original:current;
    const tr=translate(orig);if(tr===current){if(tr===orig)records.delete(n);return}
    if(tr!==orig){records.set(n,{original:orig,display:tr});mark(n)}else records.delete(n);
    originalSet.call(n,tr);
  }
  function updateAttrs(el){
    if(el.nodeType!==1||el.closest(denied))return;
    for(const a of ['aria-label','placeholder','alt']){
      if(!el.hasAttribute(a))continue;
      const raw=el.getAttribute(a),old=attrs.get(el)?.[a],orig=old&&old.display===raw?old.original:raw,t=translate(orig);
      if(t===raw)continue;
      const map=attrs.get(el)||{};map[a]={original:orig,display:t};attrs.set(el,map);el.setAttribute(a,t);
    }
  }
  function scan(n,attr=false){
    if(n.nodeType===3){updateNode(n);return}
    if(n.nodeType!==1||n.closest(denied))return;
    const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);while(w.nextNode())updateNode(w.currentNode);
    if(attr){updateAttrs(n);for(const x of n.querySelectorAll('[aria-label],[placeholder],[alt]'))updateAttrs(x)}
  }
  const observer=new MutationObserver(rs=>{
    for(const r of rs){
      if(r.type==='characterData')updateNode(r.target);
      else if(r.type==='attributes')updateAttrs(r.target);
      else for(const n of r.addedNodes)scan(n,true);
    }
  });
  function updateLanguage(next){
    if(!Object.prototype.hasOwnProperty.call(labels,next))return;
    language=next;document.documentElement.lang=next;cache.clear();
    try{localStorage.setItem(key,next)}catch(_){}
    observer.disconnect();sourceGetter(next!=='en');scan(document.body,true);
    if(next!=='en')observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','alt']});
  }
  // All canvas display text, including map labels and battle cinematics, uses the
  // same dictionary; measurement matches the translated label.
  const proto=window.CanvasRenderingContext2D?.prototype;
  if(proto)for(const prop of ['fillText','strokeText','measureText']){
    const old=proto[prop];if(typeof old==='function')proto[prop]=function(value,...args){return old.call(this,translate(value),...args)}
  }
  const css=document.createElement('style');
  css.textContent='#twLang9128{position:fixed;inset:0;z-index:2147483646;background:#102b3bf7;color:#f0e4c6;display:grid;place-items:center;padding:16px;box-sizing:border-box;font:16px system-ui,sans-serif}#twLang9128[hidden],#twLang9128 button[hidden]{display:none!important}#twLang9128 .twLangCard{max-width:480px;width:min(100%,480px);max-height:95vh;overflow:auto;border:1px solid #c8af783f;background:linear-gradient(150deg,#1e4152,#112635);box-shadow:0 18px 60px #0008;border-radius:16px;padding:clamp(16px,4vw,28px);box-sizing:border-box;text-align:center}#twLang9128 h2{margin:.3em 0;font:700 clamp(21px,5vw,33px) Georgia,serif;color:#ffe2a4}#twLang9128 p{color:#bccdd2;line-height:1.45;font-size:14px}#twLang9128 button{display:block;width:100%;min-height:42px;margin:8px 0;background:#173848;color:#f4e6ca;border:1px solid #c7ab72;border-radius:9px;font:700 17px system-ui;cursor:pointer}#twLang9128 button:focus,#twLang9128 button.twSelected9128{outline:2px solid #f8d783;background:#355569;color:white}#twLang9128 .twLangBack{font-size:14px;min-height:36px;background:#152d3a;border-color:#7191a0}';
  document.head.append(css);
  root=document.createElement('section');root.id='twLang9128';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','twLangTitle9128');
  root.innerHTML='<div class="twLangCard"><h2 id="twLangTitle9128">TAUREWILD</h2><p id="twLangIntro9128">Choose your language · Choisissez votre langue · Elige tu idioma · Wähle deine Sprache · Scegli la tua lingua</p><div id="twLangButtons9128"></div><button type="button" class="twLangBack" id="twLangBack9128"></button></div>';
  document.body.append(root);const holder=root.querySelector('#twLangButtons9128'), back=root.querySelector('#twLangBack9128');
  for(const [code,label]of Object.entries(labels)){
    const b=document.createElement('button');b.type='button';b.textContent=label;b.lang=code;b.dataset.language=code;b.onclick=async()=>{
      if(root.dataset.loading)return;root.dataset.loading='true';
      const ok=await load(code);delete root.dataset.loading;
      if(!ok){root.querySelector('#twLangIntro9128').textContent='Language file unavailable. Please retry or choose English.';return}
      updateLanguage(code);root.querySelector('#twLangIntro9128').textContent='Choose your language · Choisissez votre langue · Elige tu idioma · Wähle deine Sprache · Scegli la tua lingua';closePicker()
    };holder.append(b);chooserButtons.push(b);
  }
  back.onclick=()=>{if(canCancel)closePicker()};
  function focusPicker(i){const list=canCancel?[...chooserButtons,back]:chooserButtons;selected=(i+list.length)%list.length;for(const b of list)b.classList.toggle('twSelected9128',b===list[selected]);list[selected].focus({preventScroll:true});list[selected].scrollIntoView({block:'nearest'})}
  function showPicker(cancel=true){
    if(open)return;previousFocus=document.activeElement;open=true;canCancel=cancel;back.hidden=!cancel;back.textContent=translate('Back');root.hidden=false;focusPicker(Object.keys(labels).indexOf(language));
    const game=document.getElementById('game'),title=document.getElementById('titleScreen');if(game)game.setAttribute('data-tw-language-open','true');if(title)title.setAttribute('aria-hidden','true');
  }
  function closePicker(){open=false;root.hidden=true;const game=document.getElementById('game'),title=document.getElementById('titleScreen');game?.removeAttribute('data-tw-language-open');title?.removeAttribute('aria-hidden');if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});finishStartup9146()}
  function input(action){if(!open)return false;if(['up','left'].includes(action))focusPicker(selected-1);else if(['down','right'].includes(action))focusPicker(selected+1);else if(action==='confirm'){(canCancel?[...chooserButtons,back]:chooserButtons)[selected]?.click()}else if(action==='back'&&canCancel)closePicker();return true}
  window.addEventListener('keydown',e=>{if(!open)return;const action={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'confirm',' ':'confirm',z:'confirm',Escape:'back',Backspace:'back',x:'back'}[e.key];if(action){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat||['up','down'].includes(action))input(action)}else if(e.key==='Tab'){e.preventDefault();e.stopImmediatePropagation();focusPicker(selected+(e.shiftKey?-1:1))}},true);
  window.TWLang9128={translate,source,choose:showPicker,input,isOpen:()=>open,language:()=>language,startupReady:()=>startup9146,protect:name=>{if(name&&!protectedNames.has(name)){protectedNames.add(name);cache.clear()}}};
  document.documentElement.lang=language;
  if(language!=='en'){scan(document.body,true);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','alt']})}
  if(first)showPicker(false);
  else if(saved!=='en')load(saved).then(ok=>{if(ok){updateLanguage(saved);finishStartup9146()}else showPicker(false)},()=>showPicker(false));
  else finishStartup9146();
  const btn=document.createElement('button');btn.id='titleLanguage9128';btn.type='button';btn.textContent='Language';btn.onclick=()=>showPicker(true);const setting=document.getElementById('titleOptions');if(setting)setting.insertBefore(btn,setting.querySelector('.titleBack'));
})();
