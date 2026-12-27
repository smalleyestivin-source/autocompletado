/* ═════════ AUTOCOMPLETADO - MOTOR (sin pantalla) ═════════
   Uso:
     AutoComp.init({confirm:true})        // pide permiso y guarda los datos la primera vez
     AutoComp.setFiles(archivos, indiceActivo)
     AutoComp.suggest(texto, cursor, 'JS').then(function(lista){ ... })   // lista: [{w, info}]
   Lenguajes: JS, TS, PY, JAVA, CS, C, CPP, GO, RS, KT, SWIFT, PHP, DART, HTML, CSS, LUA y los demás de datos.json
*/
(function(){
'use strict';
/* ═════════ DATOS POR LENGUAJE (se bajan una vez, cuando se usan) ═════════ */
var LENGUAJES=["1C", "ABNF", "ACTIONSCRIPT", "ADA", "ANGELSCRIPT", "ANGULAR", "ANSIBLE", "APPLESCRIPT", "ARCADE", "ARDUINO", "ARMASM", "ASM", "ASPECTJ", "AUTOHOTKEY", "AUTOIT", "AVRASM", "AWK", "AXAPTA", "BASIC", "BRAINFUCK", "C", "CAL", "CAPNPROTO", "CEYLON", "CLEAN", "CLOJURE", "CMAKE", "COBOL", "COFFEE", "COQ", "COS", "CPP", "CRMSH", "CRYSTAL", "CS", "CSP", "CSS", "CSSA", "CSSP", "CSSS", "CSSV", "D", "DART", "DELPHI", "DNS", "DOCKER", "DOS", "DSCONFIG", "ELIXIR", "ELM", "ERLANG", "ERLANG_REPL", "EXCEL", "FLIX", "FLUTTER", "FORTRAN", "FSHARP", "GAMS", "GAUSS", "GCODE", "GDSCRIPT", "GLSL", "GML", "GO", "GOLO", "GRADLE", "GRAPHQL", "GROOVY", "HASKELL", "HAXE", "HSP", "HTML", "HTMLA", "HTMLT", "IDRIS", "INFORM7", "IRPF90", "ISBL", "JAVA", "JBOSS_CLI", "JS", "JSON", "JSX", "JULIA", "K8S", "KT", "LASSO", "LEAN", "LIVECODESERVER", "LIVESCRIPT", "LLVM", "LOLCODE", "LUA", "LUAU", "MAKE", "MATLAB", "MAXIMA", "MD", "MEL", "MERCURY", "MIPSASM", "MIZAR", "MONKEY", "MOONSCRIPT", "NGINX", "NIM", "NIX", "NSIS", "OBJC", "OCAML", "OCTAVE", "OPENSCAD", "OXYGENE", "PASCAL", "PERL", "PF", "PGSQL", "PHP", "PONY", "POWERSHELL", "PROCESSING", "PROLOG", "PROTOBUF", "PUREBASIC", "PURESCRIPT", "PY", "Q", "QML", "R", "RACKET", "RB", "REASONML", "RIB", "ROBOCONF", "ROUTEROS", "RS", "RSL", "RULESLANGUAGE", "SAS", "SCALA", "SCHEME", "SCILAB", "SCSS", "SH", "SMALLTALK", "SML", "SOLIDITY", "SQF", "SQL", "STAN", "STATA", "STEP21", "STYLUS", "SVELTE", "SWIFT", "TAILWIND", "TCL", "THRIFT", "TOML", "TP", "TS", "TSX", "VALA", "VBNET", "VBSCRIPT", "VERILOG", "VHDL", "VIM", "VUE", "VYPER", "WASM", "WHITESPACE", "WREN", "X86ASM", "XL", "XML", "XQUERY", "YAML", "ZEPHIR", "ZIG"];
var BASE='https://raw.githubusercontent.com/smalleyestivin-source/codeide-terminal/main/datos.json';
var INDEX=null, DATA={}, DESCARGAS=0, LISTO=null, DB=null;
var CACHE_KEY='datos_v6', DIAS_VIGENCIA=7, MB='1.4 MB';
function bk(c){ c=c.toLowerCase(); return (c>='a'&&c<='z')?c:'_'; }

// Guardado local (IndexedDB; si no se puede, localStorage)
function dbAbrir(){ return new Promise(function(res){
  try{ var r=indexedDB.open('autocomp_datos',1);
    r.onupgradeneeded=function(){ r.result.createObjectStore('f'); };
    r.onsuccess=function(){ res(r.result); }; r.onerror=function(){ res(null); };
  }catch(e){ res(null); } }); }
function leerCache(){ return new Promise(function(res){
  if(DB){ try{ var q=DB.transaction('f').objectStore('f').get(CACHE_KEY); q.onsuccess=function(){ res(q.result||null); }; q.onerror=function(){ res(null); }; return; }catch(e){} }
  try{ res(JSON.parse(localStorage.getItem(CACHE_KEY))); }catch(e){ res(null); } }); }
function guardarCache(v){ return new Promise(function(res){
  if(DB){ try{ var t=DB.transaction('f','readwrite'); t.objectStore('f').put(v,CACHE_KEY); t.oncomplete=function(){ res(true); }; t.onerror=function(){ res(false); }; return; }catch(e){} }
  try{ localStorage.setItem(CACHE_KEY,JSON.stringify(v)); res(true); }catch(e){ res(false); } }); }

function usarDatos(j, t){
  if(j.members){ Object.keys(j.members).forEach(function(k){ TYPE_MEMBERS[k]=j.members[k]; }); }
  DATA={}; Object.keys(j.langs).forEach(function(k){ DATA[k.toLowerCase()]=j.langs[k]; });
  INDEX={}; Object.keys(j.langs).forEach(function(k){ var n=0, p=j.langs[k].p||{}; Object.keys(p).forEach(function(c){ n+=p[c].length; }); INDEX[k]={palabras:n}; });
  window.__sinDatos=false; window.__origen=t; return DATA;
}
function sinDatos(motivo){
  INDEX={}; LENGUAJES.forEach(function(l){ INDEX[l]={palabras:0}; });
  DATA={}; window.__sinDatos=true; window.__motivo=motivo; return DATA;
}
// Fuentes de datos: se unen todas (si una falla, las demás siguen)
var FUENTES=[BASE,'https://raw.githubusercontent.com/smalleyestivin-source/autocompletado/main/datos%20(1).json'];
function fusionar(lista){
  var out={langs:{},members:{}};
  lista.forEach(function(j){
    Object.keys(j.langs||{}).forEach(function(k){
      var d=j.langs[k], o=out.langs[k]||(out.langs[k]={p:{},i:{}});
      ['p','i'].forEach(function(kind){
        var src=d[kind]||{};
        Object.keys(src).forEach(function(c){
          var arr=o[kind][c]||(o[kind][c]=[]), vistos={};
          arr.forEach(function(w){ vistos[w]=1; });
          src[c].forEach(function(w){ if(!vistos[w]){ vistos[w]=1; arr.push(w); } });
        });
      });
    });
    Object.keys(j.members||{}).forEach(function(k){ if(!out.members[k]) out.members[k]=j.members[k]; });
  });
  return out;
}
function descargar(){
  return Promise.all(FUENTES.map(function(u){
    return fetch(u,{cache:'no-cache'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).catch(function(){ return null; });
  })).then(function(lista){
    var ok=lista.filter(function(x){ return x; });
    if(!ok.length) throw 0;
    var j=fusionar(ok), v={t:Date.now(), langs:j.langs, members:j.members};
    return guardarCache(v).then(function(){ DESCARGAS++; return usarDatos(j,'descargados ahora ('+ok.length+' de '+FUENTES.length+' fuentes)'); });
  });
}
// Decide qué hacer: usar lo guardado, actualizarlo, o pedir permiso para bajarlo
// Con internet: usa lo guardado y actualiza en segundo plano si tiene más de 1 día.
// Sin internet: usa lo guardado. Sin nada guardado: pide permiso para descargar.
function cargarTodo(){
  if(LISTO) return LISTO;
  LISTO=(function(){
    return dbAbrir().then(function(d){ DB=d; return leerCache(); }).then(function(c){
      if(c){
        var usar=usarDatos({langs:c.langs,members:c.members},'guardados en el dispositivo');
        var edad=Date.now()-c.t, enLinea=navigator.onLine!==false;
        if(enLinea && edad>864e5){ descargar().catch(function(){}); }
        return usar;
      }
      if(preguntar('Para sugerir palabras de 180 lenguajes hay que descargar datos (aprox. '+MB+') y guardarlos en tu dispositivo. ¿Quieres hacerlo? Si dices no, solo funciona JavaScript con tu código.'))
        return descargar().catch(function(){ return sinDatos('no se pudo descargar'); });
      return sinDatos('el usuario no quiso descargar');
    }).catch(function(){ return sinDatos('error'); });
  })();
  return LISTO;
}
function loadLang(lang){ return cargarTodo().then(function(){ return DATA[lang.toLowerCase()]||{p:{},i:{}}; }); }
function loadIndex(){ return cargarTodo(); }
function candidatos(data,tok){
  if(!tok) return [];
  var c=bk(tok[0]), out=(data.p&&data.p[c])||[];
  if(tok.length>=2) out=out.concat((data.i&&data.i[c])||[]);
  return out;
}
function initials(w){ var p=w.replace(/([a-z0-9])([A-Z])/g,'$1 $2').split(/[\s_\-:.]+/),s='';
  for(var i=0;i<p.length;i++) if(p[i]) s+=p[i][0].toLowerCase(); return s; }
// Palabras de tu lista original de JavaScript: tienen prioridad
var CORE_JS=new Set(["const", "let", "var", "function", "return", "if", "else", "for", "while", "do", "switch", "case", "break", "continue", "new", "typeof", "instanceof", "void", "delete", "in", "of", "class", "extends", "import", "export", "default", "async", "await", "try", "catch", "finally", "throw", "yield", "static", "get", "set", "super", "this", "true", "false", "null", "undefined", "NaN", "Infinity", "console", "log", "error", "warn", "info", "table", "document", "window", "navigator", "location", "history", "localStorage", "sessionStorage", "fetch", "XMLHttpRequest", "Promise", "then", "all", "race", "resolve", "reject", "setTimeout", "setInterval", "clearTimeout", "clearInterval", "parseInt", "parseFloat", "isNaN", "isFinite", "JSON", "parse", "stringify", "Math", "random", "floor", "ceil", "round", "max", "min", "abs", "sqrt", "pow", "PI", "Array", "isArray", "from", "Object", "assign", "keys", "values", "entries", "String", "Number", "Boolean", "Date", "now", "Map", "Set", "Symbol", "BigInt", "addEventListener", "removeEventListener", "getElementById", "querySelector", "querySelectorAll", "createElement", "appendChild", "removeChild", "setAttribute", "getAttribute", "classList", "add", "remove", "toggle", "contains", "innerHTML", "textContent", "innerText", "style", "dataset", "forEach", "map", "filter", "reduce", "find", "findIndex", "some", "every", "includes", "indexOf", "lastIndexOf", "push", "pop", "shift", "unshift", "splice", "slice", "concat", "join", "reverse", "sort", "split", "substring", "replace", "toLowerCase", "toUpperCase", "trim", "match", "startsWith", "endsWith", "padStart", "padEnd", "repeat", "WeakMap", "WeakSet", "WeakRef", "Proxy", "Reflect", "RegExp", "Error", "TypeError", "RangeError", "SyntaxError", "Intl", "Atomics", "ArrayBuffer", "SharedArrayBuffer", "DataView", "Float32Array", "Float64Array", "Int8Array", "Int16Array", "Int32Array", "Uint8Array", "Uint8ClampedArray", "Uint16Array", "Uint32Array", "debug", "time", "timeEnd", "trace", "assert", "group", "groupEnd", "clear", "dir", "count", "globalThis", "screen", "indexedDB", "caches", "performance", "crypto", "getElementsByClassName", "getElementsByTagName", "createTextNode", "createDocumentFragment", "createElementNS", "append", "prepend", "replaceChild", "replaceWith", "insertBefore", "insertAdjacentHTML", "insertAdjacentElement", "cloneNode", "closest", "matches", "dispatchEvent", "CustomEvent", "preventDefault", "stopPropagation", "stopImmediatePropagation", "outerHTML", "value", "checked", "disabled", "hidden", "id", "className", "cssText", "removeAttribute", "hasAttribute", "getBoundingClientRect", "scrollIntoView", "scrollTo", "scrollTop", "scrollLeft", "scrollHeight", "scrollWidth", "clientWidth", "clientHeight", "offsetWidth", "offsetHeight", "offsetTop", "offsetLeft", "focus", "blur", "click", "select", "parentNode", "parentElement", "children", "childNodes", "firstChild", "lastChild", "firstElementChild", "lastElementChild", "nextSibling", "previousSibling", "nextElementSibling", "previousElementSibling", "requestAnimationFrame", "cancelAnimationFrame", "requestIdleCallback", "queueMicrotask", "structuredClone", "Request", "Response", "Headers", "FormData", "URL", "URLSearchParams", "AbortController", "AbortSignal", "Blob", "File", "FileReader", "FileList", "ReadableStream", "WritableStream", "TextEncoder", "TextDecoder", "WebSocket", "EventSource", "BroadcastChannel", "MessageChannel", "postMessage", "Worker", "SharedWorker", "ServiceWorker", "serviceWorker", "register", "allSettled", "any", "json", "text", "blob", "arrayBuffer", "formData", "ok", "status", "statusText", "headers", "body", "method", "credentials", "mode", "cache", "redirect", "signal", "abort", "findLast", "findLastIndex", "reduceRight", "flat", "flatMap", "fill", "copyWithin", "at", "with", "toSorted", "toReversed", "toSpliced", "length", "charAt", "charCodeAt", "codePointAt", "trimStart", "trimEnd", "substr", "toLocaleLowerCase", "toLocaleUpperCase", "matchAll", "search", "normalize", "localeCompare", "replaceAll", "fromCharCode", "fromCodePoint", "raw", "create", "defineProperty", "defineProperties", "freeze", "isFrozen", "seal", "isSealed", "getOwnPropertyNames", "getOwnPropertyDescriptor", "getPrototypeOf", "setPrototypeOf", "fromEntries", "hasOwn", "hasOwnProperty", "isPrototypeOf", "toString", "valueOf", "prototype", "constructor", "isInteger", "isSafeInteger", "toFixed", "toPrecision", "toExponential", "EPSILON", "MAX_SAFE_INTEGER", "MIN_SAFE_INTEGER", "MAX_VALUE", "MIN_VALUE", "POSITIVE_INFINITY", "NEGATIVE_INFINITY", "trunc", "sign", "cbrt", "exp", "log2", "log10", "sin", "cos", "tan", "asin", "acos", "atan", "atan2", "sinh", "cosh", "tanh", "hypot", "clz32", "fround", "E", "LN2", "LN10", "SQRT2", "getTime", "getFullYear", "getMonth", "getDate", "getDay", "getHours", "getMinutes", "getSeconds", "getMilliseconds", "setFullYear", "setMonth", "setDate", "setHours", "setMinutes", "setSeconds", "toISOString", "toLocaleDateString", "toLocaleTimeString", "toLocaleString", "toDateString", "toTimeString", "UTC", "getItem", "setItem", "removeItem", "key", "getContext", "canvas", "fillRect", "strokeRect", "clearRect", "fillText", "strokeText", "measureText", "beginPath", "closePath", "moveTo", "lineTo", "arc", "arcTo", "ellipse", "rect", "bezierCurveTo", "quadraticCurveTo", "stroke", "clip", "save", "restore", "translate", "rotate", "scale", "transform", "setTransform", "drawImage", "createImageData", "getImageData", "putImageData", "createLinearGradient", "createRadialGradient", "addColorStop", "fillStyle", "strokeStyle", "lineWidth", "lineCap", "lineJoin", "globalAlpha", "globalCompositeOperation", "shadowBlur", "shadowColor", "font", "textAlign", "textBaseline", "imageSmoothingEnabled", "toDataURL", "toBlob", "AudioContext", "createOscillator", "createGain", "createBufferSource", "decodeAudioData", "createAnalyser", "createBiquadFilter", "destination", "currentTime", "frequency", "gain", "connect", "disconnect", "start", "stop", "Audio", "play", "pause", "volume", "muted", "loop", "currentSrc", "playbackRate", "duration", "paused", "ended", "getUserMedia", "mediaDevices", "getDisplayMedia", "MediaRecorder", "MediaStream", "getTracks", "enumerateDevices", "speechSynthesis", "SpeechSynthesisUtterance", "SpeechRecognition", "webkitSpeechRecognition", "speak", "cancel", "getVoices", "lang", "continuous", "interimResults", "onresult", "onend", "onerror", "transcript", "geolocation", "getCurrentPosition", "watchPosition", "clearWatch", "Notification", "requestPermission", "vibrate", "share", "clipboard", "writeText", "readText", "wakeLock", "screenOrientation", "lock", "unlock", "onclick", "onchange", "oninput", "onsubmit", "onload", "onkeydown", "onkeyup", "onmousedown", "onmouseup", "onmousemove", "ontouchstart", "ontouchmove", "ontouchend", "onresize", "onscroll", "onfocus", "onblur", "DOMContentLoaded", "beforeunload", "visibilitychange", "touchstart", "touchmove", "touchend", "touchcancel", "pointerdown", "pointermove", "pointerup", "pointercancel", "keydown", "keyup", "keypress", "mousedown", "mouseup", "mousemove", "mouseenter", "mouseleave", "mouseover", "mouseout", "dblclick", "contextmenu", "wheel", "resize", "scroll", "input", "change", "submit", "drop", "dragstart", "dragover", "dragend", "popstate", "hashchange", "storage", "online", "offline", "message", "target", "currentTarget", "type", "code", "ctrlKey", "shiftKey", "altKey", "metaKey", "clientX", "clientY", "pageX", "pageY", "screenX", "screenY", "touches", "changedTouches", "pointerId", "pressure", "deltaX", "deltaY", "button", "buttons", "detail", "timeStamp", "bubbles", "cancelable", "defaultPrevented", "IntersectionObserver", "ResizeObserver", "MutationObserver", "PerformanceObserver", "observe", "unobserve", "takeRecords", "innerWidth", "innerHeight", "outerWidth", "outerHeight", "devicePixelRatio", "pageXOffset", "pageYOffset", "open", "close", "alert", "confirm", "prompt", "print", "matchMedia", "getComputedStyle", "atob", "btoa", "encodeURIComponent", "decodeURIComponent", "encodeURI", "decodeURI", "escape", "unescape", "eval", "pushState", "replaceState", "back", "forward", "go", "href", "origin", "protocol", "host", "hostname", "port", "pathname", "hash", "reload", "iterator", "asyncIterator", "hasInstance", "toPrimitive", "toStringTag", "description", "require", "module", "exports", "process", "env", "argv", "cwd", "exit", "nextTick", "__dirname", "__filename", "Buffer", "EventEmitter", "emit", "on", "once", "off", "getOwnPropertySymbols", "getOwnPropertyDescriptors", "preventExtensions", "isExtensible", "groupBy", "onmessage", "terminate", "importScripts", "self", "use", "strict", "debugger", "label", "arguments", "rest", "spread", "accessor"]);
function score(q,w){ var wl=w.toLowerCase();
  if(wl===q) return 150;
  if(wl.indexOf(q)===0) return 100-w.length*0.05+(CORE_JS.has(w)?25:0);
  if(q.length>=3 && initials(w).indexOf(q)===0) return 80;
  return 0; }

/* ═════════ ENTIENDE TU CÓDIGO (JavaScript) ═════════ */
/* ═════════ 1. Miembros de tipos conocidos (semilla; luego vendrán de MDN) ═════════ */
var TYPE_MEMBERS = {
  HTMLElement:['addEventListener','removeEventListener','appendChild','removeChild','setAttribute','getAttribute','classList','innerHTML','textContent','style','dataset','focus','click','remove','querySelector','querySelectorAll','closest'],
  Element:['querySelector','querySelectorAll','getAttribute','setAttribute','classList','innerHTML','closest','remove'],
  Array:['push','pop','shift','unshift','splice','slice','map','filter','reduce','forEach','find','includes','indexOf','join','sort','length'],
  String:['length','split','replace','trim','toLowerCase','toUpperCase','includes','indexOf','slice','substring','startsWith','endsWith','padStart','repeat'],
  Number:['toFixed','toString','toPrecision'],
  Promise:['then','catch','finally'],
  CanvasRenderingContext2D:['fillRect','strokeRect','clearRect','fillText','beginPath','moveTo','lineTo','arc','fill','stroke','save','restore','translate','rotate','scale','drawImage','fillStyle','strokeStyle','lineWidth'],
  Object:['keys','values','entries','hasOwnProperty','toString']
};
// Qué devuelve cada expresión (heurística de la parte derecha de "=")
function typeOfExpr(e){
  e=e.trim();
  if(/^(await\s+)?fetch\s*\(/.test(e)) return 'Promise';
  if(/\.getContext\s*\(/.test(e)) return 'CanvasRenderingContext2D';
  if(/\bgetElementById\s*\(|\bcreateElement\s*\(/.test(e)) return 'HTMLElement';
  if(/\bquerySelector\s*\(/.test(e)) return 'Element';
  if(/\.split\s*\(|\.filter\s*\(|\.map\s*\(/.test(e) || /^\[/.test(e)) return 'Array';
  if(/^['"`]/.test(e)) return 'String';
  if(/^-?\d/.test(e)) return 'Number';
  if(/^\{/.test(e)) return 'Object';
  var m=/^new\s+([A-Z]\w*)/.exec(e); if(m) return m[1];   // new Carro() -> Carro (clase del archivo)
  return null;
}

/* ═════════ 2. Analizador: lee el código y saca declaraciones, clases y su alcance ═════════ */
// Quita strings y comentarios (los reemplaza por espacios para no mover posiciones)
function blank(src){
  var out=src.split(''), i=0, n=src.length;
  while(i<n){
    var c=src[i], d=src[i+1];
    if(c==='/'&&d==='/'){ while(i<n&&src[i]!=='\n'){ out[i]=' '; i++; } continue; }
    if(c==='/'&&d==='*'){ while(i<n&&!(src[i]==='*'&&src[i+1]==='/')){ if(src[i]!=='\n') out[i]=' '; i++; } out[i]=out[i+1]=' '; i+=2; continue; }
    if(c==='"'||c==="'"||c==='`'){ var q=c; i++; while(i<n&&src[i]!==q){ if(src[i]==='\\'){ out[i]=' '; i++; } if(src[i]!=='\n') out[i]=' '; i++; } i++; continue; }
    i++;
  }
  return out.join('');
}
// Bloques: cada { ... } con su inicio y fin (para saber el alcance)
function blocks(s){
  var st=[], res=[];
  for(var i=0;i<s.length;i++){
    if(s[i]==='{') st.push(i);
    else if(s[i]==='}'&&st.length){ var a=st.pop(); res.push({a:a,b:i}); }
  }
  // llaves sin cerrar (estás escribiendo): el bloque llega hasta el final
  st.forEach(function(a){ res.push({a:a,b:s.length}); });
  return res;
}
function analyze(src){
  var s=blank(src), B=blocks(s), decls=[], classes={};
  // clases: class Nombre { metodos }
  var re=/\bclass\s+([A-Za-z_$][\w$]*)\s*\{/g, m;
  while((m=re.exec(s))){
    var open=m.index+m[0].length-1, blk=B.find(function(x){return x.a===open;});
    var body=blk?s.slice(blk.a+1,blk.b):'', mem=[];
    var mre=/(?:^|[\s;}])([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{/g, mm;
    while((mm=mre.exec(body))){ if(mm[1]!=='if'&&mm[1]!=='for'&&mm[1]!=='while'&&mm[1]!=='switch'&&mm[1]!=='catch') mem.push(mm[1]); }
    var pre=/this\.([A-Za-z_$][\w$]*)\s*=/g, pm; while((pm=pre.exec(body))) mem.push(pm[1]);
    classes[m[1]]={members:mem, blk:blk};
    decls.push({name:m[1], kind:'clase', type:m[1], scope:blk?{a:blk.a,b:blk.b}:null, pos:m.index});
  }
  // declaraciones: const/let/var y function, con su tipo si se puede saber
  var dre=/\b(const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*([^;\n]*)/g, d;
  while((d=dre.exec(s))){
    var name=d[2], t=typeOfExpr(d[3]);
    decls.push({name:name, kind:d[1]==='const'?'constante':'variable', type:t, scope:innermost(B,d.index), pos:d.index});
  }
  var fre=/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*\{/g, f;
  while((f=fre.exec(s))){
    var fb=B.find(function(x){return x.a===f.index+f[0].length-1;});
    decls.push({name:f[1], kind:'función', type:null, scope:innermost(B,f.index), pos:f.index});
    // parámetros: visibles dentro de la función
    f[2].split(',').map(function(p){return p.trim().split('=')[0].trim();}).filter(Boolean).forEach(function(p){
      decls.push({name:p, kind:'parámetro', type:null, scope:fb?{a:fb.a,b:fb.b}:null, pos:f.index});
    });
  }
  // variables que tomaron el tipo de una clase: const c = new Carro()
  return {s:s, decls:decls, classes:classes, B:B};
}
// El bloque más cercano que contiene la posición (o null = nivel superior)
function innermost(B,pos){
  var best=null;
  B.forEach(function(b){ if(b.a<pos&&pos<b.b&&(!best||b.a>best.a)) best=b; });
  return best?{a:best.a,b:best.b}:null;
}
function visibleAt(A, pos){
  return A.decls.filter(function(d){
    if(d.pos>pos) return d.kind==='función'||d.kind==='clase'; // se puede usar aunque esté más abajo
    if(!d.scope) return true;                                  // nivel superior: visible en todo
    return d.scope.a<pos&&pos<=d.scope.b;
  });
}


/* ═════════ FAMILIA TIPO C (Java, C#, C, C++, Go, Rust, Kotlin, Swift, PHP, Dart) ═════════
   Lee declaraciones de tipos, variables, funciones y miembros, y el alcance por llaves.
   Es una aproximación por reglas, no un compilador: funciona en casos comunes. */
var CFAM={JAVA:1,CS:1,C:1,CPP:1,GO:1,RS:1,KT:1,SWIFT:1,PHP:1,DART:1,TS:1};
var PALABRAS_NO_TIPO={'return':1,'else':1,'new':1,'throw':1,'case':1,'break':1,'continue':1,'import':1,'package':1,'using':1,'namespace':1,'public':1,'private':1,'protected':1,'static':1,'final':1,'async':1,'await':1,'yield':1,'var':1,'let':1,'const':1,'if':1,'for':1,'while':1,'switch':1,'do':1,'try':1,'catch':1,'print':1,'echo':1,'func':1,'fn':1,'def':1,'struct':1,'class':1,'interface':1,'enum':1,'extends':1,'implements':1};
function quitarTextos(src){ return blank(src); }
function analizarC(src){
  var s=blank(src), B=blocks(s), decls=[], classes={}, m;
  // tipos: class / interface / struct / enum / record
  var tre=/\b(?:class|interface|struct|enum|record|trait|object)\s+([A-Za-z_]\w*)\s*(?:<[^>{]*>)?[^{;]*\{/g;
  while((m=tre.exec(s))){
    var open=m.index+m[0].length-1, blk=B.find(function(x){return x.a===open;})||null;
    var body=blk?s.slice(blk.a+1,blk.b):'', mem=[], mm;
    // métodos: "tipo nombre(...) {" o "tipo nombre(...) : ..."
    var mre=/([A-Za-z_]\w*)\s*\([^()]*\)\s*(?:throws[^{;]*|:[^{;]*|->[^{;]*)?\{/g;
    while((mm=mre.exec(body))){ if(!PALABRAS_NO_TIPO[mm[1]]) mem.push(mm[1]); }
    // campos: "tipo nombre (= ... )?;"
    var fre=/(?:^|[;{}\n])\s*(?:(?:public|private|protected|static|final|readonly|const|var|val|lateinit)\s+)*([A-Za-z_][\w.<>\[\]?]*)\s+([A-Za-z_]\w*)\s*(?:=[^;]*)?;/g, fm;
    while((fm=fre.exec(body))){ if(!PALABRAS_NO_TIPO[fm[1]]) mem.push(fm[2]); }
    if(!PALABRAS_NO_TIPO[m[1]]) { classes[m[1]]={members:mem.filter(function(x,i,a){return a.indexOf(x)===i;}), blk:blk}; }
    decls.push({name:m[1], kind:'tipo', type:m[1], scope:blk?{a:blk.a,b:blk.b}:null, pos:m.index});
  }
  // variables con tipo: "Tipo nombre = ..." o "var/auto/let nombre = new Tipo(...)"
  var vre=/(?:^|[;{}\n(])\s*(?:(?:final|static|const|readonly|private|public|protected|let|var|auto|val)\s+)*([A-Za-z_][\w.<>\[\]?]*)\s+([A-Za-z_]\w*)\s*=\s*([^;\n]*)/g, v;
  while((v=vre.exec(s))){
    var tipo=v[1], nombre=v[2], rhs=v[3], tt=null;
    if(PALABRAS_NO_TIPO[tipo] && !/^(var|auto|let|val)$/.test(tipo)) continue;
    var nw=/^new\s+([A-Za-z_][\w.]*)/.exec(rhs.trim());
    if(nw) tt=nw[1].split('.').pop();
    else if(tipo==='var'||tipo==='auto'||tipo==='let'||tipo==='val') tt=null;
    else tt=tipo.replace(/<.*$/,'');
    decls.push({name:nombre, kind:'variable', type:tt, scope:innermost(B,v.index+(v[0].length-rhs.length-2)), pos:v.index});
  }
  // parámetros y funciones (nombres visibles dentro de su cuerpo)
  var fre2=/(?:^|[;{}\n])\s*(?:(?:public|private|protected|static|async|func|fn|function|def|fun|pub)\s+)*(?:[A-Za-z_][\w.<>\[\]*&]*\s+)?([A-Za-z_]\w*)\s*\(([^()]*)\)\s*(?:->[^{]*|:[^{]*|throws[^{]*)?\{/g, f;
  while((f=fre2.exec(s))){
    if(PALABRAS_NO_TIPO[f[1]]) continue;
    var fb=B.find(function(x){return x.a===f.index+f[0].length-1;})||null;
    decls.push({name:f[1], kind:'función', type:null, scope:innermost(B,f.index), pos:f.index});
    f[2].split(',').map(function(p){ var t=p.trim().split(/\s+/); return t[t.length-1]; }).filter(function(x){return x&&/^[A-Za-z_]\w*$/.test(x);}).forEach(function(p){
      decls.push({name:p, kind:'parámetro', type:null, scope:fb?{a:fb.a,b:fb.b}:null, pos:f.index}); });
  }
  return {s:s, decls:decls, classes:classes, B:B};
}
// Miembros después del punto en la familia C
function miembrosC(text,pos){
  var A=analizarC(text), dot=/([A-Za-z_]\w*)\.([\w]*)$/.exec(text.slice(0,pos)), out=[];
  if(!dot) return null;
  var obj=dot[1];
  if(obj==='this'||obj==='self'){
    var cls=Object.keys(A.classes).filter(function(c){ var b=A.classes[c].blk; return b&&b.a<pos&&pos<b.b; })[0];
    if(cls) A.classes[cls].members.forEach(function(m){ out.push({w:m,info:'de '+cls}); });
    return out;
  }
  var v=visibleAtC(A,pos).filter(function(d){return d.name===obj;}).pop();
  if(v&&v.type&&A.classes[v.type]) A.classes[v.type].members.forEach(function(m){ out.push({w:m,info:'de '+obj+' ('+v.type+')'}); });
  return out;
}
function visibleAtC(A,pos){
  return A.decls.filter(function(d){
    if(d.pos>pos) return d.kind==='función'||d.kind==='tipo';
    if(!d.scope) return true;
    return d.scope.a<pos&&pos<=d.scope.b;
  });
}

/* ═════════ FAMILIA CON SANGRÍA (Python) ═════════
   Lee funciones, clases, variables y parámetros. El alcance se decide por sangría:
   algo definido con cierta sangría sigue visible mientras las líneas no bajen de esa sangría. */
var PYFAM={PY:1};
function indentOf(line){ var m=/^[ \t]*/.exec(line); return m[0].replace(/\t/g,'    ').length; }
function analizarPy(src){
  var lines=src.split('\n'), decls=[], classes={}, offs=[], o=0;
  for(var k=0;k<lines.length;k++){ offs.push(o); o+=lines[k].length+1; }
  var ind=lines.map(function(l){ return /^\s*$/.test(l)||/^\s*#/.test(l)?null:indentOf(l); });
  function lineOf(pos){ var i=0; while(i+1<offs.length&&offs[i+1]<=pos) i++; return i; }
  // clases
  for(var i=0;i<lines.length;i++){
    var m=/^\s*class\s+([A-Za-z_]\w*)/.exec(lines[i]); if(!m||ind[i]===null) continue;
    var ci=ind[i], mem=[];
    for(var j=i+1;j<lines.length;j++){
      if(ind[j]===null) continue; if(ind[j]<=ci) break;
      var md=/^\s*def\s+([A-Za-z_]\w*)\s*\(/.exec(lines[j]); if(md && !/^__/.test(md[1])) mem.push(md[1]);
      var ma=/\bself\.([A-Za-z_]\w*)\s*=/.exec(lines[j]); if(ma) mem.push(ma[1]);
    }
    classes[m[1]]={members:mem.filter(function(x,k,a){return a.indexOf(x)===k;}), line:i, ind:ci};
    decls.push({name:m[1], kind:'clase', type:m[1], line:i, ind:ci, top:ci===0});
  }
  // funciones y parámetros
  for(var i2=0;i2<lines.length;i2++){
    var mf=/^\s*(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)/.exec(lines[i2]); if(!mf||ind[i2]===null) continue;
    decls.push({name:mf[1], kind:'función', type:null, line:i2, ind:ind[i2], top:ind[i2]===0});
    mf[2].split(',').map(function(p){ return p.trim().split(/[:=\s]/)[0].replace(/^\*+/,''); }).filter(function(x){return x&&/^[A-Za-z_]\w*$/.test(x)&&x!=='self';})
      .forEach(function(p){ decls.push({name:p, kind:'parámetro', type:null, line:i2, ind:ind[i2]+4, top:false}); });
  }
  // variables: "nombre = expr" y "for nombre in", "as nombre"
  for(var i3=0;i3<lines.length;i3++){
    if(ind[i3]===null) continue;
    var mv=/^\s*([A-Za-z_]\w*)\s*(?::[^=]+)?=(?!=)\s*(.*)$/.exec(lines[i3]);
    if(mv && !/^(return|if|elif|while|print)$/.test(mv[1])){
      var tt=null, nw=/^([A-Z]\w*)\s*\(/.exec(mv[2].trim()); if(nw) tt=nw[1];
      decls.push({name:mv[1], kind:'variable', type:tt, line:i3, ind:ind[i3], top:ind[i3]===0});
    }
    var mfor=/^\s*for\s+([A-Za-z_]\w*)\s+in\b/.exec(lines[i3]); if(mfor) decls.push({name:mfor[1], kind:'variable', type:null, line:i3, ind:ind[i3], top:false});
    var mas=/\bas\s+([A-Za-z_]\w*)\s*:?\s*$/.exec(lines[i3]); if(mas) decls.push({name:mas[1], kind:'variable', type:null, line:i3, ind:ind[i3], top:false});
  }
  return {decls:decls, classes:classes, lines:lines, ind:ind, lineOf:lineOf};
}
// Visible en la línea 'L': definiciones de nivel superior, o las de sangría que no se ha cerrado
function visiblePy(A, L){
  return A.decls.filter(function(d){
    if(d.top && d.line<=L) return true;
    if(d.top && d.kind!=='variable') return true;   // funciones y clases de nivel superior: visibles en todo
    if(d.line>L) return false;
    if(d.line===L) return false;
    for(var j=d.line+1;j<=L;j++){ if(A.ind[j]===null) continue; if(A.ind[j]<d.ind) return false; }
    return true;
  });
}
function miembrosPy(text,pos,conImports){
  var A=analizarPy(text); if(conImports) importarPy(A,text); var L=A.lineOf(pos), line=A.lines[L]||'', before=line.slice(0,pos-(text.lastIndexOf('\n',pos-1)+1));
  var dot=/([A-Za-z_]\w*)\.(\w*)$/.exec(before); if(!dot) return null;
  var obj=dot[1], out=[];
  if(obj==='self'){
    var cls=null; for(var k=L;k>=0;k--){ var mc=/^\s*class\s+([A-Za-z_]\w*)/.exec(A.lines[k]); if(mc&&A.ind[k]!==null){ cls=mc[1]; break; } }
    if(cls&&A.classes[cls]) A.classes[cls].members.forEach(function(m){ out.push({w:m,info:'de self ('+cls+')'}); });
    return out;
  }
  var v=visiblePy(A,L).filter(function(d){return d.name===obj && d.kind!=='clase' && d.kind!=='función';}).pop();
  if(v&&v.type&&A.classes[v.type]) A.classes[v.type].members.forEach(function(m){ out.push({w:m,info:'de '+obj+' ('+v.type+')'}); });
  return out;
}

/* ═════════ PROYECTO (varios archivos) ═════════ */
var PROJ=[{name:'main.js', text:''}], ACTIVO=0;
var EXT_LANG={js:'JS',mjs:'JS',ts:'TS',py:'PY',java:'JAVA',cs:'CS',html:'HTML',css:'CSS',lua:'LUA',go:'GO',rs:'RS',kt:'KT',php:'PHP'};
function langDeArchivo(name){ var m=/\.([a-z0-9]+)$/i.exec(name||''); return (m&&EXT_LANG[m[1].toLowerCase()])||'JS'; }
function baseSinExt(name){ return name.replace(/\.[^.]+$/,''); }
function buscarArchivo(ruta){
  var r=ruta.replace(/^\.\//,'').replace(/^\.\.\//,'');
  var cand=PROJ.filter(function(f){ return f.name===r||f.name===r+'.js'||f.name===r+'.py'||f.name===r+'.ts'||baseSinExt(f.name)===baseSinExt(r)&&f.name.indexOf(r.split('/').pop())>=0; });
  return cand[0]||null;
}
// JavaScript: import { Caja, sumar } from './utils.js'  |  import Caja from './utils.js'
function importarJS(A, text){
  var re=/import\s+(?:([A-Za-z_$][\w$]*)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s*['"]([^'"]+)['"]/g, m;
  while((m=re.exec(text))){
    var f=buscarArchivo(m[3]); if(!f||f.text===text) continue;
    var O=analyze(f.text);
    var nombres=[]; if(m[1]) nombres.push({local:m[1],orig:'default'}); if(m[2]) m[2].split(',').forEach(function(x){ var p=x.trim().split(/\s+as\s+/); if(p[0]) nombres.push({local:(p[1]||p[0]).trim(),orig:p[0].trim()}); });
    nombres.forEach(function(n){
      var orig=n.orig==='default'?(O.decls.filter(function(d){return d.kind==='clase';})[0]||{}).name:n.orig;
      if(O.classes[orig]) A.classes[n.local]=O.classes[orig];
      A.decls.push({name:n.local, kind:O.classes[orig]?'clase':'importado', type:O.classes[orig]?n.local:null, scope:null, pos:0});
    });
  }
  return A;
}
// Python: from utils import Caja, sumar
function importarPy(A, text){
  var re=/^\s*from\s+([\w.]+)\s+import\s+([^\n#]+)/gm, m;
  while((m=re.exec(text))){
    var f=buscarArchivo(m[1].replace(/\./g,'/')+'.py'); if(!f||f.text===text) continue;
    var O=analizarPy(f.text);
    m[2].split(',').forEach(function(x){
      var p=x.trim().split(/\s+as\s+/), orig=p[0].trim(), local=(p[1]||orig).trim(); if(!orig) return;
      if(O.classes[orig]) A.classes[local]=O.classes[orig];
      A.decls.push({name:local, kind:O.classes[orig]?'clase':'importado', type:O.classes[orig]?local:null, line:-1, ind:0, top:true});
    });
  }
  return A;
}

function tokenAt(text,pos){
  var m=/[\w\-$.<]*$/.exec(text.slice(0,pos)), tok=m?m[0]:'', mode='word';
  if(tok[0]==='<'){mode='tag';tok=tok.slice(1);}
  if(tok.indexOf('.')>=0){mode='member';tok=tok.slice(tok.lastIndexOf('.')+1);}
  return {tok:tok,mode:mode};
}
// Une lo que entiende del código (arriba) con los datos del lenguaje (abajo)
/* ═════════ APRENDER LO QUE ESCRIBES ═════════ */
var APRENDE={}, _guardaT=null;
function cargarAprende(){ try{ APRENDE=JSON.parse(localStorage.getItem('autocomp_aprende')||'{}')||{}; }catch(e){ APRENDE={}; } }
function guardarAprende(){
  clearTimeout(_guardaT);
  _guardaT=setTimeout(function(){
    try{
      var ks=Object.keys(APRENDE);
      if(ks.length>5000){ ks.sort(function(a,b){return APRENDE[a]-APRENDE[b];}); ks.slice(0,ks.length-4000).forEach(function(k){ delete APRENDE[k]; }); }
      localStorage.setItem('autocomp_aprende', JSON.stringify(APRENDE));
    }catch(e){}
  },1500);
}
// Guarda las palabras completas del texto, salvo la que estás escribiendo en el cursor
function aprender(text,pos){
  var re=/[A-Za-z_$][\w$]{2,39}/g, m, cambio=false;
  while((m=re.exec(text))){
    var ini=m.index, fin=m.index+m[0].length;
    if(pos>=ini && pos<=fin) continue;
    if(!APRENDE[m[0]]){ APRENDE[m[0]]=Date.now(); cambio=true; }
  }
  if(cambio) guardarAprende();
}
cargarAprende();

function sugerir(text,pos,lang,data){
  var t=tokenAt(text,pos), q=t.tok.toLowerCase(), out=[], seen={};
  function add(w,info,s){ if(!seen[w]){ seen[w]=1; out.push({w:w,info:info,s:s}); } }
  if(CFAM[lang]){
    if(/([A-Za-z_]\w*)\.([\w]*)$/.test(text.slice(0,pos))){
      (miembrosC(text,pos)||[]).forEach(function(x){ add(x.w,x.info,200); });
      return out.filter(function(x){ return !q||score(q,x.w)>0; }).map(function(x){ return {w:x.w,info:x.info,s:q?score(q,x.w):200}; })
        .sort(function(a,b){ return b.s-a.s; }).slice(0,300);
    }
    if(q){ var AC=analizarC(text); visibleAtC(AC,pos).forEach(function(d){ if(score(q,d.name)>0) add(d.name, d.kind+(d.type?' · '+d.type:''), 300+score(q,d.name)); }); }
  }
  if(PYFAM[lang]){
    var mp=miembrosPy(text,pos,true);
    if(mp!==null){
      mp.forEach(function(x){ add(x.w,x.info,200); });
      return out.filter(function(x){ return !q||score(q,x.w)>0; }).map(function(x){ return {w:x.w,info:x.info,s:q?score(q,x.w):200}; })
        .sort(function(a,b){ return b.s-a.s; }).slice(0,300);
    }
    if(q){ var AP=importarPy(analizarPy(text),text), LP=AP.lineOf(pos); visiblePy(AP,LP).forEach(function(d){ if(score(q,d.name)>0) add(d.name, d.kind+(d.type?' · '+d.type:''), 300+score(q,d.name)); }); }
  }
  if(lang==='JS'){
    var A=importarJS(analyze(text),text);
    var dot=/([A-Za-z_$][\w$]*)\.([\w$]*)$/.exec(text.slice(0,pos));
    if(dot){
      var obj=dot[1];
      if(obj==='this'){
        var cls=Object.keys(A.classes).filter(function(c){ var b=A.classes[c].blk; return b&&b.a<pos&&pos<b.b; })[0];
        if(cls) A.classes[cls].members.forEach(function(m){ add(m,'método de '+cls,200); });
      } else {
        var v=visibleAt(A,pos).filter(function(d){return d.name===obj;}).pop();
        if(v&&v.type&&A.classes[v.type]) A.classes[v.type].members.forEach(function(m){ add(m,'de '+obj,200); });
        else if(v&&v.type&&TYPE_MEMBERS[v.type]) TYPE_MEMBERS[v.type].forEach(function(m){ add(m,'de '+obj,200); });
      }
      return out.filter(function(x){ return !q||score(q,x.w)>0; }).map(function(x){ return {w:x.w,info:x.info,s:q?score(q,x.w):200}; })
        .sort(function(a,b){ return b.s-a.s; }).slice(0,300);
    }
    if(q) visibleAt(A,pos).forEach(function(d){
      if(score(q,d.name)>0) add(d.name, d.kind+(d.type?' · '+d.type:''), 300+score(q,d.name));
    });
  }
  var mayus = /^[A-Z]/.test(t.tok);
  candidatos(data,t.tok).forEach(function(w){
    // JavaScript: sin escribir mayúscula, no sugerir nombres de tipos (MediaStream, MapState...)
    if(lang==='JS' && !mayus && /^[A-Z]/.test(w)) return;
    var s=score(q,w); if(s<=0) return;
    if(lang==='JS' && text.indexOf(w)>=0) s+=30;   // lo que ya usas en tu código sube
    add(w,'dato',s);
  });
  // Palabras de tu archivo y lo que aprendiste al escribir
  var vistas={};
  (text.match(/[A-Za-z_$][\w$]{2,39}/g)||[]).forEach(function(w){ if(w!==t.tok) vistas[w]=1; });
  Object.keys(APRENDE).forEach(function(w){ vistas[w]=1; });
  Object.keys(vistas).forEach(function(w){
    if(w===t.tok) return;
    if(lang==='JS' && !mayus && /^[A-Z]/.test(w)) return;
    var s2=score(q,w); if(s2<=0) return;
    add(w,'tu código',s2+40+(text.indexOf(w)>=0?10:0));
  });
  return out.sort(function(a,b){ return (b.s-a.s)||(a.w.length-b.w.length); }).slice(0,300);
}


var PREGUNTAR=true;
function preguntar(msg){ return PREGUNTAR ? window.confirm(msg) : true; }
window.AutoComp = {
  // opts: { base: 'url del datos.json' (opcional), confirm: true (pregunta al usuario) | false (descarga sin preguntar) }
  init: function(opts){
    opts=opts||{};
    if(opts.base) BASE=opts.base;
    PREGUNTAR = opts.confirm!==false;
    return cargarTodo().then(function(){ return AutoComp.status(); });
  },
  // files: [{name, text}], activeIndex: índice del archivo abierto (para resolver imports)
  setFiles: function(files, activeIndex){
    PROJ = (files||[]).map(function(f){ return {name:f.name, text:f.text||''}; });
    if(!PROJ.length) PROJ=[{name:'main.js', text:''}];
    ACTIVO = Math.max(0, Math.min(activeIndex||0, PROJ.length-1));
  },
  // devuelve Promise<[{w, info}]> para el texto y la posición del cursor
  suggest: function(text, pos, lang){
    lang=String(lang||'JS').toUpperCase();
    if(PROJ[ACTIVO]) PROJ[ACTIVO].text=text;
    pos = (pos==null)?text.length:pos;
    return loadLang(lang).then(function(data){
      return sugerir(text,pos,lang,data).slice(0,300).map(function(x){ return {w:x.w, info:x.info}; });
    });
  },
  // Versión síncrona: sirve después de init(). Devuelve [{w, info}] sin esperar.
  suggestSync: function(text, pos, lang){
    lang=String(lang||'JS').toUpperCase();
    if(PROJ[ACTIVO]) PROJ[ACTIVO].text=text;
    pos = (pos==null)?text.length:pos;
    var data=DATA[lang.toLowerCase()]||{p:{},i:{}};
    aprender(text,pos);
    return sugerir(text,pos,lang,data).slice(0,300).map(function(x){ return {w:x.w, info:x.info}; });
  },
  status: function(){
    return {datos: !window.__sinDatos, origen: window.__origen||window.__motivo||'sin cargar', lenguajes: INDEX?Object.keys(INDEX).length:0};
  }
};

})();
