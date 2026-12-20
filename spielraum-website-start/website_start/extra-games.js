(() => {
  "use strict";

  const W = 720;
  const H = 460;
  const GAME_DEFS = [
    { id:"brick-breaker", name:"Brick Breaker", hint:"Bewege den Schläger mit Maus, Touch oder A/D. Leertaste startet.", hintEn:"Move the paddle with mouse, touch or A/D. Space starts.", category:"arcade" },
    { id:"asteroid-drift", name:"Asteroid Drift", hint:"A/D oder ←/→ drehen, W/↑ Schub, S/↓ bremsen, Leertaste schießt. Handy/iPad: Pfeiltasten; Tippen ins Spielfeld schießt.", hintEn:"A/D or ←/→ rotate, W/↑ thrust, S/↓ brake, Space fires. On mobile/tablet use the arrow pad; tap the field to shoot.", category:"arcade" },
    { id:"space-defender", name:"Space Defender", hint:"A/D oder Pfeiltasten bewegen, Leertaste schießt. Touch: Tippe auf deine gewünschte Position zum Bewegen und Schießen.", hintEn:"Move with A/D or arrows and shoot with Space. Touch: tap where you want to move and shoot.", category:"arcade" },
    { id:"cloud-hop", name:"Cloud Hop", hint:"Klicke, tippe oder drücke Leertaste, um zu fliegen.", hintEn:"Click, tap or press Space to flap.", category:"arcade" },
    { id:"sky-climber", name:"Sky Climber", hint:"Mit A/D oder Pfeiltasten bewegen. Touch: Tippe links oder rechts auf das Feld.", hintEn:"Move with A/D or arrows. Touch: tap the left or right side of the field.", category:"arcade" },
    { id:"memory-match", name:"Memory Match", hint:"Finde alle Paare. Jeder Versuch mit zwei Karten zählt als ein Zug – möglichst wenige Züge gewinnen.", hintEn:"Find all eight pairs. Each two-card attempt counts as one move – fewer moves wins.", category:"puzzle" },
    { id:"minesweeper", name:"Minesweeper", hint:"Klassisches Minesweeper: Öffne alle Felder ohne Mine. Zahlen zeigen Minen in den 8 Nachbarfeldern. Linksklick öffnet, Rechtsklick markiert. Der erste Klick ist sicher.", hintEn:"Classic Minesweeper: reveal every safe tile. Numbers show mines in the 8 neighboring tiles. Left-click reveals, right-click flags. The first click is safe.", category:"puzzle" },
    { id:"simon-sequence", name:"Simon Sequence", hint:"Merke dir die Farbreihenfolge und wiederhole sie mit 1–4.", hintEn:"Remember the color sequence and repeat it with 1–4.", category:"puzzle" },
    { id:"mole-mania", name:"Mole Mania", hint:"Klicke die Maulwürfe, bevor sie wieder verschwinden.", hintEn:"Click the moles before they disappear.", category:"arcade" },
    { id:"bubble-burst", name:"Bubble Burst", hint:"Lass in 30 Sekunden so viele Blasen wie möglich platzen.", hintEn:"Pop as many bubbles as possible in 30 seconds.", category:"arcade" },
    { id:"tower-stack", name:"Tower Stack", hint:"Setze den beweglichen Block möglichst genau auf den Turm. Jeder platzierte Block gibt einen Punkt.", hintEn:"Click or press Space to drop the moving block.", category:"arcade" },
    { id:"neon-dash", name:"Neon Dash", hint:"Springe mit Leertaste, W oder Klick über Hindernisse.", hintEn:"Jump with Space, W or click to avoid obstacles.", category:"arcade" },
    { id:"orbit-guard", name:"Orbit Guard", hint:"Verteidige den Planeten: Fange rote Kugeln mit deinen grünen Satelliten auf dem Ring ab. Jede verpasste Kugel kostet ein Leben.", hintEn:"Defend the planet: intercept red orbs with your satellites on the ring. Every orb that gets through costs one life.", category:"arcade" },
    { id:"reaction-rush", name:"Reaction Rush", hint:"Warte auf GRÜN und klicke so schnell wie möglich. Nicht zu früh!", hintEn:"Wait for GREEN and click as fast as possible. Not too early!", category:"puzzle" },
    { id:"laser-logic", name:"Laser Logic", hint:"Klicke ein Feld: Es schaltet sich selbst und seine direkten Nachbarn um. Ziel: alle Felder ausschalten. Der Hinweis-Button zeigt einen Lösungszug.", hintEn:"Click a tile: it toggles itself and its direct neighbors. Goal: turn every light off. The Hint button reveals a valid move.", category:"puzzle" },
    { id:"lunar-lander", name:"Lunar Lander", hint:"Halte Schub, balanciere seitlich und lande sanft auf der Plattform. Pfeile/WASD oder Touch.", hintEn:"Use thrust and balance sideways to land gently on the pad. Arrows/WASD or touch.", category:"arcade" },
    { id:"tidal-sorter", name:"Tidal Sorter", hint:"Bewege den Fangkorb mit A/D oder ←/→. Sammle nur die oben markierte Farbe. Verpasste Kugeln zählen nur dann als Fehler, wenn sie gerade die Zielfarbe haben. Die Zielfarbe wechselt regelmäßig automatisch; mit Leertaste oder Tippen auf die Farbanzeige kannst du früher wechseln.", hintEn:"Move the catcher with A/D or ←/→. Collect only the color marked at the top. A missed orb counts as an error only while it matches the current target color. The target changes automatically; press Space or tap a color chip to switch early.", category:"arcade" },
    { id:"rail-switch", name:"Rail Switch", hint:"Weiche den Zügen auf drei Gleisen aus. Wechsle mit ←/→ oder A/D die Spur; auf Touch-Geräten direkt auf ein Gleis tippen.", hintEn:"Dodge trains on three tracks. Switch lanes with ←/→ or A/D; on touch devices, tap a track.", category:"arcade" },
    { id:"prism-maze", name:"Prism Maze", hint:"Leite den Laser vom Start zum Kristall. Drehe die Spiegel, um den Strahl umzulenken. Die Vorschau zeigt deinen aktuellen Weg.", hintEn:"Guide the laser from the source to the crystal. Rotate the mirrors to redirect the beam. The preview shows your current path.", category:"puzzle" },
    { id:"orbit-courier", name:"Orbit Courier", hint:"Sammle goldene Pakete auf drei Umlaufbahnen und weiche roten Minen aus. ←/→ bewegt dich um den Planeten, ↑/↓ wechselt die Umlaufbahn. Auf Touch-Geräten links/rechts tippen oder oben/unten tippen.", hintEn:"Collect golden parcels across three orbital lanes and avoid red mines. ←/→ moves around the planet; ↑/↓ switches orbit lanes. On touch devices, tap left/right to move and above/below to switch orbits.", category:"arcade" }
  ];

  const COLORS = ["#8ee6cb", "#81a9ff", "#ffcb79", "#ff8ba7", "#c5a0ff"];
  const PRISM_X_BANDS = [[120,170],[220,270],[320,370],[420,470],[520,570]];
  const PRISM_ROW_CHOICES = [78,132,180,280,328,382];
  const PRISM_DECOY_X = [86,190,290,390,490,610];
  const ORBIT_RADII = [82,146,210];
  const DIFFICULTIES = ["easy", "medium", "hard"];
  const DIFFICULTY_LABELS = {
    de: { easy:"Easy", medium:"Medium", hard:"Hard", label:"Schwierigkeit", noHints:"Ohne Hinweise", hints:"Mit Hinweisen" },
    en: { easy:"Easy", medium:"Medium", hard:"Hard", label:"Difficulty", noHints:"Without hints", hints:"With hints" }
  };
  const $ = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const rand = (min, max) => min + Math.random() * (max - min);
  const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  const generatePrismPuzzle = difficulty => {
    const columns=difficulty==="easy"?3:difficulty==="hard"?5:4;
    const bands=PRISM_X_BANDS.slice(0,columns);
    const xs=bands.map(([min,max])=>Math.round(rand(min,max)));
    const shuffledRows=PRISM_ROW_CHOICES.slice();
    for(let i=shuffledRows.length-1;i>0;i--){const j=Math.floor(rand(0,i+1));[shuffledRows[i],shuffledRows[j]]=[shuffledRows[j],shuffledRows[i]];}
    const pathRows=[230,...shuffledRows.slice(0,columns-1),230];
    const layout=[],target=[],routeIndices=[];
    const slash=[3,2,1,0],backslash=[1,0,3,2];
    const orientation=(incoming,outgoing)=>slash[incoming]===outgoing?0:backslash[incoming]===outgoing?1:-1;
    for(let col=0;col<columns;col++){
      const x=xs[col],fromY=pathRows[col],toY=pathRows[col+1],vertical=toY<fromY?3:1;
      routeIndices.push(layout.length);layout.push({x,y:fromY,required:true});target.push(orientation(0,vertical));
      routeIndices.push(layout.length);layout.push({x,y:toY,required:true});target.push(orientation(vertical,0));
    }
    const decoys=difficulty==="hard"?4:difficulty==="medium"?2:0;
    const availableRows=PRISM_ROW_CHOICES.filter(y=>!pathRows.includes(y));
    const decoyXs=PRISM_DECOY_X.slice();
    for(let i=decoyXs.length-1;i>0;i--){const j=Math.floor(rand(0,i+1));[decoyXs[i],decoyXs[j]]=[decoyXs[j],decoyXs[i]];}
    for(let i=0;i<decoys;i++){
      const y=availableRows[i%availableRows.length],x=decoyXs[i];
      layout.push({x,y,required:false});
      target.push(Math.floor(Math.random()*2));
    }
    const mirrors=target.slice(),scrambleCount=difficulty==="easy"?3:difficulty==="hard"?9:6;
    for(let i=routeIndices.length-1;i>0;i--){const j=Math.floor(rand(0,i+1));[routeIndices[i],routeIndices[j]]=[routeIndices[j],routeIndices[i]];}
    routeIndices.slice(0,scrambleCount).forEach(index=>{mirrors[index]^=1;});
    return {layout,target,mirrors};
  };

  class ArcadiaMiniGame {
    constructor(def) {
      this.def = def;
      this.id = def.id;
      this.difficulty = "medium";
      this.state = "ready";
      this.score = 0;
      this.time = 0;
      this.lastFrame = 0;
      this.raf = 0;
      this.keys = new Set();
      this.particles = [];
      this.stars = Array.from({length:70},()=>({x:rand(0,W),y:rand(0,H),r:rand(.6,2),a:rand(.18,.7),s:rand(7,24)}));
      this.soundOn = true;
      this.audio = null;
      this.best = 0;
      this.bestStorageKey = this.storageKey();
      this.finished = false;

      this.section = $("section","play-section extra-game-section");
      this.section.id = "game-" + def.id;
      this.section.hidden = true;
      const heading = $("div","play-heading");
      const titleWrap = $("div");
      titleWrap.append($("p","eyebrow","ARCADIA ORIGINAL"), $("h2","",def.name));
      const close = $("button","close-game","Schließen ×");
      close.type = "button";
      this.closeButton = close;
      heading.append(titleWrap,close);

      this.shell = $("div","extra-game-shell");
      this.difficultySelector=$("div","difficulty-selector");
      this.difficultyLabel=$("span","difficulty-selector-label","Schwierigkeit");
      this.difficultyButtons={};
      const difficultyOptions=$("div","difficulty-options");
      DIFFICULTIES.forEach(level=>{
        const button=$("button","difficulty-button",level);button.type="button";button.dataset.difficulty=level;
        button.setAttribute("aria-pressed",String(level===this.difficulty));
        button.addEventListener("click",()=>this.setDifficulty(level));
        this.difficultyButtons[level]=button;difficultyOptions.append(button);
      });
      this.difficultySelector.append(this.difficultyLabel,difficultyOptions);
      const metrics = $("div","extra-game-metrics");
      this.scoreNode = $("strong","","0");
      this.stateNode = $("strong","","Bereit");
      this.bestNode = $("strong","","0");
      metrics.append(this.metric("Punkte",this.scoreNode),this.metric("Status",this.stateNode),this.metric("Rekord",this.bestNode));
      this.metricLabels = [...metrics.querySelectorAll(".extra-game-metric span")];
      this.canvas = $("canvas","extra-game-canvas");
      this.canvas.width = W;
      this.canvas.height = H;
      this.canvas.setAttribute("aria-label",def.name + " Spielfeld");
      const controls = $("div","extra-game-controls");
      this.startButton = $("button","snake-action primary-action","Starten");
      this.pauseButton = $("button","snake-action","Pause");
      this.restartButton = $("button","snake-action","Neu starten");
      this.soundButton = $("button","snake-action sound-toggle","Ton: An");
      this.flagButton = $("button","snake-action","Markieren: Aus");
      this.flagButton.type="button";
      this.flagButton.hidden=def.id!=="minesweeper";
      this.mineFlagMode=false;
      this.hintButton = $("button","snake-action","Hinweis");
      this.hintButton.type="button";
      this.hintButton.hidden=def.id!=="laser-logic";
      [this.startButton,this.pauseButton,this.restartButton,this.soundButton].forEach(b=>b.type="button");
      controls.append(this.startButton,this.pauseButton,this.restartButton,this.soundButton,this.flagButton,this.hintButton);
      this.asteroidTouchControls=null;
      if(this.id==="asteroid-drift"){
        const pad=$("div","asteroid-touch-controls");
        const directions=[
          {key:"arrowup",symbol:"↑",label:"Schub / Thrust",place:"up"},
          {key:"arrowleft",symbol:"←",label:"Links drehen / Turn left",place:"left"},
          {key:"arrowdown",symbol:"↓",label:"Bremsen / Brake",place:"down"},
          {key:"arrowright",symbol:"→",label:"Rechts drehen / Turn right",place:"right"}
        ];
        directions.forEach(({key,symbol,label,place})=>{
          const button=$("button","asteroid-direction-button",symbol);
          button.type="button";button.setAttribute("aria-label",label);button.dataset.place=place;
          const release=()=>this.keys.delete(key);
          button.addEventListener("pointerdown",event=>{
            event.preventDefault();
            if(this.state==="ready")this.start();
            if(this.state==="running")this.keys.add(key);
            try{button.setPointerCapture(event.pointerId);}catch(_){}
          });
          button.addEventListener("pointerup",release);
          button.addEventListener("pointercancel",release);
          button.addEventListener("lostpointercapture",release);
          pad.append(button);
        });
        this.asteroidTouchControls=pad;
      }
      this.flagButton.addEventListener("click",()=>{
        this.mineFlagMode=!this.mineFlagMode;
        this.updateLanguage();
      });
      this.hintButton.addEventListener("click",()=>this.laserHint());
      this.hint = $("p","controls-hint",def.hint);
      this.shell.append(this.difficultySelector,metrics,this.canvas);
      if(this.asteroidTouchControls)this.shell.append(this.asteroidTouchControls);
      this.shell.append(controls,this.hint);

      const createLeaderboard=(gameId,titleKey)=>{
        const panel=$("section","leaderboard-panel");
        panel.dataset.leaderboard=gameId;
        panel.setAttribute("aria-label",def.name+" Bestenliste");
        const lbHeading=$("div","leaderboard-heading");
        const title=$("h3","","Bestenliste");
        if(titleKey)title.dataset.difficultyBoard=titleKey;
        lbHeading.append(title);
        const lbList=$("ol");
        lbList.dataset.leaderboardEntries="";
        const lbStatus=$("p","leaderboard-status","Bestenliste wird geladen …");
        lbStatus.dataset.leaderboardStatus="";
        panel.append(lbHeading,lbList,lbStatus);
        return panel;
      };
      this.hintLeaderboard=null;
      this.leaderboardGroup=$("div","difficulty-leaderboards-grid");
      this.leaderboards={};
      DIFFICULTIES.forEach(level=>{
        if(this.id==="laser-logic"){
          for(const mode of ["no-hints","hints"]){
            const key=level+"-"+mode,panel=createLeaderboard("laser-logic-"+key,key);
            this.leaderboards[key]=panel;this.leaderboardGroup.append(panel);
          }
        }else{
          const panel=createLeaderboard(this.id+"-"+level,level);
          this.leaderboards[level]=panel;this.leaderboardGroup.append(panel);
        }
      });
      this.leaderboard=this.id==="laser-logic"?this.leaderboards["medium-no-hints"]:this.leaderboards.medium;
      this.hintLeaderboard=this.id==="laser-logic"?this.leaderboards["medium-hints"]:null;
      this.section.append(heading,this.shell,this.leaderboardGroup);
      document.getElementById("extraGamesContainer").append(this.section);

      this.ctx = this.canvas.getContext("2d");
      this.startButton.addEventListener("click",()=>this.start());
      this.pauseButton.addEventListener("click",()=>this.pause());
      this.restartButton.addEventListener("click",()=>{this.reset();this.start();});
      this.soundButton.addEventListener("click",()=>this.toggleSound());
      close.addEventListener("click",()=>this.close());
      this.canvas.addEventListener("pointerdown",e=>this.pointer(e));
      if(this.id==="lunar-lander"){
        this.canvas.addEventListener("pointerup",()=>{this.data.touchThrust=false;});
        this.canvas.addEventListener("pointercancel",()=>{this.data.touchThrust=false;});
      }
      this.canvas.addEventListener("contextmenu",e=>e.preventDefault());
      document.addEventListener("keydown",e=>this.keyDown(e));
      document.addEventListener("keyup",e=>this.keys.delete(e.key.toLowerCase()));
      window.addEventListener("blur",()=>{if(this.state==="running")this.pause();});
      if(window.ArcadiaScores){
        window.ArcadiaScores.mount(this.leaderboardGroup);
      }
      try { this.best=Number(localStorage.getItem(this.bestStorageKey)||0); } catch(_){}
      this.personalScoresHandler=event=>this.applyPersonalScores(event.detail&&event.detail.scores);
      window.addEventListener("arcadia:personal-scores-updated",this.personalScoresHandler);
      if(window.ArcadiaScores&&window.ArcadiaScores.getPersonalScores()){
        this.applyPersonalScores(window.ArcadiaScores.getPersonalScores());
      }
      this.reset();
      this.updateLanguage();
      document.getElementById("languageToggle").addEventListener("click",()=>this.updateLanguage());
      this.draw();
    }

    updateLanguage() {
      const en=document.documentElement.lang==="en";
      this.hint.textContent=en?this.def.hintEn:this.def.hint;
      if(this.id==="orbit-guard")this.hint.textContent=en?"Defend the planet: intercept red orbs with your satellites on the ring. Every orb that gets through costs one life.":"Verteidige den Planeten: Fange rote Kugeln mit deinen grünen Satelliten auf dem Ring ab. Jede verpasste Kugel kostet ein Leben.";
      if(this.id==="memory-match"){
        const pairs=this.difficulty==="easy"?8:this.difficulty==="hard"?20:14;
        this.hint.textContent=en?("Find all "+pairs+" pairs. Each two-card attempt counts as one move — fewer moves wins."):("Finde alle "+pairs+" Paare. Jeder Versuch mit zwei Karten zählt als ein Zug – möglichst wenige Züge gewinnen.");
      }
      this.closeButton.textContent=en?"Close ×":"Schließen ×";
      this.metricLabels[0].textContent=this.id==="memory-match"?(en?"Moves":"Züge"):this.id==="prism-maze"?(en?"Time":"Zeit"):(en?"Score":"Punkte");
      this.metricLabels[1].textContent="Status";
      this.metricLabels[2].textContent=this.id==="memory-match"?(en?"Fewest":"Wenigste"):this.id==="prism-maze"?(en?"Best time":"Bestzeit"):(en?"Best":"Rekord");
      this.startButton.textContent=en?(this.state==="over"?"Play again":this.state==="paused"?"Resume":"Start"):this.state==="over"?"Erneut spielen":this.state==="paused"?"Weiter":"Starten";
      this.hintButton.textContent=en?"Hint":"Hinweis";
      this.pauseButton.textContent="Pause";
      this.restartButton.textContent=en?"Restart":"Neu starten";
      this.soundButton.textContent=this.soundOn?(en?"Sound: On":"Ton: An"):(en?"Sound: Off":"Ton: Aus");
      this.flagButton.textContent=this.mineFlagMode?(en?"Marking: On":"Markieren: An"):(en?"Marking: Off":"Markieren: Aus");
      this.setState(this.state);
      this.updateLaserHintButton();
      const labels=DIFFICULTY_LABELS[en?"en":"de"];
      this.difficultyLabel.textContent=labels.label;
      Object.entries(this.difficultyButtons).forEach(([level,button])=>{
        button.textContent=labels[level];button.classList.toggle("active",level===this.difficulty);
        button.setAttribute("aria-pressed",String(level===this.difficulty));
      });
      this.section.querySelectorAll("[data-difficulty-board]").forEach(node=>{
        const parts=node.dataset.difficultyBoard.split("-"),level=parts.shift(),mode=parts.join("-");
        node.textContent=labels[level]+(mode==="no-hints"?" · "+labels.noHints:mode==="hints"?" · "+labels.hints:"");
      });
      document.querySelectorAll("[data-extra-description-de]").forEach(node=>{
        node.textContent=en?node.dataset.extraDescriptionEn:node.dataset.extraDescriptionDe;
      });
      document.querySelectorAll("[data-open-extra] span:first-child").forEach(node=>{
        node.textContent=en?"Play":"Spielen";
      });
    }

    updateLaserHintButton() {
      if(this.id!=="laser-logic"||!this.hintButton)return;
      const used=this.data&&Number.isInteger(this.data.hintsUsed)?this.data.hintsUsed:0;
      const en=document.documentElement.lang==="en";
      this.hintButton.textContent=(en?"Hint":"Hinweis")+" ("+used+"/5)";
      this.hintButton.disabled=this.state==="over"||used>=5;
    }

    storageKey() {
      const key=this.id==="memory-match"?"arcadia-best-memory-match-moves-"+this.difficulty:
        this.id==="laser-logic"?"arcadia-best-laser-logic-moves-"+this.difficulty:
        this.id==="prism-maze"?"arcadia-best-prism-maze-seconds-"+this.difficulty:
        "arcadia-best-"+this.id+"-"+this.difficulty;
      if(this.difficulty==="medium"){
        const legacyKey=this.id==="memory-match"?"arcadia-best-memory-match-moves-v1":
          this.id==="laser-logic"?"arcadia-best-laser-logic-moves-v1":"arcadia-best-"+this.id;
        try{if(!localStorage.getItem(key)){const legacy=localStorage.getItem(legacyKey);if(legacy!==null)localStorage.setItem(key,legacy);}}catch(_){}
      }
      return key;
    }
    setDifficulty(level) {
      if(!DIFFICULTIES.includes(level)||level===this.difficulty)return;
      if(this.state==="running")this.pause();
      this.difficulty=level;this.bestStorageKey=this.storageKey();this.best=0;
      try{this.best=Number(localStorage.getItem(this.bestStorageKey)||0);}catch(_){}
      this.leaderboard=this.id==="laser-logic"?this.leaderboards[level+"-no-hints"]:this.leaderboards[level];
      this.hintLeaderboard=this.id==="laser-logic"?this.leaderboards[level+"-hints"]:null;
      this.reset();
      const scores=window.ArcadiaScores&&window.ArcadiaScores.getPersonalScores();
      if(scores)this.applyPersonalScores(scores);
      this.updateLanguage();
    }
    metric(label,node) {
      const wrap=$("div","extra-game-metric");
      wrap.append($("span","",label),node);
      return wrap;
    }

    formatScore(value) {
      const formatted=Number(value||0).toLocaleString("de-DE");
      return this.id==="prism-maze"?formatted+" s":formatted;
    }

    setScore(value) {
      this.score=Math.max(0,Math.floor(value||0));
      this.scoreNode.textContent=this.formatScore(this.score);
    }

    setState(value) {
      this.state=value;
      const en=document.documentElement.lang==="en";
      const labels=en
        ? {ready:"Ready",running:"Playing",paused:"Paused",over:"Game over"}
        : {ready:"Bereit",running:"Läuft",paused:"Pausiert",over:"Spiel vorbei"};
      this.stateNode.textContent=labels[value]||value;
      this.updateLaserHintButton();
    }

    reset() {
      if(this.raf) cancelAnimationFrame(this.raf);
      this.raf=0; this.time=0; this.lastFrame=0; this.finished=false;
      this.keys.clear(); this.particles=[]; this.mineFlagMode=false; if(this.flagButton)this.flagButton.textContent=document.documentElement.lang==="en"?"Marking: Off":"Markieren: Aus"; if(this.hintButton)this.hintButton.textContent=document.documentElement.lang==="en"?"Hint":"Hinweis"; this.setScore(0); this.setState("ready");
      this.bestNode.textContent=this.formatScore(this.best);
      this.startButton.textContent=document.documentElement.lang==="en"?"Start":"Starten";
      this.pauseButton.textContent="Pause";
      this.data={};
      const d=this.data;
      switch(this.id) {
        case "brick-breaker":
          d.paddle={x:360,y:424,w:118,h:13}; d.ball={x:360,y:392,vx:180,vy:-225,r:8};
          d.lives=3; d.bricks=[];
          for(let row=0;row<5;row++) for(let col=0;col<10;col++) d.bricks.push({x:34+col*66,y:58+row*28,w:58,h:17,hp:1+(row===0?1:0)});
          break;
        case "asteroid-drift":
          d.ship={x:360,y:230,a:-Math.PI/2,vx:0,vy:0,inv:2.5}; d.bullets=[]; d.rocks=[];
          for(let i=0;i<7;i++) d.rocks.push(this.newRock(rand(0,W),rand(0,H),rand(22,34)));
          d.lives=3; break;
        case "space-defender":
          d.player={x:360,y:420}; d.shots=[]; d.enemyShots=[]; d.enemies=[];
          for(let row=0;row<4;row++) for(let col=0;col<9;col++) d.enemies.push({x:105+col*64,y:78+row*43,alive:true});
          d.enemyDir=1; d.enemyFire=0; d.lives=3; break;
        case "cloud-hop":
          d.player={x:150,y:220,vy:0}; d.obstacles=[this.newPipe(800),this.newPipe(1120),this.newPipe(1440)]; d.passed=0; break;
        case "sky-climber":
          d.player={x:360,y:374,vy:0}; d.platforms=[];
          for(let i=0;i<9;i++) d.platforms.push({x:rand(25,590),y:410-i*58,w:rand(84,125)});
          d.height=0; break;
        case "memory-match":
          d.deck=["◆","◆","●","●","▲","▲","✦","✦","☾","☾","✿","✿","⬟","⬟","♥","♥"];
          for(let i=d.deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d.deck[i],d.deck[j]]=[d.deck[j],d.deck[i]];}
          d.open=[]; d.matched=new Set(); d.lock=0; d.moves=0; break;
        case "minesweeper":
          d.cols=10; d.rows=8; d.mines=12; d.tiles=Array.from({length:80},()=>({mine:false,n:0,open:false,flag:false}));
          d.first=true; d.flags=0; d.revealed=0; d.lost=false; d.explodedIndex=-1; break;
        case "simon-sequence":
          d.sequence=[]; d.input=0; d.playIndex=0; d.playTimer=0; d.active=-1; d.playing=false; d.step=0; d.totalSteps=0; break;
        case "mole-mania":
          d.active=Math.floor(rand(0,9)); d.switchTimer=.3; d.remaining=30; d.hit=0; break;
        case "bubble-burst":
          d.remaining=30; d.bubbles=Array.from({length:14},()=>this.newBubble()); break;
        case "tower-stack":
          d.blocks=[{x:210,y:420,w:300}]; d.moving={x:0,y:390,w:300}; d.dir=1; d.speed=155; d.placeAnim=null; d.scrollAnim=null; break;
        case "neon-dash":
          d.player={x:150,y:370,vy:0,ground:true}; d.obstacles=[]; d.spawn=1; d.world=0; break;
        case "orbit-guard":
          d.angle=-Math.PI/2; d.hazards=[]; d.spawn=.8; d.orbit=142; d.center={x:360,y:230}; d.lives=3; d.defenderCount=2; break;
        case "reaction-rush":
          d.round=0; d.rounds=5; d.phase="wait"; d.delay=rand(1.4,3.2); d.phaseTime=0; d.reactionTotal=0; d.lastReaction=0; d.early=false; break;
        case "laser-logic":
          d.grid=5; d.cell=65; d.offsetX=197.5; d.offsetY=62.5; d.moves=0; d.hintCell=-1; d.hintsUsed=0; d.scrambleCount=this.difficulty==="easy"?4:this.difficulty==="hard"?16:8; d.lights=Array(25).fill(false);
          {
            const scramble=Array.from({length:25},(_,i)=>i);
            for(let i=scramble.length-1;i>0;i--){const j=Math.floor(rand(0,i+1));[scramble[i],scramble[j]]=[scramble[j],scramble[i]];}
            scramble.slice(0,d.scrambleCount).forEach(index=>this.toggleLight(index));
          }
          break;
        case "lunar-lander": d.ship={x:360,y:90,vx:rand(-25,25),vy:0,angle:0};d.fuel=100;d.pad={x:rand(230,470),w:this.difficulty==="easy"?120:this.difficulty==="hard"?70:92};d.wind=rand(-15,15);d.touchThrust=false;d.soundAt=0;break;
        case "tidal-sorter": d.basket=360;d.items=[];d.spawn=.5;d.color=0;d.mistakes=0;d.combo=0;d.maxMistakes=4;d.colorTimer=8;d.colorInterval=8;d.colors=["#8ee6cb","#ff8ba7","#ffcb79"];break;
        case "rail-switch": d.lane=1;d.trains=[];d.spawn=.8;d.distance=0;d.speed=235;d.switchFlash=0;d.flashLane=1;d.visualFrom=1;d.visualTo=1;d.switchAnim=0;break;
        case "prism-maze": d.layout=[];d.mirrors=[];d.target=[];d.moves=0;d.time=0;d.lastMirror=-1;break;
        case "orbit-courier": d.angle=-Math.PI/2;d.lane=1;d.items=[];d.spawn=.7;d.center={x:360,y:230};d.radii=ORBIT_RADII.slice();d.lives=3;d.speed=2.5;d.trail=[];d.combo=0;d.delivered=0;break;
      }
      this.applyDifficultySettings();
      this.updateScoreDisplay();
      this.updateLaserHintButton();
      this.draw();
    }

    applyDifficultySettings() {
      const d=this.data,easy=this.difficulty==="easy",hard=this.difficulty==="hard";
      if(this.id==="brick-breaker"){
        d.paddle.w=easy?165:hard?72:108;d.lives=easy?6:hard?1:3;
        const speed=easy?.78:hard?1.52:1;d.ball.vx*=speed;d.ball.vy*=speed;
        d.bricks.forEach(brick=>{
          const row=Math.round((brick.y-58)/28);
          brick.hp=easy?1:hard?(row<2?3:2):(row===0?2:1);
        });
      }
      if(this.id==="asteroid-drift"){
        const n=easy?4:hard?12:7;
        while(d.rocks.length>n)d.rocks.pop();
        while(d.rocks.length<n)d.rocks.push(this.newRock(rand(0,W),rand(0,H),rand(22,34)));
        d.lives=easy?5:hard?2:3;const k=easy?.72:hard?1.48:1;
        d.rocks.forEach(r=>{r.vx*=k;r.vy*=k;});
      }
      if(this.id==="space-defender"){
        d.enemyRows=easy?3:hard?5:4;d.enemies=[];
        for(let r=0;r<d.enemyRows;r++)for(let c=0;c<9;c++)d.enemies.push({x:105+c*64,y:78+r*43,alive:true});
        d.lives=easy?5:hard?2:3;d.enemySpeedMultiplier=easy?.78:hard?1.3:1;
        d.enemyFireInterval=easy?1.55:hard?.72:1.1;d.enemyShotSpeed=easy?.8:hard?1.3:1;
      }
      if(this.id==="cloud-hop"){
        d.pipeSpeed=easy?178:hard?285:220;d.gapW=easy?248:hard?138:188;
        d.obstacles.forEach(o=>o.gapW=d.gapW);
      }
      if(this.id==="sky-climber"){
        d.platformGap=easy?54:hard?90:72;
        d.platformWidthMin=easy?112:hard?46:76;d.platformWidthMax=easy?145:hard?68:104;
        d.jumpPower=easy?530:hard?500:485;
        const startW=easy?190:hard?132:158;
        d.platforms=[this.makeClimberPlatform((W-startW)/2,410,startW,true)];
        for(let i=1;i<9;i++){
          const prev=d.platforms[i-1];
          const shrink=i*(hard?4.5:3.2);
          const minW=Math.max(hard?34:48,d.platformWidthMin-shrink);
          const maxW=Math.max(minW+8,d.platformWidthMax-shrink);
          const w=rand(minW,maxW);
          const maxShift=hard?160:145;
          const x=clamp(prev.x+rand(-maxShift,maxShift),15,W-w-15);
          d.platforms.push(this.makeClimberPlatform(x,410-i*d.platformGap,w,i===1));
        }
      }
      if(this.id==="memory-match"){
        const symbols=["◆","●","▲","✦","☾","✿","⬟","♥","♣","☀","☂","✚","◇","★","♪","⚑","⬢","✪","☘","✧"];
        const pairs=easy?8:hard?20:14;
        d.deck=symbols.slice(0,pairs).flatMap(x=>[x,x]);
        for(let i=d.deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d.deck[i],d.deck[j]]=[d.deck[j],d.deck[i]];}
      }
      if(this.id==="minesweeper"){
        d.cols=easy?8:hard?12:10;d.rows=8;d.mines=easy?9:hard?20:12;
        d.tiles=Array.from({length:d.cols*d.rows},()=>({mine:false,n:0,open:false,flag:false}));
        d.offsetX=(W-d.cols*50)/2;d.offsetY=(H-d.rows*42)/2;
        d.first=true;d.flags=0;d.revealed=0;d.lost=false;d.explodedIndex=-1;
      }
      if(this.id==="simon-sequence"){
        d.maxLength=easy?12:hard?24:18;d.activeDuration=easy?.58:hard?.34:.46;d.betweenDuration=easy?.24:hard?.12:.18;
      }
      if(this.id==="mole-mania"){
        d.switchMin=easy?.62:hard?.2:.38;d.switchMax=easy?1.05:hard?.42:.8;
        d.hitDelay=easy?.32:hard?.12:.22;d.switchTimer=rand(d.switchMin,d.switchMax);
      }
      if(this.id==="bubble-burst"){
        const n=easy?10:hard?20:14;d.bubbles=Array.from({length:n},()=>this.newBubble());
      }
      if(this.id==="tower-stack"){
        const w=easy?360:hard?220:290;
        d.blocks=[{x:(W-w)/2,y:420,w}];d.moving={x:0,y:390,w};d.dir=1;
        d.speed=easy?105:hard?270:180;d.speedIncrement=easy?5:hard?23:12;
      }
      if(this.id==="neon-dash"){
        d.spawnMin=easy?1.4:hard?.68:1.02;d.spawnMax=easy?1.9:hard?.98:1.42;
        d.spawn=rand(d.spawnMin,d.spawnMax);d.speedMultiplier=easy?.82:hard?1.25:1;
        d.obstacleHeightMin=easy?22:hard?46:32;d.obstacleHeightMax=easy?44:hard?78:60;
      }
      if(this.id==="orbit-guard"){
        d.spawnMin=.9;d.spawnMax=1.2;
        d.hazardSpeedMin=105;d.hazardSpeedMax=132;
        d.defenderCount=easy?3:hard?1:2;
        d.lives=3;
      }
      if(this.id==="reaction-rush"){
        d.rounds=easy?3:hard?8:5;d.delayMin=easy?1.8:hard?.8:1.3;
        d.delayMax=easy?3.5:hard?2.1:3.1;d.delay=rand(d.delayMin,d.delayMax);
      }
      if(this.id==="lunar-lander"){d.gravity=easy?65:hard?115:88;d.thrust=easy?150:hard?125:138;d.soundAt=0;}
      if(this.id==="tidal-sorter"){
        d.fallSpeed=easy?165:hard?270:215;d.spawnMin=easy?.66:hard?.29:.42;d.spawnMax=easy?1.02:hard?.52:.7;
        d.maxMistakes=easy?6:hard?3:4;d.drift=easy?12:hard?48:30;d.colorInterval=easy?13:hard?5:8;d.colorTimer=d.colorInterval;d.spawn=rand(d.spawnMin,d.spawnMax);
      }
      if(this.id==="rail-switch"){
        d.speed=easy?185:hard?300:235;d.acceleration=easy?1.8:hard?4.8:3;d.spawnMin=easy?1.15:hard?.56:.78;d.spawnMax=easy?1.55:hard?.98:1.18;d.spawn=rand(d.spawnMin,d.spawnMax);
      }
      if(this.id==="prism-maze"){
        const puzzle=generatePrismPuzzle(this.difficulty);
        d.layout=puzzle.layout;d.target=puzzle.target;d.mirrors=puzzle.mirrors;
      }
      if(this.id==="orbit-courier"){
        d.speed=easy?2.1:hard?3.2:2.55;d.lives=easy?4:hard?2:3;d.spawnMin=easy?1.0:hard?.55:.72;d.spawnMax=easy?1.45:hard?.9:1.1;d.mineChance=easy?.24:hard?.42:.33;d.spawn=rand(d.spawnMin,d.spawnMax);
      }
    }

    applyPersonalScores(scores) {
      if(!scores||typeof scores!=="object")return;
      const gameIds=this.id==="laser-logic"
        ? ["laser-logic-"+this.difficulty+"-no-hints","laser-logic-"+this.difficulty+"-hints"]
        : [this.id+"-"+this.difficulty];
      const values=gameIds.map(id=>Number(scores[id])).filter(value=>Number.isSafeInteger(value)&&value>0);
      const lowerIsBetter=this.id==="memory-match"||this.id==="laser-logic"||this.id==="prism-maze";
      const serverBest=values.length
        ? (lowerIsBetter?Math.min(...values):Math.max(...values))
        : 0;
      this.best=serverBest;
      this.bestNode.textContent=this.formatScore(serverBest);
      try{
        if(serverBest>0)localStorage.setItem(this.bestStorageKey,String(serverBest));
        else localStorage.removeItem(this.bestStorageKey);
      }catch(_){}
    }

    updateScoreDisplay() { this.scoreNode.textContent=this.formatScore(this.score); }

    newRock(x,y,r) {
      return {x,y,r,vx:rand(-90,90),vy:rand(-90,90),a:rand(0,Math.PI*2),spin:rand(-1.4,1.4)};
    }
    newPipe(x) { const gap=rand(145,260),gapW=this.difficulty==="easy"?238:this.difficulty==="hard"?145:190; return {x,gapY:rand(100,350),gap,gapW,passed:false}; }
    newBubble() { const p=this.difficulty==="easy"?{r:[19,31],vx:22,vy:[-55,-22]}:this.difficulty==="hard"?{r:[10,20],vx:42,vy:[-135,-68]}:{r:[13,28],vx:30,vy:[-95,-35]};return {x:rand(30,W-30),y:rand(80,H-30),r:rand(...p.r),vx:rand(-p.vx,p.vx),vy:rand(...p.vy),h:rand(170,320)}; }

    start() {
      if(this.state==="running") return;
      if(this.state==="over") this.reset();
      this.setState("running");
      this.startButton.textContent=document.documentElement.lang==="en"?"Resume":"Weiter";
      this.lastFrame=performance.now();
      if(this.id==="simon-sequence" && !this.data.sequence.length) this.nextSimon();
      if(this.id==="reaction-rush" && this.data.phase==="wait") this.data.phaseTime=0;
      this.playSound("start");
      this.raf=requestAnimationFrame(t=>this.frame(t));
    }

    pause() {
      if(this.state!=="running") return;
      this.setState("paused");
      this.startButton.textContent=document.documentElement.lang==="en"?"Resume":"Weiter";
      if(this.raf) cancelAnimationFrame(this.raf);
      this.raf=0;
      this.draw();
    }

    close() {
      this.pause();
      this.section.hidden=true;
      document.getElementById("bibliothek").scrollIntoView({behavior:"smooth",block:"start"});
    }

    toggleSound() {
      this.soundOn=!this.soundOn;
      const en=document.documentElement.lang==="en";
      this.soundButton.textContent=this.soundOn?(en?"Sound: On":"Ton: An"):(en?"Sound: Off":"Ton: Aus");
      if(this.soundOn) this.playSound("start");
    }

    playSound(kind) {
      if(!this.soundOn) return;
      try {
        const AudioCtor=window.AudioContext||window.webkitAudioContext;
        if(!AudioCtor) return;
        if(!this.audio) this.audio=new AudioCtor();
        if(this.audio.state==="suspended") this.audio.resume();
        const now=this.audio.currentTime;
        const osc=this.audio.createOscillator();
        const gain=this.audio.createGain();
        const map={start:[440,.12],hit:[680,.08],pop:[820,.06],bad:[150,.2],win:[920,.22],step:[520,.07]};
        const setting=map[kind]||map.hit;
        osc.type=kind==="bad"?"triangle":"sine";
        osc.frequency.setValueAtTime(setting[0],now);
        if(kind==="win") osc.frequency.exponentialRampToValueAtTime(1320,now+.2);
        gain.gain.setValueAtTime(.0001,now);
        gain.gain.exponentialRampToValueAtTime(.055,now+.012);
        gain.gain.exponentialRampToValueAtTime(.0001,now+setting[1]);
        osc.connect(gain);gain.connect(this.audio.destination);
        osc.start(now);osc.stop(now+setting[1]+.02);
      } catch(_){}
    }

    burst(x,y,color,n=12) {
      for(let i=0;i<n;i++){
        const a=rand(0,Math.PI*2),speed=rand(35,180);
        this.particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:rand(.28,.65),max:.65,color,r:rand(2,5)});
      }
    }

    finish() {
      if(this.finished) return;
      this.finished=true;
      this.setState("over");
      this.startButton.textContent=document.documentElement.lang==="en"?"Play again":"Erneut spielen";
      this.playSound(this.score>0?"win":"bad");
      const lowerIsBetter=this.id==="memory-match"||this.id==="laser-logic"||this.id==="prism-maze";
      const betterBest=lowerIsBetter
        ? (this.best===0 || this.score<this.best)
        : this.score>this.best;
      if(this.score>0 && betterBest){
        this.best=this.score;
        this.bestNode.textContent=this.formatScore(this.best);
        try{localStorage.setItem(this.bestStorageKey,String(this.best));}catch(_){}
      }
      if(window.ArcadiaScores && this.score>0) {
        const resultGameId=this.id==="laser-logic"?"laser-logic-"+this.difficulty+(this.data.hintsUsed>0?"-hints":"-no-hints"):this.id+"-"+this.difficulty;
        window.ArcadiaScores.submit(resultGameId,this.score);
      } else {
        const targetLeaderboard=this.id==="laser-logic"?this.leaderboards[this.difficulty+(this.data.hintsUsed>0?"-hints":"-no-hints")]:this.leaderboard;
        const status=targetLeaderboard&&targetLeaderboard.querySelector("[data-leaderboard-status]");
        if(status && this.score>0) status.textContent=document.documentElement.lang==="en"?"Log in to save high scores.":"Melde dich an, um Highscores zu speichern.";
      }
      this.draw();
    }

        frame(timestamp) {
      if(this.state!=="running") return;
      const dt=this.lastFrame?Math.min(.04,(timestamp-this.lastFrame)/1000):0;
      this.lastFrame=timestamp;
      this.time+=dt;
      this.update(dt);
      this.updateParticles(dt);
      this.draw();
      if(this.state==="running") this.raf=requestAnimationFrame(t=>this.frame(t));
    }

    updateParticles(dt) {
      this.particles=this.particles.filter(p=>p.life>0);
      for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=75*dt;p.life-=dt;}
      for(const star of this.stars){star.y+=star.s*dt;if(star.y>H)star.y=0;}
    }

    keyDown(e) {
      if(this.section.hidden) return;
      if(e.target&&e.target.closest&&e.target.closest("input,textarea,select,[contenteditable='true']"))return;
      const key=e.key.toLowerCase();
      if(["arrowup","arrowdown","arrowleft","arrowright"," ","w","a","s","d","1","2","3","4"].includes(key)) e.preventDefault();
      if(this.state!=="running" && (key===" "||key==="enter")) { this.start();return; }
      this.keys.add(key);
      if(this.id==="cloud-hop" && key===" ") this.flap();
      if(this.id==="tower-stack" && key===" ") this.dropBlock();
      if(this.id==="neon-dash" && (key===" "||key==="w"||key==="arrowup")) this.jump();
      if(this.id==="space-defender" && key===" ") this.fireSpace();
      if(this.id==="asteroid-drift" && key===" ") this.fireAsteroid();
      if(this.id==="simon-sequence" && /^[1-4]$/.test(key)) this.simonPick(Number(key)-1);
      if(this.id==="reaction-rush" && key===" ") this.reactionClick();
      if(this.id==="tidal-sorter"&&key===" "&&!e.repeat){this.data.color=(this.data.color+1)%3;this.data.colorTimer=this.data.colorInterval;}
      if(this.id==="lunar-lander"){if(key==="arrowleft"||key==="a")this.data.ship.angle=-.48;if(key==="arrowright"||key==="d")this.data.ship.angle=.48;}
      if(this.id==="rail-switch"&&!e.repeat){if(key==="arrowleft"||key==="a")this.setRailLane(this.data.lane-1);if(key==="arrowright"||key==="d")this.setRailLane(this.data.lane+1);}
      if(this.id==="orbit-courier"&&!e.repeat){if(key==="arrowup"||key==="w")this.data.lane=clamp(this.data.lane-1,0,2);if(key==="arrowdown"||key==="s")this.data.lane=clamp(this.data.lane+1,0,2);}
    }

    pointer(e) {
      const wasReady=this.state==="ready";
      if(wasReady) this.start();
      if(this.state!=="running" || (wasReady && this.id==="reaction-rush")) return;
      const rect=this.canvas.getBoundingClientRect();
      const p={x:(e.clientX-rect.left)*W/rect.width,y:(e.clientY-rect.top)*H/rect.height};
      if(this.id==="brick-breaker") this.data.paddle.x=clamp(p.x,60,W-60);
      else if(this.id==="cloud-hop") this.flap();
      else if(this.id==="memory-match") this.memoryPick(p);
      else if(this.id==="minesweeper") this.minePick(p,this.mineFlagMode||e.button===2||e.shiftKey);
      else if(this.id==="simon-sequence") this.simonPick(this.padAt(p));
      else if(this.id==="mole-mania") this.molePick(p);
      else if(this.id==="bubble-burst") this.bubblePick(p);
      else if(this.id==="tower-stack") this.dropBlock();
      else if(this.id==="neon-dash") this.jump();
      else if(this.id==="reaction-rush") this.reactionClick();
      else if(this.id==="laser-logic") this.laserPick(p);
      else if(this.id==="space-defender") {this.data.player.x=clamp(p.x,28,W-28);this.fireSpace();}
      else if(this.id==="asteroid-drift") this.fireAsteroid();
      else if(this.id==="sky-climber") this.data.player.x=p.x;
      else if(this.id==="orbit-guard") this.data.angle=p.x<W/2?this.data.angle-.28:this.data.angle+.28;
      else if(this.id==="lunar-lander") {this.data.ship.angle=clamp((p.x-360)/180,-.6,.6);if(p.x>480)this.data.touchThrust=true;}
      else if(this.id==="tidal-sorter") {if(p.y<86){this.data.color=clamp(Math.floor((p.x-245)/88),0,2);this.data.colorTimer=this.data.colorInterval;}else this.data.basket=p.x;}
      else if(this.id==="rail-switch") this.setRailLane(clamp(Math.floor((p.x-70)/180),0,2));
      else if(this.id==="prism-maze") this.prismPick(p);
      else if(this.id==="orbit-courier") {const dx=p.x-this.data.center.x,dy=p.y-this.data.center.y;if(Math.abs(dy)>58&&Math.abs(dy)>Math.abs(dx))this.data.lane=clamp(this.data.lane+(dy<0?-1:1),0,2);else this.data.angle=(this.data.angle+(dx<0?-.38:.38)+Math.PI*2)%(Math.PI*2);}
    }

    update(dt) {
      const d=this.data;
      switch(this.id) {
        case "brick-breaker": this.updateBrick(dt); break;
        case "asteroid-drift": this.updateAsteroids(dt); break;
        case "space-defender": this.updateSpace(dt); break;
        case "cloud-hop": this.updateCloud(dt); break;
        case "sky-climber": this.updateClimber(dt); break;
        case "memory-match": if(d.lock>0){d.lock-=dt;if(d.lock<=0){d.open=[];}} break;
        case "minesweeper": break;
        case "simon-sequence": this.updateSimon(dt); break;
        case "mole-mania": this.updateMole(dt); break;
        case "bubble-burst": this.updateBubbles(dt); break;
        case "tower-stack": this.updateTower(dt); break;
        case "neon-dash": this.updateDash(dt); break;
        case "orbit-guard": this.updateOrbit(dt); break;
        case "reaction-rush": this.updateReaction(dt); break;
        case "laser-logic": break;
        case "lunar-lander": this.updateLander(dt);break;
        case "tidal-sorter": this.updateSorter(dt);break;
        case "rail-switch": this.updateRail(dt);break;
        case "prism-maze": d.time+=dt;break;
        case "orbit-courier": this.updateCourier(dt);break;
      }
    }

    updateBrick(dt) {
      const d=this.data,b=d.ball,p=d.paddle;
      if(this.keys.has("a")||this.keys.has("arrowleft"))p.x-=470*dt;
      if(this.keys.has("d")||this.keys.has("arrowright"))p.x+=470*dt;
      p.x=clamp(p.x, p.w/2+8,W-p.w/2-8);
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.x<b.r||b.x>W-b.r){b.vx*=-1;this.playSound("hit");}
      if(b.y<b.r){b.y=b.r;b.vy=Math.abs(b.vy);}
      if(b.vy>0&&b.y+b.r>=p.y&&b.y-b.r<=p.y+p.h&&b.x>=p.x-p.w/2&&b.x<=p.x+p.w/2){
        b.y=p.y-b.r;b.vy=-Math.abs(b.vy);b.vx+=(b.x-p.x)*2.1;this.playSound("hit");
      }
      for(const brick of d.bricks){
        if(brick.hp<=0)continue;
        if(b.x+b.r>brick.x&&b.x-b.r<brick.x+brick.w&&b.y+b.r>brick.y&&b.y-b.r<brick.y+brick.h){
          brick.hp--;b.vy*=-1;this.setScore(this.score+10);this.burst(b.x,b.y,COLORS[(Math.floor(brick.y/28))%5],8);this.playSound("pop");break;
        }
      }
      if(d.bricks.every(x=>x.hp<=0)){this.setScore(this.score+100);this.finish();return;}
      if(b.y>H+20){
        d.lives--;
        if(d.lives<=0){this.finish();return;}
        b.x=p.x;b.y=392;b.vx=rand(-120,120);b.vy=-230;this.playSound("bad");
      }
    }

    updateAsteroids(dt) {
      const d=this.data,s=d.ship;
      if(this.keys.has("a")||this.keys.has("arrowleft"))s.a-=3.7*dt;
      if(this.keys.has("d")||this.keys.has("arrowright"))s.a+=3.7*dt;
      if(this.keys.has("w")||this.keys.has("arrowup")){s.vx+=Math.cos(s.a)*260*dt;s.vy+=Math.sin(s.a)*260*dt;}
      if(this.keys.has("s")||this.keys.has("arrowdown")){s.vx*=Math.pow(.88,dt*60);s.vy*=Math.pow(.88,dt*60);}
      s.vx*=.992;s.vy*=.992;s.x=(s.x+s.vx*dt+W)%W;s.y=(s.y+s.vy*dt+H)%H;
      d.bullets=d.bullets.filter(b=>b.life>0);
      for(const b of d.bullets){b.x=(b.x+b.vx*dt+W)%W;b.y=(b.y+b.vy*dt+H)%H;b.life-=dt;}
      for(const r of d.rocks){r.x=(r.x+r.vx*dt+W)%W;r.y=(r.y+r.vy*dt+H)%H;r.a+=r.spin*dt;}
      for(const b of d.bullets){
        const hit=d.rocks.find(r=>distance(b,r)<r.r);
        if(hit){b.life=0;const ix=d.rocks.indexOf(hit);d.rocks.splice(ix,1);this.setScore(this.score+10);this.burst(hit.x,hit.y,"#a8b8ff",18);this.playSound("pop");if(hit.r>25)for(let k=0;k<2;k++)d.rocks.push(this.newRock(hit.x,hit.y,hit.r*.56));}
      }
      if(s.inv>0)s.inv-=dt;
      else if(d.rocks.some(r=>distance(s,r)<r.r+12)){d.lives--;s.x=W/2;s.y=H/2;s.vx=0;s.vy=0;s.inv=2.2;this.playSound("bad");if(d.lives<=0)this.finish();}
      if(!d.rocks.length)for(let i=0;i<5;i++)d.rocks.push(this.newRock(rand(0,W),rand(0,H),rand(25,36)));
    }

    fireAsteroid() {
      if(this.state!=="running"||this.data.bullets.length>8)return;
      const s=this.data.ship;this.data.bullets.push({x:s.x+Math.cos(s.a)*16,y:s.y+Math.sin(s.a)*16,vx:s.vx+Math.cos(s.a)*430,vy:s.vy+Math.sin(s.a)*430,life:1.15});this.playSound("step");
    }

    updateSpace(dt) {
      const d=this.data,p=d.player;
      if(this.keys.has("a")||this.keys.has("arrowleft"))p.x-=340*dt;
      if(this.keys.has("d")||this.keys.has("arrowright"))p.x+=340*dt;
      p.x=clamp(p.x,28,W-28);
      for(const b of d.shots)b.y-=440*dt;
      d.shots=d.shots.filter(b=>b.y>-20);
      for(const b of d.enemyShots)b.y+=230*(d.enemyShotSpeed||1)*dt;
      d.enemyShots=d.enemyShots.filter(b=>b.y<H+20);
      let left=Infinity,right=-Infinity;
      for(const e of d.enemies)if(e.alive){left=Math.min(left,e.x);right=Math.max(right,e.x);}
      const speed=(45+this.score*.18)*(d.enemySpeedMultiplier||1);
      if(right>W-25&&d.enemyDir>0||left<25&&d.enemyDir<0){d.enemyDir*=-1;for(const e of d.enemies)if(e.alive)e.y+=22;}
      for(const e of d.enemies)if(e.alive)e.x+=d.enemyDir*speed*dt;
      for(const b of d.shots){
        const hit=d.enemies.find(e=>e.alive&&Math.abs(e.x-b.x)<22&&Math.abs(e.y-b.y)<16);
        if(hit){hit.alive=false;b.y=-50;this.setScore(this.score+10);this.burst(hit.x,hit.y,"#ffca82",9);this.playSound("pop");}
      }
      d.enemyFire+=dt;
      if(d.enemyFire>(d.enemyFireInterval||1.1)){d.enemyFire=0;const living=d.enemies.filter(e=>e.alive);if(living.length){const e=living[Math.floor(rand(0,living.length))];d.enemyShots.push({x:e.x,y:e.y+14});}}
      if(d.enemyShots.some(b=>Math.abs(b.x-p.x)<19&&Math.abs(b.y-420)<17)){d.enemyShots=[];d.lives--;this.playSound("bad");if(d.lives<=0){this.finish();return;}}
      if(d.enemies.some(e=>e.alive&&e.y>392)){this.finish();return;}
      if(d.enemies.every(e=>!e.alive)){for(let row=0;row<(d.enemyRows||4);row++)for(let col=0;col<9;col++)d.enemies.push({x:105+col*64,y:54+row*42,alive:true});}
    }

    fireSpace() {
      if(this.state!=="running"||this.data.shots.length>3)return;
      this.data.shots.push({x:this.data.player.x,y:405});this.playSound("step");
    }

    flap() { if(this.state==="running"){this.data.player.vy=-350;this.playSound("hit");this.burst(this.data.player.x-10,this.data.player.y,"#8ee6cb",5);} }

    updateCloud(dt) {
      const d=this.data,p=d.player;
      p.vy+=780*dt;p.y+=p.vy*dt;
      const currentPipeSpeed=(d.pipeSpeed||220)+this.time*8;
      for(const o of d.obstacles)o.x-=currentPipeSpeed*dt;
      for(let i=0;i<d.obstacles.length;i++){
        const o=d.obstacles[i];
        if(o.x<-90){const max=Math.max(...d.obstacles.map(x=>x.x));d.obstacles[i]=this.newPipe(max+320);}
        const within=p.x+17>o.x&&p.x-17<o.x+78;
        if(within&&(p.y-15<o.gapY-o.gapW/2||p.y+15>o.gapY+o.gapW/2)){this.finish();return;}
        if(!o.passed&&o.x+78<p.x){o.passed=true;this.setScore(this.score+1);this.playSound("pop");}
      }
      if(p.y<0||p.y>H-20)this.finish();
    }

    makeClimberPlatform(x,y,w,safe=false) {
      const progress=Math.max(0,this.score||0);
      const breakChance=Math.min(.42,.28+progress*.00045);
      return {
        x,y,w,
        breakable:!safe&&Math.random()<breakChance,
        cracking:false,
        breakTimer:0,
        broken:false
      };
    }

    updateClimber(dt) {
      const d=this.data,p=d.player;
      if(this.keys.has("a")||this.keys.has("arrowleft"))p.x-=260*dt;
      if(this.keys.has("d")||this.keys.has("arrowright"))p.x+=260*dt;
      p.x=(p.x+W)%W;
      for(const q of d.platforms){
        if(q.cracking&&!q.broken){
          q.breakTimer-=dt;
          if(q.breakTimer<=0){
            q.broken=true;
            this.burst(q.x+q.w/2,q.y,"#d4b17b",12);
            this.playSound("bad");
          }
        }
      }
      p.vy+=620*dt;p.y+=p.vy*dt;
      if(p.vy>0){
        const landed=d.platforms.find(q=>!q.broken&&!q.cracking&&p.x+15>q.x&&p.x-15<q.x+q.w&&p.y+17>=q.y&&p.y+17-p.vy*dt<=q.y);
        if(landed){
          p.y=landed.y-18;p.vy=-(d.jumpPower||440);this.playSound("hit");
          if(landed.breakable){landed.cracking=true;landed.breakTimer=.24;}
        }
      }
      if(p.y<210){
        const shift=210-p.y;p.y=210;d.height+=shift;this.setScore(Math.floor(d.height/5));
        for(const q of d.platforms)q.y+=shift;
        for(let i=0;i<d.platforms.length;i++){
          if(d.platforms[i].y>H+20){
            const active=d.platforms.filter(q=>!q.broken&&!q.cracking);
            const top=(active.length?active:d.platforms).reduce((best,q)=>q.y<best.y?q:best,active.length?active[0]:d.platforms[0]);
            const ramp=Math.min(24,this.score*.085);
            const shrink=Math.min(52,this.score*.22);
            const minWidth=Math.max(30,(d.platformWidthMin||80)-shrink*.72);
            const maxWidth=Math.max(minWidth+7,(d.platformWidthMax||125)-shrink);
            const w=rand(minWidth,maxWidth);
            const x=clamp(top.x+rand(-145,145),15,W-w-15);
            d.platforms[i]=this.makeClimberPlatform(x,top.y-((d.platformGap||64)+ramp),w);
          }
        }
      }
      if(p.y>H+25)this.finish();
    }

    memoryLayout() {
      const cols=this.difficulty==="easy"?4:this.difficulty==="hard"?8:6;
      const gapX=this.difficulty==="hard"?6:8,gapY=8,cardH=68;
      const margin=24,cardW=(W-margin*2-gapX*(cols-1))/cols;
      const rows=Math.ceil(this.data.deck.length/cols),totalH=rows*cardH+(rows-1)*gapY;
      return {cols,gapX,gapY,cardW,cardH,x0:(W-(cols*cardW+(cols-1)*gapX))/2,y0:(H-totalH)/2+12};
    }

    memoryPick(p) {
      const d=this.data,layout=this.memoryLayout();
      const col=Math.floor((p.x-layout.x0)/(layout.cardW+layout.gapX));
      const row=Math.floor((p.y-layout.y0)/(layout.cardH+layout.gapY));
      if(col<0||col>=layout.cols||row<0||row>=Math.ceil(d.deck.length/layout.cols)||d.lock>0)return;
      const cardX=layout.x0+col*(layout.cardW+layout.gapX),cardY=layout.y0+row*(layout.cardH+layout.gapY);
      if(p.x<cardX||p.x>cardX+layout.cardW||p.y<cardY||p.y>cardY+layout.cardH)return;
      const index=row*layout.cols+col;
      if(d.matched.has(index)||d.open.includes(index))return;
      d.open.push(index);this.playSound("step");
      if(d.open.length===2){
        d.moves++;this.setScore(d.moves);
        const [a,b]=d.open;
        if(d.deck[a]===d.deck[b]){
          d.matched.add(a);d.matched.add(b);d.open=[];this.burst(p.x,p.y,"#8ee6cb",9);this.playSound("win");
          if(d.matched.size===d.deck.length)this.finish();
        }else d.lock=.72;
      }
    }

    placeMines(safeIndex) {
      const d=this.data,safeX=safeIndex%d.cols,safeY=Math.floor(safeIndex/d.cols);
      let placed=0;
      while(placed<d.mines){
        const i=Math.floor(rand(0,d.tiles.length)),x=i%d.cols,y=Math.floor(i/d.cols);
        if(Math.abs(x-safeX)<=1&&Math.abs(y-safeY)<=1||d.tiles[i].mine)continue;
        d.tiles[i].mine=true;placed++;
      }
      for(let i=0;i<d.tiles.length;i++){
        const x=i%d.cols,y=Math.floor(i/d.cols);let n=0;
        for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){
          const nx=x+xx,ny=y+yy;if(nx<0||ny<0||nx>=d.cols||ny>=d.rows)continue;
          if(d.tiles[ny*d.cols+nx].mine)n++;
        }
        d.tiles[i].n=n;
      }
    }

    

    revealMine(i) {
      const d=this.data,t=d.tiles[i];
      if(!t||t.open||t.flag||this.state==="over")return;
      t.open=true;
      if(t.mine){
        d.lost=true;d.explodedIndex=i;
        this.burst(d.offsetX+(i%d.cols)*50+25,d.offsetY+Math.floor(i/d.cols)*42+21,"#ff829b",16);
        this.playSound("bad");this.finish();return;
      }
      d.revealed++;this.setScore(d.revealed);
      if(t.n===0){
        const x=i%d.cols,y=Math.floor(i/d.cols);
        for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){
          const nx=x+xx,ny=y+yy;if(nx<0||ny<0||nx>=d.cols||ny>=d.rows)continue;
          const ni=ny*d.cols+nx;
          if(!d.tiles[ni].open&&!d.tiles[ni].flag)this.revealMine(ni);
          if(this.state==="over")return;
        }
      }
      if(d.revealed===d.tiles.length-d.mines){this.setScore(100+d.revealed);this.finish();}
    }

    

    minePick(p,flag) {
      const d=this.data,col=Math.floor((p.x-d.offsetX)/50),row=Math.floor((p.y-d.offsetY)/42);
      if(col<0||col>=d.cols||row<0||row>=d.rows||this.state==="over")return;
      const i=row*d.cols+col,t=d.tiles[i];
      if(flag){
        if(!t.open&&(t.flag||d.flags<d.mines)){t.flag=!t.flag;d.flags+=t.flag?1:-1;this.playSound("step");this.draw();}
        return;
      }
      if(t.flag)return;
      if(d.first){this.placeMines(i);d.first=false;}
      this.revealMine(i);this.draw();
    }

    

    nextSimon() {
      const d=this.data;d.sequence.push(Math.floor(rand(0,4)));d.playIndex=0;d.playTimer=.35;d.active=-1;d.playing=true;d.input=0;
    }

    updateSimon(dt) {
      const d=this.data;
      if(!d.playing)return;
      d.playTimer-=dt;
      if(d.playTimer<=0){
        if(d.active===-1){
          if(d.playIndex>=d.sequence.length){d.playing=false;d.input=0;return;}
          d.active=d.sequence[d.playIndex];d.playTimer=d.activeDuration||.46;this.playSound("hit");
        }else{
          d.active=-1;d.playIndex++;d.playTimer=d.betweenDuration||.18;
        }
      }
    }

    simonPick(index) {
      const d=this.data;
      if(this.state!=="running"||d.playing||index<0||index>3)return;
      d.active=index;this.playSound("hit");
      if(d.sequence[d.input]!==index){this.finish();return;}
      d.input++;d.totalSteps++;this.setScore(d.totalSteps);
      this.burst(240+(index%2)*240,150+Math.floor(index/2)*150,COLORS[index],5);
      if(d.input>=d.sequence.length){if(d.sequence.length>=(d.maxLength||18)){this.finish();return;}d.active=-1;d.step++;this.nextSimon();}
    }

    

    padAt(p){return (p.x>=W/2?1:0)+(p.y>=H/2?2:0);}

    updateMole(dt) {
      const d=this.data;d.remaining-=dt;d.switchTimer-=dt;
      if(d.remaining<=0){this.finish();return;}
      if(d.switchTimer<=0){d.active=Math.floor(rand(0,9));d.switchTimer=rand(d.switchMin||.38,d.switchMax||.8);}
    }

    molePick(p) {
      const col=Math.floor((p.x-155)/140),row=Math.floor((p.y-75)/125);
      if(col<0||col>2||row<0||row>2)return;
      const i=row*3+col;
      if(i===this.data.active){this.data.hit++;this.setScore(this.score+1);this.playSound("pop");this.burst(p.x,p.y,"#ffcb79",9);this.data.active=-1;this.data.switchTimer=this.data.hitDelay||.22;}
      else this.playSound("bad");
    }

    updateBubbles(dt) {
      const d=this.data;d.remaining-=dt;
      if(d.remaining<=0){this.finish();return;}
      for(const b of d.bubbles){
        b.x+=b.vx*dt;b.y+=b.vy*dt;
        if(b.x<b.r||b.x>W-b.r)b.vx*=-1;
        if(b.y<-b.r){b.y=H+rand(10,100);b.x=rand(25,W-25);}
      }
    }

    bubblePick(p) {
      const b=this.data.bubbles.find(q=>distance(q,p)<q.r+4);
      if(!b)return;
      this.setScore(this.score+1);this.playSound("pop");this.burst(b.x,b.y,"hsl("+b.h+" 90% 72%)",13);
      Object.assign(b,this.newBubble(),{y:H+rand(20,130)});
    }

    updateTower(dt) {
      const d=this.data,m=d.moving;
      m.x+=d.dir*d.speed*dt;
      if(m.x<35){m.x=35;d.dir=1;}
      if(m.x+m.w>W-35){m.x=W-35-m.w;d.dir=-1;}
      if(d.placeAnim){
        d.placeAnim.elapsed+=dt;
        if(d.placeAnim.elapsed>=d.placeAnim.duration)d.placeAnim=null;
      }
      if(d.scrollAnim){
        d.scrollAnim.elapsed+=dt;
        if(d.scrollAnim.elapsed>=d.scrollAnim.duration)d.scrollAnim=null;
      }
    }

    dropBlock() {
      if(this.state!=="running"||this.id!=="tower-stack")return;
      const d=this.data,m=d.moving,base=d.blocks[d.blocks.length-1];
      const left=Math.max(m.x,base.x),right=Math.min(m.x+m.w,base.x+base.w),width=right-left;
      if(width<12){this.finish();return;}
      this.burst(left+width/2,m.y,"#8ee6cb",14);this.playSound("hit");
      d.blocks.push({x:left,y:m.y,w:width});
      d.placeAnim={index:d.blocks.length-1,elapsed:0,duration:.34,fromOffset:-18};
      this.setScore(this.score+1);
      d.moving={x:d.dir>0?30:W-width-30,y:m.y-30,w:width};
      d.speed=Math.min(780,d.speed+(d.speedIncrement||12));
      if(d.moving.y<105){
        const currentOffset=d.scrollAnim
          ? d.scrollAnim.offset*(1-Math.pow(clamp(d.scrollAnim.elapsed/d.scrollAnim.duration,0,1),3))
          : 0;
        for(const block of d.blocks)block.y+=32;
        d.moving.y+=32;
        d.blocks=d.blocks.filter(block=>block.y<H+45);
        d.scrollAnim={offset:currentOffset+32,elapsed:0,duration:.52};
      }
    }

    jump() {
      const p=this.data.player;
      if(this.state==="running"&&p&&p.ground){p.vy=-470;p.ground=false;this.playSound("hit");}
    }

    updateDash(dt) {
      const d=this.data,p=d.player;
      d.world+=dt*(260+this.score*.45);
      p.vy+=1250*dt;p.y+=p.vy*dt;
      if(p.y>=370){p.y=370;p.vy=0;p.ground=true;}
      d.spawn-=dt;
      if(d.spawn<=0){
        d.obstacles.push({x:W+30,w:rand(26,38),h:rand(d.obstacleHeightMin||30,d.obstacleHeightMax||58)});
        const spawnScale=Math.max(.52,1-this.time*.006);
        d.spawn=rand(d.spawnMin||1.05,d.spawnMax||1.5)*spawnScale;
      }
      const speed=(285+this.time*10)*(d.speedMultiplier||1);
      for(const o of d.obstacles)o.x-=speed*dt;
      d.obstacles=d.obstacles.filter(o=>o.x>-60);
      this.setScore(Math.floor(this.time));
      const playerLeft=p.x-16,playerRight=p.x+16,playerTop=p.y-17,playerBottom=p.y+17;
      if(d.obstacles.some(o=>{
        const obstacleTop=390-o.h;
        return playerRight>o.x+2&&playerLeft<o.x+o.w-2&&playerBottom>obstacleTop+2&&playerTop<390;
      }))this.finish();
    }

    

    updateOrbit(dt) {
      const d=this.data;
      if(this.keys.has("a")||this.keys.has("arrowleft"))d.angle-=3.35*dt;
      if(this.keys.has("d")||this.keys.has("arrowright"))d.angle+=3.35*dt;
      d.spawn-=dt;
      if(d.spawn<=0){
        d.hazards.push({a:rand(0,Math.PI*2),r:258,spin:rand(-.28,.28),speed:rand(d.hazardSpeedMin||105,d.hazardSpeedMax||132)});
        d.spawn=rand(d.spawnMin||.88,d.spawnMax||1.18);
      }
      const remaining=[];
      for(const h of d.hazards){
        h.a+=h.spin*dt;
        const previousRadius=h.r;h.r-=h.speed*dt;
        const count=d.defenderCount||2;
        const caught=Array.from({length:count},(_,index)=>{
          const defenderAngle=d.angle+(Math.PI*2*index/count);
          return Math.abs(Math.atan2(Math.sin(h.a-defenderAngle),Math.cos(h.a-defenderAngle)));
        }).some(delta=>delta<.3);
        const crossedOrbit=previousRadius>=d.orbit&&h.r<=d.orbit;
        if(crossedOrbit&&caught){
          this.setScore(this.score+10);
          const x=d.center.x+Math.cos(h.a)*d.orbit,y=d.center.y+Math.sin(h.a)*d.orbit;
          this.burst(x,y,"#8ee6cb",10);this.playSound("pop");continue;
        }
        if(h.r<=42){
          d.lives--;this.playSound("bad");
          if(d.lives<=0){this.finish();return;}
          continue;
        }
        remaining.push(h);
      }
      d.hazards=remaining;
    }

    

    updateReaction(dt) {
      const d=this.data;d.phaseTime+=dt;
      if(d.phase==="wait"&&d.phaseTime>=d.delay){d.phase="green";d.phaseTime=0;this.playSound("win");}
      if(d.phase==="next"&&d.phaseTime>=.6){
        if(d.round>=d.rounds){this.finish();return;}
        d.phase="wait";d.phaseTime=0;d.delay=rand(d.delayMin||1.3,d.delayMax||3.1);
      }
    }

    reactionClick() {
      const d=this.data;
      if(this.state!=="running")return;
      if(d.phase==="wait"){d.early=true;this.playSound("bad");this.finish();return;}
      if(d.phase==="green"){
        const reaction=Math.round(d.phaseTime*1000);
        const points=Math.max(0,1000-reaction);
        d.reactionTotal+=points;d.round++;d.lastReaction=reaction;
        this.setScore(d.reactionTotal);
        this.burst(W/2,H/2,"#8ee6cb",16);this.playSound("hit");
        d.phase=d.round>=d.rounds?"next":"next";d.phaseTime=0;
      }
    }

    toggleLight(i) {
      const d=this.data,n=5,row=Math.floor(i/n),col=i%n;
      [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{
        const x=col+dx,y=row+dy;if(x>=0&&x<n&&y>=0&&y<n)d.lights[y*n+x]=!d.lights[y*n+x];
      });
    }

    solveLights() {
      const n=5;
      for(let mask=0;mask<(1<<n);mask++){
        const grid=this.data.lights.slice();
        const moves=[];
        const press=index=>{
          const row=Math.floor(index/n),col=index%n;
          [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{
            const x=col+dx,y=row+dy;
            if(x>=0&&x<n&&y>=0&&y<n)grid[y*n+x]=!grid[y*n+x];
          });
          moves.push(index);
        };
        for(let col=0;col<n;col++)if(mask&(1<<col))press(col);
        for(let row=1;row<n;row++){
          for(let col=0;col<n;col++)if(grid[(row-1)*n+col])press(row*n+col);
        }
        if(grid.every(value=>!value))return moves;
      }
      return null;
    }

    laserHint() {
      if(this.id!=="laser-logic"||this.state==="over")return;
      if(this.state==="ready")this.start();
      if(this.data.hintsUsed>=5)return;
      const solution=this.solveLights();
      if(!solution||!solution.length)return;
      this.data.hintsUsed++;
      this.updateLaserHintButton();
      this.data.hintCell=solution[0];
      this.playSound("step");
      this.draw();
    }

    laserPick(p) {
      const d=this.data,col=Math.floor((p.x-d.offsetX)/d.cell),row=Math.floor((p.y-d.offsetY)/d.cell);
      if(col<0||row<0||col>=5||row>=5)return;
      const index=row*5+col;
      this.toggleLight(index);d.hintCell=-1;d.moves++;this.playSound("step");
      if(d.lights.every(v=>!v)){this.setScore(d.moves);this.burst(W/2,H/2,"#8ee6cb",30);this.finish();}
    }

    setRailLane(lane){const d=this.data,next=clamp(lane,0,2);if(next===d.lane)return;const progress=d.switchAnim>0?1-d.switchAnim/.18:1;d.visualFrom=d.visualFrom+(d.visualTo-d.visualFrom)*progress;d.visualTo=next;d.switchAnim=.18;d.lane=next;d.switchFlash=.34;d.flashLane=next;this.playSound("step");}
    updateLander(dt){
      const d=this.data,s=d.ship;
      if(this.keys.has("arrowleft")||this.keys.has("a"))s.angle=-.48;else if(this.keys.has("arrowright")||this.keys.has("d"))s.angle=.48;else s.angle*=.88;
      const thrusting=(this.keys.has("arrowup")||this.keys.has("w")||d.touchThrust)&&d.fuel>0;d.thrusting=thrusting;
      if(thrusting){s.vx+=Math.sin(s.angle)*150*dt;s.vy-=Math.cos(s.angle)*d.thrust*dt;d.fuel=Math.max(0,d.fuel-18*dt);if(this.time>d.soundAt){this.playSound("step");d.soundAt=this.time+.18;}}
      s.vy+=d.gravity*dt;s.vx+=d.wind*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.x<12||s.x>708)s.vx*=-.7;s.x=clamp(s.x,12,708);
      if(s.y>405){const safe=Math.abs(s.vx)<42&&s.vy<52&&s.x>d.pad.x-d.pad.w/2&&s.x<d.pad.x+d.pad.w/2;if(safe){this.setScore(Math.floor(d.fuel+500));this.finish();}else this.finish();}
    }
    updateSorter(dt){
      const d=this.data;d.spawn-=dt;d.colorTimer-=dt;
      if(d.colorTimer<=0){d.color=(d.color+1)%3;d.colorTimer=d.colorInterval;d.combo=0;this.playSound("step");}
      if(this.keys.has("arrowleft")||this.keys.has("a"))d.basket-=340*dt;if(this.keys.has("arrowright")||this.keys.has("d"))d.basket+=340*dt;d.basket=clamp(d.basket,35,685);
      if(d.spawn<=0){d.items.push({x:rand(30,690),y:-18,color:Math.floor(rand(0,3)),r:rand(14,21),phase:rand(0,Math.PI*2),drift:rand(-d.drift,d.drift),driftRate:rand(1.2,2.7),speed:rand(.9,1.13)});d.spawn=rand(d.spawnMin,d.spawnMax);}
      for(const item of d.items){item.y+=d.fallSpeed*item.speed*dt;item.x=clamp(item.x+Math.sin(this.time*item.driftRate+item.phase)*item.drift*dt,18,702);
        if(item.y>=402&&item.y<=454&&Math.abs(item.x-d.basket)<48){if(item.color===d.color){d.combo++;this.setScore(this.score+1);this.burst(item.x,item.y,d.colors[item.color],5);this.playSound("pop");}else{d.mistakes=Math.min(d.maxMistakes,d.mistakes+1);d.combo=0;this.playSound("bad");}item.caught=true;}
        else if(item.y>454){if(item.color===d.color){d.mistakes=Math.min(d.maxMistakes,d.mistakes+1);d.combo=0;this.playSound("bad");}item.caught=true;}
        if(d.mistakes>=d.maxMistakes)break;
      }
      d.items=d.items.filter(i=>!i.caught&&i.y<H+28);if(d.mistakes>=d.maxMistakes)this.finish();
    }
    updateRail(dt){
      const d=this.data;d.distance+=dt;d.spawn-=dt;d.switchFlash=Math.max(0,d.switchFlash-dt);d.switchAnim=Math.max(0,d.switchAnim-dt);
      if(d.spawn<=0){d.trains.push({lane:Math.floor(rand(0,3)),y:-112,h:96,scored:false,phase:rand(0,Math.PI*2)});d.spawn=rand(d.spawnMin,d.spawnMax);}
      for(const train of d.trains){train.y+=d.speed*dt;
        if(train.lane===d.lane&&train.y+train.h>385&&train.y<445){this.burst(140+d.lane*180,410,"#ff778e",22);this.playSound("bad");this.finish();return;}
        if(train.y>H&&!train.scored){this.setScore(this.score+10);train.scored=true;this.burst(140+train.lane*180,H-12,"#8ee6cb",5);}
      }
      d.trains=d.trains.filter(t=>t.y<H+110);d.speed+=d.acceleration*dt;
    }
    tracePrism(){
      const d=this.data;let x=55,y=230,dir=0;const segments=[],visited=[],seen=new Set();const slash=[3,2,1,0],backslash=[1,0,3,2];
      for(let step=0;step<d.layout.length+1;step++){
        let best=-1,bestDistance=Infinity;
        d.layout.forEach((mirror,index)=>{let along=Infinity;
          if((dir===0||dir===2)&&Math.abs(mirror.y-y)<.5)along=(mirror.x-x)*(dir===0?1:-1);
          else if((dir===1||dir===3)&&Math.abs(mirror.x-x)<.5)along=(mirror.y-y)*(dir===1?1:-1);
          if(along>6&&along<bestDistance){bestDistance=along;best=index;}
        });
        if(best<0){const edge=dir===0?{x:700,y}:dir===2?{x:20,y}:dir===1?{x,y:440}:{x,y:20};segments.push({x1:x,y1:y,x2:edge.x,y2:edge.y});return {segments,visited,success:dir===0&&Math.abs(y-230)<22&&x<666&&edge.x>=666};}
        const mirror=d.layout[best];segments.push({x1:x,y1:y,x2:mirror.x,y2:mirror.y});visited.push(best);const key=best+":"+dir;if(seen.has(key))return {segments,visited,success:false};seen.add(key);
        dir=(d.mirrors[best]===0?slash:backslash)[dir];x=mirror.x;y=mirror.y;
      }
      return {segments,visited,success:false};
    }
    prismPick(p){
      const index=this.data.layout.findIndex(m=>Math.hypot(m.x-p.x,m.y-p.y)<35);if(index<0)return;this.data.mirrors[index]^=1;this.data.lastMirror=index;this.data.moves++;this.playSound("step");
      if(this.tracePrism().success){this.setScore(Math.max(1,Math.round(this.data.time)));this.playSound("win");this.burst(666,230,"#8ee6cb",34);this.finish();}
    }
    updateCourier(dt){
      const d=this.data;if(this.keys.has("arrowleft")||this.keys.has("a"))d.angle-=d.speed*dt;if(this.keys.has("arrowright")||this.keys.has("d"))d.angle+=d.speed*dt;d.angle=(d.angle+Math.PI*2)%(Math.PI*2);d.spawn-=dt;
      if(d.spawn<=0){d.items.push({a:rand(0,Math.PI*2),lane:Math.floor(rand(0,3)),kind:Math.random()<d.mineChance?"mine":"parcel",drift:rand(-.16,.16)});d.spawn=rand(d.spawnMin,d.spawnMax);}
      const radius=d.radii[d.lane],x=d.center.x+Math.cos(d.angle)*radius,y=d.center.y+Math.sin(d.angle)*radius;d.trail.push({x,y,life:.38});d.trail.forEach(p=>p.life-=dt);d.trail=d.trail.filter(p=>p.life>0);
      for(const item of d.items){item.a=(item.a+item.drift*dt+Math.PI*2)%(Math.PI*2);const delta=Math.abs(Math.atan2(Math.sin(item.a-d.angle),Math.cos(item.a-d.angle)));
        if(item.lane===d.lane&&delta<.14){if(item.kind==="parcel"){d.delivered++;d.combo++;this.setScore(this.score+10+Math.min(20,d.combo*2));this.playSound("pop");this.burst(x,y,"#ffcb79",9);}else{d.lives--;d.combo=0;this.playSound("bad");this.burst(x,y,"#ff7189",18);}item.hit=true;}
      }
      d.items=d.items.filter(i=>!i.hit);if(d.lives<=0)this.finish();
    }
    drawLander(c,d){
      const s=d.ship,en=document.documentElement.lang==="en";
      c.fillStyle="#172238";c.beginPath();c.moveTo(0,330);c.lineTo(95,286);c.lineTo(180,318);c.lineTo(284,270);c.lineTo(380,320);c.lineTo(500,278);c.lineTo(612,312);c.lineTo(720,274);c.lineTo(720,460);c.lineTo(0,460);c.closePath();c.fill();
      c.fillStyle="#273247";c.beginPath();c.moveTo(0,372);c.lineTo(110,344);c.lineTo(220,365);c.lineTo(330,340);c.lineTo(460,370);c.lineTo(590,338);c.lineTo(720,366);c.lineTo(720,460);c.lineTo(0,460);c.closePath();c.fill();
      const ground=c.createLinearGradient(0,396,0,460);ground.addColorStop(0,"#858da0");ground.addColorStop(.24,"#596276");ground.addColorStop(1,"#303a50");c.fillStyle=ground;c.beginPath();c.moveTo(0,414);c.lineTo(210,400);c.lineTo(410,414);c.lineTo(720,402);c.lineTo(720,460);c.lineTo(0,460);c.closePath();c.fill();
      for(let i=0;i<7;i++){const x=45+i*103,y=426+(i%3)*8;c.fillStyle="rgba(13,20,34,.24)";c.beginPath();c.ellipse(x,y,18+(i%2)*8,5+(i%3),0,0,Math.PI*2);c.fill();}
      c.save();c.shadowColor="#8ee6cb";c.shadowBlur=18;c.fillStyle="#8ee6cb";c.fillRect(d.pad.x-d.pad.w/2,402,d.pad.w,5);c.shadowBlur=0;c.fillStyle="#d3f7ee";c.fillRect(d.pad.x-d.pad.w/2+8,407,d.pad.w-16,3);c.strokeStyle="rgba(220,255,245,.72)";c.lineWidth=2;c.beginPath();c.moveTo(d.pad.x-d.pad.w/2,398);c.lineTo(d.pad.x-d.pad.w/2,415);c.moveTo(d.pad.x+d.pad.w/2,398);c.lineTo(d.pad.x+d.pad.w/2,415);c.stroke();c.restore();
      c.save();c.translate(s.x,s.y);c.rotate(s.angle);
      if(d.thrusting){const flame=17+Math.sin(this.time*42)*7;c.shadowColor="#ff9a54";c.shadowBlur=18;c.fillStyle="#ff9b55";c.beginPath();c.moveTo(-8,12);c.lineTo(0,12+flame);c.lineTo(8,12);c.closePath();c.fill();c.fillStyle="#fff0b0";c.beginPath();c.moveTo(-3,12);c.lineTo(0,flame*.72+12);c.lineTo(3,12);c.closePath();c.fill();}
      c.shadowBlur=0;c.strokeStyle="#d5d9df";c.lineWidth=4;c.lineCap="round";c.beginPath();c.moveTo(-9,6);c.lineTo(-20,25);c.lineTo(-28,27);c.moveTo(9,6);c.lineTo(20,25);c.lineTo(28,27);c.stroke();
      c.fillStyle="#c6a86a";c.beginPath();c.moveTo(-15,5);c.lineTo(-11,-9);c.lineTo(-7,-16);c.lineTo(7,-16);c.lineTo(11,-9);c.lineTo(15,5);c.lineTo(10,14);c.lineTo(-10,14);c.closePath();c.fill();
      c.fillStyle="#dce5ef";c.beginPath();c.moveTo(-11,-12);c.lineTo(-6,-24);c.lineTo(6,-24);c.lineTo(11,-12);c.lineTo(8,2);c.lineTo(-8,2);c.closePath();c.fill();
      c.fillStyle="#31516c";c.beginPath();c.moveTo(-6,-18);c.lineTo(6,-18);c.lineTo(8,-7);c.lineTo(-8,-7);c.closePath();c.fill();c.strokeStyle="#f7d88e";c.lineWidth=2;c.stroke();
      c.fillStyle="#dce6f4";c.fillRect(-18,1,36,4);c.fillStyle="#e0b96f";c.fillRect(-23,5,7,5);c.fillRect(16,5,7,5);c.restore();
      c.fillStyle="#e8efff";c.font="700 13px system-ui";c.fillText(en?"FUEL":"TREIBSTOFF",22,28);c.fillStyle="rgba(255,255,255,.14)";c.fillRect(22,39,150,9);c.fillStyle=d.fuel<25?"#ff778e":"#8ee6cb";c.fillRect(22,39,150*d.fuel/100,9);c.strokeStyle="rgba(220,232,255,.35)";c.strokeRect(22,39,150,9);
      c.fillStyle="#dbe5f8";c.font="12px system-ui";c.fillText((en?"Vertical ":"Senkrecht ")+Math.round(s.vy)+" m/s",22,68);c.fillText((en?"Sideways ":"Seitlich ")+Math.round(s.vx)+" m/s",22,86);
      c.fillStyle="#aab9d1";c.font="11px system-ui";c.textAlign="right";c.fillText(en?"LANDING ZONE":"LANDEZONE",d.pad.x,390);c.textAlign="left";if(d.thrusting){c.fillStyle="#ffcb79";c.font="11px system-ui";c.fillText(en?"THRUST ACTIVE":"SCHUB AKTIV",W-150,30);}
    }
    drawSorter(c,d){
      const colors=d.colors,en=document.documentElement.lang==="en",names=en?["MINT","ROSE","GOLD"]:["MINT","ROSA","GOLD"];
      c.fillStyle="rgba(17,29,47,.82)";c.fillRect(16,14,688,66);c.strokeStyle="rgba(160,190,235,.22)";c.strokeRect(16,14,688,66);c.fillStyle="#dce7ff";c.font="700 12px system-ui";c.fillText(en?"CATCH THIS COLOR":"DIESE FARBE FANGEN",30,34);
      for(let i=0;i<3;i++){const x=245+i*88,active=i===d.color;c.fillStyle=active?"rgba(255,255,255,.14)":"rgba(255,255,255,.04)";c.fillRect(x,23,76,42);c.strokeStyle=active?colors[i]:"rgba(200,215,240,.12)";c.lineWidth=active?3:1;c.strokeRect(x,23,76,42);c.fillStyle=colors[i];c.beginPath();c.arc(x+17,44,8,0,Math.PI*2);c.fill();c.fillStyle=active?"#fff":"#aab8cf";c.font="700 11px system-ui";c.fillText(names[i],x+30,48);}
      c.fillStyle="#e5eeff";c.font="12px system-ui";c.fillText((en?"MISSES ":"FEHLER ")+d.mistakes+"/"+d.maxMistakes,28,101);c.fillText((en?"STREAK ":"SERIE ")+d.combo,185,101);c.fillText((en?"NEXT COLOR":"FARBWECHSEL"),360,101);c.fillStyle="rgba(255,255,255,.12)";c.fillRect(360,110,230,4);c.fillStyle=colors[d.color];c.fillRect(360,110,230*clamp(d.colorTimer/d.colorInterval,0,1),4);
      c.strokeStyle="rgba(110,160,210,.16)";c.lineWidth=1;for(let x=45;x<W;x+=90){c.beginPath();c.moveTo(x,112);c.lineTo(x,H-22);c.stroke();}
      d.items.forEach(i=>{const g=c.createRadialGradient(i.x-i.r*.3,i.y-i.r*.35,2,i.x,i.y,i.r*1.35);g.addColorStop(0,"#ffffff");g.addColorStop(.2,colors[i.color]);g.addColorStop(1,"rgba(15,24,40,.35)");c.shadowColor=colors[i.color];c.shadowBlur=12;c.fillStyle=g;c.beginPath();c.arc(i.x,i.y,i.r,0,Math.PI*2);c.fill();c.shadowBlur=0;c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=1.5;c.beginPath();c.arc(i.x,i.y,i.r*.68,-2.4,-.7);c.stroke();});
      const basketY=420;c.shadowColor=colors[d.color];c.shadowBlur=16;c.fillStyle=colors[d.color];c.beginPath();c.moveTo(d.basket-48,basketY-10);c.lineTo(d.basket-38,basketY+18);c.lineTo(d.basket+38,basketY+18);c.lineTo(d.basket+48,basketY-10);c.closePath();c.fill();c.shadowBlur=0;c.strokeStyle="#eaf4ff";c.lineWidth=3;c.beginPath();c.moveTo(d.basket-54,basketY-12);c.lineTo(d.basket+54,basketY-12);c.stroke();
    }
    drawRail(c,d){
      const centers=[140,320,500],scroll=(d.distance*d.speed*.82)%54;
      for(let lane=0;lane<3;lane++){const x=centers[lane],active=lane===d.lane;c.fillStyle=active?"rgba(93,187,172,.15)":"rgba(255,255,255,.025)";c.fillRect(70+lane*180,0,140,H);if(active){c.fillStyle="rgba(142,230,203,.07)";c.fillRect(70+lane*180,0,140,H);}c.strokeStyle="rgba(130,150,180,.2)";c.lineWidth=1;c.strokeRect(70+lane*180,0,140,H);
        for(let y=-54+scroll;y<H;y+=54){c.fillStyle="#45536a";c.fillRect(x-35,y,70,7);c.fillStyle="rgba(220,232,255,.16)";c.fillRect(x-33,y+1,66,2);}
        c.shadowColor=active?"#8ee6cb":"#7890b5";c.shadowBlur=active?11:3;c.strokeStyle=active?"#a8eadc":"#7789a5";c.lineWidth=5;c.beginPath();c.moveTo(x-20,0);c.lineTo(x-20,H);c.moveTo(x+20,0);c.lineTo(x+20,H);c.stroke();c.shadowBlur=0;
      }
      d.trains.forEach(t=>{const x=centers[t.lane],pulse=.5+.5*Math.sin(this.time*11+t.phase),body=c.createLinearGradient(x-34,t.y,x+34,t.y+t.h);body.addColorStop(0,"#ffb0bd");body.addColorStop(.45,"#e85f7c");body.addColorStop(1,"#8e3655");c.save();c.shadowColor="#ff6688";c.shadowBlur=15;this.rounded(c,x-31,t.y,62,t.h,12,body);c.shadowBlur=0;c.fillStyle="#542a43";c.fillRect(x-22,t.y+9,44,18);c.fillStyle="#ffc0c9";c.fillRect(x-18,t.y+12,14,11);c.fillRect(x+4,t.y+12,14,11);c.fillStyle="#6a314a";c.fillRect(x-23,t.y+37,46,22);c.fillStyle="#ff9aac";c.fillRect(x-19,t.y+41,38,4);c.fillStyle="#fff0b2";c.shadowColor="#fff0b2";c.shadowBlur=9;c.fillRect(x-19,t.y+t.h-10,9,5);c.fillRect(x+10,t.y+t.h-10,9,5);c.shadowBlur=0;c.fillStyle="#2a3042";c.fillRect(x-36,t.y+18,5,17);c.fillRect(x+31,t.y+18,5,17);c.fillStyle="#ff7189";c.globalAlpha=.55+pulse*.45;c.beginPath();c.arc(x,t.y+4,4,0,Math.PI*2);c.fill();c.globalAlpha=1;c.restore();});
      const laneProgress=d.switchAnim>0?1-d.switchAnim/.18:1,visualLane=d.visualFrom+(d.visualTo-d.visualFrom)*laneProgress,px=centers[0]+(centers[1]-centers[0])*visualLane,py=386,pulse=.5+.5*Math.sin(this.time*9);c.save();c.translate(px,py);c.shadowColor="#8ee6cb";c.shadowBlur=18+(d.switchFlash>0?12:0);c.fillStyle="#72d9bd";c.beginPath();c.moveTo(0,-30);c.lineTo(27,-13);c.lineTo(25,25);c.lineTo(-25,25);c.lineTo(-27,-13);c.closePath();c.fill();c.shadowBlur=0;c.fillStyle="#173445";c.beginPath();c.moveTo(-15,-12);c.lineTo(15,-12);c.lineTo(12,5);c.lineTo(-12,5);c.closePath();c.fill();c.fillStyle="#c5fff0";c.fillRect(-18,10,36,3);c.fillStyle="#fff1b8";c.shadowColor="#fff1b8";c.shadowBlur=10;c.globalAlpha=.5+pulse*.5;c.fillRect(-18,-28,8,5);c.fillRect(10,-28,8,5);c.globalAlpha=1;c.shadowBlur=0;c.fillStyle="#21364b";c.fillRect(-23,24,9,8);c.fillRect(14,24,9,8);c.restore();
      c.fillStyle="#f1f5ff";c.font="700 13px system-ui";c.fillText((document.documentElement.lang==="en"?"DISTANCE ":"STRECKE ")+Math.floor(d.distance*10),22,28);c.fillStyle="#a9bbd7";c.font="11px system-ui";c.fillText((document.documentElement.lang==="en"?"LANE ":"GLEIS ")+(d.lane+1),22,47);c.fillStyle="rgba(230,240,255,.68)";c.font="11px system-ui";c.fillText(document.documentElement.lang==="en"?"← / →  SWITCH TRACK":"← / →  GLEIS WECHSELN",W-205,28);
    }
    drawPrism(c,d){
      const en=document.documentElement.lang==="en",trace=this.tracePrism();c.fillStyle="rgba(18,30,50,.72)";c.fillRect(20,18,680,424);c.strokeStyle="rgba(143,178,226,.2)";c.strokeRect(20,18,680,424);c.fillStyle="#c7d8f6";c.font="700 12px system-ui";c.fillText(en?"LASER SOURCE":"LASERQUELLE",30,42);c.fillText(en?"CRYSTAL TARGET":"ZIELKRISTALL",580,42);
      c.strokeStyle="rgba(132,170,220,.15)";c.lineWidth=1;for(let x=80;x<680;x+=40){c.beginPath();c.moveTo(x,56);c.lineTo(x,425);c.stroke();}for(let y=70;y<430;y+=40){c.beginPath();c.moveTo(30,y);c.lineTo(690,y);c.stroke();}
      c.save();c.shadowColor="#ffca7a";c.shadowBlur=16;c.fillStyle="#ffca7a";c.beginPath();c.arc(55,230,12,0,Math.PI*2);c.fill();c.shadowBlur=0;c.fillStyle="#fff4d9";c.beginPath();c.arc(55,230,5,0,Math.PI*2);c.fill();c.restore();
      c.save();c.translate(666,230);c.rotate(Math.PI/6);c.shadowColor=trace.success?"#8ee6cb":"#7fa9ff";c.shadowBlur=trace.success?28:14;c.fillStyle=trace.success?"#9df4d7":"#7899cf";c.beginPath();c.moveTo(0,-22);c.lineTo(17,-10);c.lineTo(17,10);c.lineTo(0,22);c.lineTo(-17,10);c.lineTo(-17,-10);c.closePath();c.fill();c.shadowBlur=0;c.strokeStyle="#e7f7ff";c.lineWidth=2;c.stroke();c.restore();
      c.save();c.lineCap="round";c.lineJoin="round";c.strokeStyle="#6eaaff";c.lineWidth=8;c.shadowColor="#62a9ff";c.shadowBlur=18;trace.segments.forEach(s=>{c.beginPath();c.moveTo(s.x1,s.y1);c.lineTo(s.x2,s.y2);c.stroke();});c.shadowBlur=0;c.strokeStyle="#e5f4ff";c.lineWidth=2.3;trace.segments.forEach(s=>{c.beginPath();c.moveTo(s.x1,s.y1);c.lineTo(s.x2,s.y2);c.stroke();});c.restore();
      d.layout.forEach((m,i)=>{const active=trace.visited.includes(i),v=d.mirrors[i];c.save();c.translate(m.x,m.y);c.fillStyle="rgba(8,14,25,.92)";c.beginPath();c.arc(0,0,31,0,Math.PI*2);c.fill();c.strokeStyle=active?"#8ee6cb":"rgba(180,202,235,.4)";c.lineWidth=2;c.stroke();c.shadowColor=v===0?"#81baff":"#ffca7a";c.shadowBlur=14;c.strokeStyle=v===0?"#a7d6ff":"#ffd28b";c.lineWidth=8;c.lineCap="round";c.beginPath();if(v===0){c.moveTo(-16,16);c.lineTo(16,-16);}else{c.moveTo(-16,-16);c.lineTo(16,16);}c.stroke();c.shadowBlur=0;c.strokeStyle="#fff";c.lineWidth=2;c.beginPath();if(v===0){c.moveTo(-16,16);c.lineTo(16,-16);}else{c.moveTo(-16,-16);c.lineTo(16,16);}c.stroke();c.fillStyle="#e7efff";c.font="700 10px system-ui";c.textAlign="center";c.fillText(String(i+1),0,44);c.restore();});
      c.textAlign="left";c.fillStyle=trace.success?"#9cf2d5":"#aabbd6";c.font="700 12px system-ui";c.fillText(trace.success?(en?"CRYSTAL CONNECTED":"KRISTALL ERREICHT"):(en?"Rotate mirrors to guide the beam":"Drehe die Spiegel und leite den Strahl"),220,415);c.fillStyle="#dce7ff";c.font="12px system-ui";c.textAlign="right";c.fillText((en?"MOVES ":"ZÜGE ")+d.moves,675,415);c.textAlign="left";
    }
    drawCourier(c,d){
      const center=d.center,en=document.documentElement.lang==="en";c.save();d.radii.forEach((r,i)=>{const active=i===d.lane;c.beginPath();c.arc(center.x,center.y,r,0,Math.PI*2);c.strokeStyle=active?"rgba(116,225,199,.8)":"rgba(135,163,205,.27)";c.lineWidth=active?5:2;c.shadowColor=active?"#70e1c4":"transparent";c.shadowBlur=active?13:0;c.stroke();});c.shadowBlur=0;
      c.fillStyle="#172941";c.beginPath();c.arc(center.x,center.y,57,0,Math.PI*2);c.fill();c.strokeStyle="#6684ae";c.lineWidth=2;c.stroke();c.fillStyle="#5c86bd";c.beginPath();c.arc(center.x-17,center.y-13,18,0,Math.PI*2);c.fill();c.fillStyle="#a9c7e9";c.beginPath();c.arc(center.x+18,center.y+15,12,0,Math.PI*2);c.fill();c.fillStyle="#f0c58a";c.beginPath();c.arc(center.x+2,center.y-28,7,0,Math.PI*2);c.fill();
      d.trail.forEach(p=>{c.globalAlpha=p.life/.38;c.fillStyle="#8ee6cb";c.beginPath();c.arc(p.x,p.y,3.5,0,Math.PI*2);c.fill();});c.globalAlpha=1;
      d.items.forEach(item=>{const r=d.radii[item.lane],x=center.x+Math.cos(item.a)*r,y=center.y+Math.sin(item.a)*r;if(item.kind==="parcel"){c.save();c.translate(x,y);c.rotate(item.a);c.shadowColor="#ffcb79";c.shadowBlur=12;c.fillStyle="#e9b65e";c.fillRect(-9,-8,18,16);c.shadowBlur=0;c.fillStyle="#fff0bf";c.fillRect(-2,-8,4,16);c.fillRect(-9,-2,18,4);c.strokeStyle="#fff2c8";c.lineWidth=1.5;c.strokeRect(-9,-8,18,16);c.restore();}else{c.save();c.translate(x,y);c.rotate(item.a+this.time*1.3);c.shadowColor="#ff6687";c.shadowBlur=12;c.fillStyle="#f35f7b";c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,rr=i%2?7:13;if(i===0)c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);else c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.closePath();c.fill();c.shadowBlur=0;c.fillStyle="#3a2337";c.beginPath();c.arc(0,0,5,0,Math.PI*2);c.fill();c.restore();}});
      const r=d.radii[d.lane],x=center.x+Math.cos(d.angle)*r,y=center.y+Math.sin(d.angle)*r;c.save();c.translate(x,y);c.rotate(d.angle+Math.PI/2);c.shadowColor="#8ee6cb";c.shadowBlur=20;c.fillStyle="#8ee6cb";c.beginPath();c.moveTo(0,-18);c.lineTo(13,12);c.lineTo(0,7);c.lineTo(-13,12);c.closePath();c.fill();c.shadowBlur=0;c.fillStyle="#e6fff6";c.fillRect(-3,-8,6,9);c.restore();c.restore();
      c.fillStyle="#e8f0ff";c.font="700 13px system-ui";c.fillText((en?"LIVES ":"LEBEN ")+d.lives,24,30);c.fillText((en?"PARCELS ":"PAKETE ")+d.delivered,24,52);c.fillStyle="#a9bddb";c.font="11px system-ui";c.textAlign="right";c.fillText((en?"ORBIT ":"UMLAUFBAHN ")+(d.lane+1)+"/3",696,30);c.fillText(en?"↑ / ↓ CHANGE ORBIT":"↑ / ↓ ORBIT WECHSELN",696,50);c.textAlign="left";
    }

    draw() {
      if(!this.ctx)return;
      const c=this.ctx,d=this.data;
      const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,"#111a29");bg.addColorStop(1,"#090d16");
      c.fillStyle=bg;c.fillRect(0,0,W,H);
      c.save();
      for(const star of this.stars){c.globalAlpha=star.a;c.fillStyle="#c7d9ff";c.beginPath();c.arc(star.x,star.y,star.r,0,Math.PI*2);c.fill();}
      c.globalAlpha=1;
      c.strokeStyle="rgba(130,165,220,.075)";c.lineWidth=1;
      for(let x=0;x<W;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke();}
      for(let y=0;y<H;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}
      switch(this.id){
        case "brick-breaker":this.drawBrick(c,d);break;
        case "asteroid-drift":this.drawAsteroids(c,d);break;
        case "space-defender":this.drawSpace(c,d);break;
        case "cloud-hop":this.drawCloud(c,d);break;
        case "sky-climber":this.drawClimber(c,d);break;
        case "memory-match":this.drawMemory(c,d);break;
        case "minesweeper":this.drawMines(c,d);break;
        case "simon-sequence":this.drawSimon(c,d);break;
        case "mole-mania":this.drawMole(c,d);break;
        case "bubble-burst":this.drawBubbles(c,d);break;
        case "tower-stack":this.drawTower(c,d);break;
        case "neon-dash":this.drawDash(c,d);break;
        case "orbit-guard":this.drawOrbit(c,d);break;
        case "reaction-rush":this.drawReaction(c,d);break;
        case "laser-logic":this.drawLaser(c,d);break;
        case "lunar-lander":this.drawLander(c,d);break;
        case "tidal-sorter":this.drawSorter(c,d);break;
        case "rail-switch":this.drawRail(c,d);break;
        case "prism-maze":this.drawPrism(c,d);break;
        case "orbit-courier":this.drawCourier(c,d);break;
      }
      for(const p of this.particles){c.globalAlpha=clamp(p.life/p.max,0,1);c.fillStyle=p.color;c.beginPath();c.arc(p.x,p.y,p.r,0,Math.PI*2);c.fill();}
      c.globalAlpha=1;c.restore();
      if(this.state!=="running"){
        c.fillStyle="rgba(5,9,16,.48)";c.fillRect(0,0,W,H);
        c.textAlign="center";c.fillStyle="#f1f5ff";c.font="700 30px system-ui";
        const en=document.documentElement.lang==="en";
        const title=this.state==="over"?(en?"Round over":"Runde beendet"):this.state==="paused"?(en?"Paused":"Pausiert"):this.def.name;
        c.fillText(title,W/2,H/2-7);
        c.font="14px system-ui";c.fillStyle="#b7c5df";
        c.fillText(this.state==="over"?(en?"Score: ":"Punkte: ")+this.score:(en?"Press Start to play":"Starten zum Spielen"),W/2,H/2+24);
      }
    }

    glow(c,color,blur=14){c.shadowColor=color;c.shadowBlur=blur;}
    rounded(c,x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
    drawBrick(c,d){
      const palette=["#ff8b9b","#ffbd77","#e8dc7f","#8ee6cb","#81a9ff"];
      d.bricks.forEach((b,i)=>{if(b.hp<=0)return;this.glow(c,palette[Math.floor(b.y/28)],12);this.rounded(c,b.x,b.y,b.w,b.h,5,palette[Math.floor(b.y/28)]);c.shadowBlur=0;});
      this.rounded(c,d.paddle.x-d.paddle.w/2,d.paddle.y,d.paddle.w,d.paddle.h,7,"#a6c5ff");
      this.glow(c,"#fff",12);c.fillStyle="#fff";c.beginPath();c.arc(d.ball.x,d.ball.y,d.ball.r,0,Math.PI*2);c.fill();c.shadowBlur=0;
      c.fillStyle="#ffb5c3";c.font="14px system-ui";c.fillText((document.documentElement.lang==="en"?"Lives: ":"Leben: ")+d.lives,70,30);
    }
    drawAsteroids(c,d){
      d.rocks.forEach(r=>{c.save();c.translate(r.x,r.y);c.rotate(r.a);this.glow(c,"#9cb7ff",12);c.strokeStyle="#a9bcff";c.lineWidth=3;c.beginPath();for(let i=0;i<9;i++){const a=i*Math.PI*2/9,rad=r.r*(.78+(i%3)*.08);if(i===0)c.moveTo(Math.cos(a)*rad,Math.sin(a)*rad);else c.lineTo(Math.cos(a)*rad,Math.sin(a)*rad);}c.closePath();c.stroke();c.restore();});c.shadowBlur=0;
      d.bullets.forEach(b=>{c.fillStyle="#fff4b0";c.beginPath();c.arc(b.x,b.y,3,0,Math.PI*2);c.fill();});
      const s=d.ship;c.save();c.translate(s.x,s.y);c.rotate(s.a);this.glow(c,"#8ee6cb",16);c.fillStyle=s.inv>0&&Math.floor(this.time*12)%2?"#fff":"#8ee6cb";c.beginPath();c.moveTo(18,0);c.lineTo(-13,-11);c.lineTo(-8,0);c.lineTo(-13,11);c.closePath();c.fill();c.restore();c.shadowBlur=0;c.fillStyle="#dbe5ff";c.fillText((document.documentElement.lang==="en"?"Lives: ":"Leben: ")+d.lives,58,30);
    }
    drawSpace(c,d){
      d.enemies.forEach((e,i)=>{if(!e.alive)return;this.glow(c,"#ff9bb5",8);this.rounded(c,e.x-15,e.y-10,30,20,6,i%2?"#9d8aff":"#ff9bb5");c.fillStyle="#101729";c.fillRect(e.x-8,e.y-2,4,4);c.fillRect(e.x+4,e.y-2,4,4);});
      c.shadowBlur=0;this.rounded(c,d.player.x-20,405,40,18,6,"#8ee6cb");d.shots.forEach(b=>{this.rounded(c,b.x-3,b.y-10,6,16,3,"#fff0a8");});d.enemyShots.forEach(b=>{this.rounded(c,b.x-3,b.y-8,6,14,3,"#ff809b");});
      c.fillStyle="#ffb6c4";c.fillText((document.documentElement.lang==="en"?"Lives: ":"Leben: ")+d.lives,58,30);
    }
    drawCloud(c,d){
      c.fillStyle="rgba(140,184,255,.16)";for(let i=0;i<5;i++){const x=(i*175-this.time*45)%(W+180);c.beginPath();c.arc(x,70+i%2*65,45,0,Math.PI*2);c.arc(x+40,76+i%2*65,34,0,Math.PI*2);c.fill();}
      d.obstacles.forEach(o=>{this.glow(c,"#8ee6cb",12);this.rounded(c,o.x,0,78,o.gapY-o.gapW/2,12,"#4f9d89");this.rounded(c,o.x,o.gapY+o.gapW/2,78,H-o.gapY-o.gapW/2,12,"#4f9d89");});
      c.shadowBlur=0;this.glow(c,"#ffcb79",15);c.fillStyle="#ffcb79";c.beginPath();c.arc(d.player.x,d.player.y,16,0,Math.PI*2);c.fill();c.fillStyle="#182033";c.fillRect(d.player.x+4,d.player.y-4,4,4);c.shadowBlur=0;
    }
    drawClimber(c,d){
      d.platforms.forEach((p,i)=>{
        if(p.broken)return;
        const shake=p.cracking?Math.sin(this.time*95)*1.8:0;
        const y=p.y+shake;
        const progress=p.cracking?1-p.breakTimer/.24:0;
        c.globalAlpha=p.cracking?1-progress*.35:1;
        this.glow(c,p.breakable?"#e9bd83":"#8ee6cb",p.cracking?16:8);
        this.rounded(c,p.x,y,p.w,10,5,p.breakable?"#c99b6b":(i%2?"#77b6a5":"#a8dbc8"));
        c.shadowBlur=0;
        if(p.breakable){
          c.strokeStyle=p.cracking?"#fff0c9":"rgba(74,49,35,.9)";
          c.lineWidth=p.cracking?2.4:1.8;
          c.lineCap="round";
          c.beginPath();
          const crackX=p.x+p.w*.5;
          c.moveTo(crackX-9,y+1);
          c.lineTo(crackX-3,y+4);
          c.lineTo(crackX-7,y+6);
          c.lineTo(crackX+2,y+8);
          c.lineTo(crackX+6,y+5);
          c.stroke();
          c.beginPath();
          c.moveTo(crackX+2,y+8);
          c.lineTo(crackX+9,y+9);
          c.stroke();
        }
        c.globalAlpha=1;
      });
      c.shadowBlur=0;this.glow(c,"#ffcb79",14);c.fillStyle="#ffcb79";c.beginPath();c.arc(d.player.x,d.player.y,16,0,Math.PI*2);c.fill();c.shadowBlur=0;
      c.fillStyle="#d2e0fa";c.font="15px system-ui";c.fillText((document.documentElement.lang==="en"?"Height ":"Höhe ")+this.score,65,30);
    }
    drawMemory(c,d){
      const layout=this.memoryLayout();
      for(let i=0;i<d.deck.length;i++){
        const col=i%layout.cols,row=Math.floor(i/layout.cols);
        const x=layout.x0+col*(layout.cardW+layout.gapX),y=layout.y0+row*(layout.cardH+layout.gapY);
        const open=d.open.includes(i)||d.matched.has(i);
        this.glow(c,open?"#8ee6cb":"#7899d7",open?10:4);
        this.rounded(c,x,y,layout.cardW,layout.cardH,8,open?"#254b50":"#202c42");
        c.shadowBlur=0;c.strokeStyle="rgba(190,215,255,.18)";c.strokeRect(x,y,layout.cardW,layout.cardH);
        c.textAlign="center";c.font=Math.min(34,layout.cardW*.43)+"px system-ui";
        c.fillStyle=open?"#effffb":"#8298bd";c.fillText(open?d.deck[i]:"?",x+layout.cardW/2,y+layout.cardH*.67);
      }
      c.textAlign="left";c.fillStyle="#b6c5e0";c.font="14px system-ui";
      c.fillText((document.documentElement.lang==="en"?"Moves: ":"Züge: ")+d.moves,28,30);
    }
    drawMines(c,d){
      for(let i=0;i<d.tiles.length;i++){
        const t=d.tiles[i],x=d.offsetX+(i%d.cols)*50,y=d.offsetY+Math.floor(i/d.cols)*42;
        this.rounded(c,x+2,y+2,46,38,5,t.open?"#26354b":"#51627f");
        if(t.flag){c.fillStyle="#ff9eae";c.font="20px system-ui";c.fillText("⚑",x+13,y+27);}
        else if(t.open||(d.lost&&t.mine)){
          if(t.mine){
            c.fillStyle=i===d.explodedIndex?"#ff4f72":"#ff829b";
            c.beginPath();c.arc(x+25,y+21,10,0,Math.PI*2);c.fill();
            if(i===d.explodedIndex){c.strokeStyle="#fff";c.lineWidth=2;c.stroke();}
          }else if(t.n){
            c.fillStyle=COLORS[(t.n-1)%5];c.font="bold 18px system-ui";c.fillText(String(t.n),x+19,y+28);
          }
        }
      }
      c.fillStyle="#d2e0fa";c.font="14px system-ui";
      c.fillText((document.documentElement.lang==="en"?"Flags: ":"Markierungen: ")+d.flags+" / "+d.mines,Math.max(14,d.offsetX),30);
    }

    

    drawSimon(c,d){
      const pads=["#ff8299","#79a8ff","#ffc975","#8ee6cb"];
      for(let i=0;i<4;i++){const x=190+(i%2)*174,y=58+Math.floor(i/2)*174,active=d.active===i;this.glow(c,pads[i],active?28:8);this.rounded(c,x,y,150,150,25,active?pads[i]:pads[i]+"99");c.shadowBlur=0;}
      c.fillStyle="#d8e4ff";c.textAlign="center";c.font="14px system-ui";c.fillText((document.documentElement.lang==="en"?"Level ":"Stufe ")+Math.max(1,d.sequence.length),W/2,30);c.textAlign="left";
    }
    drawMole(c,d){
      for(let i=0;i<9;i++){const x=165+(i%3)*140,y=82+Math.floor(i/3)*125;this.rounded(c,x,y+18,108,76,38,"#263d35");c.fillStyle="#17291f";c.beginPath();c.ellipse(x+54,y+65,43,20,0,0,Math.PI*2);c.fill();if(i===d.active){this.glow(c,"#ffcb79",12);c.fillStyle="#b98062";c.beginPath();c.arc(x+54,y+43,29,Math.PI,0);c.lineTo(x+83,y+75);c.lineTo(x+25,y+75);c.fill();c.shadowBlur=0;c.fillStyle="#172033";c.fillRect(x+42,y+32,5,5);c.fillRect(x+61,y+32,5,5);}}
      c.fillStyle="#d2e0fa";c.font="14px system-ui";c.fillText((document.documentElement.lang==="en"?"Time: ":"Zeit: ")+Math.ceil(d.remaining),60,30);
    }
    drawBubbles(c,d){
      d.bubbles.forEach(b=>{this.glow(c,"hsl("+b.h+" 90% 72%)",12);const grad=c.createRadialGradient(b.x-b.r*.35,b.y-b.r*.4,2,b.x,b.y,b.r);grad.addColorStop(0,"#ffffff");grad.addColorStop(.24,"hsl("+b.h+" 92% 78%)");grad.addColorStop(1,"hsl("+b.h+" 74% 44%)");c.fillStyle=grad;c.beginPath();c.arc(b.x,b.y,b.r,0,Math.PI*2);c.fill();c.strokeStyle="rgba(255,255,255,.6)";c.stroke();});
      c.shadowBlur=0;c.fillStyle="#d2e0fa";c.font="14px system-ui";c.fillText((document.documentElement.lang==="en"?"Time: ":"Zeit: ")+Math.ceil(d.remaining),60,30);
    }
    drawTower(c,d){
      const scrollProgress=d.scrollAnim?clamp(d.scrollAnim.elapsed/d.scrollAnim.duration,0,1):1;
      const easedScroll=1-Math.pow(1-scrollProgress,3);
      const scrollOffset=d.scrollAnim?d.scrollAnim.offset*(1-easedScroll):0;
      d.blocks.forEach((b,i)=>{
        let y=b.y-scrollOffset;
        if(d.placeAnim&&d.placeAnim.index===i){
          const progress=clamp(d.placeAnim.elapsed/d.placeAnim.duration,0,1);
          const ease=1-Math.pow(1-progress,3);
          y+=d.placeAnim.fromOffset*(1-ease);
        }
        this.glow(c,"#8ee6cb",i===d.blocks.length-1?16:9);
        this.rounded(c,b.x,y,b.w,27,6,i%2?"#719fd6":"#78c5ae");
        c.shadowBlur=0;
        if(i===d.blocks.length-1){
          c.strokeStyle="rgba(210,255,239,.5)";c.lineWidth=1.2;
          c.strokeRect(b.x+2,y+2,Math.max(0,b.w-4),23);
        }
      });
      const movingY=d.moving.y-scrollOffset+Math.sin(this.time*4.2)*1.2;
      const trailX=d.moving.x-d.dir*18;
      c.globalAlpha=.16;this.rounded(c,trailX,movingY,d.moving.w,27,6,"#ffc975");
      c.globalAlpha=1;
      this.glow(c,"#ffc975",20);
      this.rounded(c,d.moving.x,movingY,d.moving.w,27,6,"#ffd48a");
      c.shadowBlur=0;
    }
    drawDash(c,d){
      c.fillStyle="#1c2a42";c.fillRect(0,390,W,70);c.strokeStyle="#607aab";c.lineWidth=3;c.beginPath();c.moveTo(0,390);c.lineTo(W,390);c.stroke();
      for(let i=0;i<18;i++){const x=(i*55-d.world*1.1)%(W+55);c.fillStyle="rgba(130,160,210,.17)";c.fillRect(x,405,24,3);}
      d.obstacles.forEach(o=>{this.glow(c,"#ff829b",12);this.rounded(c,o.x,390-o.h,o.w,o.h,5,"#ff829b");});c.shadowBlur=0;
      this.glow(c,"#8ee6cb",14);this.rounded(c,d.player.x-17,d.player.y-19,34,38,9,"#8ee6cb");c.shadowBlur=0;
    }
    drawOrbit(c,d){
      const center=d.center;
      c.strokeStyle="rgba(135,174,255,.55)";c.lineWidth=3;c.beginPath();c.arc(center.x,center.y,d.orbit,0,Math.PI*2);c.stroke();
      c.strokeStyle="rgba(135,174,255,.18)";c.lineWidth=20;c.beginPath();c.arc(center.x,center.y,d.orbit,0,Math.PI*2);c.stroke();
      const planet=c.createRadialGradient(center.x-12,center.y-13,3,center.x,center.y,38);
      planet.addColorStop(0,"#a5c9ff");planet.addColorStop(.4,"#5a83bd");planet.addColorStop(1,"#243c65");
      c.fillStyle=planet;c.beginPath();c.arc(center.x,center.y,35,0,Math.PI*2);c.fill();
      c.strokeStyle="rgba(220,235,255,.28)";c.lineWidth=2;c.beginPath();c.ellipse(center.x,center.y+4,48,13,-.25,0,Math.PI*2);c.stroke();
      d.hazards.forEach(h=>{
        const x=center.x+Math.cos(h.a)*h.r,y=center.y+Math.sin(h.a)*h.r;
        c.strokeStyle="rgba(255,130,155,.22)";c.lineWidth=2;c.beginPath();
        c.moveTo(center.x+Math.cos(h.a)*(h.r+34),center.y+Math.sin(h.a)*(h.r+34));c.lineTo(x,y);c.stroke();
        this.glow(c,"#ff829b",12);c.fillStyle="#ff829b";c.beginPath();c.arc(x,y,12,0,Math.PI*2);c.fill();
      });
      const count=d.defenderCount||2;
      for(let index=0;index<count;index++){
        const angle=d.angle+(Math.PI*2*index/count);
        const x=center.x+Math.cos(angle)*d.orbit,y=center.y+Math.sin(angle)*d.orbit;
        this.glow(c,"#8ee6cb",18);c.fillStyle="#8ee6cb";
        c.beginPath();c.arc(x,y,13,0,Math.PI*2);c.fill();
        c.shadowBlur=0;
        c.fillStyle="rgba(220,255,245,.5)";c.beginPath();c.arc(x-3,y-4,3.2,0,Math.PI*2);c.fill();
      }
      c.textAlign="center";c.font="13px system-ui";c.fillStyle="#b9c9e6";
      c.fillText(document.documentElement.lang==="en"?"Catch red orbs on the ring. Missed orbs damage the planet.":"Fange rote Kugeln auf dem Ring ab. Verpasste Kugeln treffen den Planeten.",W/2,28);
      c.fillStyle="#ffb5c4";c.textAlign="left";c.font="14px system-ui";
      c.fillText((document.documentElement.lang==="en"?"Planet lives: ":"Planetenleben: ")+d.lives,28,30);
      c.textAlign="left";
    }

    

    drawReaction(c,d){
      c.textAlign="center";c.font="800 42px system-ui";
      const en=document.documentElement.lang==="en";
      const text=d.phase==="wait"?(en?"WAIT":"WARTEN"):d.phase==="green"?(en?"CLICK NOW":"JETZT KLICKEN"):d.early?(en?"TOO EARLY!":"ZU FRÜH!"):(en?"NICE!":"GUT!");
      c.fillStyle=d.phase==="green"?"#8ee6cb":d.phase==="next"?"#ffcb79":"#a9bce2";
      c.fillText(text,W/2,210);c.font="17px system-ui";c.fillStyle="#d2def2";
      c.fillText((document.documentElement.lang==="en"?"Round ":"Runde ")+Math.min(d.round+1,d.rounds)+" / "+d.rounds,W/2,260);
      if(d.lastReaction)c.fillText((document.documentElement.lang==="en"?"Last reaction: ":"Letzte Reaktion: ")+d.lastReaction+" ms",W/2,300);
      c.textAlign="left";
    }
    drawLaser(c,d){
      for(let i=0;i<25;i++){
        const x=d.offsetX+(i%5)*d.cell,y=d.offsetY+Math.floor(i/5)*d.cell,on=d.lights[i];
        this.glow(c,on?"#ffce78":"#8195bb",on?16:2);
        this.rounded(c,x+3,y+3,d.cell-6,d.cell-6,9,on?"#ffce78":"#23334b");
        c.shadowBlur=0;
        if(d.hintCell===i){c.strokeStyle="#8ee6cb";c.lineWidth=4;c.strokeRect(x+5,y+5,d.cell-10,d.cell-10);}
      }
      c.fillStyle="#d2e0fa";c.font="14px system-ui";
      c.fillText((document.documentElement.lang==="en"?"Moves: ":"Züge: ")+d.moves,194,35);
      c.fillStyle="#b4c6e4";c.font="12px system-ui";c.textAlign="center";
      c.fillText(document.documentElement.lang==="en"?"Each click toggles a tile and its neighbors. Turn all off.":"Ein Klick schaltet das Feld und seine Nachbarn um. Alle ausschalten.",W/2,430);
      if(d.hintCell>=0)c.fillText(document.documentElement.lang==="en"?"Hint: click the highlighted tile.":"Hinweis: Klicke das markierte Feld.",W/2,449);
      c.textAlign="left";
    }

    

    keyMove() {
      return this.keys.has("a")||this.keys.has("arrowleft")?-1:
        this.keys.has("d")||this.keys.has("arrowright")?1:0;
    }
  }

  const instances=new Map();
  window.arcadiaPauseExtraGames=()=>{
    for(const game of instances.values())if(game.state==="running")game.pause();
  };
  GAME_DEFS.forEach(def=>{
    const game=new ArcadiaMiniGame(def);
    instances.set(def.id,game);
  });

  document.querySelectorAll("[data-open-extra]").forEach(button=>{
    button.addEventListener("click",()=>{
      if(window.arcadiaStopSnake)window.arcadiaStopSnake();
      if(window.arcadiaStopRoad)window.arcadiaStopRoad();
      document.querySelectorAll(".play-section").forEach(section=>{section.hidden=true;});
      const game=instances.get(button.dataset.openExtra);
      if(!game)return;
      for(const other of instances.values())if(other!==game&&other.state==="running")other.pause();
      game.section.hidden=false;
      game.section.scrollIntoView({behavior:"smooth",block:"start"});
      game.draw();
      if(window.ArcadiaScores){
        window.ArcadiaScores.load(game.leaderboardGroup||game.leaderboard);
        window.ArcadiaScores.refreshPersonalScores();
      }
    });
  });
})();
