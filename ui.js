/* 共用:底部导航、数字滚动、打字机 */
(function(){
  const I={
    chat:'<path d="M4 5h16v11H9l-5 4Z"/>',stat:'<path d="M5 20V11M12 20V4M19 20v-6"/>',
    eye:'<path d="M2 12C6 5 18 5 22 12 18 19 6 19 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    gem:'<path d="M12 3l7 6-7 12L5 9Z"/><path d="M5 9h14"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'};
  const T=[['chat','互动','#'],['stat','统计','stats.html'],['eye','预测','arena.html'],['gem','能量','energy.html'],['me','我的','#']];
  window.UI={
    nav(active){const n=document.createElement('nav');n.className='tab';
      n.innerHTML=T.map(([k,t,h])=>`<a href="${h}" class="${k===active?'on':''}"><svg viewBox="0 0 24 24">${I[k]}</svg>${t}</a>`).join('');document.body.appendChild(n)},
    count(el,to,dec=0,ms=1200,fmt=true){const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-p,4),v=to*e;
      el.textContent=fmt?v.toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g,','):v.toFixed(dec);if(p<1)requestAnimationFrame(f)})(t0)},
    icon:I
  };
})();
