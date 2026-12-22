"""Recorta y comprime las fotografías recibidas para V46. Los originales no se tocan."""
from PIL import Image, ImageDraw
import glob, os
O={os.path.basename(f).split('_')[-1][:8]:f for f in glob.glob('/mnt/user-data/uploads/*Gemini*')}
S='/home/user/up/'
# nombre: (original, caja en proporción 0-1, lado máximo)
R={
'kohi-v46-portada':('2752869b',(0,0,1,1),2986),
'kohi-v46-portada-movil':('2752869b',(.535,0,1,1),1400),
'kohi-v46-textura':('67aeda2b',(0,0,1,1),2048),
'kohi-v46-utensilios':('743a145a',(.386,.21,1,.9775),1620),
'kohi-v46-lattes':('e5089a04',(0,0,1,1),2688),
'kohi-v46-latte-fresa':('e5089a04',(0,.2,.315,.9),1200),
'kohi-v46-latte-mango':('e5089a04',(.26,.13,.5615,.80),1200),
'kohi-v46-latte-vainilla':('e5089a04',(.465,.2,.78,.9),1200),
'kohi-v46-latte-coco':('e5089a04',(.672,.17,1,.9),1200),
'kohi-v46-club':('9d540238',(.562,.04,1,1),1500),
'kohi-v46-historia':('f035295d',(0,0,1,1),2688),
'kohi-v46-recetario':('44add47a',(0,0,1,1),2048),
'kohi-v46-28-dias':('f321449f',(0,0,1,1),2048),
'kohi-v46-masterclass':('eaa56842',(0,0,1,1),2048),
'kohi-v46-recetario-portada':('44add47a',(.2,.125,.8,.875),1300),
'kohi-v46-28-dias-portada':('f321449f',(.195,.135,.795,.885),1300),
'kohi-v46-masterclass-portada':('eaa56842',(.075,.06,.755,.91),1400),
}
for n,(k,b,m) in R.items():
    i=Image.open(O[k]).convert('RGB');w,h=i.size
    c=i.crop((round(b[0]*w),round(b[1]*h),round(b[2]*w),round(b[3]*h)));c.thumbnail((m,m),Image.LANCZOS)
    c.save(S+n+'.webp',quality=86,method=6);print(n,c.size,round(c.width/c.height,2),os.path.getsize(S+n+'.webp')//1024,'KB',round(os.path.getsize(O[k])/1024),'KB')
