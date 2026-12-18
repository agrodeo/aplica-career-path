from PIL import Image, ImageDraw, ImageFont
from functools import lru_cache
import math,subprocess,json,concurrent.futures,os,sys,xlsxwriter
rows=[line.strip().split('|') for line in open('syllabus.txt')]
os.makedirs('class',exist_ok=True)
intro=[
['Tu primer día en Norte','Una distribuidora · 24 meses','Tu equipo vende más, pero la cuenta bancaria pierde saldo. La dirección quiere lanzar una promoción. Te toca decidir si alcanza el efectivo.'],
['El encargo','2.400 ventas → 1 decisión','Vas a recibir un libro con ventas, gastos, cobros y un presupuesto. Todos los datos son ficticios. Tu primera tarea será entender qué significa cada fila.'],
['Tus herramientas','Planilla  +  asistente  +  Python','Empezá con una planilla y un asistente de IA. Para el laboratorio predictivo te damos un programa que podés ejecutar en tu computadora.'],
['Primero entendé el negocio','Ventas $100  ·  Costo $60','Si vendés cien y el producto te cuesta sesenta, te quedan cuarenta antes de los gastos de estructura. ¿Cuánto de eso entró al banco?'],
['Una venta a crédito','Margen $40   /   Cobro hoy $0','Si el cliente paga dentro de dos meses, hoy no entra dinero por esa venta. Esa diferencia entre ganar y cobrar va a guiar todo el curso.'],
['Cómo vas a aprender','40 clases   /   8 módulos','En cada clase vas a ver un ejemplo, probar una fórmula y resolver un caso distinto. Si te equivocás, recibís una pista y podés reintentarlo.'],
['Cómo usás la IA','Proponer → verificar → corregir','Pedile al asistente que explique un cambio. Reconstruí la cuenta en tu planilla y buscá qué dato falta antes de aceptar su explicación.'],
['Cómo se evalúa','8 de 10  +  prácticas','En cada módulo necesitás ocho aciertos sobre diez y completar los ejercicios. Al final vas a entregar un modelo reproducible y defender una decisión.'],
['La primera decisión','¿Qué plan conviene contratar?','Empezamos con dos planes de software. Vas a aprender a convertir un pedido ambiguo en una comparación que cualquier persona pueda comprobar.']]
json.dump(intro,open('intro.json','w'),ensure_ascii=False)
@lru_cache(None)
def font(n,b=True):return ImageFont.truetype('/usr/share/fonts/truetype/artifacts/inter/Inter_'+('700Bold' if b else '400Regular')+'.ttf',n)
def calc(expr,values):
 A,B,C=values
 return eval(expr,{'__builtins__':{},'ceil':math.ceil,'abs':abs,'A':A,'B':B,'C':C})
def fmt(v):return str(round(v,2)).removesuffix('.0').replace('.',',')
def formula(expr):
 s=expr.replace('ceil(','ROUNDUP(').replace('abs','abs')
 if 'ROUNDUP' in s:s=s[:-1]+',0)'
 import re
 return '='+re.sub('[ABC]',lambda x:x[0]+'2',s).replace('abs','ABS')
