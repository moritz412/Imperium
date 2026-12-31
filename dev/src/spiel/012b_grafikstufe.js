/* ---- Grafikstufe nach einem Absturz (30.12.): Der erste Absturz senkt nur bis zum nächsten sauberen Schlachtende, erst der zweite bleibt. Immer mit Ansage.
   GFX.ab={von:gewählte Stufe,n:Abstürze,fest,gut:saubere Schlachten danach}. Wer die Stufe selbst wählt, löscht den Vermerk. ---- */
const GSTUFE=(()=>{const N={leicht:'Leicht',mittel:'Mittel',hoch:'Hoch'},tiefer={hoch:'mittel',mittel:'leicht',leicht:'leicht'};
  return{
    sturz(){const a=GFX.ab||{n:0},von=a.von||GFX.q;a.n=(a.n||0)+1;a.gut=0;const war=GFX.q;GFX.q=tiefer[war];a.fest=a.n>1;a.von=von;GFX.ab=a;GFX.v=2;gfxSave();
      if(GFX.q===war)return`Das Spiel läuft schon auf der sparsamsten Stufe „${N[war]}“.`;
      return a.fest?`Die Grafik läuft jetzt auf „${N[GFX.q]}“ und bleibt dort, weil es schon das ${a.n}. Mal war. Ändern kannst du das unter Grafik.`:`Die Grafik läuft jetzt auf „${N[GFX.q]}“. Nach der nächsten überstandenen Schlacht geht es auf „${N[von]}“ weiter.`;},
    sauber(){const a=GFX.ab;if(!a)return;
      if(a.von&&!a.fest&&GFX.q!==a.von){GFX.q=a.von;a.von=null;gfxSave();gfxApply();toast(`Die Schlacht lief sauber durch. Die Grafik steht wieder auf „${N[GFX.q]}“.`);return;}
      if(!a.fest&&++a.gut>=3){delete GFX.ab;}gfxSave();},   // drei saubere Schlachten auf der gewählten Stufe: Vermerk weg
    gewaehlt(){delete GFX.ab;GFX.frage=1;},
    text(){const a=GFX.ab;return a&&a.von&&a.von!==GFX.q?`Gewählt: ${N[a.von]}. Nach einem Absturz auf ${N[GFX.q]} gesenkt${a.fest?'.':', bis eine Schlacht sauber zu Ende ist.'}`:`Gewählt: ${N[GFX.q]}.`;},
    marke(q){const a=GFX.ab;return a&&a.von&&a.von!==GFX.q&&GFX.q===q;},
    /* einmal nach dem Update vom 30.12.: Die alte Automatik senkte dauerhaft und ohne Rückweg */
    frage(){if(GFX.frage||!EIGENGL||GFX.q==='hoch'||GFX.ab)return;GFX.frage=1;gfxSave();
      showModal(`<h2>Grafik wieder auf „Hoch“?</h2><p>Deine Grafik steht auf „${N[GFX.q]}“, vielleicht seit einem Absturz. Schlachten brauchen jetzt deutlich weniger Speicher. Stürzt es trotzdem ab, geht es vor der Schlacht weiter und die Stufe sinkt wieder.</p>`,
        [{label:'Auf Hoch versuchen',cls:'primary',fn:()=>{GFX.q='hoch';gfxSave();gfxApply();}},{label:`Bei „${N[GFX.q]}“ bleiben`,fn:()=>{}}]);}
  };})();
