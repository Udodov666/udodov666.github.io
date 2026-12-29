'use strict'
const $=(s,root=document)=>root.querySelector(s), all=(s,r=document)=>[...r.querySelectorAll(s)]
if (parent === self) location.replace('../demo.html')
const store=parent.photoSession
const query=new URLSearchParams(location.search)
const createURL='editor.html',listURL='editor.html?list'
const threadId=Number(query.get('thread'))||0
const editing=threadId&&query.has('edit')
const draftKey=threadId?'lab-'+(editing?'edit':'reply')+'-'+threadId:'lab-draft'
const form=$('#ThreadCreate'), box=$('.fr-box'), ed=$('.fr-element'), bar=$('.fr-toolbar'), wrap=$('.fr-wrapper'), preview=$('.PreviewContainer'), modal=$('#modal'), gallery=$('#gallery')
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n}
const action=(label,run,cls='')=>{const b=el('button',cls,label);b.type='button';b.onclick=run;return b}
let noticeTimer
function notify(text){const n=$('#notice');n.textContent=text;n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,3000)}
const urlOf=value=>{try{const u=new URL(value);if(store.has(u.href))return u.href;if(['http:','https:'].includes(u.protocol)&&!u.username&&!u.password)return u.href}catch{}return ''}
const empty='<p><br></p>'
let range, selected, popup, anchor, uploading=false, saveTimer
const source=el('textarea','bb-source')
source.hidden=true
source.setAttribute('aria-label','BB-код')
wrap.append(source)
const timeline=[ed.innerHTML]
let pos=0
function remember(){
 const s=getSelection()
 if(s.rangeCount&&ed.contains(s.anchorNode)&&ed.contains(s.focusNode)&&!s.anchorNode.closest?.('lz-carousel')) range=s.getRangeAt(0).cloneRange()
}
function resume(){
 ed.focus({preventScroll:true})
 if(!range||!ed.contains(range.commonAncestorContainer)){
  range=document.createRange()
  const line=ed.lastElementChild?.matches('p,div')?ed.lastElementChild:ed
  range.selectNodeContents(line)
  if(line.lastChild?.nodeName==='BR')range.setEndBefore(line.lastChild)
  range.collapse(false)
 }
 const sel=getSelection();sel.removeAllRanges();sel.addRange(range)
}
document.addEventListener('selectionchange',remember)
function insert(n){
 resume()
 range.deleteContents();const last=n.lastChild&&n.nodeType===11?n.lastChild:n
 range.insertNode(n);range.setStartAfter(last);range.collapse(true);resume()
 changed()
}
function command(name,arg){resume();document.execCommand(name,false,arg);remember();changed()}
function enableBar(){
 for(const b of all('button',bar)){
  const c=b.dataset.cmd
  const disabled=!["xfInsertImage","carousel"].includes(c)||!!selected||uploading||(!source.hidden&&!['fullscreen','xfBbCode','xfDraft'].includes(c))||(c==='undo'&&!pos)||(c==='redo'&&pos===timeline.length-1)
  b.classList.toggle('fr-disabled',disabled);b.disabled=disabled;b.setAttribute('aria-disabled',disabled)
 }
}
function changed(){
 if(!ed.childNodes.length)ed.innerHTML=empty
 if(ed.innerHTML!==timeline[pos]){
  timeline.splice(pos+1);timeline.push(ed.innerHTML)
  if(timeline.length>75)timeline.shift()
  pos=timeline.length-1
 }
 wrap.classList.toggle('show-placeholder',!ed.textContent.trim()&&!$('img',ed))
 $('#ctrl_message_html').value=ed.innerHTML
 enableBar();scheduleSave()
}
function rewind(delta){
 close();pos=Math.min(timeline.length-1,Math.max(0,pos+delta))
 ed.innerHTML=timeline[pos];range=null;resume();changed()
}
ed.addEventListener('input',changed)
ed.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&['KeyZ','KeyY'].includes(e.code)){e.preventDefault();rewind(e.shiftKey||e.code==='KeyY'?1:-1)}
 if(selected&&['Delete','Backspace'].includes(e.key)){e.preventDefault();removeImage()}
})
// Release interaction immediately. Keep only the outgoing surface for its fade.
function finishExit(element){
 element.inert=true
 return Promise.allSettled(element.getAnimations().map(animation=>animation.finished))
}
let leavingPane
function close(keep=false){
 leavingPane?.remove()
 leavingPane=null
 const last=popup
 popup=null;anchor=null
 if(last){
  if(keep)last.remove()
  else{
   leavingPane=last
   finishExit(last).then(()=>{
    last.remove()
    if(leavingPane===last)leavingPane=null
   })
  }
 }
 if(!keep&&selected){selected.classList.remove('fr-selected');selected=null;enableBar()}
}
function position(){
 if(!popup||!anchor)return
 const r=anchor.getBoundingClientRect(),p=popup.getBoundingClientRect()
 const gap=anchor.id==='xfInsertImage-1'?2:7
 const target=anchor===selected?Math.max(wrap.getBoundingClientRect().top,r.top)+10:r.bottom+gap
 let y=target+p.height>innerHeight-8&&r.top>p.height+10?r.top-p.height-7:target
 popup.classList.toggle('opens-above',y<r.top)
 popup.style.top=Math.max(8,Math.min(y,innerHeight-p.height-8))+'px'
 popup.style.left=Math.max(8,Math.min(r.left+(r.width-p.width)/2,innerWidth-p.width-8))+'px'
}
for(const event of ['scroll','resize'])window.addEventListener(event,position,true)
function openPane(key,at=selected||$('#xfInsertImage-1')){
 close(true)
 anchor=at
 const carousel=key==='carousel'
 popup=$('#tpl-'+(carousel?'pop':key)).content.firstElementChild.cloneNode(true)
 popup.classList.add('live','fr-active')
 document.body.append(popup)
 if(key==='edit'){
  const linked=!!selected.closest('a')
  for(const b of all('button',popup)){
   if(['linkRemove','linkEdit','imageLink'].includes(b.dataset.cmd)){
    b.classList.toggle('fr-hidden',b.dataset.cmd==='imageLink'?linked:!linked)
   }
  }
 }
 if(key==='pop'||carousel){
  const pick=$('input[type=file]',popup)
  pick.multiple=true
  pick.onchange=()=>{
   if(popup?.contains(pick))loadFiles([...pick.files])
   pick.value=''
  }
  if(carousel){
   popup.classList.add('deck-picker')
   popup.setAttribute('role','dialog')
   popup.setAttribute('aria-label','Карусель фото')
   popup.tabIndex=-1
   $('.fr-tabs',popup).style.removeProperty('display')
   $('.fr-image-upload-layer strong',popup).textContent='Перетащите от 2 до 20 фото для карусели'
   $('.fr-image-upload-layer',popup).title='JPG, PNG, GIF или WebP, до 32 МБ каждое'
   $('.fr-image-by-url-layer label',popup).textContent='Ссылки через пробел'
   const submit=$('.fr-submit',popup)
   submit.className='button primary fr-submit'
   submit.textContent='Добавить'
   for(const b of all('.fr-tabs button',popup)){b.tabIndex=0;b.title=b.textContent.trim()}
   pick.tabIndex=0
   popup.focus({preventScroll:true})
  }else if(!selected){
   const group=action('Собрать карусель',()=>openPane('carousel',$('#carousel-1')),'button deck-entry')
   group.prepend(el('i','far fa-images'))
   popup.append(group)
  }
 }
 if(key==='size'){
  $('input[name=width]',popup).value=selected.style.width.replace('px','')||'auto'
  $('input[name=height]',popup).value=selected.style.height.replace('px','')||'auto'
 }
 if(key==='alt')$('input',popup).value=selected.alt
 if(key==='link'){
  const a=selected?.closest('a')||range?.startContainer.parentElement?.closest('a')
  $('[name=href]',popup).value=a?.href||''
  if(!selected){const label=$('[name=text]',popup);label.parentElement.style.display='';label.value=range?.toString()||''}
 }
 for(const input of all('input[type=text]',popup)){
  input.oninput=()=>input.classList.toggle('fr-not-empty',!!input.value);input.oninput()
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('.fr-active .fr-submit',popup)?.click()}}
 }
 position()
 $('.fr-active input[type=text]',popup)?.focus({preventScroll:true})
}
function menu(at,items,klass=''){
 close(true);anchor=at;popup=el('div','lab-menu '+klass);document.body.append(popup)
 for(const [label,run,icon] of items){
  const b=action(label,()=>{close(true);run()})
  if(icon)b.prepend(el('i','far fa-'+icon))
  popup.append(b)
 }
 position();return popup
}
document.addEventListener('pointerdown',e=>{
 if(uploading||popup?.contains(e.target)||selected===e.target||e.target.closest('dialog'))return
 close()
})
document.addEventListener('keydown',e=>{
 if($('dialog[open], .ze--focus'))return
 if(e.key==='Escape'){
  if(uploading)return
  if(popup||selected){close();resume()}else if(box.classList.contains('full-view'))toggleFull()
 }
})
function activeLayer(name){
 const group=$('.deck-entry',popup)
 if(group)group.hidden=name!=='upload'
 for(const layer of all('.fr-layer',popup))layer.classList.toggle('fr-active',layer.classList.contains('fr-image-'+name+'-layer'))
 for(const b of all('.fr-tabs button',popup))b.classList.toggle('fr-active',b.dataset.cmd===(name==='upload'?'imageUpload':'imageByURL'))
 position()
 if(name==='by-url')$('input[type=text]',popup).focus({preventScroll:true})
}
async function localUpload(blob,onprogress,signal){
 signal?.throwIfAborted()
 const result=store.image(blob)
 onprogress?.(1)
 return result
}
async function decode(src){
 const img=new Image()
 img.referrerPolicy='no-referrer';img.src=src
 try{await img.decode()}catch{throw Error('Не удалось открыть изображение')}
 return img
}
async function prepare(file){
 if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type))throw Error('Выберите JPEG, PNG, WebP или GIF')
 if(file.size>32*1024*1024)throw Error('Максимальный размер файла — 32 МБ')
 const url=URL.createObjectURL(file)
 try{
  const img=await decode(url)
  if(file.type==='image/png'&&img.naturalWidth*img.naturalHeight<20000000){
   const c=el('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight
   c.getContext('2d').drawImage(img,0,0)
   return await new Promise(r=>c.toBlob(b=>r(b||file),'image/webp',.97))
  }
  return file
 }finally{URL.revokeObjectURL(url)}
}
function picture(link,key){
 const img=new Image()
 img.className='fr-fil fr-dii fr-draggable';img.referrerPolicy='no-referrer';img.src=link
 if(key){img.dataset.key=key;img.dataset.blobId=Date.now()+'.1'}
 return img
}
function place(img,replacing){
 if(replacing?.isConnected){
  img.className=replacing.className;img.classList.remove('fr-selected')
  img.style.cssText=replacing.style.cssText;img.alt=replacing.alt
  replacing.replaceWith(img);changed()
 }else insert(img)
 img.onload=()=>{if(img.isConnected)wrap.scrollTop=Math.max(0,img.offsetTop-12)}
}
async function loadFiles(files){
 if(uploading||!files.length)return
 if(popup?.classList.contains('deck-picker'))return PhotoDeck.open(null,files)
 const target=selected
 close()
 openPane('pop',target||$('#xfInsertImage-1'))
 activeLayer('progress-bar')
 $('.fr-buttons',popup).hidden=true
 const info=$('.fr-message',popup),progress=$('.fr-progress',popup)
 const start=performance.now()
 uploading=true;enableBar();ed.contentEditable='false'
 let done=0,error
 for(const file of files){
  info.textContent='Загрузка…'+(files.length>1?' '+(done+1)+' / '+files.length:'')
  position()
  try{
   const blob=await prepare(file)
   const result=await localUpload(blob,p=>progress.style.width=(100*p)+'%')
   const img=picture(result.link,result.key)
   ed.contentEditable='true';place(img,done===0?target:null);done++
   ed.contentEditable='false'
  }catch(e){error=e.message}
 }
 await new Promise(resolve=>setTimeout(resolve,Math.max(0,280-(performance.now()-start))))
 ed.contentEditable='true';uploading=false;enableBar()
 if(error){
  info.textContent=error;$('.fr-loader',popup).hidden=true
  $('.fr-action-buttons',info.parentElement).style.display='block';position()
 }else {close();resume()}
}
function selectPhoto(img){
 close();selected=img;selected.classList.add('fr-selected');enableBar();openPane('edit')
}
function removeImage(){const target=selected.closest('a')||selected;close();target.remove();changed();resume()}
ed.addEventListener('click',e=>{
 if(e.target.closest('lz-carousel'))return
 if(e.target.closest('a'))e.preventDefault()
 if(e.target.matches('img')){e.preventDefault();selectPhoto(e.target)}
})
for(const type of ['dragover','dragleave','drop']){
 document.addEventListener(type,e=>{
  if(!e.dataTransfer.types.includes('Files'))return
  e.preventDefault()
  const zone=$('.deck-picker .fr-image-upload-layer.fr-active')||wrap
  zone.classList.toggle('is-over',type==='dragover')
  if(zone!==wrap)wrap.classList.remove('is-over')
  if(type==='drop'&&!$('dialog[open], .ze--focus')){
   if(ed.contains(e.target)&&!selected){
    const spot=document.caretRangeFromPoint?.(e.clientX,e.clientY)
    if(spot&&ed.contains(spot.startContainer))range=spot
   }
   loadFiles([...e.dataTransfer.files])
  }
 })
}
document.addEventListener('paste',e=>{
 if($('dialog[open], .ze--focus'))return
 const files=[...e.clipboardData.files]
 if(files.length&&source.hidden){e.preventDefault();loadFiles(files);return}
 if(!ed.contains(e.target))return
 e.preventDefault()
 const text=e.clipboardData.getData('text/plain')
 if(!text&&e.clipboardData.types.includes('text/html')){
  const t=el('template');t.innerHTML=e.clipboardData.getData('text/html')
  for(const img of all('img',t.content))if(urlOf(img.src))insert(picture(img.src))
 }else command('insertText',text)
})
async function imageCommand(c,b){
 const field=s=>$(s,popup)?.value.trim()
 switch(c){
  case 'imageBack': if(selected)openPane('edit');else{close();resume()}break
  case 'imageUpload':activeLayer('upload');break
  case 'imageByURL':activeLayer('by-url');break
  case 'imageInsertByURL':{
   if(popup.classList.contains('deck-picker')){
    const urls=field('input[type=text]').split(/\s+/).map(urlOf)
    if(urls.includes(''))return notify('Проверьте ссылки на фотографии')
    return PhotoDeck.open(null,urls)
   }
   const url=urlOf(field('input[type=text]')),previous=popup,target=selected
   if(!url)return notify('Введите адрес изображения')
   try{await decode(url);if(previous===popup){close();place(picture(url),target)}}
   catch(e){notify(e.message)}break
  }
  case 'imageDismissError':close();break
  case 'imageAlign':{
   const img=selected
   menu(b,[['left','По левому краю'],['center','По центру'],['right','По правому краю']].map(([align,label])=>[label,()=>{
    img.style.display='block';img.style.marginLeft=align==='left'?'0':'auto';img.style.marginRight=align==='right'?'0':'auto'
    img.classList.remove('fr-fil','fr-fir','fr-dii');img.classList.add('fr-dib')
    if(align!=='center')img.classList.add(align==='left'?'fr-fil':'fr-fir')
    close();changed()
   },'align-'+align]))
   break
  }
  case 'imageSize':openPane('size');break
  case 'imageAlt':openPane('alt');break
  case 'imageSetAlt':selected.alt=field('input');close();changed();break
  case 'imageSetSize':{
   const dims={}
   for(const k of ['width','height']){
    const v=field('[name='+k+']')||'auto'
    if(v!=='auto'&&(!/^\d+(\.\d+)?(px|%)?$/.test(v)||parseFloat(v)<=0))return notify('Укажите размер в пикселях, процентах или auto')
    dims[k]=/^\d+(\.\d+)?$/.test(v)?v+'px':v
   }
   for(const k of ['width','height'])selected.style[k]=dims[k]==='auto'?'':dims[k]
   close();changed();break
  }
  case 'imageRemove':removeImage();break
  case 'imageReplace':openPane('pop');break
  case 'imageLink':case 'linkEdit':openPane('link');break
  case 'linkRemove':selected.parentNode.replaceWith(selected);close();changed();break
  case 'linkInsert':{
   const url=urlOf(field('[name=href]'))
   if(!url)return notify('Введите полный URL-адрес')
   const a=el('a');a.href=url;a.rel='noopener noreferrer'
   if(selected){
    const prev=selected.closest('a')
    if(prev)prev.href=url
    else{selected.replaceWith(a);a.append(selected)}
    close();changed()
   }else{a.textContent=field('[name=text]')||url;close();insert(a)}
   break
  }
  case 'imagePhotoshop':{const target=selected;close();editPhoto(target);break}
 }
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-cmd]')
 if(btn&&popup?.contains(btn)){e.preventDefault();imageCommand(btn.dataset.cmd,btn)}
})


