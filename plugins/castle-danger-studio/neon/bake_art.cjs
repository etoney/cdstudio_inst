// Tints the raven and the Coach blue once, instead of with CSS filters on every repaint.
const {chromium}=require('playwright'),{execFileSync}=require('child_process');const U='https://castledangermusic.com/wp-content/uploads/2026/12/';const O='/home/user/work/neonimg/';
(async()=>{const b=await chromium.launch({proxy:{server:process.env.HTTPS_PROXY}});const p=await b.newPage({deviceScaleFactor:3,viewport:{width:400,height:400}});
for(const [n,f,w,h,fit,fl] of [['raven','cd-raven-emblem.webp',92,100,'contain','grayscale(1) sepia(1) hue-rotate(172deg) saturate(1.7) brightness(1.12)'],['coach','cd-gothic-coach.webp',140,265,'cover','grayscale(1) sepia(1) hue-rotate(172deg) saturate(2.6) brightness(.9) contrast(1.1)']]){
await p.setContent(`<body style="margin:0;background:transparent"><img id=i src="${U+f}" style="display:block;width:${w}px;height:${h}px;object-fit:${fit};filter:${fl}">`,{waitUntil:'networkidle'});
await p.locator('#i').screenshot({path:`/tmp/${n}.png`,omitBackground:true});execFileSync('python3',['-c',`from PIL import Image;Image.open('/tmp/${n}.png').save('${O}${n}.webp',quality=88,method=6)`])}
await b.close()})()
