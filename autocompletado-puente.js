/* ═════════ PUENTE (versión corta) ═════════
   Solo arranca la carga de datos del motor. Cárgalo DESPUÉS de autocompletado-motor.js.
   El CodeIDE actual llama directamente a AutoComp.suggestSync(); no usa window.udict. */
(function(){
  'use strict';
  if(typeof window.AutoComp!=='undefined') AutoComp.init({confirm:true});
})();