function bb(node){
 if(node.nodeType===3)return node.data
 if(node.localName==='lz-carousel')return '[CAROUSEL]'+[...node.children].map(bb).join('')+'[/CAROUSEL]'
 const text=[...node.childNodes].map(bb).join('')
 const tag=node.localName
 if(tag==='img'){
  const args=[]
  for(const k of ['width','height']){
   const size=node.style[k]
   if(size&&size!=='auto')args.push(k+'='+size.replace(/px$/,''))
  }
  if(node.classList.contains('fr-fil'))args.push('align=left')
  else if(node.classList.contains('fr-fir'))args.push('align=right')
  else if(node.classList.contains('fr-dib'))args.push('align=center')
  if(node.alt)args.push('alt='+encodeURIComponent(node.alt))
  return '[IMG'+(args.length?'='+args.join(';'):'')+']'+node.src+'[/IMG]'
 }
 if(tag==='br')return node.nextSibling||node.parentElement?.localName!=='p'?'\n':''
 if(tag==='a')return '[URL='+node.href+']'+text+'[/URL]'
 const map={b:'B',strong:'B',i:'I',em:'I',s:'S',strike:'S',u:'U',blockquote:'QUOTE',pre:'CODE',li:'*',ul:'LIST',ol:'LIST'}
 let token=map[tag],value=''
 if(node.style?.color||tag==='font'){token='COLOR';value='='+(node.style.color||node.color)}
 if(node.style?.fontSize){token='SIZE';value='='+node.style.fontSize.replace('px','')}
 if(node.style?.textAlign)token=node.style.textAlign.toUpperCase()
 if(node.dataset?.bb)token=node.dataset.bb
 const content=token?'['+token+value+']'+text+'[/'+token+']':text
 return content+((tag==='p'||tag==='div')&&node.nextSibling?'\n':'')
}
function parseBB(text){
 const root=document.createDocumentFragment(),stack=[root]
 const tags={B:'b',I:'i',S:'s',U:'u',QUOTE:'blockquote',CODE:'pre',COLOR:'span',SIZE:'span',LEFT:'div',CENTER:'div',RIGHT:'div',URL:'a',LIST:'ul','*':'li',SPOILER:'details',HIDE:'details',AD:'aside',SRCI:'code',CENSOR:'span',GUEST:'span'}
 tags.CAROUSEL='lz-carousel'
 const re=/\[IMG(?:=([^\]]+))?\]([^\n]+?)\[\/IMG\]|\[(\/?)([a-z*]+)(?:=([^\]]*))?\]|\n/gi
 let at=0
 for(const m of text.matchAll(re)){
  const parent=stack.at(-1),tag=m[4]?.toUpperCase(),arg=m[5]||''
  if(at<m.index)parent.append(text.slice(at,m.index))
  at=m.index+m[0].length
  if(m[0]==='\n'){parent.append(el('br'));continue}
  if(m[2]&&urlOf(m[2])){
   const img=picture(urlOf(m[2]))
   const attrs=new URLSearchParams((m[1]||'').replaceAll(';','&'))
   for(const k of ['width','height']){
    const value=attrs.get(k)||''
    if(/^\d+(\.\d+)?(px|%)?$/.test(value))img.style[k]=/^\d+(\.\d+)?$/.test(value)?value+'px':value
   }
   img.alt=attrs.get('alt')||'[IMG]'
   img.classList.add('bbCodeImage','wysiwygImage')
   const align=attrs.get('align')
   if(align!=='left')img.classList.remove('fr-fil')
   if(align==='right'||align==='center'){
    img.classList.replace('fr-dii','fr-dib')
    img.style.display='block';img.style.marginLeft='auto'
    img.style.marginRight=align==='right'?'0':'auto'
    if(align==='right')img.classList.add('fr-fir')
   }
   parent.append(img);continue
  }
  if(!Object.hasOwn(tags,tag)){parent.append(m[0]);continue}
  if(m[3]){if(stack.length>1)stack.pop();continue}
  const item=el(tags[tag]);item.dataset.bb=tag
  if(tag==='URL'&&urlOf(arg)){item.href=urlOf(arg);item.rel='noopener noreferrer'}
  if(tag==='SIZE')item.style.fontSize=Math.min(72,Math.max(8,parseFloat(arg)))+'px'
  if(tag==='COLOR')item.style.color=arg
  if(['LEFT','CENTER','RIGHT'].includes(tag))item.style.textAlign=tag.toLowerCase()
  if(item.localName==='details')item.append(el('summary','',arg||(tag==='SPOILER'?'Спойлер':'Скрытый контент')))
  parent.append(item);stack.push(item)
 }
 if(at<text.length)stack.at(-1).append(text.slice(at))
 PhotoDeck.normalize(root)
 return root
}
let prevBB
function toggleBB(){
 if(source.hidden){prevBB=source.value=bb(ed);source.hidden=false;ed.hidden=true;source.focus()}
 else{
  if(prevBB!==source.value){ed.replaceChildren(parseBB(source.value));range=null}
  source.hidden=true;ed.hidden=false;changed();resume()
 }
 $('#xfBbCode-1').classList.toggle('fr-active',!source.hidden);enableBar()
}
function showPreview(){
 close()
 const out=$('.messageText',preview)
 out.replaceChildren(...(source.hidden?[...ed.cloneNode(true).childNodes]:[parseBB(source.value)]))
 preparePost(out)
 preview.hidden=false
 requestAnimationFrame(()=>window.scrollTo({top:preview.getBoundingClientRect().top+scrollY-55,behavior:'smooth'}))
}
function preparePost(out){
 for(const p of all('p',out)){
  if(p.lastChild?.nodeName==='BR')p.lastChild.remove()
  if(p.nextSibling)p.after(el('br'))
  p.replaceWith(...p.childNodes)
 }
 for(const img of all('img',out)){
  if(img.closest('lz-carousel'))continue
  img.classList.remove('fr-draggable','fr-selected','fr-dii','wysiwygImage')
  img.loading='lazy'
  const intrinsic=()=>{img.width=img.naturalWidth;img.height=img.naturalHeight;img.style.containIntrinsicSize=img.naturalWidth+'px '+img.naturalHeight+'px'}
  if(img.naturalWidth)intrinsic();else img.onload=intrinsic
  img.classList.add('bbCodeImage','LbImage','imageSrcset')
  img.dataset.url=img.src;img.title=img.alt||img.src
  if(!img.closest('a')){
   const link=el('a','LbTrigger')
   link.href=img.src;link.dataset.fancybox='gallery';link.dataset.href='misc/lightbox'
   img.replaceWith(link);link.append(img)
  }
 }
 out.onclick=e=>{
  const a=e.target.closest('a')
  if(!a)return
  e.preventDefault()
  if(a.classList.contains('LbTrigger'))showGallery(all('.LbTrigger img',out),$('img',a))
  else notify(a.href)
 }
}
$('.PreviewButton').onclick=showPreview
function showGallery(images,current,onReturn){
 const header=el('header'),count=el('span'),download=el('a','far fa-download'),main=el('main'),nav=el('nav')
 download.title='Скачать';download.download='';download.target='_blank';download.rel='noreferrer'
 const quit=()=>gallery.close()
 header.append(count,download,action('',quit,'far fa-times'))
 gallery.replaceChildren(header,main,nav)
 let index=0
 gallery.onclose=()=>{onReturn?.(index);gallery.onclose=null}
 function display(i){
  index=(i+images.length)%images.length
  const img=picture(images[index].src)
  img.className='';img.alt=images[index].alt
  download.href=img.src;count.textContent=(index+1)+'  /  '+images.length
  main.replaceChildren(img);main.className=''
  img.onclick=()=>main.classList.toggle('zoom')
  ;[...nav.children].forEach((x,i)=>x.classList.toggle('current',index===i))
  nav.children[index].scrollIntoView({block:'nearest',inline:'nearest'})
 }
 images.forEach((image,i)=>{const t=picture(image.src);t.className='';t.onclick=()=>display(i);nav.append(t)})
 if(images.length>1)gallery.append(action('',()=>display(index-1),'prev far fa-chevron-left'),action('',()=>display(index+1),'next far fa-chevron-right'))
 gallery.onkeydown=e=>{if(e.key==='ArrowLeft')display(index-1);if(e.key==='ArrowRight')display(index+1)}
 gallery.onclick=e=>{if(e.target===gallery||e.target===main)quit()}
 let x
 main.ontouchstart=e=>x=e.touches[0].clientX
 main.ontouchend=e=>{const d=e.changedTouches[0].clientX-x;if(Math.abs(d)>48&&!main.className)display(index-Math.sign(d))}
 gallery.showModal();display(Math.max(0,images.indexOf(current)))
}
function dialog(title){
 modal.replaceChildren(el('h3','',title),action('×',()=>modal.close(),'close'))
 modal.onclick=e=>{if(e.target===modal&&e.clientY<modal.getBoundingClientRect().top)modal.close()}
 modal.showModal()
}
function line(label,field){
 const row=el(label?'label':'div','group');row.append(el('span','',label),field);modal.append(row)
}
function media(){
 dialog('Медиа')
 const url=el('input','textCtrl');url.id='editor_media_url'
 line('Введите URL-адрес медиа-файла:',url)
 line('',el('p','','Вы можете вставить медиа-файлы со следующих сайтов: Coub.com, Imgur, Music.yandex, Reddit, Rutube, SoundCloud, Spotify, Telegram, TikTok, Twitch, Vimeo, YouTube'))
 line('',action('Вставить',()=>{
  const href=urlOf(url.value)
  if(!href)return url.focus()
  modal.close();const a=el('a','',href);a.href=href;insert(a)
 },'button primary'))
 line('',el('span','','или'))
 const file=el('input');file.type='file';file.accept='image/*,video/*,audio/*'
 file.onchange=()=>{
  const f=file.files[0];if(!f)return
  modal.close()
  if(f.type.startsWith('image/'))return loadFiles([f])
  const item=el(f.type.startsWith('audio/')?'audio':'video')
  item.src=URL.createObjectURL(f);item.controls=true;item.style.maxWidth='100%';insert(item)
 }
 line('',action('Загрузить с устройства',()=>file.click(),'button primary'))
 url.focus()
}
function formatDialog(title,tag){
 dialog(title)
 const name=el('input','textCtrl'),value=el('textarea','textCtrl')
 value.value=range?.toString()||''
 if(['SPOILER','HIDE'].includes(tag))line(tag==='SPOILER'?'Заголовок':'Условие',name)
 line('Текст',value)
 line('',action('Вставить',()=>{
  modal.close();insert(parseBB('['+tag+(name.value?'='+name.value:'')+']'+value.value+'[/'+tag+']'))
 },'button primary'))
 value.focus()
}
function toggleFull(){
 const full=box.classList.toggle('full-view')
 $('#fullscreen-1').setAttribute('aria-pressed',full)
 if(!full)bar.scrollIntoView({block:'center'})
}
function gifs(btn){
 const list=menu(btn,[],'gifs'),q=el('input','textCtrl'),grid=el('section')
 q.placeholder='Поиск';list.append(q,grid)
 const titles=['машина','карусель','логотип lolzteam']
 const draw=()=>{
  grid.replaceChildren()
  titles.forEach((title,i)=>{
   if(q.value&&!title.includes(q.value.toLowerCase()))return
   const pic=picture('assets/'+['crop','carousel','mark'][i]+'.gif');pic.alt=title;pic.className=''
   pic.onclick=()=>{close();insert(picture(pic.src))}
   grid.append(pic)
  })
  if(!grid.children.length)grid.textContent='Нет в локальной подборке'
  position()
 }
 draw();q.oninput=draw;q.focus({preventScroll:true})
}
function styleSelection(prop,v){
 resume()
 if(range.collapsed)return
 const t=el('span');t.style[prop]=v;t.append(range.extractContents());insert(t)
}
function formatting(btn){
 const cmd=btn.dataset.cmd
 const standard={clearFormatting:'removeFormat',bold:'bold',italic:'italic',strikeThrough:'strikeThrough',formatOL:'insertOrderedList',formatUL:'insertUnorderedList'}
 if(standard[cmd]){command(standard[cmd]);return}
 switch(cmd){
  case 'carousel':return openPane('carousel',btn)
  case 'xfInsertImage':return openPane('pop')
  case 'insertLink':return openPane('link',btn)
  case 'xfMedia':return media()
  case 'xfInsertGif':return gifs(btn)
  case 'xfSmilie':return menu(btn,Array.from('😀😅😂🤣😊😁🥳😎🥰😍😘🤔😐😑😬😱😇🤯😭💀👀🤝👍👎🔥🤡🐸😈😏🤨😴🥺🥲😤😡😔🙈😺😹😻🙃🥴😜🤗🤑🤓🥶😳🤐🤩🌚💚💯🎉👑🚀').map(s=>[s,()=>insert(el('span','lab-smile',s))]),'grid')
  case 'undo':return rewind(-1)
  case 'redo':return rewind(1)
  case 'xfBbCode':return toggleBB()
  case 'fullscreen':return toggleFull()
  case 'xfAlign':return menu(btn,[['По левому краю','left'],['По центру','center'],['По правому краю','right'],['По ширине','full']].map(([s,x])=>[s,()=>command('justify'+x),'align-'+(x==='full'?'justify':x)]))
  case 'fontSize':return menu(btn,[9,10,12,13,15,18,22,26].map(x=>[x,()=>styleSelection('fontSize',x+'px')]))
  case 'textColor':{
   const colors=['#ff5151','#ff9a26','#ffc700','#20c991','#39a7ff','#8878ff','#ed71c9','#fafafa','#bbc5c0','#85968e','#424846','#131817','#a6e3a1','#0b855e']
   const m=menu(btn,colors.map(x=>['●',()=>command('foreColor',x)]),'grid')
   ;[...m.children].forEach((n,i)=>n.style.color=colors[i]);return
  }
  case 'lztInsert':return menu(btn,[['Цитата','QUOTE','quote-right'],['Спойлер','SPOILER','flag'],['Реклама','AD','bullhorn'],['Код','CODE','code'],['SRCI','SRCI','terminal'],['Цензура','CENSOR','eye-slash'],['Гость','GUEST','user']].map(([s,t,i])=>[s,()=>formatDialog(s,t),i]))
  case 'lztHide':return menu(btn,['Скрытый контент','Скрытый текст для команды форума','Скрыть текст по времени с момента регистрации','Скрыть текст от пользователей','Скрыть текст по количеству реакций','Отобразить только указанным пользователям'].map(s=>[s,()=>formatDialog(s,'HIDE'),'eye-slash']))
  case 'xfDraft':return menu(btn,[['Сохранить черновик',()=>{save();notify('Черновик сохранён локально')}],['Удалить черновик',()=>{clearTimeout(saveTimer);store.drafts.removeItem(draftKey);notify('Черновик удалён')}]])
  case 'lztAiEnhance':return notify('AI улучшайзер работает на сервере форума. Текст остаётся на устройстве.')
 }
}
for(const b of all('button',bar)){b.tabIndex=0;b.title=b.textContent.trim()}
bar.onmousedown=e=>{if(e.target.closest('button'))e.preventDefault()}
bar.onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)formatting(b)}
document.addEventListener('selectionchange',()=>{
 for(const c of ['bold','italic','strikeThrough']){
  const active=ed.contains(getSelection().anchorNode)&&document.queryCommandState(c)
  const b=$('#'+c+'-1');b.classList.toggle('fr-active',active);b.setAttribute('aria-pressed',active)
 }
})



