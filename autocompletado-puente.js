/* ═════════ PUENTE: la misma interfaz que usa tu CodeIDE (window.udict) ═════════
   Cárgalo DESPUÉS de autocompletado-motor.js. No hay que cambiar nada más en el IDE.
   Si el motor no cargó, las funciones devuelven listas vacías y el IDE sigue funcionando. */
(function(){
  'use strict';
  function sinMotor(){ return typeof window.AutoComp==='undefined'; }
  // Posición donde empieza la palabra que estás escribiendo
  function token(text,pos,lang){
    var m=/[\w\-$.<]*$/.exec(text.slice(0,pos)), tok=m?m[0]:'', mode='word', start=pos-tok.length;
    if(tok[0]==='<'){ mode='tag'; tok=tok.slice(1); start=pos-tok.length-1; }
    if(tok.indexOf('.')>=0){ mode='member'; var k=tok.lastIndexOf('.'); tok=tok.slice(k+1); start=pos-tok.length; }
    return {tok:tok, start:start, mode:mode};
  }
  window.udict = {
    suggest: function(o){
      var text=o.text||'', pos=o.pos==null?text.length:o.pos, max=o.max||10;
      var t=token(text,pos,o.lang);
      if(sinMotor()) return {words:[], items:[], tok:t.tok, start:t.start, mode:t.mode};
      var lista=AutoComp.suggestSync(text,pos,o.lang||'JS').slice(0,max);
      return {words:lista.map(function(x){return x.w;}), items:lista, tok:t.tok, start:t.start, mode:t.mode};
    },
    token: function(text,pos,lang){ return token(text||'',pos==null?(text||'').length:pos,lang); },
    // sin reglas especiales de HTML/CSS: se inserta la palabra tal cual
    wrap: function(word){ return {s:word, c:word.length}; },
    // aprendizaje: no lo usa el motor todavía, no estorba
    learn: function(){ return false; },
    forget: function(){},
    setEnabled: function(){},
    words: function(){ return []; },
    refresh: function(){ return sinMotor()?Promise.resolve(false):AutoComp.init({confirm:true}); },
    status: function(){ return sinMotor()?{}:AutoComp.status(); }
  };
  window.udictRefresh = window.udict.refresh;
  if(!sinMotor()) AutoComp.init({confirm:true});
})();
