(function(){
  var D=document,raiz=D.documentElement,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,foto=raiz.classList.contains('foto');
  raiz.classList.add('con-js');
  function $(s,p){return (p||D).querySelector(s)}
  function $$(s,p){return [].slice.call((p||D).querySelectorAll(s))}
  function entre(v,a,b){return Math.min(b,Math.max(a,v))}
  var DATOS=JSON.parse($('#datos').textContent);

  var CIELO={tiza:'#f4f1ea',crema:'#f0e6cf',cielo:'#239aa0',laguna:'#145c63',uva:'#7a3fb0',anochecer:'#3d2a5e',noche:'#1f1d2b'},
      OSCUROS={laguna:1,uva:1,anochecer:1,noche:1},LCH={};
  function lch(hex){
    var c=[1,3,5].map(function(i){var v=parseInt(hex.substr(i,2),16)/255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}),
        l=Math.cbrt(.4122214708*c[0]+.5363325363*c[1]+.0514459929*c[2]),m=Math.cbrt(.2119034982*c[0]+.6806995451*c[1]+.1073969566*c[2]),s=Math.cbrt(.0883024619*c[0]+.2817188376*c[1]+.6299787005*c[2]),
        L=.2104542553*l+.793617785*m-.0040720468*s,a=1.9779984951*l-2.428592205*m+.4505937099*s,b=.0259040371*l+.7827717662*m-.808675766*s;
    return [L,Math.sqrt(a*a+b*b),(Math.atan2(b,a)*180/Math.PI+360)%360];
  }
  for(var k in CIELO)LCH[k]=lch(CIELO[k]);
  function mezcla(a,b,t){
    var A=LCH[a],B=LCH[b],ha=A[2],hb=B[2],C=A[1]+(B[1]-A[1])*t,h;
    if(A[1]<.05)h=hb;else if(B[1]<.05)h=ha;else{var d=((hb-ha+540)%360)-180;h=ha+d*t;if(Math.abs(d)>60)C*=1-.5*Math.sin(Math.PI*t)}
    return 'oklch('+(A[0]+(B[0]-A[0])*t).toFixed(4)+' '+C.toFixed(4)+' '+((h+360)%360).toFixed(1)+')';
  }
  var partes=$$('.parte'),reloj=$('.reloj span'),pistas=$$('.mesa-pista'),isla=$('#otra-isla .foto'),cae=$('.v-cae'),pedido=false;
  function pinta(){
    pedido=false;
    var alto=innerHeight,y=scrollY+alto*.5,i=0,n=partes.length;
    while(i<n-1&&partes[i+1].offsetTop<=y)i++;
    var a=partes[i],b=partes[i+1],f=b?entre((y-a.offsetTop)/(b.offsetTop-a.offsetTop),0,1):Math.min(1,(y-a.offsetTop)/Math.max(1,a.offsetHeight-alto*.5));
    var m=Math.round(+a.dataset.min+((b?+b.dataset.min:1439)-a.dataset.min)*f);
    reloj.textContent=Math.floor(m/60)+':'+('0'+m%60).slice(-2);
    var ca=a.dataset.cielo,cb=b?b.dataset.cielo:ca,tr=!OSCUROS[ca]===!OSCUROS[cb]?.33:.14,t=b?entre((y-(b.offsetTop-alto*tr))/(alto*tr),0,1):0;
    D.body.style.setProperty('--fondo',t<=0||ca===cb?CIELO[ca]:mezcla(ca,cb,t));
    var manda=!OSCUROS[ca]===!OSCUROS[cb]?(t>.5?cb:ca):((LCH[ca][0]+(LCH[cb][0]-LCH[ca][0])*t<.55)===!!OSCUROS[ca]?ca:cb);
    if(D.body.dataset.cielo!==manda){D.body.dataset.cielo=manda;raiz.classList.toggle('oscuro',!!OSCUROS[manda]);}
    raiz.classList.toggle('bajado',scrollY>alto*.5);
    pistas.forEach(function(p){var r=p.getBoundingClientRect(),v=entre(-r.top/Math.max(1,r.height-alto),0,1);
      p.style.setProperty('--luz',(p.parentNode.id==='p11'?entre((alto*.95-r.top)/(alto*.6),0,1):entre((v-.1)/.75,0,1)).toFixed(3));});
    if(isla){var q=isla.getBoundingClientRect();isla.style.setProperty('--abre',quieto?1:entre((alto*.92-q.top)/(alto*.7),0,1).toFixed(3));}
    if(cae){var c=cae.parentNode.getBoundingClientRect();cae.style.setProperty('--cae',quieto?.5:entre((alto*.8-c.top)/(alto*.7),0,1).toFixed(3));}
  }
  if(!foto){addEventListener('scroll',function(){if(!pedido){pedido=true;requestAnimationFrame(pinta)}},{passive:true});addEventListener('resize',pinta);pinta();}

  function tarde(){$$('[data-srcset]').forEach(function(e){e.srcset=e.dataset.srcset;e.removeAttribute('data-srcset');if(e.dataset.src){e.src=e.dataset.src;e.removeAttribute('data-src')}})}
  if(D.readyState==='complete')tarde();else addEventListener('load',tarde);

  var ojo=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visto');ojo.unobserve(e.target)}})},{threshold:.15});
  $$('.entra').forEach(function(e){ojo.observe(e)});
  function descubre(){var h=innerHeight;$$('.entra:not(.visto)').forEach(function(e){var b=e.getBoundingClientRect();if(b.top<h*.92&&b.bottom>0)e.classList.add('visto')})}
  setTimeout(descubre,900);addEventListener('scroll',function(){clearTimeout(descubre.t);descubre.t=setTimeout(descubre,180)},{passive:true});
  var cine=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!quieto&&!e.target.dataset.parado)e.target.play().catch(function(){});else e.target.pause()})},{threshold:.4});
  var depie=matchMedia('(max-aspect-ratio:1/1)').matches;
  $$('video').forEach(function(v){
    if(depie&&v.dataset.cartelAlto)v.poster=v.dataset.cartelAlto;cine.observe(v);
    if(quieto){v.controls=true;return}
    var b=D.createElement('button');b.type='button';b.className='pausa';b.setAttribute('aria-label',DATOS.parar);
    b.addEventListener('click',function(){var p=!v.dataset.parado;if(p){v.dataset.parado='1';v.pause()}else{delete v.dataset.parado;v.play().catch(function(){})}
      b.classList.toggle('parado',p);b.setAttribute('aria-label',p?DATOS.seguir:DATOS.parar)});
    v.parentNode.appendChild(b);
  });

  var portal=$('#portal'),quien=$('#quien'),ficha=$('#ficha'),llamar=$('#llamar'),llegados=$('#llegados'),ua=-1,uc=-1,actual=null,ocupado=false,im=null;
  function otro(n,no){var k;do{k=Math.floor(Math.random()*n)}while(k===no);return k}
  function texto(et,cl,t){var e=D.createElement(et);if(cl)e.className=cl;e.textContent=t;return e}
  function mania(v){return v.a.gato&&v.c[2]?DATOS.gato:v.c[1]}
  function guarda(v){  
    var li=D.createElement('li'),pic=D.createElement('picture'),i=D.createElement('img'),p=D.createElement('p');li.className='llegado nuevo';
    i.alt='';i.src=v.a.src;i.width=800;i.height=1000;pic.appendChild(i);li.appendChild(pic);p.appendChild(texto('b','',v.a.n));li.appendChild(p);
    li.appendChild(texto('p','car',v.c[0]));li.appendChild(texto('p','',mania(v)));
    llegados.insertBefore(li,llegados.firstChild);while(llegados.children.length>3)llegados.removeChild(llegados.lastChild);llegados.scrollLeft=0;
  }
  function ensena(v){
    if(actual)guarda(actual);actual=v;
    portal.classList.remove('llamando','sale');void portal.offsetWidth;portal.classList.add('sale');
    ficha.textContent='';ficha.appendChild(texto('h3','',v.a.n));
    var l=texto('p','lleva','');l.appendChild(texto('b','',DATOS.lleva+' '));l.appendChild(D.createTextNode(v.a.ropa.join(' · ')));ficha.appendChild(l);
    ficha.appendChild(texto('p','car',v.c[0]));ficha.appendChild(texto('p','man',mania(v)));
    var te=$$('.tesela')[v.i];
    if(te&&te.classList.contains('falta')){te.classList.remove('falta');te.dataset.n=te.dataset.es;te.lastElementChild.textContent=te.dataset.es;te.appendChild(texto('i','nueva',DATOS.nueva));
      if(te.getAttribute('aria-pressed')==='true')$('#reg-n').textContent=te.dataset.n}
    llamar.textContent=DATOS.otro;ocupado=false;
  }
  function llama(){
    if(ocupado)return;ocupado=true;portal.classList.remove('apagado');
    var v={i:ua=otro(DATOS.animales.length,ua),a:DATOS.animales[ua],c:DATOS.caracteres[uc=otro(DATOS.caracteres.length,uc)]},t0=Date.now();
    if(!im){im=D.createElement('img');im.alt='';im.width=800;im.height=1000;quien.appendChild(im)}
    im.style.visibility='hidden';portal.classList.remove('sale','llamando');void portal.offsetWidth;if(!quieto)portal.classList.add('llamando');
    function listo(){setTimeout(function(){im.style.visibility='';ensena(v)},quieto?0:Math.max(0,700-(Date.now()-t0)))}
    im.srcset=v.a.srcset;im.sizes='(max-width:52rem) 68vw, 22rem';im.src=v.a.src;
    if(im.decode)im.decode().then(listo,listo);else listo();
  }
  if(llamar){llamar.addEventListener('click',llama);portal.addEventListener('click',llama);}

  var marco=$('.pueblo-marco'),boca=$('#bocadillo');
  function vecinos(){return $$('.vecinos button',marco).filter(function(b){return b.offsetParent!==null})}
  function abre(b){
    marco.classList.add('tocado');
    $$('.vecinos button',marco).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    boca.textContent='';boca.appendChild(texto('b','',b.dataset.quien.charAt(0).toUpperCase()+b.dataset.quien.slice(1)+': '));boca.appendChild(D.createTextNode(b.dataset.hace));boca.hidden=false;
    var W=marco.clientWidth,H=marco.clientHeight,s=b.style,x=parseFloat(s.getPropertyValue('--x'))*W,y=parseFloat(s.getPropertyValue('--y'))*H,h=parseFloat(s.getPropertyValue('--h'))*H,
        w=boca.offsetWidth,arriba=y-h/2-boca.offsetHeight-14>0;
    boca.classList.toggle('abajo',!arriba);
    boca.style.setProperty('--bx',entre(x,w/2+8,W-w/2-8)+'px');boca.style.setProperty('--by',(arriba?y-h/2:y+h/2)+'px');
  }
  if(marco&&boca){
    $$('.vecinos button',marco).forEach(function(x){x.setAttribute('aria-pressed','false')});
    marco.addEventListener('focusin',function(e){if(e.target.matches&&e.target.matches('.vecinos button:focus-visible'))abre(e.target)});
    marco.addEventListener('click',function(e){
      var bt=e.target.closest&&e.target.closest('.vecinos button');
      if(bt&&!e.detail)return abre(bt);  
      var r=marco.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,mejor=null,dm=1e9;
      vecinos().forEach(function(b){var s=b.style,dx=parseFloat(s.getPropertyValue('--x'))*r.width-px,dy=parseFloat(s.getPropertyValue('--y'))*r.height-py,d=dx*dx+dy*dy;if(d<dm){dm=d;mejor=b}});
      if(mejor)abre(mejor);
    });
    addEventListener('resize',function(){var b=$('.vecinos button[aria-pressed="true"]',marco);if(b&&b.offsetParent!==null)abre(b);else boca.hidden=true});
  }

  var corte=$('#corte'),capas=$('#capas');
  if(corte){
    var parte=function(){var v=+corte.value;capas.style.setProperty('--corte',v+'%');capas.dataset.lado=v<38?'dormido':v>62?'despierto':'';
      corte.setAttribute('aria-valuetext',v<=0?DATOS.dormido:v>=100?DATOS.despierto:v+' % '+DATOS.despierto.toLowerCase())};
    var aqui=function(e){var r=capas.getBoundingClientRect();corte.value=Math.round(entre((e.clientX-r.left)/r.width,0,1)*100);parte()},lleva=false,x0=0;
    corte.addEventListener('input',parte);parte();
    capas.addEventListener('pointerdown',function(e){x0=e.clientX;lleva=e.pointerType==='mouse'?1:0;if(lleva){try{capas.setPointerCapture(e.pointerId)}catch(_){}aqui(e)}});
    capas.addEventListener('pointermove',function(e){if(lleva===0&&e.pointerType!=='mouse'&&e.buttons!==undefined&&Math.abs(e.clientX-x0)>8){lleva=1;try{capas.setPointerCapture(e.pointerId)}catch(_){}}if(lleva===1)aqui(e)});
    ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){capas.addEventListener(n,function(){lleva=false})});
    capas.addEventListener('click',aqui);
  }

  var teselas=$$('.tesela'),rn=$('#reg-n'),rd=$('#reg-d');
  teselas.forEach(function(b){b.addEventListener('click',function(){
    teselas.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});rn.textContent=b.dataset.n;rd.textContent=b.dataset.d;})});

  var estante=$('#estante'),cambia=$('#cambia'),dice=$('#repisa-dice');
  if(estante&&cambia){
    var fs=$$('.foto',estante),pon=function(avisa){var v=+estante.dataset.v;fs.forEach(function(f,i){if(i===v)f.removeAttribute('aria-hidden');else f.setAttribute('aria-hidden','true')});
      if(avisa&&dice){var i=$('img',fs[v]);dice.textContent=i?i.alt:''}};
    pon(false);cambia.addEventListener('click',function(){estante.dataset.v=(+estante.dataset.v+1)%fs.length;pon(true)});
  }
  raiz.classList.add('listo');
})();