const prefix=$('.chosen-container'),select=$('#ctrl_prefix_id_thread_create'),search=$('input',prefix)
function prefixes(){
 const row=$('.chosen-choices',prefix),list=$('.chosen-results',prefix)
 all('.search-choice',row).forEach(n=>n.remove());list.replaceChildren()
 for(const opt of select.options){
  const item=el('li',opt.selected?'search-choice':'active-result',opt.textContent+(opt.selected?' ×':''))
  item.onclick=e=>{e.stopPropagation();opt.selected=!opt.selected;search.value='';prefixes();prefix.classList.remove('chosen-with-drop');scheduleSave()}
  if(opt.selected)row.prepend(item)
  else if(opt.textContent.toLowerCase().includes(search.value.toLowerCase()))list.append(item)
 }
 search.placeholder=select.selectedOptions.length?'':'Кликните, чтобы выбрать префикс'
}
prefix.onclick=()=>{prefix.classList.add('chosen-with-drop');search.focus();prefixes()}
search.oninput=prefixes
search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('.active-result',prefix)?.click()}}
document.addEventListener('click',e=>{if(!prefix.contains(e.target))prefix.classList.remove('chosen-with-drop')})
const tags=$('.TagInput'),tagInput=$('#XenForoUniq4_tag')
function redrawTags(){
 all('.lab-tag').forEach(n=>n.remove())
 for(const t of tags.value.split(',').filter(Boolean)){
  const b=action(t+' ×',()=>{tags.value=tags.value.split(',').filter(v=>v!==t).join(',');redrawTags();scheduleSave()},'lab-tag')
  $('.taggingInput').prepend(b)
 }
}
function commitTag(){
 const set=new Set((tags.value+','+tagInput.value).split(',').map(t=>t.trim()).filter(Boolean))
 tags.value=[...set].join(',');tagInput.value='';redrawTags();scheduleSave()
}
tagInput.onkeydown=e=>{if([',','Enter'].includes(e.key)){e.preventDefault();commitTag()}}
tagInput.onblur=()=>{if(tagInput.value.trim())commitTag()}
const date=$('#ctrl_schedule_date'),now=new Date()
date.type='date';date.valueAsDate=new Date(+now-now.getTimezoneOffset()*60000)
$('[name=schedule_time]').value=now.toTimeString().slice(0,5)
$('[name=max_reply_count]').value=10
for(const b of all('.spinBoxButton'))b.onclick=()=>{
 const n=$('input.SpinBox',b.parentElement)
 if(n&&!n.disabled)n.value=Math.max(1,+n.value+(b.classList.contains('up')?1:-1))
}
function settings(){
 for(const b of all('.Disabler')){
  const area=document.getElementById(b.id+'_Disabler')
  if(!area)continue
  area.classList.toggle('disabled',!b.checked)
  for(const n of all('input,select',area)){n.disabled=!b.checked;n.classList.toggle('disabled',!b.checked)}
 }
 $('#ctrl_watch_thread_email').disabled=!$('#ctrl_watch_thread').checked
 all('[name="poll[correct_response_id]"]').forEach(n=>n.classList.toggle('hidden',!$('[name="poll[quiz_mode]"]').checked))
}
$('.ToggleTrigger').onclick=()=>{
 const target=$('.SpoilerTarget');target.style.display=target.offsetHeight?'none':'block'
}
$('.FieldAdder').onclick=()=>{
 const ul=$('.PollResponseContainer'),copy=$('li:last-child',ul).cloneNode(true)
 for(const item of all('input',copy))if(item.type==='text')item.value=''
 ul.append(copy)
}
form.addEventListener('change',settings)
form.addEventListener('input',scheduleSave)
const title=$('#ctrl_title_thread_create')
function save(){
 const clean=ed.cloneNode(true)
 all('.fr-selected',clean).forEach(n=>n.classList.remove('fr-selected'))
 all('video,audio',clean).forEach(n=>n.remove())
 const body=source.hidden?clean.innerHTML:source.value
 try{store.drafts.setItem(draftKey,JSON.stringify({title:title.value,body,bb:!source.hidden,tags:tags.value,prefix:[...select.selectedOptions].map(n=>n.value)}))}
 catch{notify('Не удалось сохранить локальный черновик')}
}
function scheduleSave(){clearTimeout(saveTimer);saveTimer=setTimeout(save,600)}
function restore(){
 const d=JSON.parse(store.drafts.getItem(draftKey)||'null')
 if(!d)return
 title.value=d.title;tags.value=d.tags
 for(const opt of select.options)opt.selected=d.prefix.includes(opt.value)
 if(d.bb)ed.replaceChildren(parseBB(d.body))
 else{
  const tmp=el('template');tmp.innerHTML=d.body
  for(const n of all('*',tmp.content)){
   if(!/^(A|B|STRONG|I|EM|U|S|STRIKE|IMG|P|BR|DIV|SPAN|FONT|BLOCKQUOTE|UL|OL|LI|PRE|ASIDE|CODE|DETAILS|SUMMARY|LZ-CAROUSEL)$/.test(n.tagName)){n.remove();continue}
   for(const k of n.getAttributeNames()){
    if(!/^(href|src|color|style|class|alt|referrerpolicy|data-bb|data-key|data-blob-id)$/.test(k)||(['href','src'].includes(k)&&!urlOf(n.getAttribute(k))))n.removeAttribute(k)
   }
  }
  PhotoDeck.normalize(tmp.content)
  ed.replaceChildren(tmp.content)
 }
 timeline[0]=ed.innerHTML
}
document.addEventListener('submit',e=>e.preventDefault())
for(const a of all('a[href="#"]'))a.onclick=e=>e.preventDefault()
const up=$('#up')
up.onclick=()=>scrollTo({top:0,behavior:'smooth'})
window.addEventListener('scroll',()=>up.hidden=scrollY<100)
up.hidden=true

