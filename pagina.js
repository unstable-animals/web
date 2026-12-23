(function(){
  var D=document,raiz=D.documentElement,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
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
  var partes=$$('.parte'),reloj=$('.reloj span'),logo=$('#logo'),isla=$('#otra-isla .foto'),cae=$('.v-cae'),dicho=$('.dicho'),rincon=$('#despierta'),capas=$('.capas'),pedido=false;
  function pinta(){
    pedido=false;
    var alto=innerHeight,y=scrollY+alto*.5,i=0,n=partes.length;
    while(i<n-1&&partes[i+1].offsetTop<=y)i++;
    var a=partes[i],b=partes[i+1],f=b?entre((y-a.offsetTop)/(b.offsetTop-a.offsetTop),0,1):Math.min(1,(y-a.offsetTop)/Math.max(1,a.offsetHeight-alto*.5));
    if(i===0)f=entre(scrollY/Math.max(1,b.offsetTop-alto*.5),0,1);  
    var m=Math.round(+a.dataset.min+((b?+b.dataset.min:1439)-a.dataset.min)*f);
    reloj.textContent=Math.floor(m/60)+':'+('0'+m%60).slice(-2);
    var ca=a.dataset.cielo,cb=b?b.dataset.cielo:ca,tr=!OSCUROS[ca]===!OSCUROS[cb]?.33:.14,t=b?entre((y-(b.offsetTop-alto*tr))/(alto*tr),0,1):0;
    D.body.style.setProperty('--fondo',t<=0||ca===cb?CIELO[ca]:mezcla(ca,cb,t));
    var manda=!OSCUROS[ca]===!OSCUROS[cb]?(t>.5?cb:ca):((LCH[ca][0]+(LCH[cb][0]-LCH[ca][0])*t<.55)===!!OSCUROS[ca]?ca:cb);
    if(D.body.dataset.cielo!==manda){D.body.dataset.cielo=manda;raiz.classList.toggle('oscuro',!!OSCUROS[manda]);}
    raiz.classList.toggle('bajado',logo.getBoundingClientRect().bottom<0);
    if(capas){var r=capas.getBoundingClientRect(),de=alto-r.height*.72,fin=Math.min((alto-r.height)*.5,alto*.3),c=quieto?1:entre((de-r.top)/Math.max(1,de-fin),0,1);
      capas.style.setProperty('--corte',(c*104-2).toFixed(1)+'%');capas.dataset.lado=c<.3?'dormida':c>.7?'despierta':'';rincon.classList.toggle('hecho',c>.97);}
    if(isla){var q=isla.getBoundingClientRect();var ab=quieto?1:entre((alto*.92-q.top)/(alto*.7),0,1);isla.style.setProperty('--abre',ab.toFixed(3));isla.parentNode.classList.toggle('abierta',ab>.55);}  
    if(cae){var d=dicho.getBoundingClientRect();cae.style.setProperty('--cae',quieto?.5:entre((alto*.95-d.top)/(alto*.8+d.height*.4),0,1).toFixed(3));}
  }
  addEventListener('scroll',function(){if(!pedido){pedido=true;requestAnimationFrame(pinta)}},{passive:true});addEventListener('resize',pinta);addEventListener('load',pinta);pinta();

  var ojo=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visto');ojo.unobserve(e.target)}})},{threshold:.15});
  $$('.entra').forEach(function(e){ojo.observe(e)});
  function descubre(){var h=innerHeight;$$('.entra:not(.visto)').forEach(function(e){var b=e.getBoundingClientRect();if(b.top<h*.92&&b.bottom>0)e.classList.add('visto')})}
  setTimeout(descubre,900);addEventListener('scroll',function(){clearTimeout(descubre.t);descubre.t=setTimeout(descubre,180)},{passive:true});
  var cine=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!quieto&&!e.target.dataset.parado)e.target.play().catch(function(){});else e.target.pause()})},{threshold:.4});
  var depie=matchMedia('(max-aspect-ratio:1/1)').matches,cartel=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var v=e.target;v.poster=depie&&v.dataset.cartelAlto||v.dataset.cartel;cartel.unobserve(v)}})},{rootMargin:'900px 600px'});
  $$('video').forEach(function(v){
    cartel.observe(v);cine.observe(v);
    if(quieto){v.controls=true;return}
    var VECES=3,vez=1,antes=0,fin=false,b=D.createElement('button');b.type='button';v.loop=true;
    function como(m){b.className='pausa'+(m?' '+m:'');b.setAttribute('aria-label',m==='fin'?DATOS.repetir:m==='parado'?DATOS.seguir:DATOS.parar)}como('');
    v.addEventListener('timeupdate',function(){if(v.currentTime<antes-1&&++vez>=VECES)v.loop=false;antes=v.currentTime});
    v.addEventListener('play',function(){if(fin){fin=false;vez=1;antes=0;v.loop=true}como('')});v.addEventListener('ended',function(){fin=true;como('fin')});
    b.addEventListener('click',function(){if(v.paused||v.ended){delete v.dataset.parado;v.play().catch(function(){})}else{v.dataset.parado='1';v.pause();como('parado')}});
    v.parentNode.appendChild(b);
  });

  var portal=$('#portal'),quien=$('#quien'),ficha=$('#ficha'),llamar=$('#llamar'),ua=-1,uc=-1,ocupado=false,im=null;
  function otro(n,no){var k;do{k=Math.floor(Math.random()*n)}while(k===no);return k}
  function texto(et,cl,t){var e=D.createElement(et);if(cl)e.className=cl;e.textContent=t;return e}
  function ensena(v){
    portal.classList.remove('llamando','sale');void portal.offsetWidth;portal.classList.add('sale');
    ficha.textContent='';ficha.appendChild(texto('h3','',v.a.n));
    var l=texto('p','lleva','');l.appendChild(texto('b','',DATOS.lleva+' '));l.appendChild(D.createTextNode(v.a.ropa.join('\u00a0· ')));ficha.appendChild(l);
    ficha.appendChild(texto('p','car',v.c[0]));ficha.appendChild(texto('p','man',v.a.gato&&v.c[2]?DATOS.gato:v.c[1]));
    llamar.textContent=DATOS.otro;ocupado=false;
    if(ficha.scrollIntoView)ficha.scrollIntoView({block:'nearest',behavior:quieto?'auto':'smooth'});  
  }
  function llama(){
    if(ocupado)return;ocupado=true;portal.classList.remove('apagado');
    var v={a:DATOS.animales[ua=otro(DATOS.animales.length,ua)],c:DATOS.caracteres[uc=otro(DATOS.caracteres.length,uc)]},t0=Date.now();
    if(!im){im=D.createElement('img');im.alt='';im.width=800;im.height=1000;quien.appendChild(im)}
    im.style.visibility='hidden';portal.classList.remove('sale','llamando');void portal.offsetWidth;if(!quieto)portal.classList.add('llamando');
    function listo(){setTimeout(function(){im.style.visibility='';ensena(v)},quieto?0:Math.max(0,700-(Date.now()-t0)))}
    im.srcset=v.a.srcset;im.sizes='(max-width:52rem) 68vw, 26rem';im.src=v.a.src;
    if(im.decode)im.decode().then(listo,listo);else listo();
  }
  if(llamar){llamar.addEventListener('click',llama);portal.addEventListener('click',llama);}

  var teselas=$$('.tesela'),lam=$('.lamina'),lf=$('#reg-f'),rn=$('#reg-n'),rd=$('#reg-d');
  teselas.forEach(function(b){b.addEventListener('click',function(){
    if(b.getAttribute('aria-pressed')==='true')return;
    teselas.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});rn.textContent=b.dataset.n;rd.textContent=b.dataset.d;
    var viejo=lf.firstElementChild,p=$('picture',b).cloneNode(true),i=$('img',p);$$('source',p).concat(i).forEach(function(e){e.sizes='(max-width:52rem) 38vw, 20rem'});i.loading='eager';
    lf.replaceChild(p,viejo);lam.classList.remove('cambia');void lam.offsetWidth;lam.classList.add('cambia');})});

  var estante=$('#estante'),cambia=$('#cambia'),dice=$('#repisa-dice');
  if(estante&&cambia){
    var fs=$$('.foto',estante),pon=function(avisa){var v=+estante.dataset.v;fs.forEach(function(f,i){if(i===v)f.removeAttribute('aria-hidden');else f.setAttribute('aria-hidden','true')});
      if(avisa&&dice){var i=$('img',fs[v]);dice.textContent=i?i.alt:''}},sigue=function(){estante.dataset.v=(+estante.dataset.v+1)%fs.length;pon(true)};
    pon(false);cambia.addEventListener('click',sigue);estante.addEventListener('click',sigue);
  }
  raiz.classList.add('listo');
})();
