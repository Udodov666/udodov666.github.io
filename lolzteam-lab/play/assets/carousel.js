'use strict'

// The light DOM contains just the photos. Navigation and transient state never
// enter the forum's undo history, saved HTML or BBCode.
window.PhotoDeck = (() => {
 const limit = 20
 const accept = 'image/jpeg,image/png,image/gif,image/webp'
 const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
 const icon = name => {
  const i = el('i','far fa-'+name)
  i.setAttribute('aria-hidden','true')
  return i
 }
 const button = (name,label,fn,cls='',text='') => {
  const b = action(text,fn,cls)
  b.setAttribute('aria-label',label)
  b.title=label
  if(name)b.prepend(icon(name))
  return b
 }
 function photo({src,caption}){
  const img = new Image()
  img.referrerPolicy='no-referrer'
  img.alt=caption||''
  img.draggable=false
  img.src=src
  return img
 }
 function normalize(root){
  for(const deck of all('lz-carousel',root).reverse()){
   const valid=[...deck.childNodes].every(n=>n.localName==='br'||(n.nodeType===3&&!n.data.trim())||(n.localName==='img'&&urlOf(n.getAttribute('src'))))
   const images=all('img',deck)
   if(!valid||images.length<2||images.length>limit||deck.closest('a')){
    deck.replaceWith(...deck.childNodes)
    continue
   }
   deck.replaceChildren(...images.map(i=>photo({src:i.src,caption:i.alt==='[IMG]'?'':i.alt})))
  }
 }

 async function open(target=null,initial=[]){
  if(uploading||!source.hidden||$('#deck-dialog')||window.__LZLAB_HOST?.pendingUploads)return
  const pane=initial.length?popup:null
  if(pane?.getAttribute('aria-busy')==='true')return
  window.LZLAB?.closeImageUi()
  remember()
  const savedRange=range?.cloneRange()
  const existing=target?.localName==='lz-carousel'
  const items=(existing?[...target.children]:target?[target]:[]).map(img=>({
   src:img.src,caption:img.alt==='[IMG]'?'':img.alt
  }))
  let index=existing?target.index:0
  let deck,busy=false,disposed=false,undo=null
  const urls=new Set()
  const controller=new AbortController()
  const dlg=el('dialog')
  dlg.id='deck-dialog'
  dlg.setAttribute('aria-labelledby','deck-title')
  dlg.innerHTML=`
  <div class="dc-panel">
   <div class="dc-head createThread-header">
    <h3 id="deck-title">Карусель фото</h3>
   </div>
   <input type="file" multiple hidden aria-label="Выбрать фотографии">
   <button type="button" class="dc-drop">
    <strong>Перетащите фото сюда для загрузки</strong>
    <span>(Или нажмите сюда)</span>
   </button>
   <div class="dc-body">
    <div class="dc-frame"><div class="dc-view"></div><div class="dc-tools"></div></div>
    <div class="dc-strip"><div class="dc-thumbs"></div></div>
    <label class="dc-caption"><input class="textCtrl large full" type="text" maxlength="300" aria-label="Подпись к фото" placeholder="Подпись к фото" autocomplete="off"><span></span></label>
   </div>
   <div class="dc-note" role="status"></div>
   <div class="dc-progress" hidden><span></span></div>
   <div class="dc-foot"></div>
  </div>`
  const find=s=>$(s,dlg)
  const frame=find('.dc-frame')
  const picker=find('[type=file]'),drop=find('.dc-drop'),body=find('.dc-body'),strip=find('.dc-thumbs')
  const caption=find('.dc-caption input'),note=find('.dc-note'),foot=find('.dc-foot')
  const progress=find('.dc-progress')
  const ok=action(existing?'Сохранить':'Вставить карусель',commit,'button primary dc-primary')
  const cancel=action('Отмена',dismiss,'button dc-cancel')
  const add=button('plus','Добавить фото',()=>picker.click(),'dc-add')
  const edit=button('pen','Редактировать фото',focusPhoto,'button btn-with-icon-text dc-edit','Редактировать')
  const replacement=el('input')
  replacement.type='file'
  replacement.accept=accept
  replacement.hidden=true
  replacement.setAttribute('aria-label','Новая фотография')
  replacement.onchange=()=>{
   const file=replacement.files[0]
   replacement.value=''
   if(file)addFiles([file],index)
  }
  const replace=button('exchange-alt','Заменить фото',()=>replacement.click())
  const remove=button('trash-alt','Убрать фото',removePhoto,'dc-remove')
  const left=button('arrow-left','Переместить влево',()=>move(index,index-1))
  const right=button('arrow-right','Переместить вправо',()=>move(index,index+1))
  const erase=button('trash-alt','Удалить карусель',()=>{
   target.remove()
   changed()
   dismiss()
  },'dc-erase')
  const restoreButton=action('Вернуть',()=>{
   const {item,at}=undo
   items.splice(at,0,item)
   undo=null
   render(at)
  },'dc-restore')
  picker.accept=accept
  picker.onchange=()=>{addFiles([...picker.files]);picker.value=''}
  drop.onclick=()=>picker.click()
  find('.dc-head').append(button('times','Закрыть',dismiss,'dc-close'))
  find('.dc-strip').append(add)
  find('.dc-tools').append(left,right,replace,remove)
  dlg.append(replacement)
  frame.append(edit)
  // A real tap on a slide toggles the tools. Swipes and navigation buttons don't.
  frame.onpointerleave=e=>{
   if(e.pointerType==='mouse')frame.classList.remove('dc-show')
  }
  dlg.onpointerdown=e=>{
   if(!frame.contains(e.target))frame.classList.remove('dc-show')
  }
  foot.append(ok,cancel)
  if(existing)foot.append(erase)
  dlg.oncancel=e=>{e.preventDefault();dismiss()}
  dlg.onkeydown=e=>{
   if(e.key==='Enter'&&e.target===caption)e.preventDefault()
   if(e.target===caption||busy||disposed||!items.length)return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault()
    const to=index+(e.key==='ArrowLeft'?-1:1)
    if(e.altKey)move(index,to)
    else deck.go(to)
   }
  }
  dlg.ondragover=e=>{
   if(!e.dataTransfer.types.includes('Files'))return
   e.preventDefault();e.stopPropagation()
   dlg.classList.add('dc-over')
  }
  dlg.ondragleave=e=>{if(!dlg.contains(e.relatedTarget))dlg.classList.remove('dc-over')}
  dlg.ondrop=e=>{
   e.preventDefault();e.stopPropagation()
   dlg.classList.remove('dc-over')
   addFiles([...e.dataTransfer.files])
  }
  dlg.onpaste=e=>{
   if(e.clipboardData.files.length){e.preventDefault();addFiles([...e.clipboardData.files])}
  }
  caption.oninput=()=>{
   items[index].caption=caption.value
   find('.dc-caption span').textContent=caption.value.length+' / 300'
  }
  async function dismiss(){
   if(disposed)return
   disposed=true
   controller.abort()
   if(dlg.open)await finishExit(dlg)
   if(dlg.isConnected)document.documentElement.classList.remove('dc-open')
   dlg.close()
   dlg.remove()
   for(const url of urls)URL.revokeObjectURL(url)
  }
  function tell(text,error=false){
   note.classList.toggle('dc-error',error)
   note.replaceChildren(text)
  }
  function lock(value){
   busy=value
   dlg.setAttribute('aria-busy',String(value))
   body.inert=drop.inert=value
   ok.disabled=value||items.length<2
   erase.disabled=value
   if(!value)progress.hidden=true
  }
  function choose(i){
   if(i!==index)frame.classList.remove('dc-show')
   index=i
   left.disabled=i===0
   right.disabled=i===items.length-1
   caption.value=items[i].caption
   find('.dc-caption span').textContent=caption.value.length+' / 300'
   for(const [j,b] of [...strip.children].entries())b.setAttribute('aria-current',String(j===i))
   const thumb=strip.children[i]
   if(thumb)thumb.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  function move(from,to){
   if(to===from||to<0||to>=items.length||busy)return
   items.splice(to,0,...items.splice(from,1))
   render(to)
  }
  function removePhoto(){
   undo={at:index,item:items.splice(index,1)[0]}
   render(Math.max(0,Math.min(index,items.length-1)))
  }
  // Track the same photo across reorders even when several links are identical.
  function render(i){
   const animate=dlg.open&&deck&&!reducedMotion.matches
   const previous=animate&&deck.children[deck.index]?.src
   const positions=animate&&new Map([...strip.children].map(b=>[b.item,b.getBoundingClientRect().left]))
   index=i
   const n=items.length
   body.hidden=!n
   drop.hidden=!!n
   foot.hidden=!n&&!existing
   add.hidden=n>=limit
   add.title='Добавить фото ('+n+' из '+limit+')'
   lock(false)
   tell(n===1?'Добавьте ещё одно фото':'')
   if(undo&&n<limit){
    tell('Фото убрано')
    note.append(restoreButton)
   }
   strip.replaceChildren()
   find('.dc-view').replaceChildren()
   if(!n){deck=null;return}
   let from
   items.forEach((item,j)=>{
    const thumb=button(null,'Фото '+(j+1),()=>deck.go(j),'dc-thumb')
    thumb.item=item
    thumb.title=(j?'Фото '+(j+1):'Обложка')+' · Перетащите, чтобы изменить порядок'
    thumb.append(photo(item))
    thumb.draggable=true
    thumb.ondragstart=e=>{
     from=j
     e.dataTransfer.effectAllowed='move'
     e.dataTransfer.setData('text/plain',String(j))
    }
    thumb.ondragover=e=>{
     if(from==null)return
     e.preventDefault()
     thumb.classList.add('dc-target')
    }
    thumb.ondragleave=()=>thumb.classList.remove('dc-target')
    thumb.ondragend=()=>{from=null;for(const b of strip.children)b.classList.remove('dc-target')}
    thumb.ondrop=e=>{
     if(from==null)return
     e.stopPropagation();e.preventDefault()
     move(from,j)
    }
    strip.append(thumb)
   })
   deck=el('lz-carousel')
   deck.setAttribute('compose','')
   deck.index=i
   deck.append(...items.map(photo))
   deck.addEventListener('toggletools',()=>frame.classList.toggle('dc-show'))
   deck.addEventListener('slidechange',()=>choose(deck.index))
   find('.dc-view').append(deck)
   if(animate){
    // Read the final positions after the selected thumb has scrolled into view.
    const offsets=[...strip.children].map(b=>[b,positions.get(b.item)-b.getBoundingClientRect().left])
    for(const [b,dx] of offsets){
     if(Number.isNaN(dx))b.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:140,easing:'ease-out'})
     else if(dx)b.animate([{transform:'translateX('+dx+'px)'},{transform:'none'}],{duration:170,easing:'ease-out'})
    }
    if(previous!==items[i].src)deck.children[i].animate([{opacity:.5},{opacity:1}],{duration:120,easing:'ease-out'})
   }
  }
  function localFile(file){
   const src=URL.createObjectURL(file)
   urls.add(src)
   return {src,file,caption:''}
  }
  async function addFiles(files,replaceAt=null){
   if(!files.length||busy)return
   if(replaceAt===null&&files.length+items.length>limit)return tell('В карусели может быть до '+limit+' фото. Свободно мест: '+(limit-items.length),true)
   undo=null
   lock(true)
   const start=items.length
   let failed=0
   for(const file of files){
    if(disposed||(!dlg.isConnected&&pane!==popup))return
    const link=typeof file==='string'
    if(!link&&(!accept.split(',').includes(file.type)||file.size>32*1024*1024)){failed++;continue}
    const item=link?{src:file,caption:''}:localFile(file)
    try{
     await decode(item.src)
     if(replaceAt===null)items.push(item)
     else{
      item.caption=items[replaceAt].caption
      items[replaceAt]=item
     }
    }catch{failed++}
   }
   if(disposed)return
   render(items.length>start?start:index)
   if(failed)tell('Пропущено файлов: '+failed+'. Поддерживаются JPG, PNG, WebP и GIF до 32 МБ.',true)
  }
  function focusPhoto(){
   if(!window.LZLAB)return tell('Фоторедактор ещё загружается',true)
   const item=items[index]
   const image=deck.children[index]
   // Focus uses its own full-screen overlay outside the dialog's top layer.
   dlg.close()
   window.LZLAB.openEditor(image,{
    src:item.src,name:item.file?.name||item.src.split('/').pop(),
    onFile(file){
     const fresh=localFile(file)
     fresh.caption=item.caption
     items[index]=fresh
    },
    onClose(){
     dlg.showModal()
     render(index)
     edit.focus({preventScroll:true})
    },
    onError(error){tell(error.message,true)}
   })
  }
  async function commit(){
   if(busy||items.length<2)return
   lock(true)
   tell('Сохранение…')
   progress.firstChild.style.width='0'
   const queue=items.filter(i=>i.file)
   progress.hidden=!queue.length
   try{
    for(const [j,item] of queue.entries()){
     tell('Загрузка фото '+(j+1)+' из '+queue.length)
     const blob=await prepare(item.file)
     const result=await localUpload(blob,p=>{
      progress.firstChild.style.width=((j+p)/queue.length*100)+'%'
     },controller.signal)
     item.src=result.link
     delete item.file
    }
    if(disposed)return
    const node=el('lz-carousel')
    node.append(...items.map(photo))
    if(target){
     if(!ed.contains(target))throw Error('Исходное фото уже удалено')
     target.replaceWith(node)
     changed()
    }else{
     range=savedRange
     insert(node)
    }
    await dismiss()
    node.scrollIntoView({block:'center'})
   }catch(error){
    if(disposed)return
    lock(false)
    tell(error.message+'. Попробуйте ещё раз.',true)
   }
  }
  // Keep the native picker in place while the first batch is being decoded.
  // Closing it or switching tools cancels the hand-off to the composer.
  if(pane){
   $('#notice').hidden=true
   pane.setAttribute('aria-busy','true')
   await addFiles(initial)
   pane.removeAttribute('aria-busy')
   if(pane!==popup||!items.length){
    if(pane===popup)notify(note.textContent)
    dismiss()
    return
   }
  }
  close()
  document.body.append(dlg)
  document.documentElement.classList.add('dc-open')
  dlg.showModal()
  if(!pane && initial.length)await addFiles(initial)
  else if(!pane)render(index)
  dlg.focus({preventScroll:true})
 }
 return {open,normalize}
})()