let photoLoader
function loadScript(src){
 return new Promise((resolve,reject)=>{const s=el('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)})
}
async function editPhoto(img){
 try{
  if(window.LZLAB)return window.__LZLAB_HOST.openImageEditor(img)
  photoLoader??=loadScript('photo.js')
  await photoLoader;await openPhotoEditor(img)
 }catch{notify('Редактирование недоступно. Попробуйте загрузить файл с устройства.')}
}


const content=$('#content .pageContent')
const submitBtn=$('[type=submit]',form)
const threadURL=id=>'editor.html?thread='+id
function localLink(label,href,cls=''){
 const a=el('a',cls,label);a.href=href;return a
}
async function api(data){return store.request(threadId,data)}
const replying=threadId&&!editing
let submitting=false
form.onsubmit=async e=>{
 e.preventDefault()
 if(submitting)return
 if(uploading||window.__LZLAB_HOST?.pendingUploads)return notify('Дождитесь загрузки изображений')
 if(!replying&&!title.value.trim()){notify('Введите заголовок темы');return title.focus()}
 const body=(source.hidden?bb(ed):source.value).trim()
 if(!body){notify('Введите сообщение');return (source.hidden?ed:source).focus()}
 const question=$('#ctrl_poll_question').value.trim()
 const answers=all('[name="poll[responses][]"]').map(i=>i.value.trim()).filter(Boolean)
 if(!threadId&&question&&answers.length<2)return notify('Введите хотя бы два варианта ответа')
 if(!threadId&&$('#ctrl_enable_schedule').checked)return notify('Для локальной публикации отключите отложенную отправку')
 submitting=true;submitBtn.disabled=true
 try{
  save()
  const result=await api({action:replying?'reply':editing?'edit':'create',title:title.value,body,tags:tags.value,
    prefix:[...select.selectedOptions].map(o=>o.textContent.trim()).join(', '),
    watch:$('#ctrl_watch_thread').checked,poll:question?{question,answers}:null})
  clearTimeout(saveTimer);store.drafts.removeItem(draftKey)
  if(replying){
   history.replaceState(null,'',threadURL(result.id)+'#latest')
   location.reload()
  }else location.assign(threadURL(result.id))
 }catch(err){notify(err.message);submitting=false;submitBtn.disabled=false}
}
function stamp(time){
 const d=new Date(time)
 return Date.now()-time<60000?'Только что':d.toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'})
}
function post(row,first){
 const li=el('li','message '+(first?'firstPost':''))
 li.id='post-'+(first?'main-':'')+row.id
 const side=el('div','messageUserInfo'),avatar=el('img','labAvatar')
 avatar.src='/images/projects/zelscan/frames/e19e09d528f754c0.png';avatar.alt='Гость'
 side.append(avatar)
 const info=el('div','messageInfo'),msg=el('div','messageContent'),article=el('article')
 const out=el('blockquote','messageText SelectQuoteContainer baseHtml ugc')
 out.append(parseBB(row.body));preparePost(out)
 const head=el('div','labAuthor')
 head.append(el('b','','Гость'),el('span','labOnline'))
 if(first)head.append(localLink('•••',threadURL(threadId)+'&edit','labMore'))
 article.append(out);msg.append(head,article)
 const meta=el('div','labMeta')
 meta.append(el('span','',stamp(row.created)))
 if(first)meta.append(localLink('Редактировать',threadURL(threadId)+'&edit'))
 meta.append(action('Ответить',()=>{document.querySelector(".labReply").classList.add('expanded');ed.focus();box.scrollIntoView({block:'center'})}))
 info.append(msg,meta);li.append(side,info)
 return li
}
function showThread(row){
 document.title=row.title+' — Lolzteam · Демо'
 $('#content').className='thread_view'
 document.body.classList.add('SelectQuotable')
 const header=el('div','titleBar'),tc=el('div','threadTitleContainer')
 const heading=el('h1','',row.title)
 if(row.prefix)tc.append(el('span','prefix',row.prefix+' '))
 tc.append(heading)
 const sub=el('p','muted')
 sub.append('Тема в разделе ',localLink('Тестовый раздел',listURL),' создана пользователем ',el('b','','Гость'),' ',el('span','',stamp(row.created)),' · '+row.views+' '+new Intl.PluralRules('ru').select(row.views).replace('many','просмотров').replace('one','просмотр').replace('few','просмотра'))
 const tagBlock=el('div','tagBlock TagContainer')
 tagBlock.append(action(row.tags||'Добавить метки',()=>{
  dialog('Метки темы')
  const field=el('input','textCtrl');field.value=row.tags
  line('Метки через запятую',field)
  line('',action('Сохранить',async()=>{
   try{await api({action:'tags',tags:field.value});row.tags=field.value;tagBlock.hidden=!row.tags;tagBlock.firstChild.textContent=row.tags||'Добавить метки';modal.close()}catch(err){notify(err.message)}
  },'button primary'))
 },'button'))
 header.append(tc,sub,tagBlock)
 tagBlock.hidden=!row.tags
 const tools=el('div','pageNavLinkGroup threadControlHeadBlock mn-15-0-0 labTools')
 const watchLabel=()=>row.watch?'Отписаться от темы':'Подписаться на тему'
 const watch=action(watchLabel(),async()=>{
  try{await api({action:'watch',watch:!row.watch});row.watch=!row.watch;watch.textContent=watchLabel()}catch(err){notify(err.message)}
 })
 tools.append(action('Настройки темы',()=>{
  dialog('Настройки темы')
  line('',action('Метки темы',()=>{modal.close();tagBlock.firstChild.click()},'button'))
  line('',localLink('Редактировать тему',threadURL(threadId)+'&edit','button'))
  line('',localLink('Создать тему',createURL,'button'))
  line('',localLink('Тестовый раздел',listURL,'button'))
 },'labSettings'),watch)
 const panel=el('form','InlineModForm section')
 const posts=el('ol','messageList SelectQuotable');posts.id='messageList'
 posts.append(post(row,true),...row.replies.map(r=>post(r,false)))
 panel.append(posts)
 form.before(header,tools,panel)
 if(row.poll && row.poll!=="null"){
  const poll=JSON.parse(row.poll),area=el('div','titleBar labPoll')
  area.append(el('h2','',poll.question))
  poll.answers.forEach((answer,vote)=>area.append(action(answer+(vote===row.vote?' ✓':''),async()=>{
   try{await api({action:'vote',vote});location.reload()}catch(err){notify(err.message)}
  },'button')))
  tools.before(area)
 }
 const quick=el('div','quickReply message labReply')
 const hint=action('Напишите ответ…',()=>{},'labHint')
 for(const icon of ['list-ul','smile','image']){
  const i=el('i','far fa-'+icon);hint.append(i)
  if(icon==='image')i.onclick=e=>{e.stopPropagation();expand();ed.focus();openPane('pop',document.getElementById('xfInsertImage-1'))}
 }
 const send=action('➤',()=>form.requestSubmit(),'labSend');send.title='Ответить'
 const av=el('img','labAvatar');av.src='/images/projects/zelscan/frames/e19e09d528f754c0.png'
 quick.append(av,hint,box,send)
 form.hidden=true;form.after(quick)
 const expand=()=>quick.classList.add('expanded')
 hint.addEventListener('click',()=>{expand();ed.focus()})
 box.addEventListener('focusin',expand)
 quick.addEventListener('click',expand)
 for(const type of ['dragover','drop','paste'])document.addEventListener(type,e=>{
  if((e.dataTransfer||e.clipboardData)?.types.includes('Files'))expand()
 },true)
 if(ed.textContent.trim()||$('img',ed))expand()
 if(location.hash==='#latest')requestAnimationFrame(()=>posts.lastChild.scrollIntoView({block:'center'}))
}
async function initForum(){
 for(const a of all('.crumb,.lztRecentPages-item')){
  if(a.textContent.trim()==='Тестовый раздел'){a.onclick=null;a.href=listURL}
 }
 const recent=$('.lztRecentPages-list')
 recent?.prepend(localLink('Создать тему',createURL,'lztRecentPages-item lztng-1llgph4'))
 if(!threadId&&query.has('list')){
  form.hidden=true
  document.title='Тестовый раздел · Демо'
  const list=el('div','titleBar labList')
  list.append(localLink('Создать тему',createURL,'button primary'),el('h1','','Тестовый раздел'))
  form.before(list)
  const rows=await api()
  if(!rows.length)list.append(el('p','muted','Тем пока нет'))
  for(const row of rows){
   const link=localLink([row.prefix,row.title].filter(Boolean).join(' '),threadURL(row.id))
   link.append(el('small','muted','Гость · '+stamp(row.created)))
   list.append(link)
  }
  return
 }
 form.hidden=!!threadId
 const row=threadId?await api():null
 if(editing){
  title.value=row.title;tags.value=row.tags;ed.replaceChildren(parseBB(row.body));timeline[0]=ed.innerHTML
  for(const o of select.options)o.selected=row.prefix.split(', ').includes(o.textContent.trim())
  submitBtn.value='Сохранить изменения'
  submitBtn.after(localLink('Отмена',threadURL(threadId),'button'))
  document.title='Редактировать тему · Демо'
  const label=all('h1,h2,h3,legend,div',form).find(n=>n.firstChild?.nodeType===3&&n.firstChild.data.includes('Создать тему в разделе'))
  if(label)label.firstChild.data=label.firstChild.data.replace('Создать тему','Редактировать тему')
  form.hidden=false
 }
 restore();prefixes();redrawTags();settings();enableBar()
 if(replying)showThread(row)
 else if(!editing)title.value ||= 'Подборка фотографий'
}
initForum().catch(err=>{form.hidden=true;content.prepend(localLink('Тестовый раздел',listURL,'button'));notify(err.message)})
window.addEventListener('pageshow',e=>{if(e.persisted&&submitting)location.reload()})



const samples=['corsa','mare','giro','coast'].map(name=>new URL('/edition/'+name+'.webp',location.href).href)
function beginSample(){
 if(uploading||window.__LZLAB_HOST?.pendingUploads)return false
 window.LZLAB?.closeImageUi()
 close()
 if(!source.hidden)toggleBB()
 if(range&&!range.collapsed)range.collapse(false)
 return true
}
$('#sample-photo').onclick=async()=>{
 if(!beginSample())return
 const img=picture(samples[0])
 img.style.width='640px'
 insert(img)
 try{await img.decode()}catch{return notify('Не удалось открыть пример')}
 img.scrollIntoView({block:'center'})
 requestAnimationFrame(()=>window.LZLAB?.selectImage(img))
}
$('#sample-deck').onclick=()=>{if(beginSample())PhotoDeck.open(null,samples)}
if(store&&!store.started){
 store.started=true
 const sample=new URLSearchParams(parent.location.search).get('sample')
 if(sample==='photo'||sample==='deck')window.addEventListener('load',()=>$('#sample-'+sample).click(),{once:true})
}
// Toolbar glyphs
const strokes={"eraser": "M2 14 13 3Q14 2 15 3L21 9Q22 10 21 11L11 21H8L2 15Z M7 9 16 18M11 21H22", "bold": "M6 3H13Q18 3 18 7.4Q18 12 13 12H7M13 12Q20 12 20 16.5Q20 21 14 21H6M8 3V21", "italic": "M10 3H19M5 21H14M9.5 21 14.5 3", "strikethrough": "M18 5C16 2 6 2 6 7Q6 10 11 11 M2 12H22M15 13Q19 14 18 18C17 22 8 22 5 19", "text-height": "M2 7V4H14V7M8 4V20M5 20H11M20 3V21M17 6 20 3 23 6M17 18 20 21 23 18", "adjust": "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 2V22", "align-left": "M3 3H16M3 9H21M3 15H16M3 21H21", "list-ul": "M8 5H22M8 12H22M8 19H22M2 5H3M2 12H3M2 19H3", "list-ol": "M9 5H22M9 12H22M9 19H22M2 3H3V6M2 10C6 9 4 12 2 13H5M2 17H5L3 19Q6 21 2 21", "link": "M10 14Q7 11 11 7L14 4A4.5 4.5 0 0 1 20.4 10.4L17 14M14 10Q17 13 13 17L10 20A4.5 4.5 0 0 1 3.6 13.6L7 10", "image": "M2 4.5H22V19.5H2Z M3 18L9 12L12 15L16.7 10.5L22 16M9 9A1.35 1.35 0 1 1 6.3 9A1.35 1.35 0 1 1 9 9", "smile": "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M8 10H8.3M16 10H16.3M7.5 15Q12 20 16.5 15", "photo-video": "M4 7V3H22V16H19M4 6H22M8 3V6M14 3V6M19 3V6M1 9H17V21H1ZM2 19L6 15L8 17L12 13L17 18M5 12H5.2", "plus": "M3 12H21M12 3V21", "eye-slash": "M2 2L22 22M3 8Q2 9 1 12Q6 21 16 18M7 6Q16 2 23 12L20 16M8 10Q6 17 14 16M12 8Q16 8 16 12", "undo": "M3 4V10H9M3 10C6 0 21 2 21 12C21 21 10 24 5 17", "redo": "M21 4V10H15M21 10C18 0 3 2 3 12C3 21 14 24 19 17", "brackets": "M8 3H3V21H8M16 3H21V21H16", "magic": "M2 19L15 6L18 9L5 22ZM11 10L14 13M6 3V9M3 6H9M19 1V5M17 3H21M19 15V21M16 18H22", "expand": "M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15", "save": "M3 3H17L21 7V21H3ZM7 3V10H16V3M8 21V14H16V21"}
for(const node of bar.querySelectorAll('i.fal')){
 const key=[...node.classList].find(c=>c.startsWith('fa-'))?.slice(3)
 if(!strokes[key])continue
 node.dataset.stroke=key
 node.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(key==='image'?2:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+strokes[key]+'"/></svg>'
}
enableBar()
