from PIL import Image,ImageDraw,ImageFont
import functools,math,subprocess,concurrent.futures,json,sys
rows=[l.strip().split('|') for l in open('lessons.txt')]
json.dump(rows,open('motion.json','w'),ensure_ascii=False,indent=1)
series=[[70,90,91],[1,0,1],[21,15,30],[160,90,70],[24,100,124],[1,1,0],[120,140,120],[1000,1200,1440],[600,700,710],[2000,1800,2010],[580,380,280],[20,30,35],[30,10,20],[600,700,1000],[400,100,500]]
labels=['A(10) B A(17)','','','Venta Costo Neto','Falsas Omis. Total','','','Base Vol. Final','Base Ajust. Real','Base 120u 134u','Ajuste Flujo Neto','Stock Cobro Ciclo','Mar Abr Media','Déficit Meta Venta','A B Total']
@functools.lru_cache(None)
def font(n,b):return ImageFont.truetype('/usr/share/fonts/truetype/artifacts/inter/Inter_'+('700Bold' if b else '400Regular')+'.ttf',n)
def clip(i):
 r=rows[i]; ink='#201943';purple='#603cea';mint='#baf4da'
 proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','960x540','-r','15','-i','-','-c:v','libx264','-threads','2','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',str(i)+'.mp4'],stdin=subprocess.PIPE)
 def put(x,y,s,n,c=ink,b=True,w=850):
  while font(n,b).getlength(s)>w:n-=1
  d.text((x,y),s,c,font=font(n,b),anchor='lm')
 for k in range(4):
  a,b,c=r[1+k*3:4+k*3]
  for f in range(23):
   im=Image.new('RGB',(960,540),'#f6f4ff');d=ImageDraw.Draw(im)
   put(42,42,'aplica.',30,purple);put(197,44,r[0],24,w=625)
   put(849,44,'0%d / 04'%(k+1),17)
   for m in range(4):d.rounded_rectangle((43+m*220,78,252+m*220,83),3,purple if m<=k else '#dfdbf1')
   def ease(t):return 1-(1-min(1,max(0,t)))**3
   if i in [1,2,5,6]:
    for j in range(3):
     t=ease((f-j*3)/15);x=80+j*44;y=int(205-45*t+j*10)
     d.rounded_rectangle((x,y,x+102,y+122),12,[ink,purple,mint][j])
     for h in range(3):d.rectangle((x+16,y+25+h*15,x+77-h*9,y+29+h*15),ink if j==2 else 'white')
     put(x+15,y+95,['01','02','03','✓'][k],22,ink if j==2 else 'white')
   else:
    for j,v in enumerate(series[i]):
     steps={0:[1,1,2],3:[1,2,3],4:[1,2,3],7:[0,1,2],8:[0,2,3],9:[1,2,3],10:[1,2,3],11:[2,2,3],12:[2,3,3],13:[1,2,3],14:[2,3,3]}[i]
     put(73+j*73,348,labels[i].split()[j],16,w=60)
     if k<steps[j]:
      d.rounded_rectangle((72+j*73,307,129+j*73,330),6,'#dfdbf1')
      continue
     x=72+j*73;t=ease((f-j*3)/16);t=1 if steps[j]<k else t;y=316-int(152*v/max(series[i])*t)
     d.rounded_rectangle((x,y,x+57,325),7,[ink,purple,'#31ad94'][j])
     if steps[j]<k or f>=16+j*3:put(x,y-17,str(v),20,w=58)
   put(323,204+int(48*(1-ease(f/14))),a,55,purple,w=602)
   if f>=6:put(325,282+int(30*(1-ease((f-6)/15))),b,28,w=594)
   d.rectangle((0,372,960,540),ink)
   lines=['']
   for word in c.split():
    if font(27,False).getlength(lines[-1]+' '+word)>864:lines.append('')
    lines[-1]=(lines[-1]+' '+word).strip()
   assert len(lines)<=4
   for j,l in enumerate(lines):put(45,455+37*j-(len(lines)-1)*18,l,27,'white',False,w=870)
   if f==22 and k==0:im.save(str(i)+'.jpg',quality=93)
   raw=im.tobytes();proc.stdin.write(raw)
  for _ in range(127):proc.stdin.write(raw)
 proc.stdin.close();assert proc.wait()==0
with concurrent.futures.ThreadPoolExecutor(4) as pool:list(pool.map(clip,map(int,sys.argv[1:]) if len(sys.argv)>1 else range(15)))
