// Shared by the editor, the test thread and the portfolio.
;(() => {
 if(customElements.get('lz-carousel'))return
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
 const $=(s,r)=>r.querySelector(s), all=(s,r)=>[...r.querySelectorAll(s)]
 const action=(text,run,cls='')=>{
  const b=document.createElement('button')
  b.type='button';b.textContent=text;b.className=cls;b.onclick=run;return b
 }
 const styles = `
 :host{display:block;position:relative;width:min(100%,640px);max-width:100%;margin:8px 0;clear:both;isolation:isolate;
       font:500 13px/1.45 Inter,sans-serif;color:#f3f6f5;text-align:left;letter-spacing:normal;user-select:none}
 *{box-sizing:border-box}
 [hidden]{display:none!important}
 .stage{position:relative;overflow:hidden;border-radius:13px;background:#0a0e0d;aspect-ratio:var(--ratio,1.5);
        max-height:min(64vh,540px);width:100%}
 .rail{display:flex;position:absolute;inset:0;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;
       overscroll-behavior-x:contain;cursor:zoom-in;outline:none;-webkit-tap-highlight-color:transparent}
 .rail::-webkit-scrollbar{display:none}
 .rail.drag{scroll-snap-type:none;cursor:grabbing}
 ::slotted(img){flex:0 0 100%!important;width:100%!important;height:100%!important;min-width:0!important;
       max-width:100%!important;max-height:100%!important;object-fit:contain!important;scroll-snap-align:center;
       margin:0!important;border:0!important;padding:0!important;border-radius:0!important;cursor:inherit!important;
       -webkit-user-drag:none;background:transparent!important;display:block!important}
 button,.count,.dots{border:0;margin:0;color:inherit;border-radius:9px;display:flex;align-items:center;justify-content:center;
        background:rgba(13,18,17,.81);backdrop-filter:blur(12px);font:600 12px/1 Inter,sans-serif;position:absolute;
        font-variant-numeric:tabular-nums;box-shadow:0 2px 8px #0002}
 button{cursor:pointer;padding:0;transition:background .16s,opacity .16s;touch-action:manipulation}
 button:hover{background:#26312e}
 button:focus-visible,.rail:focus-visible{outline:2px solid #30d48a;outline-offset:-2px}
 .arrow{width:34px;height:34px;top:calc(50% - 17px);border-radius:50%;background:#0c1110aa}
 .arrow:after{content:'';width:7px;height:7px;border-top:2px solid;border-right:2px solid;transform:rotate(45deg);margin-right:3px}
 .prev{left:11px}.prev:after{transform:rotate(-135deg);margin:0 0 0 3px}.next{right:11px}
 .arrow:disabled{opacity:0;pointer-events:none}
 .count{right:11px;top:11px;height:25px;padding:0 9px;border-radius:20px;font-weight:500}
 .manage{left:11px;top:11px;padding:0 10px;gap:6px;height:30px}
 .manage svg{width:15px;height:15px}
 .dots{left:50%;transform:translateX(-50%);bottom:12px;background:#0b100f99;height:21px;border-radius:12px;padding:0 6px}
 .dots button{position:relative;background:none;box-shadow:none;backdrop-filter:none;width:13px;height:32px}
 .dots button:after{content:'';display:block;width:6px;height:6px;border-radius:50%;background:#ffffff69;transition:transform .2s,background .2s}
 .dots button:hover:after{background:#fffd}
 .dots [aria-current=true]:after{background:white;transform:scale(1.22)}
 .dots .tail:after{transform:scale(.6)}
 .caption{padding:8px 2px 1px;overflow-wrap:anywhere;color:#c9d3d0;font-size:14px;font-weight:400;white-space:pre-wrap}
 .caption:empty{padding:0}
 :host([compose]){margin:0;width:100%}
 :host([compose]) .stage{height:clamp(175px,42dvh,388px);max-height:none;aspect-ratio:auto;border-radius:12px}
 :host([compose]) .rail{cursor:default}
 :host([compose]) .caption{display:none}
 @media(pointer:coarse){.arrow{display:none}.dots button{width:17px}.manage{height:34px}}
 @media(prefers-reduced-motion:reduce){*{transition:none!important}}
 `
 class Carousel extends HTMLElement {
  constructor(){
   super()
   this.attachShadow({mode:'open'})
   this.index=0
  }
  connectedCallback(){
   this.contentEditable='false'
   this.setAttribute('role','region')
   this.setAttribute('aria-label',this.getAttribute('data-label')||'Карусель фотографий')
   const compose=this.hasAttribute('compose')
   const label=key=>this.hasAttribute('data-case')?this.getAttribute('data-'+key)?.replace(/["<&]/g,''):null
   const editable=!!this.closest('.fr-element')
   const root=this.shadowRoot
   root.innerHTML=`<style>${styles}</style>
    <div class="stage">
     <div class="rail" tabindex="0" aria-label="${label('label')||'Фотографии'}"><slot></slot></div>
     <button type="button" class="arrow prev" aria-label="${label('prev')||'Предыдущее фото'}"></button>
     <button type="button" class="arrow next" aria-label="${label('next')||'Следующее фото'}"></button>
     <span class="count" aria-live="polite"></span>
     <div class="dots"></div>
    </div><div class="caption"></div>`
   const rail=this.rail=$('.rail',root)
   const stage=$('.stage',root)
   if(this.hasAttribute('data-case'))stage.style.setProperty('--ratio',2)
   if(!compose&&[...this.children].some(i=>i.alt))$('.caption',root).style.minHeight='29px'
   this.prev=$('.prev',root)
   this.next=$('.next',root)
   this.prev.onclick=()=>this.go(this.index-1)
   this.next.onclick=()=>this.go(this.index+1)
   const openCurrent=()=>{
    if(compose)this.dispatchEvent(new Event('toggletools'))
    else if(editable)window.PhotoDeck.open(this)
    else if(this.hasAttribute('data-case'))this.dispatchEvent(new CustomEvent('inspect',{detail:this.index}))
    else showGallery([...this.children],this.children[this.index],i=>this.go(i))
   }
   if(editable){
    const manage=action('Изменить',openCurrent,'manage')
    manage.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="m4 16 12-12a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4"/></svg>Изменить'
    stage.append(manage)
   }
   stage.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'||e.key==='Home'||e.key==='End'){
     e.preventDefault()
     e.stopPropagation()
     this.go(({ArrowRight:this.index+1,ArrowLeft:this.index-1,Home:0,End:this.children.length-1})[e.key])
    }else if(e.target===rail&&e.key==='Enter'){e.preventDefault();openCurrent()}
   }
   const dots=$('.dots',root)
   for(let i=0;i<this.children.length;i++){
    const dot=action('',()=>this.go(i))
    dot.setAttribute('aria-label',(label('photo')||'Фото')+' '+(i+1))
    dots.append(dot)
   }
   // Use native touch scrolling. Mouse dragging only takes over after a threshold.
   let drag=null,moved=false
   rail.onpointerdown=e=>{
    moved=false
    if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,start:rail.scrollLeft}
   }
   rail.onpointermove=e=>{
    if(!drag||!(e.buttons&1))return
    const dx=e.clientX-drag.x
    if(!moved&&Math.abs(dx)<5)return
    moved=true
    rail.setPointerCapture(e.pointerId)
    rail.classList.add('drag')
    rail.scrollLeft=drag.start-dx
   }
   rail.onpointercancel=rail.onpointerup=e=>{
    if(!drag)return
    const dx=drag.x-e.clientX
    const from=Math.round(drag.start/rail.clientWidth)
    drag=null
    rail.classList.remove('drag')
    if(moved)this.go(from+(Math.abs(dx)>Math.min(48,rail.clientWidth*.17)?Math.sign(dx):0))
   }
   rail.onpointerleave=()=>{if(!moved)drag=null}
   rail.onlostpointercapture=()=>{drag=null;rail.classList.remove('drag')}
   rail.onclick=e=>{e.preventDefault();e.stopPropagation();if(!moved)openCurrent()}
   rail.onscroll=()=>{
    if(!rail.clientWidth||drag)return
    const i=Math.round(rail.scrollLeft/rail.clientWidth)
    if(i!==this.index)this.update(i)
   }
   const first=this.firstElementChild
   if(first&&!compose){
    const size=()=>{
     if(first.naturalWidth)stage.style.setProperty('--ratio',Math.min(2,Math.max(.85,first.naturalWidth/first.naturalHeight)))
    }
    first.onload=size
    size()
   }
   this.update(this.index)
   rail.scrollLeft=this.index*rail.clientWidth
  }
  go(i){
   const rail=this.rail
   const index=Math.max(0,Math.min(this.children.length-1,i))
   rail.scrollTo({left:index*rail.clientWidth,behavior:reducedMotion.matches?'instant':'smooth'})
  }
  update(i){
   const n=this.children.length
   this.index=Math.max(0,Math.min(n-1,i))
   this.prev.disabled=this.index===0
   this.next.disabled=this.index>=n-1
   const start=Math.max(0,Math.min(n-7,this.index-3))
   for(const [j,dot] of all('.dots button',this.shadowRoot).entries()){
    dot.hidden=j<start||j>=start+7
    dot.classList.toggle('tail',(j===start&&start>0)||(j===start+6&&j<n-1))
    dot.setAttribute('aria-current',String(j===this.index))
    dot.tabIndex=j===this.index?0:-1
   }
   $('.count',this.shadowRoot).textContent=(this.index+1)+' / '+n
   $('.caption',this.shadowRoot).textContent=this.children[this.index]?.alt||''
   this.dispatchEvent(new Event('slidechange'))
  }
 }
 customElements.define('lz-carousel',Carousel)

})()
