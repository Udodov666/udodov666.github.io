import Lenis from './lenis.mjs'
class PortfolioTestScroll extends HTMLElement {
  connectedCallback(){
    if(this.lenis)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    if(reduced.matches)return;
    const excluded=target=>target instanceof Element&&!!target.closest('#design-inspector, iframe, [data-lenis-prevent], input, textarea, select, [contenteditable=true]');
    let frame=0,lenis,lastWheel=0,nativeGesture=false;
    const shell=this.closest(".zx-exp");
    let restTimer=0;
    const motion=()=>{clearTimeout(restTimer);shell?.setAttribute("data-zx-moving","");};
    const rest=()=>{clearTimeout(restTimer);restTimer=setTimeout(()=>shell?.removeAttribute("data-zx-moving"),110);};
    const tick=t=>{
      frame=0;lenis.raf(t);
      if(lenis.isScrolling==='smooth')frame=requestAnimationFrame(tick);else rest();
    };
    const wake=()=>{
      motion();
      if(frame)return;
      // Prime the clock before the virtual scroll event starts an animation.
      lenis.raf(performance.now());
      frame=requestAnimationFrame(tick);
    };
    lenis=new Lenis({
      autoRaf:false, smoothWheel:true, syncTouch:false, lerp:.18,
      anchors:true, respectReducedMotion:true,
      prevent:node=>excluded(node),
      virtualScroll:({event})=>{
        let trackpad=false;
        if(event.type==='wheel'){
          const now=performance.now();
          if(now-lastWheel>135)nativeGesture=event.deltaMode===0&&(Math.abs(event.deltaY)<35||Math.abs(event.deltaX)>6||Math.abs(event.deltaY)%1!==0);
          lastWheel=now; trackpad=nativeGesture;
        }
        if(event.ctrlKey||event.metaKey||event.shiftKey||excluded(event.target)||trackpad){
          // Never intercept Figma pan/zoom or browser zoom. Cancel any residual
          // document inertia before a new wheel gesture in the widget.
          if((excluded(event.target)||trackpad)&&lenis.isScrolling==='smooth')
            lenis.scrollTo(window.scrollY,{immediate:true,force:true});
          return false;
        }
        if(event.type==='wheel')wake();
        return true;
      }
    });
    this.lenis=lenis;
    this.onClick=event=>{
      // Match both #section and /path#section links handled by Lenis.
      const a=event.target instanceof Element?event.target.closest('a[href*="#"]'):null;
      if(a?.hash&&a.host===location.host&&a.pathname===location.pathname&&!excluded(a))wake();
    };
    this.onReduced=()=>{if(reduced.matches)this.teardown();};
    document.addEventListener('click',this.onClick,true);
    reduced.addEventListener('change',this.onReduced);
    this.teardown=()=>{
      if(frame)cancelAnimationFrame(frame);frame=0;clearTimeout(restTimer);shell?.removeAttribute('data-zx-moving');
      document.removeEventListener('click',this.onClick,true);
      reduced.removeEventListener('change',this.onReduced);
      lenis.destroy();this.lenis=null;
    };
    this.dataset.ready='true';
  }
  disconnectedCallback(){this.teardown?.();this.teardown=null;}
}
if(!customElements.get('portfolio-test-scroll'))customElements.define('portfolio-test-scroll',PortfolioTestScroll)