def render(i):
 path='class/'+str(i)
 if i>=0:
  r=rows[i];a,b,c=map(int,r[5].split(','));v=calc(r[6],[a,b,c]);labels=r[4].split(',')
  eq=r[6].replace('*',' × ').replace('/',' ÷ ').replace('+',' + ').replace('-',' − ').replace('ceil','↑').replace('abs','abs')
  worked=eq.replace('A',str(a)).replace('B',str(b)).replace('C',str(c))
  parts=[['El objetivo',r[1],r[2]],['Los datos',r[4],r[3]],['El cálculo',worked,'En la hoja de práctica, escribí la fórmula en D2. Los valores de las tres columnas corresponden a las celdas A2, B2 y C2.'],[r[7],fmt(v),r[12]]]
  book=xlsxwriter.Workbook(path+'.xlsx');sh=book.add_worksheet('Ejemplo');head=book.add_format({'bold':1,'bg_color':'#5439cb','font_color':'white','valign':'vcenter'});sh.set_column(0,3,28);sh.set_row(0,30);sh.write_row(0,0,labels+[r[7]],head);sh.write_row(1,0,[a,b,c]);sh.write_formula('D2',formula(r[6]),None,v)
  sh.merge_range('A4:D5',r[3],book.add_format({'text_wrap':1}));sh.merge_range('A7:D8',r[12],book.add_format({'text_wrap':1}));sh.write('A10','Tu turno');sh.write_row(10,0,labels+[r[7]],head);sh.write_row(11,0,[a+2,b,c]);sh.merge_range('A14:D14','Completá D12 con referencias de la fila 12 y compará con tu cálculo manual.');book.close()
 else:parts=intro
 fps=12;secs=12 if i>=0 else 10
 proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','960x540','-r',str(fps),'-i','-','-c:v','libx264','-threads','2','-preset','veryfast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',path+'.mp4'],stdin=subprocess.PIPE)
 for j,(tag,num,cap) in enumerate(parts):
  ink='#221c39';violet='#6041d9';light='#f5f3ee';green='#baefcc'
  def put(x,y,s,n,col=ink,b=True,width=868):
   while font(n,b).getlength(s)>width:n-=1
   d.text((x,y),s,font=font(n,b),fill=col,anchor='lm')
  for frame in range(19):
   im=Image.new('RGB',(960,540),light);d=ImageDraw.Draw(im)
   put(40,44,'aplica.',31,violet);put(193,44,'NORTE     /     '+('BIENVENIDA' if i<0 else 'FINANZAS     /     %02d.%02d'%(i//5+1,i%5+1)),17)
   put(835,44,'%02d / %02d'%(j+1,len(parts)),18)
   d.line((40,82,920,82),'#dedbe4',4);d.line((40,82,40+880*(j+min(1,frame/17))/len(parts),82),violet,4)
   t=1-(1-min(1,frame/15))**3
   put(40,126,tag,26,violet)
   if i<0 or j==0:
    for h in range(4):
     x=47+43*h;height=36+30*h
     d.rounded_rectangle((x,309-height*max(0,min(1,(frame-h*2)/10)),x+34,314),7,[ink,'#b9a6fa',violet,'#54b981'][(h+j)%4])
    put(255,236+(1-t)*54,num,52,ink,True,650)
   else:
    for h,(l,val) in enumerate(zip(labels,[a,b,c])):
     x=40+h*223
     d.rounded_rectangle((x,164,x+212,264),10,'white')
     put(x+12,190,l,18,ink,False,188);put(x+12,232,str(val),32)
    d.rounded_rectangle((710,164,919,264),10,green if j==3 else violet)
    put(725,191,'D2',18,ink if j==3 else 'white')
    put(725,232,fmt(v*t) if j==3 else '?',32,ink if j==3 else 'white')
    put(40,309+int((1-t)*22),[None,'A2                         B2                         C2',formula(r[6]),worked+'  =  '+fmt(v)][j],28,violet)
   d.rectangle((0,360,960,540),ink)
   lines=['']
   for word in cap.split():
    if font(26,False).getlength(lines[-1]+' '+word)>865:lines.append('')
    lines[-1]=(lines[-1]+' '+word).strip()
   assert len(lines)<=4,(i,lines)
   for h,line in enumerate(lines):put(40,450+35*h-17.5*(len(lines)-1),line,26,'white',False)
   raw=im.tobytes();proc.stdin.write(raw)
  if not j:im.save(path+'.jpg',quality=91)
  for _ in range(fps*secs-19):proc.stdin.write(raw)
 proc.stdin.close();assert proc.wait()==0
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(4) as pool:list(pool.map(render,range(-1,40)))
