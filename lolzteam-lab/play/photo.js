'use strict'
async function openPhotoEditor(target){
 const dlg=$('#photo'),stage=el('div')
 stage.style.height='100%'
 dlg.replaceChildren(stage);dlg.showModal()
 let ui
 try{
  const img=await decode(target.src)
  const canvas=el('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
  canvas.getContext('2d').drawImage(img,0,0)
  const locale={
   Resize:'Размер',Width:'Ширина',Height:'Высота','Lock Aspect Ratio':'Закрепить соотношение сторон',
   Crop:'Обрезать',Custom:'Произвольно',Square:'Квадрат',Apply:'Применить',Cancel:'Отменить',
   Flip:'Отражение','Flip X':'По горизонтали','Flip Y':'По вертикали',Reset:'Сбросить',
   Rotate:'Повернуть',Range:'Угол',Draw:'Рисовать',Free:'Кисть',Straight:'Линия',Color:'Цвет',
   Shape:'Фигуры',Rectangle:'Прямоугольник',Circle:'Круг',Triangle:'Треугольник',Fill:'Заливка',Stroke:'Контур',
   Icon:'Значки',Text:'Текст',Bold:'Жирный',Italic:'Курсив',Underline:'Подчеркнуть',Left:'Слева',Center:'Центр',Right:'Справа',
   'Text size':'Размер текста',Mask:'Маска','Load Mask Image':'Загрузить маску',Filter:'Фильтры',Grayscale:'Оттенки серого',
   Invert:'Инверсия',Sepia:'Сепия',Blur:'Размытие',Sharpen:'Резкость',Emboss:'Рельеф','Remove White':'Убрать белый',
   Distance:'Расстояние',Brightness:'Яркость',Noise:'Шум',Pixelate:'Пикселизация',Tint:'Тонирование',Multiply:'Умножение',
   Blend:'Наложение',Opacity:'Непрозрачность',Undo:'Назад',Redo:'Вперёд',Delete:'Удалить',DeleteAll:'Очистить',History:'История',
   Hand:'Переместить',ZoomIn:'Приблизить',ZoomOut:'Отдалить'
  }
  ui=new tui.ImageEditor(stage,{includeUI:{
   loadImage:{path:canvas.toDataURL(),name:'image'},locale,menu:['resize','crop','flip','rotate','draw','shape','icon','text','mask','filter'],
   initMenu:'resize',uiSize:{width:'100%',height:'100%'},menuBarPosition:'bottom'
  },cssMaxWidth:Math.max(320,innerWidth),cssMaxHeight:Math.max(240,innerHeight-220),usageStatistics:false})
  dlg.onclose=()=>{ui.destroy();dlg.replaceChildren()}
  const controls=$('.tui-image-editor-help-menu',stage)
  const icons={hand:'hand-paper',zoomIn:'search-plus',zoomOut:'search-minus',draw:'pencil',icon:'star',shape:'shapes',rotate:'sync'}
  for(const [tool,icon] of Object.entries(icons)){
   const button=$('.tie-btn-'+tool,stage)
   if(button)button.append(el('i','lab-tool far fa-'+icon))
  }
  const cancel=el('li','photo-act','×'),ok=el('li','photo-act','✓')
  for(const [n,title] of [[cancel,'Закрыть'],[ok,'Применить изменения']]){
   n.title=title;n.ariaLabel=title;n.tabIndex=0;n.role='button';n.onkeydown=e=>{if(e.key==='Enter')n.click()};controls.append(n)
  }
  cancel.onclick=()=>dlg.close()
  ok.onclick=async()=>{
   if(ok.ariaBusy==='true')return
   ok.ariaBusy='true'
   try{
    const url=ui.toDataURL({format:'png'}),raw=atob(url.split(',')[1])
    const blob=new Blob([Uint8Array.from(raw,ch=>ch.charCodeAt(0))],{type:'image/png'})
    const file=new File([blob],'image.png',{type:blob.type})
    const {link,key}=await localUpload(await prepare(file),()=>{})
    dlg.close();place(picture(link,key),target)
   }catch{ok.ariaBusy='false';ok.textContent='!'}
  }
 }catch(e){dlg.close();console.warn(e.message);throw e}
}
